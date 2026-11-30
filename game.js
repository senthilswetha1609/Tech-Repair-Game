
const mainMenu = document.getElementById("mainMenu");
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
let level = 1;
let cameraX = 0;
let gameState = "menu";
let animationId = null;
let doorOpen = false;

const worldWidth = 1800;

function showScreen(screen) {
    mainMenu.style.display = "none";
    levelMenu.style.display = "none";
    gameScreen.style.display = "none";
    screen.style.display = "block";
}

document.getElementById("playButton").onclick = () => {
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

pauseButton.addEventListener("click", function () {
    if (gameState === "playing") {
        gameState = "paused";
        pauseButton.textContent = "RESUME";
    } else if (gameState === "paused") {
        gameState = "playing";
        pauseButton.textContent = "PAUSE";
    }
});
document.getElementById("level1Button").onclick = () => startLevel(1);
document.getElementById("level2Button").onclick = () => startLevel(2);
document.getElementById("level3Button").onclick = () => startLevel(3);
document.getElementById("level4Button").onclick = () => startLevel(4);
document.getElementById("level5Button").onclick = () => startLevel(5);
document.getElementById("nextLevelButton").onclick = () => {
    if (level < 5) {
        startLevel(level + 1);
    } else {
        showScreen(levelMenu);
    }
};
window.addEventListener("keydown", event => {
    keys[event.code] = true;

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)) {
        event.preventDefault();
    }
});

window.addEventListener("keyup", event => {
    keys[event.code] = false;
});


function startLevel(selectedLevel) {
    cancelAnimationFrame(animationId);

    level = selectedLevel;
    score = 0;
    lives = 3;
    health = 100;
    cameraX = 0;
    doorOpen = false;
    gameState = "playing";
    document.getElementById("nextLevelButton").style.display = "none";

    player = {
        x: 70,
        y: 350,
        width: 32,
        height: 42,
        vx: 0,
        vy: 0,
       speed: 8,
        jumpPower: -12,
        grounded: false
    };

    if (level === 3) {
    // LEVEL 3 - CYBER CITY
    platforms = [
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
    ];
} else {
    // OTHER LEVELS
    platforms = [
        { x: 0, y: 450, w: 400, h: 50 },
        { x: 460, y: 450, w: 300, h: 50 },
        { x: 820, y: 450, w: 330, h: 50 },
        { x: 1210, y: 450, w: 590, h: 50 },
        { x: 220, y: 350, w: 130, h: 18 },
        { x: 540, y: 340, w: 150, h: 18 },
        { x: 900, y: 350, w: 150, h: 18 },
        { x: 1300, y: 330, w: 160, h: 18 }
    ];
}
 if (level === 3) {
    // LEVEL 3 - CYBER CITY
    parts = [
        { x: 235, y: 325, collected: false },
        { x: 450, y: 265, collected: false },
        { x: 710, y: 315, collected: false },
        { x: 965, y: 255, collected: false },
        { x: 1230, y: 310, collected: false },
        { x: 1475, y: 250, collected: false }
    ];
} else {
    parts = [
        { x: 245, y: 315, collected: false },
        { x: 315, y: 315, collected: false },
        { x: 565, y: 305, collected: false },
        { x: 655, y: 305, collected: false },
        { x: 925, y: 315, collected: false },
        { x: 1020, y: 315, collected: false },
        { x: 1330, y: 295, collected: false },
        { x: 1430, y: 295, collected: false }
    ];
}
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
} else if (level === 4) {
    hazards = [
        { x: 390, y: 425, w: 45, h: 25, min: 380, max: 450, speed: 5 },
        { x: 760, y: 425, w: 45, h: 25, min: 760, max: 810, speed: 5 },
        { x: 1150, y: 425, w: 45, h: 25, min: 1150, max: 1200, speed: 5.5 },
        { x: 1450, y: 425, w: 45, h: 25, min: 1430, max: 1510, speed: 5.5 }
    ];
} else {
    hazards = [
        { x: 390, y: 425, w: 45, h: 25, min: 380, max: 450, speed: 6 },
        { x: 760, y: 425, w: 45, h: 25, min: 760, max: 810, speed: 6 },
        { x: 1150, y: 425, w: 45, h: 25, min: 1150, max: 1200, speed: 6 },
        { x: 1450, y: 425, w: 45, h: 25, min: 1430, max: 1510, speed: 6 }
    ];
}
    
const levelNames = {
    1: "TECH REPAIR // BEGINNER",
    2: "TECH REPAIR // ADVANCED",
    3: "TECH REPAIR // CYBER CITY",
    4: "TECH REPAIR // MACHINE FACTORY",
    5: "TECH REPAIR // FINAL MISSION"
};

levelTitle.textContent = levelNames[level];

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
            score += 100;
            updateScore();
        }
    }

    const collected = parts.filter(p => p.collected).length;
    const requiredParts = level === 1 ? 3 : level === 2 ? 5 : level === 3 ? 6 : level === 4 ? 7 : 8;    doorOpen = collected >= requiredParts;

   if (
    doorOpen &&
    player.x + player.width > 1690 &&
    player.x < 1800 &&
    player.y + player.height > 350
) {
    gameState = "won";
}

    cameraX = Math.max(0, Math.min(worldWidth - canvas.width, player.x - 300));
}

function loseLife() {
    health = Math.max(0, health - 25);

    player.x = 70;
    player.y = 350;
    player.vx = 0;
    player.vy = 0;
    player.grounded = false;

    cameraX = 0;

  if (health <= 0) {
    gameState = "lost";
}
    updateScore();
}

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, 500);
    gradient.addColorStop(0, "#09182c");
    gradient.addColorStop(1, "#142e43");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 800, 500);

    ctx.save();
    ctx.translate(-cameraX * 0.3, 0);

    for (let x = 0; x < worldWidth; x += 80) {
        ctx.fillStyle = "#1b4057";
        ctx.fillRect(x, 100, 2, 350);
    }

    ctx.fillStyle = "#24465b";
    for (let x = 0; x < worldWidth; x += 180) {
        ctx.fillRect(x, 130, 90, 45);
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

    const frame = moving ? Math.sin(Date.now() / 75) : 0;
    const legSwing = moving ? frame * 6 : 0;
    const armSwing = moving ? frame * 4 : 0;

    // Character shadow
    ctx.fillStyle = "#06101b";
    ctx.fillRect(x + 2, y + 40, 30, 5);

    // Backpack
    ctx.fillStyle = "#ff9f32";
    ctx.fillRect(x - 5, y + 14, 9, 20);

    // Legs
    ctx.fillStyle = "#246da3";

    if (jumping) {
        ctx.fillRect(x + 5, y + 29, 10, 11);
        ctx.fillRect(x + 20, y + 26, 10, 12);
    } else {
        ctx.fillRect(x + 5, y + 27 + legSwing, 9, 14);
        ctx.fillRect(x + 20, y + 27 - legSwing, 9, 14);
    }

    // Boots
    ctx.fillStyle = "#101c2c";
    ctx.fillRect(x + 3, y + 38 + (jumping ? -2 : legSwing), 12, 5);
    ctx.fillRect(x + 19, y + 38 + (jumping ? 0 : -legSwing), 12, 5);

    // Body
    ctx.fillStyle = "#00bde8";
    ctx.fillRect(x + 3, y + 12, 27, 19);

    // Chest light
    ctx.fillStyle = "#d9ffff";
    ctx.fillRect(x + 17, y + 19, 6, 5);

    // Arms
    ctx.fillStyle = "#f2c49b";

    if (jumping) {
        ctx.fillRect(x - 1, y + 7, 7, 13);
        ctx.fillRect(x + 27, y + 7, 7, 13);
    } else {
        ctx.fillRect(x - 2, y + 17 + armSwing, 6, 13);
        ctx.fillRect(x + 29, y + 17 - armSwing, 6, 13);
    }

    // Head
    ctx.fillStyle = "#f2c49b";
    ctx.fillRect(x + 7, y, 19, 15);

    // Helmet
    ctx.fillStyle = "#d7e8f2";
    ctx.fillRect(x + 5, y - 4, 23, 7);

    // Helmet visor
    ctx.fillStyle = "#102b49";
    ctx.fillRect(x + 17, y + 5, 9, 5);
}


function drawParts() {
    for (const part of parts) {
        if (part.collected) continue;

        const x = part.x - cameraX;

        ctx.save();
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#ffe66d";

        ctx.fillStyle = "#ffe66d";
        ctx.fillRect(x - 10, part.y - 10, 20, 20);

        ctx.fillStyle = "#fff8c7";
        ctx.fillRect(x - 4, part.y - 4, 8, 8);

        ctx.restore();
    }
}

function drawHazards() {
    for (const h of hazards) {
        const x = h.x - cameraX;

        ctx.fillStyle = "#ff435e";
        ctx.fillRect(x, h.y, h.w, h.h);

        ctx.fillStyle = "#ff9a8a";
        ctx.fillRect(x + 8, h.y + 5, 10, 5);
        ctx.fillRect(x + 28, h.y + 5, 10, 5);
    }
}

function drawDoor() {
    const x = 1710 - cameraX;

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

function drawWorld() {
    drawBackground();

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

    const needed = level === 1 ? 3 : level === 2 ? 5 : level === 3 ? 6 : level === 4 ? 7 : 8;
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
