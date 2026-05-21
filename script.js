const canvas = document.getElementById('frogCanvas');
const ctx = canvas.getContext('2d');

canvas.width = 800;
canvas.height = 400;

let score = 0;
let gameOver = false;
let gameSpeed = 5;
let obstacles = [];
let frameCount = 0;

// 🐸 Froggy (Player) Object
const frog = {
    x: 150,
    y: 300,
    radius: 18,
    vy: 0,
    gravity: 0.6,
    jumpForce: -13,
    isGrounded: true,
    draw: function() {
        ctx.fillStyle = '#4cc9f0'; // Cheeky Cheeks/Details
        // Body (Bright Green)
        ctx.fillStyle = '#38b000';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Eyes (Big Mario Style)
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(this.x + 8, this.y - 12, 6, 0, Math.PI * 2);
        ctx.arc(this.x - 4, this.y - 12, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(this.x + 9, this.y - 12, 3, 0, Math.PI * 2);
        ctx.arc(this.x - 3, this.y - 12, 3, 0, Math.PI * 2);
        ctx.fill();
    },
    update: function() {
        this.y += this.vy;
        if (this.y < 310) { // බිම නොවෙයි නම් ගුරුත්වාකර්ෂණය ක්‍රියාත්මක වේ
            this.vy += this.gravity;
            this.isGrounded = false;
        } else {
            this.y = 310;
            this.vy = 0;
            this.isGrounded = true;
        }
    },
    jump: function() {
        if (this.isGrounded) {
            this.vy = this.jumpForce;
        }
    }
};

// 🐍 Black Snake Object (පස්සෙන් එලවන නයා)
const snake = {
    x: 30,
    y: 305,
    draw: function() {
        ctx.fillStyle = '#1a1a1a'; // කළු පාට නයා
        // නයාගේ ඇඟ (Wavy effect එකක්)
        ctx.beginPath();
        ctx.ellipse(this.x, this.y + 10, 35, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // නයාගේ හිස
        ctx.beginPath();
        ctx.arc(this.x + 25, this.y, 10, 0, Math.PI * 2);
        ctx.fill();

        // රතු ඇස් 🔴
        ctx.fillStyle = '#ff0055';
        ctx.beginPath();
        ctx.arc(this.x + 28, this.y - 3, 2, 0, Math.PI * 2);
        ctx.fill();
    }
};

// 🍄 Colorful Obstacle Class
class Obstacle {
    constructor() {
        this.x = canvas.width + 50;
        this.y = 290;
        this.width = 25;
        this.height = 35;
        // පාට පාට බාධක සෑදීමට Random Colors
        const colors = ['#ff0055', '#ffbe0b', '#fb5607', '#9b5de5'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
    }
    update() {
        this.x -= gameSpeed;
    }
    draw() {
        // බාධකයේ කඳ
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(this.x + 5, this.y + 15, this.width - 10, this.height - 15);
        // බාධකයේ උඩ තොප්පිය (Colorful Mushroom Top)
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x + this.width/2, this.y + 15, this.width/2 + 3, Math.PI, 0, false);
        ctx.fill();
    }
}

// ⌨️ පැනීම පාලනය කිරීම (Spacebar හෝ Click)
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') frog.jump();
});
canvas.addEventListener('touchstart', () => frog.jump());
canvas.addEventListener('mousedown', () => frog.jump());

// 🌿 Ground and Sky Environment ඇඳීම
function drawEnvironment() {
    // Green Grass Ground
    ctx.fillStyle = '#70e000'; // Light Green
    ctx.fillRect(0, 325, canvas.width, 75);
    ctx.fillStyle = '#38b000'; // Dark Green Stripes
    for(let i=0; i<canvas.width; i+=40) {
        ctx.fillRect(i, 325, 20, 75);
    }
}

// 🎮 Game Loop
function animate() {
    if (gameOver) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawEnvironment();
    
    // Objects update
    frog.update();
    frog.draw();
    snake.draw();

    frameCount++;
    if (frameCount % 90 === 0) { // කාලයෙන් කාලයට බාධක දැමීම
        obstacles.push(new Obstacle());
    }

    // බාධක හැසිරවීම
    for (let i = obstacles.length - 1; i >= 0; i--) {
        obstacles[i].update();
        obstacles[i].draw();

        // 💥 Collision Detection (ගෙම්බා බාධකයේ හැප්පුණොත්)
        if (
            frog.x + frog.radius > obstacles[i].x &&
            frog.x - frog.radius < obstacles[i].x + obstacles[i].width &&
            frog.y + frog.radius > obstacles[i].y
        ) {
            // නයා ඇවිත් ගෙම්බාව අල්ලගන්නා Effect එක
            snake.x = frog.x - 25;
            gameOver = true;
            document.getElementById('gameOverScreen').classList.remove('hidden');
        }

        // සාර්ථකව මඟහැරියොත් ලකුණු ලැබීම
        if (obstacles[i].x + obstacles[i].width < frog.x && !obstacles[i].passed) {
            score++;
            obstacles[i].passed = true;
            document.getElementById('score').textContent = score;
            if (score % 5 === 0) gameSpeed += 0.7; // Speed එක වැඩි වීම
        }

        if (obstacles[i].x < -50) obstacles.splice(i, 1);
    }

    requestAnimationFrame(animate);
}

// Restart Game
document.getElementById('jumpAgainBtn').addEventListener('click', () => {
    score = 0;
    gameSpeed = 5;
    obstacles = [];
    gameOver = false;
    snake.x = 30;
    frog.y = 300;
    document.getElementById('score').textContent = score;
    document.getElementById('gameOverScreen').classList.add('hidden');
    animate();
});

animate();