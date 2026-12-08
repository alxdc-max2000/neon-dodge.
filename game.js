
// =================================
// NEON DODGE - MOTOR DEL VIDEOJUEGO
// =================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const message = document.getElementById("message");
const startButton = document.getElementById("startButton");

const leftButton = document.getElementById("leftButton");
const rightButton = document.getElementById("rightButton");

// CONFIGURACION DEL JUGADOR
const player = {
    x: 156,
    y: 440,
    width: 38,
    height: 38,
    speed: 5
};

// VARIABLES DEL JUEGO
let obstacles = [];
let score = 0;
let running = false;
let gameOver = false;
let lastTime = 0;
let spawnTimer = 0;
let spawnInterval = 1100;
let animationId = null;

let moveLeft = false;
let moveRight = false;

// INICIAR PARTIDA
function startGame() {
    cancelAnimationFrame(animationId);

    player.x = 156;
    obstacles = [];
    score = 0;
    spawnTimer = 0;
    spawnInterval = 1100;
    lastTime = 0;

    moveLeft = false;
    moveRight = false;

    scoreDisplay.textContent = score;

    message.style.display = "none";

    running = true;
    gameOver = false;

    animationId = requestAnimationFrame(gameLoop);
}

// CREAR OBSTACULOS
function createObstacle() {
    const size = 30 + Math.random() * 25;

    obstacles.push({
        x: Math.random() * (canvas.width - size),
        y: -size,
        width: size,
        height: size,
        speed: 2.5 + Math.random() * 2 + score * 0.025
    });
}

// DIBUJAR JUGADOR
function drawPlayer() {
    ctx.save();

    ctx.shadowColor = "#00eaff";
    ctx.shadowBlur = 20;

    ctx.fillStyle = "#00eaff";

    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );

    ctx.restore();
}

// DIBUJAR OBSTACULOS
function drawObstacles() {
    obstacles.forEach(obstacle => {
        ctx.save();

        ctx.shadowColor = "#ff00ff";
        ctx.shadowBlur = 15;

        ctx.fillStyle = "#a000ff";

        ctx.fillRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height
        );

        ctx.restore();
    });
}

// MOVER JUGADOR
function updatePlayer() {
    if (moveLeft) {
        player.x -= player.speed;
    }

    if (moveRight) {
        player.x += player.speed;
    }

    if (player.x < 0) {
        player.x = 0;
    }

    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
    }
}

// ACTUALIZAR OBSTACULOS
function updateObstacles(deltaTime) {
    spawnTimer += deltaTime;

    if (spawnTimer >= spawnInterval) {
        createObstacle();
        spawnTimer = 0;

        spawnInterval = Math.max(
            350,
            1100 - score * 8
        );
    }

    obstacles.forEach(obstacle => {
        obstacle.y += obstacle.speed * deltaTime / 16.67;
    });

    obstacles = obstacles.filter(obstacle => {
        if (obstacle.y > canvas.height) {
            score++;
            scoreDisplay.textContent = score;
            return false;
        }

        return true;
    });
}

// DETECTAR COLISIONES
function checkCollision() {
    for (const obstacle of obstacles) {
        const collision =
            player.x < obstacle.x + obstacle.width &&
            player.x + player.width > obstacle.x &&
            player.y < obstacle.y + obstacle.height &&
            player.y + player.height > obstacle.y;

        if (collision) {
            endGame();
            return;
        }
    }
}

// PANTALLA DEL JUEGO
function drawGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawPlayer();
    drawObstacles();
}

// BUCLE PRINCIPAL
function gameLoop(timestamp) {
    if (!running) return;

    const deltaTime = lastTime
        ? Math.min(timestamp - lastTime, 50)
        : 16.67;

    lastTime = timestamp;

    updatePlayer();
    updateObstacles(deltaTime);
    checkCollision();
    drawGame();

    if (running) {
        animationId = requestAnimationFrame(gameLoop);
    }
}

// FINALIZAR PARTIDA
function endGame() {
    running = false;
    gameOver = true;

    moveLeft = false;
    moveRight = false;

    cancelAnimationFrame(animationId);

    message.style.display = "block";

    message.innerHTML = `
        <h2>GAME OVER</h2>
        <p>Tu puntuación: ${score}</p>
        <button id="startButton">VOLVER A JUGAR</button>
    `;

    document.getElementById("startButton")
        .addEventListener("click", startGame);
}

// BOTON DE INICIO
startButton.addEventListener("click", startGame);

// CONTROLES TACTILES
function setupControl(button, direction) {
    button.addEventListener("pointerdown", event => {
        event.preventDefault();

        if (direction === "left") {
            moveLeft = true;
        } else {
            moveRight = true;
        }
    });

    function release() {
        if (direction === "left") {
            moveLeft = false;
        } else {
            moveRight = false;
        }
    }

    button.addEventListener("pointerup", release);
    button.addEventListener("pointerleave", release);
    button.addEventListener("pointercancel", release);
}

setupControl(leftButton, "left");
setupControl(rightButton, "right");

// CONTROLES DEL TECLADO
document.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") {
        moveLeft = true;
    }

    if (event.key === "ArrowRight") {
        moveRight = true;
    }
});

document.addEventListener("keyup", event => {
    if (event.key === "ArrowLeft") {
        moveLeft = false;
    }

    if (event.key === "ArrowRight") {
        moveRight = false;
    }
});

// DIBUJO INICIAL
drawGame();
Crear archivo HTML.