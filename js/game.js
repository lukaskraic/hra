class Game {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.width = 1280;
        this.height = 720;
        this.scale = 1;

        this.state = 'menu'; // menu, playing, paused, gameover, victory
        this.currentLevel = 1;
        this.maxUnlockedLevel = 1;

        this.player = null;
        this.platforms = [];
        this.enemies = [];
        this.coins = [];
        this.powerups = [];
        this.particles = [];
        this.diamond = null;
        this.diamondCollected = false;

        this.score = 0;
        this.coinCount = 0;
        this.lives = 3;

        this.cameraX = 0;
        this.levelWidth = 0;

        this.keys = {
            left: false,
            right: false,
            jump: false
        };

        this.lastTime = 0;
        this.deltaTime = 0;

        this.isMobile = false;
        this.joystickActive = false;
        this.joystickX = 0;

        this.backgrounds = [];
        this.levelTheme = null;
    }

    init() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        this.loadProgress();
        this.resize();
        window.addEventListener('resize', () => this.resize());

        this.setupInputs();
        this.checkMobile();

        this.ui = new UI(this);
        this.ui.init();

        this.gameLoop(0);
    }

    resize() {
        const container = document.getElementById('game-container');
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;

        const aspectRatio = this.width / this.height;
        let newWidth, newHeight;

        if (containerWidth / containerHeight > aspectRatio) {
            newHeight = containerHeight;
            newWidth = newHeight * aspectRatio;
        } else {
            newWidth = containerWidth;
            newHeight = newWidth / aspectRatio;
        }

        this.canvas.width = this.width;
        this.canvas.height = this.height;
        this.canvas.style.width = newWidth + 'px';
        this.canvas.style.height = newHeight + 'px';

        this.scale = newWidth / this.width;
    }

    checkMobile() {
        this.isMobile = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        if (this.isMobile && window.innerWidth < 1024) {
            document.getElementById('mobile-controls').classList.remove('hidden');
        }
    }

    setupInputs() {
        // Keyboard
        document.addEventListener('keydown', (e) => {
            if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = true;
            if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = true;
            if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
                e.preventDefault();
                this.keys.jump = true;
            }
            if (e.code === 'Escape') this.togglePause();
        });

        document.addEventListener('keyup', (e) => {
            if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = false;
            if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = false;
            if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') this.keys.jump = false;
        });

        // Mobile joystick
        const joystickArea = document.getElementById('joystick-area');
        const joystickStick = document.getElementById('joystick-stick');

        const handleJoystick = (e) => {
            if (!this.joystickActive) return;
            e.preventDefault();

            const touch = e.touches ? e.touches[0] : e;
            const rect = joystickArea.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;

            let deltaX = touch.clientX - centerX;
            deltaX = Math.max(-50, Math.min(50, deltaX));

            joystickStick.style.transform = `translateX(${deltaX}px)`;

            this.keys.left = deltaX < -15;
            this.keys.right = deltaX > 15;
        };

        joystickArea.addEventListener('touchstart', (e) => {
            this.joystickActive = true;
            handleJoystick(e);
        });

        joystickArea.addEventListener('touchmove', handleJoystick);

        joystickArea.addEventListener('touchend', () => {
            this.joystickActive = false;
            joystickStick.style.transform = 'translateX(0)';
            this.keys.left = false;
            this.keys.right = false;
        });

        // Mobile jump
        const jumpBtn = document.getElementById('jump-btn');
        jumpBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.keys.jump = true;
        });
        jumpBtn.addEventListener('touchend', () => {
            this.keys.jump = false;
        });
    }

    togglePause() {
        if (this.state === 'playing') {
            this.state = 'paused';
            document.getElementById('pause-menu').classList.remove('hidden');
        } else if (this.state === 'paused') {
            this.state = 'playing';
            document.getElementById('pause-menu').classList.add('hidden');
        }
    }

    startGame(level = 1) {
        this.currentLevel = level;
        this.lives = 3;
        this.coinCount = 0;
        this.score = 0;
        this.diamondCollected = false;

        this.loadLevel(level);

        this.state = 'playing';
        document.getElementById('main-menu').classList.add('hidden');
        document.getElementById('level-select').classList.add('hidden');
        document.getElementById('hud').classList.remove('hidden');

        if (this.isMobile && window.innerWidth < 1024) {
            document.getElementById('mobile-controls').classList.remove('hidden');
        }
    }

    loadLevel(levelNum) {
        const levelData = LEVELS[levelNum - 1];
        if (!levelData) return;

        this.levelTheme = levelData.theme;
        this.levelWidth = levelData.width;
        this.cameraX = 0;

        // Create player
        this.player = new Player(levelData.playerStart.x, levelData.playerStart.y, this);

        // Create platforms
        this.platforms = levelData.platforms.map(p => ({
            x: p.x,
            y: p.y,
            width: p.width,
            height: p.height,
            type: p.type || 'normal',
            moving: p.moving || false,
            moveRange: p.moveRange || 0,
            moveSpeed: p.moveSpeed || 0,
            startX: p.x,
            startY: p.y,
            direction: 1,
            crumbling: p.crumbling || false,
            crumbleTime: 0,
            visible: true
        }));

        // Create enemies
        this.enemies = levelData.enemies.map(e => createEnemy(e.type, e.x, e.y, e, this));

        // Create coins
        this.coins = levelData.coins.map(c => ({
            x: c.x,
            y: c.y,
            collected: false,
            bobOffset: Math.random() * Math.PI * 2
        }));

        // Create powerups
        this.powerups = levelData.powerups.map(p => ({
            x: p.x,
            y: p.y,
            type: p.type,
            collected: false,
            bobOffset: Math.random() * Math.PI * 2
        }));

        // Create diamond
        if (levelData.diamond) {
            this.diamond = {
                x: levelData.diamond.x,
                y: levelData.diamond.y,
                collected: false,
                bobOffset: 0
            };
        } else {
            this.diamond = null;
        }

        // Create finish
        this.finish = levelData.finish;

        // Boss for level 5
        this.boss = null;
        if (levelData.boss) {
            this.boss = new Boss(levelData.boss.x, levelData.boss.y, this);
        }

        this.particles = [];

        this.ui.updateHUD();
    }

    gameLoop(timestamp) {
        this.deltaTime = Math.min((timestamp - this.lastTime) / 1000, 0.05);
        this.lastTime = timestamp;

        if (this.state === 'playing') {
            this.update();
        }

        this.render();

        requestAnimationFrame((t) => this.gameLoop(t));
    }

    update() {
        // Update player
        this.player.update(this.deltaTime);

        // Update camera
        this.updateCamera();

        // Update platforms
        this.platforms.forEach(p => {
            if (p.moving) {
                if (p.moveRange) {
                    p.x += p.moveSpeed * p.direction * this.deltaTime * 60;
                    if (Math.abs(p.x - p.startX) > p.moveRange) {
                        p.direction *= -1;
                    }
                }
            }
            if (p.crumbling && p.crumbleTime > 0) {
                p.crumbleTime -= this.deltaTime;
                if (p.crumbleTime <= 0) {
                    p.visible = false;
                    setTimeout(() => {
                        p.visible = true;
                        p.crumbleTime = 0;
                    }, 2000);
                }
            }
        });

        // Update enemies
        this.enemies = this.enemies.filter(e => !e.dead);
        this.enemies.forEach(e => e.update(this.deltaTime));

        // Update coins
        this.coins.forEach(c => {
            c.bobOffset += this.deltaTime * 3;
        });

        // Update powerups
        this.powerups.forEach(p => {
            p.bobOffset += this.deltaTime * 3;
        });

        // Update diamond
        if (this.diamond && !this.diamond.collected) {
            this.diamond.bobOffset += this.deltaTime * 4;
        }

        // Update boss
        if (this.boss && !this.boss.dead) {
            this.boss.update(this.deltaTime);
        }

        // Update particles
        this.particles = this.particles.filter(p => p.life > 0);
        this.particles.forEach(p => {
            p.x += p.vx * this.deltaTime * 60;
            p.y += p.vy * this.deltaTime * 60;
            p.vy += 0.2;
            p.life -= this.deltaTime;
        });

        // Check collisions
        this.checkCollisions();

        // Check win condition
        this.checkFinish();
    }

    updateCamera() {
        const targetX = this.player.x - this.width / 2;
        this.cameraX += (targetX - this.cameraX) * 0.1;
        this.cameraX = Math.max(0, Math.min(this.cameraX, this.levelWidth - this.width));
    }

    checkCollisions() {
        // Coins
        this.coins.forEach(c => {
            if (!c.collected && this.rectCollision(
                this.player.x, this.player.y, this.player.width, this.player.height,
                c.x, c.y, 30, 30
            )) {
                c.collected = true;
                this.coinCount++;
                this.score += 10;
                this.spawnParticles(c.x + 15, c.y + 15, '#FFD700', 8);
                this.ui.updateHUD();
            }
        });

        // Powerups
        this.powerups.forEach(p => {
            if (!p.collected && this.rectCollision(
                this.player.x, this.player.y, this.player.width, this.player.height,
                p.x, p.y, 35, 35
            )) {
                p.collected = true;
                this.player.activatePowerup(p.type);
                this.spawnParticles(p.x + 17, p.y + 17, this.getPowerupColor(p.type), 12);
            }
        });

        // Diamond
        if (this.diamond && !this.diamond.collected && this.rectCollision(
            this.player.x, this.player.y, this.player.width, this.player.height,
            this.diamond.x, this.diamond.y, 40, 40
        )) {
            this.diamond.collected = true;
            this.diamondCollected = true;
            this.score += 500;
            this.spawnParticles(this.diamond.x + 20, this.diamond.y + 20, '#00CED1', 20);
            this.ui.updateHUD();
        }

        // Enemies
        if (!this.player.invincible && !this.player.powerups.invincible) {
            this.enemies.forEach(e => {
                if (e.dead) return;

                if (this.rectCollision(
                    this.player.x, this.player.y, this.player.width, this.player.height,
                    e.x, e.y, e.width, e.height
                )) {
                    // Check if player is falling on enemy
                    if (this.player.vy > 0 && this.player.y + this.player.height < e.y + e.height / 2) {
                        e.dead = true;
                        this.player.vy = -10;
                        this.score += 50;
                        this.spawnParticles(e.x + e.width/2, e.y + e.height/2, '#FF6B35', 10);
                    } else {
                        this.playerHit();
                    }
                }
            });
        }

        // Boss
        if (this.boss && !this.boss.dead && !this.player.invincible && !this.player.powerups.invincible) {
            if (this.rectCollision(
                this.player.x, this.player.y, this.player.width, this.player.height,
                this.boss.x, this.boss.y, this.boss.width, this.boss.height
            )) {
                if (this.player.vy > 0 && this.player.y + this.player.height < this.boss.y + this.boss.height / 2) {
                    this.boss.hit();
                    this.player.vy = -12;
                    this.spawnParticles(this.boss.x + this.boss.width/2, this.boss.y, '#C41E3A', 15);
                } else {
                    this.playerHit();
                }
            }
        }
    }

    checkFinish() {
        // Boss must be dead for level 5
        if (this.currentLevel === 5 && this.boss && !this.boss.dead) {
            return;
        }

        if (this.rectCollision(
            this.player.x, this.player.y, this.player.width, this.player.height,
            this.finish.x, this.finish.y, this.finish.width, this.finish.height
        )) {
            this.levelComplete();
        }
    }

    playerHit() {
        this.lives--;
        this.player.invincible = true;
        this.player.invincibleTime = 2;
        this.spawnParticles(this.player.x + this.player.width/2, this.player.y + this.player.height/2, '#FF0000', 10);
        this.ui.updateHUD();

        if (this.lives <= 0) {
            this.gameOver();
        }
    }

    gameOver() {
        this.state = 'gameover';
        document.getElementById('hud').classList.add('hidden');
        document.getElementById('mobile-controls').classList.add('hidden');
        document.getElementById('final-coins').textContent = this.coinCount;
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('game-over').classList.remove('hidden');
    }

    levelComplete() {
        this.state = 'victory';

        // Unlock next level
        if (this.currentLevel >= this.maxUnlockedLevel && this.currentLevel < 5) {
            this.maxUnlockedLevel = this.currentLevel + 1;
            this.saveProgress();
        }

        // Bonus for remaining lives
        this.score += this.lives * 100;

        document.getElementById('hud').classList.add('hidden');
        document.getElementById('mobile-controls').classList.add('hidden');
        document.getElementById('victory-coins').textContent = this.coinCount;
        document.getElementById('victory-diamond').textContent = this.diamondCollected ? 'Nájdený!' : 'Nenájdený';
        document.getElementById('victory-score').textContent = this.score;

        // Hide next level button if last level
        const nextBtn = document.getElementById('btn-next-level');
        if (this.currentLevel >= 5) {
            nextBtn.textContent = 'GRATULUJEM!';
            nextBtn.onclick = () => this.ui.showMenu();
        } else {
            nextBtn.textContent = 'ĎALŠÍ LEVEL';
            nextBtn.onclick = () => this.startGame(this.currentLevel + 1);
        }

        document.getElementById('victory-screen').classList.remove('hidden');
    }

    rectCollision(x1, y1, w1, h1, x2, y2, w2, h2) {
        return x1 < x2 + w2 && x1 + w1 > x2 && y1 < y2 + h2 && y1 + h1 > y2;
    }

    spawnParticles(x, y, color, count) {
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8 - 3,
                life: 0.5 + Math.random() * 0.5,
                color: color,
                size: 3 + Math.random() * 4
            });
        }
    }

    getPowerupColor(type) {
        switch(type) {
            case 'speed': return '#FFD700';
            case 'invincible': return '#00CED1';
            case 'superjump': return '#32CD32';
            default: return '#FFF';
        }
    }

    render() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        if (this.state === 'menu' || this.state === 'gameover' || this.state === 'victory') {
            this.renderMenuBackground();
            return;
        }

        // Render level background
        this.renderBackground();

        // Apply camera transform
        this.ctx.save();
        this.ctx.translate(-this.cameraX, 0);

        // Render finish
        this.renderFinish();

        // Render platforms
        this.platforms.forEach(p => {
            if (p.visible) this.renderPlatform(p);
        });

        // Render coins
        this.coins.forEach(c => {
            if (!c.collected) this.renderCoin(c);
        });

        // Render powerups
        this.powerups.forEach(p => {
            if (!p.collected) this.renderPowerup(p);
        });

        // Render diamond
        if (this.diamond && !this.diamond.collected) {
            this.renderDiamond();
        }

        // Render enemies
        this.enemies.forEach(e => e.render(this.ctx));

        // Render boss
        if (this.boss && !this.boss.dead) {
            this.boss.render(this.ctx);
        }

        // Render player
        this.player.render(this.ctx);

        // Render particles
        this.particles.forEach(p => {
            this.ctx.fillStyle = p.color;
            this.ctx.globalAlpha = p.life * 2;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
        });
        this.ctx.globalAlpha = 1;

        this.ctx.restore();
    }

    renderMenuBackground() {
        // Animated gradient background
        const time = Date.now() / 5000;
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(0.5, '#98D8AA');
        gradient.addColorStop(1, '#7CB518');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Clouds
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        for (let i = 0; i < 5; i++) {
            const x = ((time * 30 + i * 300) % (this.width + 200)) - 100;
            const y = 50 + i * 60;
            this.drawCloud(x, y, 60 + i * 10);
        }

        // Hills
        this.ctx.fillStyle = '#5a9c32';
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.height);
        for (let x = 0; x <= this.width; x += 100) {
            this.ctx.lineTo(x, this.height - 100 - Math.sin(x / 200 + time) * 30);
        }
        this.ctx.lineTo(this.width, this.height);
        this.ctx.fill();
    }

    renderBackground() {
        const theme = this.levelTheme;

        // Sky gradient
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, theme.skyTop);
        gradient.addColorStop(1, theme.skyBottom);
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Parallax layers
        const time = Date.now() / 1000;

        // Far background
        if (theme.farBg) {
            this.ctx.fillStyle = theme.farBg;
            for (let i = 0; i < 10; i++) {
                const x = (i * 200 - this.cameraX * 0.2) % (this.width + 200) - 100;
                if (theme.name === 'meadow' || theme.name === 'forest') {
                    this.drawCloud(x, 60 + Math.sin(i) * 40, 50 + i * 5);
                } else if (theme.name === 'cave') {
                    this.drawStalactite(x, 0, 30 + Math.sin(i) * 20);
                } else if (theme.name === 'castle') {
                    this.drawCloud(x, 50 + Math.sin(i) * 30, 40);
                } else if (theme.name === 'sky') {
                    this.drawCloud(x, 80 + Math.sin(i + time) * 20, 60 + i * 8);
                }
            }
        }

        // Mid background
        if (theme.midBg) {
            this.ctx.fillStyle = theme.midBg;
            for (let i = 0; i < 8; i++) {
                const x = (i * 250 - this.cameraX * 0.4);
                if (theme.name === 'meadow') {
                    this.drawHill(x, this.height - 100, 150);
                } else if (theme.name === 'forest') {
                    this.drawTree(x, this.height - 200, 100 + Math.sin(i) * 30);
                } else if (theme.name === 'cave') {
                    this.drawCrystal(x, this.height - 150 - Math.sin(i) * 50, 40 + i * 5);
                } else if (theme.name === 'castle') {
                    this.drawTower(x, this.height - 250, 60);
                } else if (theme.name === 'sky') {
                    this.drawFloatingIsland(x, this.height - 200 - Math.sin(i + time * 0.5) * 20, 80);
                }
            }
        }

        // Near background (ground)
        const groundGradient = this.ctx.createLinearGradient(0, this.height - 50, 0, this.height);
        groundGradient.addColorStop(0, theme.groundTop);
        groundGradient.addColorStop(1, theme.groundBottom);
        this.ctx.fillStyle = groundGradient;
        this.ctx.fillRect(0, this.height - 50, this.width, 50);
    }

    drawCloud(x, y, size) {
        this.ctx.beginPath();
        this.ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
        this.ctx.arc(x + size * 0.4, y - size * 0.2, size * 0.4, 0, Math.PI * 2);
        this.ctx.arc(x + size * 0.8, y, size * 0.45, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawHill(x, y, size) {
        this.ctx.beginPath();
        this.ctx.moveTo(x - size, y + 50);
        this.ctx.quadraticCurveTo(x, y - size * 0.5, x + size, y + 50);
        this.ctx.fill();
    }

    drawTree(x, y, height) {
        // Trunk
        this.ctx.fillStyle = '#8B4513';
        this.ctx.fillRect(x - 10, y, 20, height * 0.4);

        // Leaves
        this.ctx.fillStyle = '#228B22';
        this.ctx.beginPath();
        this.ctx.moveTo(x, y - height * 0.6);
        this.ctx.lineTo(x - 40, y);
        this.ctx.lineTo(x + 40, y);
        this.ctx.fill();

        this.ctx.beginPath();
        this.ctx.moveTo(x, y - height * 0.4 - 30);
        this.ctx.lineTo(x - 30, y - 30);
        this.ctx.lineTo(x + 30, y - 30);
        this.ctx.fill();
    }

    drawStalactite(x, y, height) {
        this.ctx.fillStyle = '#4A4A4A';
        this.ctx.beginPath();
        this.ctx.moveTo(x - 15, y);
        this.ctx.lineTo(x, y + height);
        this.ctx.lineTo(x + 15, y);
        this.ctx.fill();
    }

    drawCrystal(x, y, size) {
        this.ctx.fillStyle = 'rgba(0, 206, 209, 0.6)';
        this.ctx.beginPath();
        this.ctx.moveTo(x, y - size);
        this.ctx.lineTo(x - size * 0.3, y);
        this.ctx.lineTo(x, y + size * 0.3);
        this.ctx.lineTo(x + size * 0.3, y);
        this.ctx.closePath();
        this.ctx.fill();

        this.ctx.strokeStyle = '#00CED1';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
    }

    drawTower(x, y, width) {
        this.ctx.fillStyle = '#3A3A3A';
        this.ctx.fillRect(x - width/2, y, width, 200);

        // Battlements
        for (let i = 0; i < 3; i++) {
            this.ctx.fillRect(x - width/2 + i * width/3, y - 20, width/4, 20);
        }
    }

    drawFloatingIsland(x, y, size) {
        // Island bottom
        this.ctx.fillStyle = '#8B4513';
        this.ctx.beginPath();
        this.ctx.moveTo(x - size, y + 20);
        this.ctx.quadraticCurveTo(x, y + size, x + size, y + 20);
        this.ctx.fill();

        // Grass top
        this.ctx.fillStyle = '#7CB518';
        this.ctx.beginPath();
        this.ctx.ellipse(x, y, size, 20, 0, 0, Math.PI * 2);
        this.ctx.fill();
    }

    renderPlatform(p) {
        const theme = this.levelTheme;

        // Platform shadow
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        this.ctx.fillRect(p.x + 4, p.y + 4, p.width, p.height);

        // Main platform
        const gradient = this.ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.height);
        gradient.addColorStop(0, theme.platformTop);
        gradient.addColorStop(1, theme.platformBottom);
        this.ctx.fillStyle = gradient;

        if (p.crumbling && p.crumbleTime > 0) {
            this.ctx.globalAlpha = 0.5 + Math.sin(Date.now() / 50) * 0.3;
        }

        this.ctx.fillRect(p.x, p.y, p.width, p.height);

        // Platform top highlight
        this.ctx.fillStyle = theme.platformHighlight;
        this.ctx.fillRect(p.x, p.y, p.width, 4);

        // Grass/decoration on top
        if (theme.name === 'meadow' || theme.name === 'forest') {
            this.ctx.fillStyle = '#90EE90';
            for (let i = 0; i < p.width; i += 8) {
                this.ctx.fillRect(p.x + i, p.y - 3, 4, 6);
            }
        }

        this.ctx.globalAlpha = 1;
    }

    renderCoin(c) {
        const bob = Math.sin(c.bobOffset) * 3;

        // Glow
        this.ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
        this.ctx.beginPath();
        this.ctx.arc(c.x + 15, c.y + 15 + bob, 20, 0, Math.PI * 2);
        this.ctx.fill();

        // Coin
        const gradient = this.ctx.createRadialGradient(
            c.x + 12, c.y + 12 + bob, 0,
            c.x + 15, c.y + 15 + bob, 15
        );
        gradient.addColorStop(0, '#FFFF00');
        gradient.addColorStop(0.5, '#FFD700');
        gradient.addColorStop(1, '#FFA500');

        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(c.x + 15, c.y + 15 + bob, 12, 0, Math.PI * 2);
        this.ctx.fill();

        // Shine
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        this.ctx.beginPath();
        this.ctx.arc(c.x + 11, c.y + 11 + bob, 4, 0, Math.PI * 2);
        this.ctx.fill();
    }

    renderPowerup(p) {
        const bob = Math.sin(p.bobOffset) * 4;
        const colors = {
            speed: { main: '#FFD700', glow: 'rgba(255, 215, 0, 0.4)' },
            invincible: { main: '#00CED1', glow: 'rgba(0, 206, 209, 0.4)' },
            superjump: { main: '#32CD32', glow: 'rgba(50, 205, 50, 0.4)' }
        };
        const col = colors[p.type];

        // Glow
        this.ctx.fillStyle = col.glow;
        this.ctx.beginPath();
        this.ctx.arc(p.x + 17, p.y + 17 + bob, 25, 0, Math.PI * 2);
        this.ctx.fill();

        // Box
        this.ctx.fillStyle = col.main;
        this.ctx.fillRect(p.x, p.y + bob, 35, 35);

        // Icon
        this.ctx.fillStyle = '#FFF';
        this.ctx.font = 'bold 20px Arial';
        this.ctx.textAlign = 'center';
        const icon = p.type === 'speed' ? '⚡' : p.type === 'invincible' ? '🛡️' : '🚀';
        this.ctx.fillText(icon, p.x + 17, p.y + 25 + bob);
    }

    renderDiamond() {
        const bob = Math.sin(this.diamond.bobOffset) * 5;
        const x = this.diamond.x + 20;
        const y = this.diamond.y + 20 + bob;

        // Glow
        this.ctx.fillStyle = 'rgba(0, 206, 209, 0.5)';
        this.ctx.beginPath();
        this.ctx.arc(x, y, 30, 0, Math.PI * 2);
        this.ctx.fill();

        // Diamond shape
        const gradient = this.ctx.createLinearGradient(x - 15, y - 20, x + 15, y + 20);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(0.5, '#00CED1');
        gradient.addColorStop(1, '#4169E1');

        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.moveTo(x, y - 18);
        this.ctx.lineTo(x + 15, y);
        this.ctx.lineTo(x, y + 18);
        this.ctx.lineTo(x - 15, y);
        this.ctx.closePath();
        this.ctx.fill();

        // Shine
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        this.ctx.beginPath();
        this.ctx.moveTo(x - 5, y - 10);
        this.ctx.lineTo(x + 3, y - 5);
        this.ctx.lineTo(x - 2, y);
        this.ctx.lineTo(x - 8, y - 5);
        this.ctx.fill();
    }

    renderFinish() {
        const f = this.finish;
        const time = Date.now() / 500;

        // Flag pole
        this.ctx.fillStyle = '#8B4513';
        this.ctx.fillRect(f.x + f.width/2 - 5, f.y, 10, f.height);

        // Flag
        this.ctx.fillStyle = '#FF6B35';
        this.ctx.beginPath();
        this.ctx.moveTo(f.x + f.width/2 + 5, f.y + 10);
        this.ctx.lineTo(f.x + f.width/2 + 50 + Math.sin(time) * 5, f.y + 30);
        this.ctx.lineTo(f.x + f.width/2 + 5, f.y + 50);
        this.ctx.fill();

        // Star on flag
        this.ctx.fillStyle = '#FFD700';
        this.ctx.font = '20px Arial';
        this.ctx.fillText('⭐', f.x + f.width/2 + 15, f.y + 38);
    }

    saveProgress() {
        localStorage.setItem('foxRunner_maxLevel', this.maxUnlockedLevel);
        localStorage.setItem('foxRunner_highScore', Math.max(
            parseInt(localStorage.getItem('foxRunner_highScore') || 0),
            this.score
        ));
    }

    loadProgress() {
        this.maxUnlockedLevel = parseInt(localStorage.getItem('foxRunner_maxLevel') || 1);
    }
}
