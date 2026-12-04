
const mainMenu = document.getElementById("mainMenu");
const settingsPanel = document.getElementById("settingsPanel");
const levelMenu = document.getElementById("levelMenu");
const gameScreen = document.getElementById("gameScreen");

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const levelTitle = document.getElementById("levelTitle");

const keys = {};
let player, platforms, parts, hazards;
let score = 0;
let lives = 3;
let health = 100;
let difficulty = "medium";
let level = 1;
let cameraX = 0;
let gameState = "menu";
let animationId = null;
let doorOpen = false;

let worldWidth = 1800;
// ================= SOUND SYSTEM =================

let audioContext = null;
let soundEnabled = true;

function initAudio() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }
}

function playSound(type) {
    if (!soundEnabled || !audioContext || audioContext.state !== "running") return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    const now = audioContext.currentTime;

    if (type === "jump") {
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(350, now);
        oscillator.frequency.exponentialRampToValueAtTime(650, now + 0.12);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        oscillator.start(now);
        oscillator.stop(now + 0.15);

    } else if (type === "collect") {
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(600, now);
        oscillator.frequency.setValueAtTime(900, now + 0.08);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        oscillator.start(now);
        oscillator.stop(now + 0.2);

    } else if (type === "hit") {
        oscillator.type = "sawtooth";
        oscillator.frequency.setValueAtTime(180, now);
        oscillator.frequency.exponentialRampToValueAtTime(55, now + 0.25);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        oscillator.start(now);
        oscillator.stop(now + 0.25);

    } else if (type === "win") {
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(500, now);
        oscillator.frequency.setValueAtTime(700, now + 0.15);
        oscillator.frequency.setValueAtTime(950, now + 0.3);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
        oscillator.start(now);
        oscillator.stop(now + 0.5);

    } else if (type === "gameover") {
        oscillator.type = "triangle";
        oscillator.frequency.setValueAtTime(350, now);
        oscillator.frequency.exponentialRampToValueAtTime(90, now + 0.6);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
        oscillator.start(now);
        oscillator.stop(now + 0.6);
    }
}

function showScreen(screen) {
    mainMenu.style.display = "none";
    settingsPanel.style.display = "none";
    characterMenu.style.display = "none";
    levelMenu.style.display = "none";
    gameScreen.style.display = "none";

    screen.style.display = "block";
}

document.getElementById("playButton").onclick = () => {
    initAudio();
    showScreen(characterMenu);
};
document.getElementById("settingsButton").onclick = () => {
    showScreen(settingsPanel);
};

document.getElementById("settingsBackButton").onclick = () => {
    showScreen(mainMenu);
};
const characterMenu = document.getElementById("characterMenu");
const characterAvatar = document.getElementById("characterAvatar");

let selectedCharacter = "🤖";

document.querySelectorAll(".character-option").forEach(button => {
    button.onclick = () => {
        selectedCharacter = button.dataset.character;
        characterAvatar.textContent = selectedCharacter;
    };
});

document.getElementById("confirmCharacterButton").onclick = () => {
    const playerName = document.getElementById("playerName").value.trim();

    if (playerName === "") {
        alert("Please enter your player name!");
        return;
    }

    showScreen(levelMenu);
};

document.getElementById("backButton").onclick = () => {
    showScreen(mainMenu);
};

document.getElementById("menuButton").onclick = () => {
    cancelAnimationFrame(animationId);
    gameState = "menu";
    showScreen(mainMenu);
};
const pauseButton = document.getElementById("pauseButton");
// KEYBOARD PAUSE CONTROL

window.addEventListener("keydown", function (event) {
    if (event.code === "KeyP") {
        if (gameState === "playing") {
            gameState = "paused";
            pauseButton.textContent = "RESUME";
        } else if (gameState === "paused") {
            gameState = "playing";
            pauseButton.textContent = "PAUSE";
        }
    }
});

pauseButton.addEventListener("click", function () {
    if (gameState === "playing") {
        gameState = "paused";
        pauseButton.textContent = "RESUME";
    } else if (gameState === "paused") {
        gameState = "playing";
        pauseButton.textContent = "PAUSE";
    }
});
let unlockedLevel = Math.min(
    Number(localStorage.getItem("techRepairUnlockedLevel")) || 1,
    5
);
function renderLevelGrid() {
    const levelGrid = document.getElementById("levelGrid");

    levelGrid.innerHTML = "";

for (let i = 1; i <= 5; i++) {
         const button = document.createElement("button");

        button.className = "level-button";

        if (i <= unlockedLevel) {
            button.textContent = "LEVEL " + i;
            button.onclick = () => startLevel(i);
        } else {
            button.textContent = "🔒 " + i;
            button.disabled = true;
            button.classList.add("locked");
        }

        levelGrid.appendChild(button);
    }
}

renderLevelGrid();
document.getElementById("nextLevelButton").onclick = () => {
    if (level < 5)  {
        startLevel(level + 1);
    } else {
        showScreen(levelMenu);
    }
};

// KEYBOARD CONTROLS

window.addEventListener("keydown", event => {

    const activeElement = document.activeElement;

    if (
        activeElement.tagName === "INPUT" ||
        activeElement.tagName === "TEXTAREA" ||
        activeElement.isContentEditable
    ) {
        return;
    }

    keys[event.code] = true;

    if ([
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        "Space",
        "KeyW",
        "KeyA",
        "KeyD"
    ].includes(event.code)) {
        event.preventDefault();
    }
});

window.addEventListener("keyup", event => {
    keys[event.code] = false;
});
// MOBILE TOUCH CONTROLS

const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");
const jumpBtn = document.getElementById("jumpBtn");

function setupMobileButton(button, key) {
    button.addEventListener("pointerdown", event => {
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        keys[key] = true;
    });

    function releaseButton() {
        keys[key] = false;
    }

    button.addEventListener("pointerup", releaseButton);
    button.addEventListener("pointercancel", releaseButton);
    button.addEventListener("lostpointercapture", releaseButton);
}

setupMobileButton(leftBtn, "ArrowLeft");
setupMobileButton(rightBtn, "ArrowRight");
setupMobileButton(jumpBtn, "Space");

leftBtn.addEventListener("pointerup", () => {
    keys["ArrowLeft"] = false;
});

leftBtn.addEventListener("pointerleave", () => {
    keys["ArrowLeft"] = false;
});

rightBtn.addEventListener("pointerdown", event => {
    event.preventDefault();
    keys["ArrowRight"] = true;
});

rightBtn.addEventListener("pointerup", () => {
    keys["ArrowRight"] = false;
});

rightBtn.addEventListener("pointerleave", () => {
    keys["ArrowRight"] = false;
});

jumpBtn.addEventListener("pointerdown", event => {
    event.preventDefault();
    keys["Space"] = true;
});

jumpBtn.addEventListener("pointerup", () => {
    keys["Space"] = false;
});

jumpBtn.addEventListener("pointerleave", () => {
    keys["Space"] = false;
});


function startLevel(selectedLevel) {
    // Allow only five levels
    if (!Number.isInteger(selectedLevel) || selectedLevel < 1 || selectedLevel > 5) {
        return;
    }
    cancelAnimationFrame(animationId);

    level = selectedLevel;
    worldWidth = 1800 + Math.max(0, level - 5) * 240;
    score = 0;
    lives = 3;
    health = 100;
    cameraX = 0;
    doorOpen = false;
    gameState = "playing";
    document.getElementById("nextLevelButton").style.display = "none";
    document.getElementById("completionPanel").style.display = "none";
    document.getElementById("gameOverPanel").style.display = "none";

    player = {
        x: 70,
        y: 350,
        width: 32,
        height: 42,
        vx: 0,
        vy: 0,
       speed:6,
        jumpPower: -12,
        grounded: false
    };

const levelLayouts = {
    1: [
        { x: 0, y: 450, w: 500, h: 50 },
        { x: 580, y: 450, w: 500, h: 50 },
        { x: 1160, y: 450, w: 640, h: 50 },
        { x: 180, y: 370, w: 130, h: 18 },
        { x: 420, y: 300, w: 120, h: 18 },
        { x: 760, y: 360, w: 140, h: 18 },
        { x: 1050, y: 290, w: 130, h: 18 },
        { x: 1400, y: 350, w: 150, h: 18 }
    ],

    2: [
        { x: 0, y: 450, w: 300, h: 50 },
        { x: 380, y: 450, w: 300, h: 50 },
        { x: 760, y: 450, w: 300, h: 50 },
        { x: 1140, y: 450, w: 660, h: 50 },
        { x: 100, y: 360, w: 100, h: 18 },
        { x: 300, y: 300, w: 110, h: 18 },
        { x: 540, y: 370, w: 100, h: 18 },
        { x: 700, y: 290, w: 120, h: 18 },
        { x: 950, y: 350, w: 110, h: 18 },
        { x: 1250, y: 280, w: 130, h: 18 },
        { x: 1530, y: 350, w: 120, h: 18 }
    ],

    3: [
        { x: 0, y: 450, w: 400, h: 50 },
        { x: 460, y: 450, w: 300, h: 50 },
        { x: 820, y: 450, w: 330, h: 50 },
        { x: 1210, y: 450, w: 590, h: 50 },
        { x: 180, y: 360, w: 110, h: 18 },
        { x: 390, y: 300, w: 120, h: 18 },
        { x: 650, y: 350, w: 120, h: 18 },
        { x: 900, y: 290, w: 130, h: 18 },
        { x: 1170, y: 345, w: 120, h: 18 },
        { x: 1400, y: 285, w: 150, h: 18 }
    ],

    4: [
        { x: 0, y: 450, w: 250, h: 50 },
        { x: 330, y: 450, w: 220, h: 50 },
        { x: 630, y: 450, w: 220, h: 50 },
        { x: 930, y: 450, w: 220, h: 50 },
        { x: 1230, y: 450, w: 570, h: 50 },
        { x: 100, y: 350, w: 100, h: 18 },
        { x: 280, y: 280, w: 100, h: 18 },
        { x: 500, y: 350, w: 100, h: 18 },
        { x: 730, y: 270, w: 110, h: 18 },
        { x: 1000, y: 350, w: 100, h: 18 },
        { x: 1190, y: 270, w: 110, h: 18 },
        { x: 1450, y: 340, w: 130, h: 18 }
    ] ,
    5: [
    { x: 0, y: 450, w: 220, h: 50 },
    { x: 290, y: 450, w: 220, h: 50 },
    { x: 590, y: 450, w: 220, h: 50 },
    { x: 890, y: 450, w: 220, h: 50 },
    { x: 1190, y: 450, w: 220, h: 50 },
    { x: 1490, y: 450, w: 310, h: 50 },

    { x: 100, y: 360, w: 100, h: 18 },
    { x: 260, y: 290, w: 100, h: 18 },
    { x: 440, y: 350, w: 110, h: 18 },
    { x: 620, y: 270, w: 100, h: 18 },
    { x: 800, y: 340, w: 110, h: 18 },
    { x: 980, y: 260, w: 100, h: 18 },
    { x: 1160, y: 340, w: 110, h: 18 },
    { x: 1340, y: 270, w: 100, h: 18 },
    { x: 1530, y: 350, w: 110, h: 18 },
    { x: 1690, y: 280, w: 100, h: 18 }
], 

};
function generateAdvancedLevel(level) {
    const newPlatforms = [];

    const gap = Math.max(75, 150 - level);
    const platformWidth = Math.max(90, 150 - level);
    const worldEnd = worldWidth - 90;

    // Ground platforms
    let x = 0;

    while (x < worldEnd) {
        const width = Math.min(platformWidth + 100, worldEnd - x);

        newPlatforms.push({
            x: x,
            y: 450,
            w: width,
            h: 50
        });

        x += width + gap;
    }


// Elevated platforms - 10 different layouts
const layouts = [
    { spacing: 180, heights: [350, 310, 350, 300], widths: [130, 110, 140, 120] },
    { spacing: 160, heights: [340, 290, 350, 310], widths: [120, 140, 110, 130] },
    { spacing: 200, heights: [360, 320, 280, 340], widths: [150, 120, 130, 110] },
    { spacing: 170, heights: [330, 360, 300, 350], widths: [110, 150, 120, 140] },
    { spacing: 190, heights: [350, 300, 340, 310], widths: [140, 110, 150, 120] },
    { spacing: 150, heights: [360, 330, 290, 350], widths: [120, 130, 110, 140] },
    { spacing: 210, heights: [320, 280, 350, 310], widths: [150, 130, 120, 140] },
    { spacing: 175, heights: [300, 350, 320, 360], widths: [110, 140, 130, 150] },
    { spacing: 185, heights: [340, 300, 360, 280], widths: [130, 150, 110, 120] },
    { spacing: 165, heights: [350, 320, 290, 340], widths: [140, 120, 150, 110] }
];

const layout = layouts[(level - 6) % layouts.length];

for (let i = 0; i < Math.ceil(worldWidth / layout.spacing); i++) {
    newPlatforms.push({
        x: 100 + i * layout.spacing,
        y: layout.heights[i % layout.heights.length],
        w: layout.widths[i % layout.widths.length],
        h: 18
    });
}

    return newPlatforms;
}
if (level <= 5) {
    platforms = levelLayouts[level];
} else {
    platforms = generateAdvancedLevel(level);
}
parts = platforms
    .filter(platform => platform.y < 450)
    .flatMap(platform => [
        {
            x: platform.x + platform.w * 0.35,
            y: platform.y - 10,
            collected: false
        },
        {
            x: platform.x + platform.w * 0.70,
            y: platform.y - 10,
            collected: false
        }
    ]);
hazards = [];

if (level <= 4) {
    // Keep the original hazards for Levels 1–4
    if (level === 1) {
        hazards = [
            { x: 390, y: 425, w: 45, h: 25, min: 380, max: 450, speed: 2 },
            { x: 760, y: 425, w: 45, h: 25, min: 760, max: 810, speed: 2.5 },
            { x: 1150, y: 425, w: 45, h: 25, min: 1150, max: 1200, speed: 2.8 }
        ];
    } else if (level === 2) {
        hazards = [
            { x: 390, y: 425, w: 45, h: 25, min: 380, max: 450, speed: 3 },
            { x: 760, y: 425, w: 45, h: 25, min: 760, max: 810, speed: 3.5 },
            { x: 1150, y: 425, w: 45, h: 25, min: 1150, max: 1200, speed: 4 },
            { x: 1450, y: 425, w: 45, h: 25, min: 1430, max: 1510, speed: 4 }
        ];
    } else if (level === 3) {
        hazards = [
            { x: 390, y: 425, w: 45, h: 25, min: 380, max: 450, speed: 4 },
            { x: 760, y: 425, w: 45, h: 25, min: 760, max: 810, speed: 4.5 },
            { x: 1150, y: 425, w: 45, h: 25, min: 1150, max: 1200, speed: 5 },
            { x: 1450, y: 425, w: 45, h: 25, min: 1430, max: 1510, speed: 5 }
        ];
    } else {
        hazards = [
            { x: 390, y: 425, w: 45, h: 25, min: 380, max: 450, speed: 5 },
            { x: 760, y: 425, w: 45, h: 25, min: 760, max: 810, speed: 5 },
            { x: 1150, y: 425, w: 45, h: 25, min: 1150, max: 1200, speed: 5.5 },
            { x: 1450, y: 425, w: 45, h: 25, min: 1430, max: 1510, speed: 5.5 }
        ];
    }
} else {
    const hazardSpeed = Math.min(6, 2.5 + level * 0.08);
const hazardSpacing = Math.max(350, 600 - level * 4);

for (let x = 500; x < worldWidth - 250; x += hazardSpacing) {
        hazards.push({
            x: x,
            y: 425,
            w: 45,
            h: 25,
            min: x - 50,
            max: x + 80,
            speed: hazardSpeed
        });
    }
}
    // APPLY SELECTED DIFFICULTY
const difficultySettings = {
    easy: {
        playerSpeed: 11,
        hazardMultiplier: 0.75
    },
    medium: {
        playerSpeed: 10,
        hazardMultiplier: 1
    },
    hard: {
        playerSpeed: 9,
        hazardMultiplier: 1.25
    }
};

const selectedDifficulty = difficultySettings[difficulty];

player.speed = selectedDifficulty.playerSpeed;

hazards.forEach(hazard => {
    hazard.speed *= selectedDifficulty.hazardMultiplier;
});
const levelNames = {
    1: "TECH REPAIR // BEGINNER",
    2: "TECH REPAIR // ADVANCED",
    3: "TECH REPAIR // CYBER CITY",
    4: "TECH REPAIR // MACHINE FACTORY",
    5: "TECH REPAIR // FINAL MISSION"
};

levelTitle.textContent = levelNames[level] || "TECH REPAIR // LEVEL " + level;

    showScreen(gameScreen);
    updateScore();
    gameLoop();
}


function updateScore() {
    scoreDisplay.textContent = "PARTS: " +
        parts.filter(p => p.collected).length + " | SCORE: " +
        score + " | LIVES: " + lives + " | HEALTH: " + health + "%";
}

function collide(a, b) {
    return a.x < b.x + b.w &&
        a.x + a.width > b.x &&
        a.y < b.y + b.h &&
        a.y + a.height > b.y;
}

function update() {
    if (gameState !== "playing") return;

    player.vx = 0;

    if (keys["ArrowLeft"] || keys["KeyA"]) player.vx = -player.speed;
    if (keys["ArrowRight"] || keys["KeyD"]) player.vx = player.speed;

    if ((keys["Space"] || keys["ArrowUp"] || keys["KeyW"]) &&
        player.grounded) {
        player.vy = player.jumpPower;
        playSound("jump");
        player.grounded = false;
    }

    player.x += player.vx;

    for (const p of platforms) {
        if (player.x + player.width > p.x &&
            player.x < p.x + p.w &&
            player.y + player.height > p.y &&
            player.y < p.y + p.h) {
            if (player.vx > 0) player.x = p.x - player.width;
            if (player.vx < 0) player.x = p.x + p.w;
        }
    }

    player.vy += 0.55;
    player.y += player.vy;
    player.grounded = false;

    for (const p of platforms) {
        if (player.x + player.width > p.x &&
            player.x < p.x + p.w &&
            player.y + player.height >= p.y &&
            player.y + player.height <= p.y + p.h + 12 &&
            player.vy >= 0) {
            player.y = p.y - player.height;
            player.vy = 0;
            player.grounded = true;
        }
    }

    player.x = Math.max(0, Math.min(worldWidth - player.width, player.x));

    if (player.y > canvas.height + 100) loseLife();

    for (const h of hazards) {
        h.x += h.speed;
        if (h.x < h.min || h.x > h.max) h.speed *= -1;

        if (collide(player, h)) loseLife();
    }

    for (const part of parts) {
        if (!part.collected &&
            player.x < part.x + 18 &&
            player.x + player.width > part.x - 18 &&
            player.y < part.y + 18 &&
            player.y + player.height > part.y - 18) {
            part.collected = true;
            playSound("collect");
            score += 100;
            updateScore();
        }
    }

    const collected = parts.filter(p => p.collected).length;
    const requiredParts = Math.min(parts.length, 3 + level * 2);
    doorOpen = collected >= requiredParts;
   if (
    doorOpen &&
    player.x + player.width > worldWidth - 110 &&
    player.x < worldWidth &&
    player.y + player.height > 350
) 
{
    gameState = "won";
    playSound("win");

    const completionPanel = document.getElementById("completionPanel");

    completionPanel.style.display = "block";

document.getElementById("completionNextButton").style.display =
    level < 5 ? "inline-block" : "none";

document.getElementById("completedLevelText").textContent =
    level === 5
        ? "All 5 levels completed! You won!"
        : "Level " + level + " completed!";

    document.getElementById("completedScoreText").textContent =
        "Your Score: " + score;

    const collectedParts = parts.filter(p => p.collected).length;

    document.getElementById("completedPartsText").textContent =
        "Tech Parts: " + collectedParts + "/" + parts.length;

    document.getElementById("nextLevelButton").style.display = "none";

    if (level >= unlockedLevel && level < 5) {
    unlockedLevel = level + 1;
    localStorage.setItem("techRepairUnlockedLevel", unlockedLevel);
}

renderLevelGrid();
}

if (health <= 0) {
    gameState = "lost";

    document.getElementById("gameOverPanel").style.display = "block";

    document.getElementById("gameOverScore").textContent =
        "Final Score: " + score;

    document.getElementById("nextLevelButton").style.display = "none";
}
    cameraX = Math.max(0, Math.min(worldWidth - canvas.width, player.x - 300));

}

function loseLife() {
    playSound("hit");
    health = Math.max(0, health - 25);

    player.x = 70;
    player.y = 350;
    player.vx = 0;
    player.vy = 0;
    player.grounded = false;

    cameraX = 0;

if (health <= 0 && gameState !== "lost") {
    gameState = "lost";
    playSound("gameover");
}
    updateScore();
}


function drawBackground() {
    const themes = [
        { top: "#09182c", bottom: "#142e43", grid: "#1b4057", building: "#24465b" },
        { top: "#180d35", bottom: "#351b55", grid: "#573477", building: "#44245f" },
        { top: "#061f25", bottom: "#10434a", grid: "#17616a", building: "#14515a" },
        { top: "#301324", bottom: "#59263b", grid: "#843b54", building: "#682b43" },
        { top: "#101b3d", bottom: "#263c70", grid: "#3c5d9c", building: "#304b80" },
        { top: "#29200d", bottom: "#51401b", grid: "#80652b", building: "#68501d" },
        { top: "#092b28", bottom: "#155b4b", grid: "#24856a", building: "#1b6b55" },
        { top: "#260d3d", bottom: "#4d1c68", grid: "#74368f", building: "#5b2878" },
        { top: "#10252d", bottom: "#28505b", grid: "#397483", building: "#2c5e6b" },
        { top: "#260d12", bottom: "#591c27", grid: "#853344", building: "#692735" }
    ];

    const theme = themes[Math.floor((level - 1) / 5) % themes.length];

    const gradient = ctx.createLinearGradient(0, 0, 0, 500);
    gradient.addColorStop(0, theme.top);
    gradient.addColorStop(1, theme.bottom);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 800, 500);

    ctx.save();
    ctx.translate(-cameraX * 0.3, 0);

    for (let x = 0; x < worldWidth; x += 80) {
        ctx.fillStyle = theme.grid;
        ctx.fillRect(x, 100, 2, 350);
    }

    for (let x = 0; x < worldWidth; x += 180) {
        ctx.fillStyle = theme.building;
        ctx.fillRect(x, 130, 90, 45);

        ctx.fillStyle = theme.grid;
        ctx.fillRect(x + 12, 140, 8, 8);
        ctx.fillRect(x + 32, 140, 8, 8);
        ctx.fillRect(x + 52, 140, 8, 8);
    }

    ctx.restore();
}


function drawPlatforms() {
    for (const p of platforms) {
        const x = p.x - cameraX;

        ctx.fillStyle = "#173c51";
        ctx.fillRect(x, p.y, p.w, p.h);

        ctx.fillStyle = "#00d9ff";
        ctx.fillRect(x, p.y, p.w, 4);

        ctx.strokeStyle = "#24627b";
        ctx.strokeRect(x, p.y, p.w, p.h);
    }
}



function drawPlayer() {
    const x = player.x - cameraX;
    const y = player.y;

    const moving = Math.abs(player.vx) > 0;
    const jumping = !player.grounded;

    const time = Date.now();

    const frame = moving ? Math.sin(time / 75) : 0;
    const legSwing = moving && !jumping ? frame * 6 : 0;
    const armSwing = moving && !jumping ? frame * 5 : 0;

    const bounce = moving && !jumping
        ? Math.abs(Math.sin(time / 75)) * 3
        : 0;

    const bodyY = y + (jumping ? -2 : -bounce);

    // Character shadow
    ctx.save();
    ctx.globalAlpha = jumping ? 0.25 : 0.6;
    ctx.fillStyle = "#06101b";
    ctx.fillRect(x + 2, y + 40, 30, 5);
    ctx.restore();

    // Backpack
    ctx.fillStyle = "#ff9f32";
    ctx.fillRect(x - 5, bodyY + 14, 9, 20);

    // Legs
    ctx.fillStyle = "#246da3";

    if (jumping) {
        ctx.fillRect(x + 5, y + 29, 10, 11);
        ctx.fillRect(x + 20, y + 26, 10, 12);
    } else {
        ctx.fillRect(x + 5, bodyY + 27 + legSwing, 9, 14);
        ctx.fillRect(x + 20, bodyY + 27 - legSwing, 9, 14);
    }

    // Boots
    ctx.fillStyle = "#101c2c";
    ctx.fillRect(x + 3, bodyY + 38 + (jumping ? -2 : legSwing), 12, 5);
    ctx.fillRect(x + 19, bodyY + 38 + (jumping ? 0 : -legSwing), 12, 5);

    // Body
    ctx.fillStyle = "#00bde8";
    ctx.fillRect(x + 3, bodyY + 12, 27, 19);

    // CYBER CHEST GLOW
ctx.save();

const pulse = 18 + Math.sin(time / 120) * 8;

ctx.shadowBlur = pulse;
ctx.shadowColor = "#00ffff";

ctx.fillStyle = "#00ffff";
ctx.fillRect(x + 14, bodyY + 16, 12, 10);

ctx.fillStyle = "#ffffff";
ctx.fillRect(x + 17, bodyY + 18, 6, 6);

ctx.restore();
    // Arms
    ctx.fillStyle = "#f2c49b";

    if (jumping) {
        ctx.fillRect(x - 1, y + 7, 7, 13);
        ctx.fillRect(x + 27, y + 7, 7, 13);
    } else {
        ctx.fillRect(x - 2, bodyY + 17 + armSwing, 6, 13);
        ctx.fillRect(x + 29, bodyY + 17 - armSwing, 6, 13);
    }

    // Head
    ctx.fillStyle = "#f2c49b";
    ctx.fillRect(x + 7, bodyY, 19, 15);

    // Helmet
    ctx.fillStyle = "#d7e8f2";
    ctx.fillRect(x + 5, bodyY - 4, 23, 7);

    // Helmet visor
    ctx.fillStyle = "#102b49";
    ctx.fillRect(x + 17, bodyY + 5, 9, 5);
}



function drawParts() {
    for (const part of parts) {
        if (part.collected) continue;

        const x = part.x - cameraX;

        // Floating animation
        const floatY = Math.sin(Date.now() / 250 + part.x) * 5;
        const animatedY = part.y + floatY;

        // Pulsing glow
        const glow = 15 + Math.sin(Date.now() / 150) * 8;

        ctx.save();

        ctx.shadowBlur = glow;
        ctx.shadowColor = "#ffe66d";

        ctx.fillStyle = "#ffe66d";
        ctx.fillRect(x - 10, animatedY - 10, 20, 20);

        ctx.fillStyle = "#fff8c7";
        ctx.fillRect(x - 4, animatedY - 4, 8, 8);

        ctx.restore();
    }
}


function drawHazards() {
    for (let i = 0; i < hazards.length; i++) {
        const h = hazards[i];
        const x = h.x - cameraX;
        const type = (level + i) % 4;

        ctx.save();

        if (type === 0) {
            // Red energy block
            ctx.fillStyle = "#ff294f";
            ctx.fillRect(x, h.y, h.w, h.h);

            ctx.fillStyle = "#ff9a8a";
            ctx.fillRect(x + 8, h.y + 5, 10, 5);
            ctx.fillRect(x + 28, h.y + 5, 10, 5);

        } else if (type === 1) {
            // Electric spikes
            ctx.fillStyle = "#ffb52e";
            ctx.beginPath();
            ctx.moveTo(x, h.y + h.h);
            ctx.lineTo(x + h.w / 2, h.y);
            ctx.lineTo(x + h.w, h.y + h.h);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#fff0a0";
            ctx.fillRect(x + 19, h.y + 12, 7, 8);

        } else if (type === 2) {
            // Purple laser barrier
            ctx.fillStyle = "#a855f7";
            ctx.fillRect(x, h.y + 5, h.w, 15);

            ctx.fillStyle = "#e9b8ff";
            ctx.fillRect(x + 5, h.y + 9, h.w - 10, 5);

        } else {
            // Green cyber obstacle
            ctx.fillStyle = "#00d69a";
            ctx.fillRect(x, h.y, h.w, h.h);

            ctx.fillStyle = "#b5ffe8";
            ctx.fillRect(x + 6, h.y + 5, h.w - 12, 4);
            ctx.fillRect(x + 6, h.y + 15, h.w - 12, 4);
        }

        ctx.restore();
    }
}

function drawDoor() {
    const x = worldWidth - 90 - cameraX;

    ctx.fillStyle = doorOpen ? "#00ff99" : "#a52e46";
    ctx.fillRect(x, 350, 65, 100);

    ctx.fillStyle = "#071827";
    ctx.fillRect(x + 12, 365, 41, 85);

    ctx.fillStyle = "#ffe66d";
    ctx.beginPath();
    ctx.arc(x + 43, 405, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "white";
    ctx.font = "12px Arial";
    ctx.textAlign = "center";
    ctx.fillText(doorOpen ? "OPEN" : "LOCKED", x + 32, 340);
}
function drawCyberParticles() {
    const time = Date.now();

    for (let i = 0; i < 35; i++) {
        const x = (i * 97 + time * 0.025) % canvas.width;
        const y = (i * 53) % canvas.height +
                  Math.sin(time / 700 + i) * 12;

        ctx.save();
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = "#00d9ff";
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#00d9ff";

        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}
function drawWorld() {
    drawBackground();
    drawCyberParticles();

    ctx.save();
    drawPlatforms();
    drawParts();
    drawHazards();
    drawDoor();
    drawPlayer();
    ctx.restore();

    ctx.fillStyle = "#d9faff";
    ctx.font = "15px Arial";
    ctx.textAlign = "left";
    ctx.fillText("MOVE: A/D or ARROWS   JUMP: SPACE", 15, 25);

    const needed = Math.min(parts.length, 3 + level * 2);
    const collected = parts.filter(p => p.collected).length;

    ctx.fillStyle = "#ffe66d";
    ctx.fillText("COLLECT TECH PARTS: " + collected + "/" + needed, 15, 48);
}

function drawEndScreen() {
    ctx.fillStyle = "rgba(2, 9, 20, 0.85)";
    ctx.fillRect(0, 0, 800, 500);

    ctx.textAlign = "center";
    ctx.font = "bold 42px Arial";

    ctx.fillStyle = gameState === "won" ? "#00ff99" : "#ff526c";
    ctx.fillText(
        gameState === "won" ? "MISSION COMPLETE!" : "GAME OVER",
        400, 220
    );

    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.fillText("Final Score: " + score, 400, 270);

    ctx.font = "16px Arial";
    ctx.fillText("Use MAIN MENU to play again", 400, 315);

    const nextButton = document.getElementById("nextLevelButton");
if (gameState === "won" && level < 5) {
        nextButton.style.display = "inline-block";
    nextButton.textContent = "NEXT LEVEL";
} else {
    nextButton.style.display = "none";
}
}
function gameLoop() {
    if (gameState === "playing") {
        update();
        drawWorld();
    }

    else if (gameState === "paused") {
        drawWorld();

        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, 800, 500);

        ctx.fillStyle = "#00e5ff";
        ctx.font = "bold 45px Arial";
        ctx.textAlign = "center";
        ctx.fillText("PAUSED", 400, 250);
    }

    else if (gameState === "won" || gameState === "lost") {
        drawWorld();
        drawEndScreen();
        return;
    }

    animationId = requestAnimationFrame(gameLoop);
}

document.getElementById("completionNextButton").onclick = () => {
    if (level < 5) {
        startLevel(level + 1);
    }
};
document.getElementById("retryButton").onclick = () => {
    startLevel(level);
};

document.getElementById("gameOverMenuButton").onclick = () => {
    document.getElementById("menuButton").click();
};
function updateSoundButtons() {
    const text = soundEnabled ? "🔊 SOUND ON" : "🔇 SOUND OFF";

    document.getElementById("soundButton").textContent = text;
    document.getElementById("settingsSoundButton").textContent = text;
}

document.getElementById("soundButton").onclick = () => {
    soundEnabled = !soundEnabled;
    updateSoundButtons();
};

document.getElementById("settingsSoundButton").onclick = () => {
    soundEnabled = !soundEnabled;
    updateSoundButtons();
};
document.getElementById("easyButton").onclick = () => {
    difficulty = "easy";
    updateDifficultyButtons();
};

document.getElementById("mediumButton").onclick = () => {
    difficulty = "medium";
    updateDifficultyButtons();
};

document.getElementById("hardButton").onclick = () => {
    difficulty = "hard";
    updateDifficultyButtons();
};

function updateDifficultyButtons() {
    document.getElementById("easyButton").style.background =
        difficulty === "easy" ? "#00a8d6" : "#063b65";

    document.getElementById("mediumButton").style.background =
        difficulty === "medium" ? "#00a8d6" : "#063b65";

    document.getElementById("hardButton").style.background =
        difficulty === "hard" ? "#00a8d6" : "#063b65";

        document.getElementById("currentDifficultyText").textContent =
    "Difficulty: " + difficulty.toUpperCase();
}

updateDifficultyButtons();
// PAUSE MENU CONTROLS

document.getElementById("pauseButton").onclick = () => {
    if (gameState === "playing") {
        gameState = "paused";
        document.getElementById("pausePanel").style.display = "block";
    }
};

document.getElementById("resumeButton").onclick = () => {
    document.getElementById("pausePanel").style.display = "none";
    gameState = "playing";
};

document.getElementById("restartPauseButton").onclick = () => {
    document.getElementById("pausePanel").style.display = "none";
    startLevel(level);
};

document.getElementById("pauseSettingsButton").onclick = () => {
    document.getElementById("pausePanel").style.display = "none";
    showScreen(settingsPanel);
};

document.getElementById("pauseMenuButton").onclick = () => {
    document.getElementById("pausePanel").style.display = "none";
    showScreen(mainMenu);
};