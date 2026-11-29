const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Game background
ctx.fillStyle = "#1c263b";
ctx.fillRect(0, 0, canvas.width, canvas.height);

// Game title
ctx.fillStyle = "#00e5ff";
ctx.font = "28px Arial";
ctx.textAlign = "center";
ctx.fillText("MACHINE CONTROL PANEL", 400, 60);
// Draw machine components
function drawComponent(x, y, label) {
    ctx.fillStyle = "#263b59";
    ctx.fillRect(x, y, 140, 80);

    ctx.strokeStyle = "#00e5ff";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, 140, 80);

    ctx.fillStyle = "white";
    ctx.font = "18px Arial";
    ctx.textAlign = "center";
    ctx.fillText(label, x + 70, y + 45);
}

// Add three components
drawComponent(100, 180, "BATTERY");
drawComponent(330, 180, "CIRCUIT");
drawComponent(560, 180, "POWER");
// Draw broken connecting wires
ctx.strokeStyle = "#ff5252";
ctx.lineWidth = 4;

// Wire between battery and circuit
ctx.beginPath();
ctx.moveTo(240, 220);
ctx.lineTo(285, 220);
ctx.stroke();

ctx.beginPath();
ctx.moveTo(305, 220);
ctx.lineTo(330, 220);
ctx.stroke();

// Wire between circuit and power
ctx.beginPath();
ctx.moveTo(470, 220);
ctx.lineTo(515, 220);
ctx.stroke();

ctx.beginPath();
ctx.moveTo(535, 220);
ctx.lineTo(560, 220);
ctx.stroke();
// Repair instructions
ctx.fillStyle = "#ff5252";
ctx.font = "18px Arial";
ctx.textAlign = "center";
ctx.fillText("BROKEN CONNECTIONS!", 400, 320);

ctx.fillStyle = "#ffffff";
ctx.font = "15px Arial";
ctx.fillText("Reconnect the wires to restore power", 400, 350);
// Track repaired connections
let repaired = [false, false];

canvas.addEventListener("click", function(event) {
    const rect = canvas.getBoundingClientRect();

    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);

    if (y >= 200 && y <= 240) {

        if (x >= 285 && x <= 305) {
            repaired[0] = true;
        }

        if (x >= 515 && x <= 535) {
            repaired[1] = true;
        }
    }

    // Draw repaired wires
    document.getElementById("score").textContent =
    "Score: " + repaired.filter(Boolean).length * 10;
    ctx.strokeStyle = "#00ff88";
    ctx.lineWidth = 4;

    if (repaired[0]) {
        ctx.beginPath();
        ctx.moveTo(285, 220);
        ctx.lineTo(305, 220);
        ctx.stroke();
    }

    if (repaired[1]) {
        ctx.beginPath();
        ctx.moveTo(515, 220);
        ctx.lineTo(535, 220);
        ctx.stroke();
    }

    // Update repair message
    ctx.fillStyle = "#1c263b";
    ctx.fillRect(150, 295, 500, 75);

    ctx.textAlign = "center";
    ctx.font = "18px Arial";

    if (repaired[0] && repaired[1]) {
        ctx.fillStyle = "#00ff88";
        ctx.fillText("POWER RESTORED!", 400, 325);
    } else {
        ctx.fillStyle = "white";
        ctx.fillText(
            "Connections repaired: " + repaired.filter(Boolean).length + "/2",
            400, 325
        );
    }
});
const restartButton = document.getElementById("restartButton");

restartButton.addEventListener("click", function() {
    location.reload();
});
// Level 2 moving obstacle
let obstacleX = 100;
let obstacleSpeed = 2;

function drawObstacle() {
    ctx.fillStyle = "#ff9800";
    ctx.fillRect(obstacleX, 400, 60, 20);

    obstacleX += obstacleSpeed;

    if (obstacleX > 640 || obstacleX < 100) {
        obstacleSpeed = -obstacleSpeed;
    }
if (obstacleX >= 350 && obstacleX <= 410) {
    ctx.fillStyle = "#ff5252";
    ctx.font = "18px Arial";
    ctx.textAlign = "center";
    ctx.fillText("WARNING! OBSTACLE AHEAD", 400, 470);
}
   
    requestAnimationFrame(drawObstacle);
}

drawObstacle();