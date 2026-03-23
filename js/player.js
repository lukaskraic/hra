class Player {
    constructor(x, y, game) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 50;

        this.vx = 0;
        this.vy = 0;
        this.speed = 5;
        this.jumpForce = 14;
        this.gravity = 0.6;
        this.maxFallSpeed = 15;

        this.grounded = false;
        this.facingRight = true;

        this.invincible = false;
        this.invincibleTime = 0;

        this.powerups = {
            speed: false,
            invincible: false,
            superjump: false
        };
        this.powerupTimer = 0;
        this.activePowerup = null;

        this.animFrame = 0;
        this.animTimer = 0;

        this.tailWag = 0;
        this.earTwitch = 0;
    }

    update(dt) {
        const keys = this.game.keys;

        // Horizontal movement
        let targetVx = 0;
        if (keys.left) {
            targetVx = -this.speed;
            this.facingRight = false;
        }
        if (keys.right) {
            targetVx = this.speed;
            this.facingRight = true;
        }

        // Apply speed powerup
        if (this.powerups.speed) {
            targetVx *= 1.8;
        }

        // Smooth acceleration
        this.vx += (targetVx - this.vx) * 0.2;

        // Jumping
        if (keys.jump && this.grounded) {
            let jumpPower = this.jumpForce;
            if (this.powerups.superjump) {
                jumpPower *= 1.5;
            }
            this.vy = -jumpPower;
            this.grounded = false;
        }

        // Gravity
        this.vy += this.gravity;
        if (this.vy > this.maxFallSpeed) {
            this.vy = this.maxFallSpeed;
        }

        // Move horizontally
        this.x += this.vx * dt * 60;

        // Check horizontal collisions
        this.checkHorizontalCollisions();

        // Move vertically
        this.y += this.vy * dt * 60;

        // Check vertical collisions
        this.checkVerticalCollisions();

        // World bounds
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > this.game.levelWidth) {
            this.x = this.game.levelWidth - this.width;
        }

        // Fall death
        if (this.y > this.game.height + 100) {
            this.game.playerHit();
            this.respawn();
        }

        // Invincibility timer
        if (this.invincible) {
            this.invincibleTime -= dt;
            if (this.invincibleTime <= 0) {
                this.invincible = false;
            }
        }

        // Powerup timer
        if (this.activePowerup) {
            this.powerupTimer -= dt;

            // Update powerup bar
            const bar = document.getElementById('powerup-bar');
            const fill = document.getElementById('powerup-fill');
            bar.classList.remove('hidden');
            fill.style.width = (this.powerupTimer / 5 * 100) + '%';
            fill.className = 'powerup-fill ' + this.activePowerup;

            if (this.powerupTimer <= 0) {
                this.deactivatePowerup();
            }
        }

        // Animation
        this.animTimer += dt;
        if (this.animTimer > 0.1) {
            this.animTimer = 0;
            this.animFrame = (this.animFrame + 1) % 4;
        }

        this.tailWag += dt * 10;
        this.earTwitch += dt * 5;
    }

    checkHorizontalCollisions() {
        for (const p of this.game.platforms) {
            if (!p.visible) continue;

            if (this.rectCollision(p)) {
                if (this.vx > 0) {
                    this.x = p.x - this.width;
                } else if (this.vx < 0) {
                    this.x = p.x + p.width;
                }
                this.vx = 0;
            }
        }
    }

    checkVerticalCollisions() {
        this.grounded = false;

        for (const p of this.game.platforms) {
            if (!p.visible) continue;

            if (this.rectCollision(p)) {
                if (this.vy > 0) {
                    // Landing on platform
                    this.y = p.y - this.height;
                    this.vy = 0;
                    this.grounded = true;

                    // Crumbling platform
                    if (p.crumbling && p.crumbleTime === 0) {
                        p.crumbleTime = 0.8;
                    }

                    // Moving platform - move with it
                    if (p.moving) {
                        this.x += p.moveSpeed * p.direction * this.game.deltaTime * 60 * 0.5;
                    }
                } else if (this.vy < 0) {
                    // Hitting platform from below
                    this.y = p.y + p.height;
                    this.vy = 0;
                }
            }
        }
    }

    rectCollision(p) {
        return this.x < p.x + p.width &&
               this.x + this.width > p.x &&
               this.y < p.y + p.height &&
               this.y + this.height > p.y;
    }

    respawn() {
        const levelData = LEVELS[this.game.currentLevel - 1];
        this.x = levelData.playerStart.x;
        this.y = levelData.playerStart.y;
        this.vx = 0;
        this.vy = 0;
    }

    activatePowerup(type) {
        // Deactivate current powerup if any
        if (this.activePowerup) {
            this.powerups[this.activePowerup] = false;
        }

        this.activePowerup = type;
        this.powerups[type] = true;
        this.powerupTimer = 5;

        // Special handling for invincible powerup
        if (type === 'invincible') {
            this.invincible = true;
            this.invincibleTime = 5;
        }
    }

    deactivatePowerup() {
        if (this.activePowerup) {
            this.powerups[this.activePowerup] = false;

            if (this.activePowerup === 'invincible') {
                this.invincible = false;
            }

            this.activePowerup = null;
        }

        document.getElementById('powerup-bar').classList.add('hidden');
    }

    render(ctx) {
        // Blink when invincible
        if (this.invincible && !this.powerups.invincible) {
            if (Math.floor(Date.now() / 100) % 2 === 0) return;
        }

        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);

        if (!this.facingRight) {
            ctx.scale(-1, 1);
        }

        // Powerup glow effect
        if (this.activePowerup) {
            const glowColors = {
                speed: 'rgba(255, 215, 0, 0.4)',
                invincible: 'rgba(0, 206, 209, 0.4)',
                superjump: 'rgba(50, 205, 50, 0.4)'
            };
            ctx.fillStyle = glowColors[this.activePowerup];
            ctx.beginPath();
            ctx.arc(0, 0, 35, 0, Math.PI * 2);
            ctx.fill();
        }

        // Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.beginPath();
        ctx.ellipse(0, this.height / 2 - 5, 18, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Tail
        const tailWag = Math.sin(this.tailWag) * 10;
        ctx.fillStyle = '#FF6B35';
        ctx.beginPath();
        ctx.moveTo(-this.width / 2 + 5, 5);
        ctx.quadraticCurveTo(
            -this.width / 2 - 15 + tailWag,
            0,
            -this.width / 2 - 10 + tailWag,
            -15
        );
        ctx.quadraticCurveTo(
            -this.width / 2 - 5 + tailWag / 2,
            5,
            -this.width / 2 + 5,
            10
        );
        ctx.fill();

        // Tail tip (white)
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(-this.width / 2 - 8 + tailWag, -12, 6, 0, Math.PI * 2);
        ctx.fill();

        // Body
        ctx.fillStyle = '#FF6B35';
        ctx.beginPath();
        ctx.ellipse(0, 5, 18, 22, 0, 0, Math.PI * 2);
        ctx.fill();

        // Belly (white)
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.ellipse(3, 10, 10, 15, 0.2, 0, Math.PI * 2);
        ctx.fill();

        // Head
        ctx.fillStyle = '#FF6B35';
        ctx.beginPath();
        ctx.arc(5, -15, 16, 0, Math.PI * 2);
        ctx.fill();

        // Snout
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.ellipse(15, -10, 8, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Nose
        ctx.fillStyle = '#222';
        ctx.beginPath();
        ctx.arc(20, -12, 4, 0, Math.PI * 2);
        ctx.fill();

        // Eyes
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.ellipse(8, -18, 6, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#222';
        ctx.beginPath();
        ctx.arc(10, -17, 3, 0, Math.PI * 2);
        ctx.fill();

        // Eye shine
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(11, -18, 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Ears
        const earTwitch = Math.sin(this.earTwitch) * 3;
        ctx.fillStyle = '#FF6B35';

        // Left ear
        ctx.beginPath();
        ctx.moveTo(-5, -25);
        ctx.lineTo(-2 + earTwitch, -42);
        ctx.lineTo(8, -28);
        ctx.fill();

        // Right ear
        ctx.beginPath();
        ctx.moveTo(8, -28);
        ctx.lineTo(12 + earTwitch, -45);
        ctx.lineTo(18, -25);
        ctx.fill();

        // Inner ears
        ctx.fillStyle = '#FFB6C1';
        ctx.beginPath();
        ctx.moveTo(-2, -27);
        ctx.lineTo(0 + earTwitch, -38);
        ctx.lineTo(6, -29);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(10, -29);
        ctx.lineTo(13 + earTwitch, -40);
        ctx.lineTo(16, -27);
        ctx.fill();

        // Legs (simple, animated)
        ctx.fillStyle = '#FF6B35';
        const legOffset = this.grounded ? Math.sin(this.animFrame * Math.PI / 2) * 5 : 0;

        // Back legs
        ctx.fillRect(-10, 15, 8, 12 + legOffset);
        ctx.fillRect(-5, 15, 8, 12 - legOffset);

        // Front legs
        ctx.fillRect(5, 15, 8, 12 - legOffset);
        ctx.fillRect(10, 15, 8, 12 + legOffset);

        // Paws
        ctx.fillStyle = '#222';
        ctx.fillRect(-10, 25 + legOffset, 8, 3);
        ctx.fillRect(-5, 25 - legOffset, 8, 3);
        ctx.fillRect(5, 25 - legOffset, 8, 3);
        ctx.fillRect(10, 25 + legOffset, 8, 3);

        ctx.restore();
    }
}

// Boss class for level 5
class Boss {
    constructor(x, y, game) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.width = 120;
        this.height = 100;
        this.health = 3;
        this.dead = false;

        this.vx = 2;
        this.startX = x;
        this.moveRange = 200;
        this.direction = 1;

        this.hitTimer = 0;
        this.wingAngle = 0;
    }

    hit() {
        this.health--;
        this.hitTimer = 0.5;

        if (this.health <= 0) {
            this.dead = true;
            this.game.score += 500;
            this.game.spawnParticles(this.x + this.width/2, this.y + this.height/2, '#C41E3A', 30);
        }
    }

    update(dt) {
        // Move back and forth
        this.x += this.vx * this.direction * dt * 60;

        if (Math.abs(this.x - this.startX) > this.moveRange) {
            this.direction *= -1;
        }

        // Animate wings
        this.wingAngle += dt * 15;

        // Hit flash
        if (this.hitTimer > 0) {
            this.hitTimer -= dt;
        }
    }

    render(ctx) {
        if (this.hitTimer > 0 && Math.floor(Date.now() / 50) % 2 === 0) {
            return;
        }

        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);

        // Wings
        const wingFlap = Math.sin(this.wingAngle) * 20;

        ctx.fillStyle = '#8B4513';
        // Left wing
        ctx.beginPath();
        ctx.moveTo(-20, 0);
        ctx.quadraticCurveTo(-80, -30 + wingFlap, -90, 10 + wingFlap);
        ctx.quadraticCurveTo(-50, 20, -20, 10);
        ctx.fill();

        // Right wing
        ctx.beginPath();
        ctx.moveTo(20, 0);
        ctx.quadraticCurveTo(80, -30 + wingFlap, 90, 10 + wingFlap);
        ctx.quadraticCurveTo(50, 20, 20, 10);
        ctx.fill();

        // Feather details
        ctx.fillStyle = '#654321';
        for (let i = 0; i < 5; i++) {
            ctx.beginPath();
            ctx.ellipse(-50 - i * 8, wingFlap + i * 3, 8, 3, -0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(50 + i * 8, wingFlap + i * 3, 8, 3, 0.3, 0, Math.PI * 2);
            ctx.fill();
        }

        // Body
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.ellipse(0, 10, 35, 40, 0, 0, Math.PI * 2);
        ctx.fill();

        // Belly
        ctx.fillStyle = '#D2B48C';
        ctx.beginPath();
        ctx.ellipse(0, 20, 20, 25, 0, 0, Math.PI * 2);
        ctx.fill();

        // Head
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.arc(0, -25, 25, 0, Math.PI * 2);
        ctx.fill();

        // Beak
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.moveTo(0, -20);
        ctx.lineTo(15, -15);
        ctx.lineTo(0, -10);
        ctx.lineTo(-15, -15);
        ctx.closePath();
        ctx.fill();

        // Eyes
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(-12, -30, 8, 0, Math.PI * 2);
        ctx.arc(12, -30, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#C41E3A';
        ctx.beginPath();
        ctx.arc(-10, -29, 5, 0, Math.PI * 2);
        ctx.arc(14, -29, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(-9, -28, 2, 0, Math.PI * 2);
        ctx.arc(15, -28, 2, 0, Math.PI * 2);
        ctx.fill();

        // Health indicator
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(-30, -60, 60, 10);
        ctx.fillStyle = '#C41E3A';
        ctx.fillRect(-30, -60, 60 * (this.health / 3), 10);

        ctx.restore();
    }
}
