//Савченко Максим
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

let physics = {
    mu: 0.3,
    N: 100,
    F: 50,
    state: 'rest',
    position: 100,
    velocity: 0,
    acceleration: 0,
    running: false,
    mass: 10
};

function resizeCanvas() {
    const container = canvas.parentElement;
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    drawScene();
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const muSlider = document.getElementById('muSlider');
const nSlider = document.getElementById('nSlider');
const fSlider = document.getElementById('fSlider');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const status = document.getElementById('status');

function updateParams() {
    physics.mu = parseFloat(muSlider.value);
    physics.N = parseInt(nSlider.value);
    physics.F = parseInt(fSlider.value);
    
    document.getElementById('muValue').textContent = physics.mu.toFixed(2);
    document.getElementById('nValue').textContent = physics.N + ' Н';
    document.getElementById('fValue').textContent = physics.F + ' Н';
    
    document.getElementById('displayMu').textContent = physics.mu.toFixed(2);
    document.getElementById('displayN').textContent = physics.N + ' Н';
    document.getElementById('displayF').textContent = Math.round(physics.mu * physics.N) + ' Н';
    
    const maxFriction = physics.mu * physics.N;
    if (physics.F <= maxFriction) {
        status.textContent = 'Покой';
        status.style.background = 'rgba(0, 212, 255, 0.2)';
        status.style.borderColor = 'rgba(0, 212, 255, 0.3)';
    } else {
        status.textContent = 'Готов к движению';
        status.style.background = 'rgba(255, 193, 7, 0.2)';
        status.style.borderColor = 'rgba(255, 193, 7, 0.3)';
    }
    
    drawScene();
}

function drawScene() {
    const width = canvas.width;
    const height = canvas.height;
    const surfaceY = height * 0.7;
    const blockWidth = Math.min(80, width * 0.15);
    const blockHeight = blockWidth * 0.6;
    const blockX = physics.position;
    const blockY = surfaceY - blockHeight;
    
    ctx.clearRect(0, 0, width, height);
    
    const bgGradient = ctx.createLinearGradient(0, 0, width, height);
    bgGradient.addColorStop(0, 'rgba(10, 20, 40, 0.8)');
    bgGradient.addColorStop(1, 'rgba(5, 15, 30, 0.8)');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);
    
    ctx.fillStyle = 'rgba(40, 50, 70, 0.8)';
    ctx.fillRect(0, surfaceY, width, height - surfaceY);
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i < width; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, surfaceY);
        ctx.lineTo(i, surfaceY + 10);
        ctx.stroke();
    }
    
    const shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.fillStyle = shadowColor;
    ctx.beginPath();
    ctx.ellipse(
        blockX + blockWidth/2, 
        blockY + blockHeight + 3, 
        blockWidth/2 + 5, 
        blockHeight/4, 
        0, 0, Math.PI * 2
    );
    ctx.fill();
    
    const blockGradient = ctx.createLinearGradient(blockX, blockY, blockX, blockY + blockHeight);
    blockGradient.addColorStop(0, '#4da6ff');
    blockGradient.addColorStop(0.5, '#0088ff');
    blockGradient.addColorStop(1, '#0066cc');
    ctx.fillStyle = blockGradient;
    
    const cornerRadius = 5;
    ctx.beginPath();
    ctx.moveTo(blockX + cornerRadius, blockY);
    ctx.lineTo(blockX + blockWidth - cornerRadius, blockY);
    ctx.quadraticCurveTo(blockX + blockWidth, blockY, blockX + blockWidth, blockY + cornerRadius);
    ctx.lineTo(blockX + blockWidth, blockY + blockHeight - cornerRadius);
    ctx.quadraticCurveTo(blockX + blockWidth, blockY + blockHeight, blockX + blockWidth - cornerRadius, blockY + blockHeight);
    ctx.lineTo(blockX + cornerRadius, blockY + blockHeight);
    ctx.quadraticCurveTo(blockX, blockY + blockHeight, blockX, blockY + blockHeight - cornerRadius);
    ctx.lineTo(blockX, blockY + cornerRadius);
    ctx.quadraticCurveTo(blockX, blockY, blockX + cornerRadius, blockY);
    ctx.closePath();
    ctx.fill();
    
    ctx.strokeStyle = '#0066cc';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.font = `bold ${Math.min(16, blockWidth/5)}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('m', blockX + blockWidth/2, blockY + blockHeight/2);
    
    const highlightGradient = ctx.createLinearGradient(blockX, blockY, blockX + blockWidth, blockY);
    highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
    highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = highlightGradient;
    ctx.fillRect(blockX, blockY, blockWidth, blockHeight/8);
    
    const maxFriction = physics.mu * physics.N;
    
    if (!physics.running || physics.state === 'rest') {
        if (physics.F > 0) {
            drawArrow(
                blockX - 10, blockY + blockHeight/2,
                blockX - 10 - physics.F * 0.4, blockY + blockHeight/2,
                '#00ff88', 'F'
            );
        }
        
        const frictionForce = Math.min(physics.F, maxFriction);
        if (frictionForce > 0) {
            drawArrow(
                blockX + blockWidth + 10, blockY + blockHeight/2,
                blockX + blockWidth + 10 + frictionForce * 0.4, blockY + blockHeight/2,
                '#ff4444', 'Fтр'
            );
        }
    } else {
        for (let i = 0; i < 3; i++) {
            const trailX = blockX - 15 - i * 15;
            if (trailX > 15) {
                ctx.beginPath();
                ctx.arc(trailX, surfaceY - 5, 2 - i * 0.5, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(0, 212, 255, ${0.6 - i * 0.2})`;
                ctx.fill();
            }
        }
        
        ctx.fillStyle = '#00ff88';
        ctx.font = '12px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`Скорость: ${physics.velocity.toFixed(1)} м/с`, 10, 20);
    }
}

function drawArrow(x1, y1, x2, y2, color, label) {
    const headLength = 8;
    const angle = Math.atan2(y2 - y1, x2 - x1);
    
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - headLength * Math.cos(angle - Math.PI/6), y2 - headLength * Math.sin(angle - Math.PI/6));
    ctx.lineTo(x2 - headLength * Math.cos(angle + Math.PI/6), y2 - headLength * Math.sin(angle + Math.PI/6));
    ctx.closePath();
    ctx.fill();
    
    ctx.fillStyle = color;
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(label, (x1 + x2)/2, y1 - 10);
}

let animationId = null;
let lastTime = 0;

function animate(currentTime) {
    if (!lastTime) lastTime = currentTime;
    const deltaTime = (currentTime - lastTime) / 1000;
    lastTime = currentTime;
    
    if (physics.running) {
        const maxFriction = physics.mu * physics.N;
        
        if (physics.state === 'rest') {
            if (physics.F > maxFriction) {
                physics.state = 'moving';
                status.textContent = 'Движение';
                status.style.background = 'rgba(0, 255, 136, 0.2)';
                status.style.borderColor = 'rgba(0, 255, 136, 0.3)';
            }
        } else {
            physics.acceleration = (physics.F - maxFriction) / physics.mass;
            physics.velocity += physics.acceleration * deltaTime * 30;
            physics.position += physics.velocity * deltaTime * 30;
            
            if (physics.position > canvas.width - 100) {
                physics.position = canvas.width - 100;
                physics.velocity = Math.min(physics.velocity, 0);
            }
            
            if (physics.position < 30) {
                physics.position = 30;
                physics.velocity = Math.max(physics.velocity, 0);
            }
            
            if (Math.abs(physics.velocity) < 0.5 && physics.F <= maxFriction) {
                physics.state = 'rest';
                physics.velocity = 0;
                physics.acceleration = 0;
                status.textContent = 'Покой';
                status.style.background = 'rgba(0, 212, 255, 0.2)';
                status.style.borderColor = 'rgba(0, 212, 255, 0.3)';
            }
        }
        
        drawScene();
    }
    
    animationId = requestAnimationFrame(animate);
}

muSlider.addEventListener('input', () => {
    if (physics.running) {
        physics.running = false;
        startBtn.disabled = false;
        pauseBtn.disabled = true;
    }
    updateParams();
});

nSlider.addEventListener('input', () => {
    if (physics.running) {
        physics.running = false;
        startBtn.disabled = false;
        pauseBtn.disabled = true;
    }
    updateParams();
});

fSlider.addEventListener('input', () => {
    if (physics.running) {
        physics.running = false;
        startBtn.disabled = false;
        pauseBtn.disabled = true;
    }
    updateParams();
});

startBtn.addEventListener('click', () => {
    physics.running = true;
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    
    if (!animationId) {
        lastTime = 0;
        animationId = requestAnimationFrame(animate);
    }
});

pauseBtn.addEventListener('click', () => {
    physics.running = false;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    drawScene();
});

resetBtn.addEventListener('click', () => {
    physics.running = false;
    physics.position = 100;
    physics.velocity = 0;
    physics.acceleration = 0;
    physics.state = 'rest';
    
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    
    updateParams();
});

updateParams();