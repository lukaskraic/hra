function createEnemy(type, x, y, config, game) {
    switch(type) {
        case 'snail': return new Snail(x, y, config, game);
        case 'bee': return new Bee(x, y, config, game);
        case 'hedgehog': return new Hedgehog(x, y, config, game);
        case 'owl': return new Owl(x, y, config, game);
        case 'bat': return new Bat(x, y, config, game);
        case 'spider': return new Spider(x, y, config, game);
        case 'guard': return new Guard(x, y, config, game);
        case 'ghost': return new Ghost(x, y, config, game);
        case 'bird': return new Bird(x, y, config, game);
        case 'vortex': return new Vortex(x, y, config, game);
        default: return new Snail(x, y, config, game);
    }
}

class Enemy {
    constructor(x, y, config, game) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.startX = x;
        this.startY = y;
        this.width = config.width || 40;
        this.height = config.height || 40;
        this.dead = false;
        this.moveRange = config.moveRange || 100;
        this.speed = config.speed || 1;
        this.direction = 1;
        this.animTimer = 0;
    }

    update(dt) {
        this.animTimer += dt;
    }

    render(ctx) {}
}

class Snail extends Enemy {
    constructor(x, y, config, game) {
        super(x, y, config, game);
        this.width = 35;
        this.height = 25;
        this.speed = 0.5;
    }

    update(dt) {
        super.update(dt);
        this.x += this.speed * this.direction * dt * 60;
        if (Math.abs(this.x - this.startX) > this.moveRange) {
            this.direction *= -1;
        }
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width/2, this.y + this.height/2);
        if (this.direction < 0) ctx.scale(-1, 1);

        // Shell
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 15);
        gradient.addColorStop(0, '#8B4513');
        gradient.addColorStop(0.5, '#D2691E');
        gradient.addColorStop(1, '#8B4513');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, -3, 14, 0, Math.PI * 2);
        ctx.fill();

        // Shell spiral
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(2, -3, 5, 0, Math.PI * 1.5);
        ctx.stroke();

        // Body
        ctx.fillStyle = '#90EE90';
        ctx.beginPath();
        ctx.ellipse(8, 8, 12, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Head
        ctx.beginPath();
        ctx.arc(15, 5, 6, 0, Math.PI * 2);
        ctx.fill();

        // Eyes on stalks
        ctx.strokeStyle = '#90EE90';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(16, 2);
        ctx.lineTo(18, -5);
        ctx.moveTo(13, 2);
        ctx.lineTo(11, -5);
        ctx.stroke();

        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(18, -6, 2, 0, Math.PI * 2);
        ctx.arc(11, -6, 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

class Bee extends Enemy {
    constructor(x, y, config, game) {
        super(x, y, config, game);
        this.width = 30;
        this.height = 25;
        this.speed = 2;
        this.flyOffset = 0;
    }

    update(dt) {
        super.update(dt);
        this.x += this.speed * this.direction * dt * 60;
        if (Math.abs(this.x - this.startX) > this.moveRange) {
            this.direction *= -1;
        }
        this.flyOffset += dt * 10;
        this.y = this.startY + Math.sin(this.flyOffset) * 15;
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width/2, this.y + this.height/2);
        if (this.direction < 0) ctx.scale(-1, 1);

        // Wings
        ctx.fillStyle = 'rgba(200, 200, 255, 0.6)';
        const wingFlap = Math.sin(this.animTimer * 40) * 10;
        ctx.beginPath();
        ctx.ellipse(-5, -10 + wingFlap, 8, 12, -0.3, 0, Math.PI * 2);
        ctx.ellipse(5, -10 + wingFlap, 8, 12, 0.3, 0, Math.PI * 2);
        ctx.fill();

        // Body stripes
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#222';
        ctx.fillRect(-10, -3, 6, 6);
        ctx.fillRect(-1, -3, 6, 6);
        ctx.fillRect(6, -3, 6, 6);

        // Head
        ctx.fillStyle = '#222';
        ctx.beginPath();
        ctx.arc(12, 0, 6, 0, Math.PI * 2);
        ctx.fill();

        // Eyes
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(14, -2, 3, 0, Math.PI * 2);
        ctx.fill();

        // Stinger
        ctx.fillStyle = '#222';
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.lineTo(-18, 0);
        ctx.lineTo(-12, 3);
        ctx.fill();

        ctx.restore();
    }
}

class Hedgehog extends Enemy {
    constructor(x, y, config, game) {
        super(x, y, config, game);
        this.width = 40;
        this.height = 30;
        this.speed = 1;
    }

    update(dt) {
        super.update(dt);
        this.x += this.speed * this.direction * dt * 60;
        if (Math.abs(this.x - this.startX) > this.moveRange) {
            this.direction *= -1;
        }
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width/2, this.y + this.height/2);
        if (this.direction < 0) ctx.scale(-1, 1);

        // Spikes
        ctx.fillStyle = '#4A4A4A';
        for (let i = 0; i < 8; i++) {
            const angle = -Math.PI/2 + (i - 3.5) * 0.25;
            ctx.beginPath();
            ctx.moveTo(Math.cos(angle) * 8, Math.sin(angle) * 8 - 5);
            ctx.lineTo(Math.cos(angle) * 20, Math.sin(angle) * 20 - 5);
            ctx.lineTo(Math.cos(angle + 0.15) * 8, Math.sin(angle + 0.15) * 8 - 5);
            ctx.fill();
        }

        // Body
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.ellipse(0, 5, 18, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        // Face
        ctx.fillStyle = '#D2B48C';
        ctx.beginPath();
        ctx.arc(12, 5, 8, 0, Math.PI * 2);
        ctx.fill();

        // Nose
        ctx.fillStyle = '#222';
        ctx.beginPath();
        ctx.arc(18, 5, 3, 0, Math.PI * 2);
        ctx.fill();

        // Eye
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(14, 2, 2, 0, Math.PI * 2);
        ctx.fill();

        // Feet
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.ellipse(-8, 14, 5, 3, 0, 0, Math.PI * 2);
        ctx.ellipse(5, 14, 5, 3, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

class Owl extends Enemy {
    constructor(x, y, config, game) {
        super(x, y, config, game);
        this.width = 35;
        this.height = 40;
        this.diving = false;
        this.diveTarget = null;
        this.returnY = y;
    }

    update(dt) {
        super.update(dt);

        const player = this.game.player;
        const dist = Math.abs(player.x - this.x);

        if (!this.diving && dist < 200 && player.y > this.y) {
            this.diving = true;
            this.diveTarget = player.y;
        }

        if (this.diving) {
            this.y += 4 * dt * 60;
            if (this.y > this.diveTarget + 50) {
                this.diving = false;
            }
        } else {
            if (this.y > this.returnY) {
                this.y -= 2 * dt * 60;
            }
            this.x += Math.sin(this.animTimer * 2) * 0.5;
        }
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width/2, this.y + this.height/2);

        // Wings
        ctx.fillStyle = '#8B4513';
        const wingSpread = this.diving ? 15 : Math.sin(this.animTimer * 5) * 8;
        ctx.beginPath();
        ctx.ellipse(-20, wingSpread, 12, 20, -0.3, 0, Math.PI * 2);
        ctx.ellipse(20, wingSpread, 12, 20, 0.3, 0, Math.PI * 2);
        ctx.fill();

        // Body
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.ellipse(0, 5, 15, 20, 0, 0, Math.PI * 2);
        ctx.fill();

        // Belly
        ctx.fillStyle = '#D2B48C';
        ctx.beginPath();
        ctx.ellipse(0, 10, 10, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        // Head
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.arc(0, -12, 14, 0, Math.PI * 2);
        ctx.fill();

        // Eye circles
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(-6, -12, 7, 0, Math.PI * 2);
        ctx.arc(6, -12, 7, 0, Math.PI * 2);
        ctx.fill();

        // Pupils
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(-5, -11, 4, 0, Math.PI * 2);
        ctx.arc(7, -11, 4, 0, Math.PI * 2);
        ctx.fill();

        // Beak
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(4, -2);
        ctx.lineTo(-4, -2);
        ctx.fill();

        // Ear tufts
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.moveTo(-10, -20);
        ctx.lineTo(-6, -30);
        ctx.lineTo(-2, -20);
        ctx.moveTo(10, -20);
        ctx.lineTo(6, -30);
        ctx.lineTo(2, -20);
        ctx.fill();

        ctx.restore();
    }
}

class Bat extends Enemy {
    constructor(x, y, config, game) {
        super(x, y, config, game);
        this.width = 35;
        this.height = 25;
        this.speed = 2.5;
        this.flyOffset = Math.random() * Math.PI * 2;
    }

    update(dt) {
        super.update(dt);
        this.x += this.speed * this.direction * dt * 60;
        if (Math.abs(this.x - this.startX) > this.moveRange) {
            this.direction *= -1;
        }
        this.flyOffset += dt * 8;
        this.y = this.startY + Math.sin(this.flyOffset) * 20;
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width/2, this.y + this.height/2);
        if (this.direction < 0) ctx.scale(-1, 1);

        // Wings
        const wingFlap = Math.sin(this.animTimer * 20) * 15;
        ctx.fillStyle = '#4A4A4A';
        ctx.beginPath();
        ctx.moveTo(-5, 0);
        ctx.quadraticCurveTo(-25, -10 + wingFlap, -30, 5 + wingFlap);
        ctx.quadraticCurveTo(-15, 10, -5, 5);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(5, 0);
        ctx.quadraticCurveTo(25, -10 + wingFlap, 30, 5 + wingFlap);
        ctx.quadraticCurveTo(15, 10, 5, 5);
        ctx.fill();

        // Body
        ctx.fillStyle = '#2F2F2F';
        ctx.beginPath();
        ctx.ellipse(0, 3, 8, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        // Head
        ctx.beginPath();
        ctx.arc(0, -5, 7, 0, Math.PI * 2);
        ctx.fill();

        // Ears
        ctx.beginPath();
        ctx.moveTo(-5, -8);
        ctx.lineTo(-8, -18);
        ctx.lineTo(-2, -10);
        ctx.moveTo(5, -8);
        ctx.lineTo(8, -18);
        ctx.lineTo(2, -10);
        ctx.fill();

        // Eyes
        ctx.fillStyle = '#FF0000';
        ctx.beginPath();
        ctx.arc(-3, -5, 2, 0, Math.PI * 2);
        ctx.arc(3, -5, 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

class Spider extends Enemy {
    constructor(x, y, config, game) {
        super(x, y, config, game);
        this.width = 30;
        this.height = 25;
        this.ropeLength = 0;
        this.maxRope = config.ropeLength || 150;
        this.descending = true;
        this.ceilingY = y;
    }

    update(dt) {
        super.update(dt);
        if (this.descending) {
            this.ropeLength += 2 * dt * 60;
            if (this.ropeLength >= this.maxRope) {
                this.descending = false;
            }
        } else {
            this.ropeLength -= 1.5 * dt * 60;
            if (this.ropeLength <= 0) {
                this.ropeLength = 0;
                this.descending = true;
            }
        }
        this.y = this.ceilingY + this.ropeLength;
    }

    render(ctx) {
        // Web line
        ctx.strokeStyle = '#CCC';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x + this.width/2, this.ceilingY);
        ctx.lineTo(this.x + this.width/2, this.y);
        ctx.stroke();

        ctx.save();
        ctx.translate(this.x + this.width/2, this.y + this.height/2);

        // Legs
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
            const angle = -0.8 + i * 0.5;
            const legWiggle = Math.sin(this.animTimer * 10 + i) * 3;
            ctx.beginPath();
            ctx.moveTo(-8, 0);
            ctx.quadraticCurveTo(-15, -10 + legWiggle, -20, 5 + legWiggle);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(8, 0);
            ctx.quadraticCurveTo(15, -10 + legWiggle, 20, 5 + legWiggle);
            ctx.stroke();
        }

        // Body
        ctx.fillStyle = '#222';
        ctx.beginPath();
        ctx.ellipse(0, 5, 10, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        // Head
        ctx.beginPath();
        ctx.arc(0, -5, 8, 0, Math.PI * 2);
        ctx.fill();

        // Eyes (8 of them!)
        ctx.fillStyle = '#FF0000';
        ctx.beginPath();
        ctx.arc(-4, -7, 2, 0, Math.PI * 2);
        ctx.arc(4, -7, 2, 0, Math.PI * 2);
        ctx.arc(-2, -4, 1.5, 0, Math.PI * 2);
        ctx.arc(2, -4, 1.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

class Guard extends Enemy {
    constructor(x, y, config, game) {
        super(x, y, config, game);
        this.width = 40;
        this.height = 55;
        this.speed = 1.2;
    }

    update(dt) {
        super.update(dt);
        this.x += this.speed * this.direction * dt * 60;
        if (Math.abs(this.x - this.startX) > this.moveRange) {
            this.direction *= -1;
        }
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width/2, this.y + this.height/2);
        if (this.direction < 0) ctx.scale(-1, 1);

        const walkBob = Math.sin(this.animTimer * 8) * 2;

        // Body (armor)
        ctx.fillStyle = '#4A4A4A';
        ctx.fillRect(-15, -10 + walkBob, 30, 35);

        // Chest plate shine
        ctx.fillStyle = '#6A6A6A';
        ctx.fillRect(-12, -5 + walkBob, 10, 20);

        // Helmet
        ctx.fillStyle = '#3A3A3A';
        ctx.beginPath();
        ctx.arc(0, -18 + walkBob, 14, 0, Math.PI * 2);
        ctx.fill();

        // Visor
        ctx.fillStyle = '#222';
        ctx.fillRect(-10, -22 + walkBob, 20, 8);

        // Eyes behind visor
        ctx.fillStyle = '#FF6B35';
        ctx.beginPath();
        ctx.arc(-4, -19 + walkBob, 2, 0, Math.PI * 2);
        ctx.arc(4, -19 + walkBob, 2, 0, Math.PI * 2);
        ctx.fill();

        // Helmet plume
        ctx.fillStyle = '#C41E3A';
        ctx.beginPath();
        ctx.moveTo(0, -32 + walkBob);
        ctx.quadraticCurveTo(10, -35, 5, -20 + walkBob);
        ctx.quadraticCurveTo(0, -28, 0, -32 + walkBob);
        ctx.fill();

        // Legs
        const legMove = Math.sin(this.animTimer * 8) * 5;
        ctx.fillStyle = '#3A3A3A';
        ctx.fillRect(-12, 25 + walkBob, 10, 15 + legMove);
        ctx.fillRect(2, 25 + walkBob, 10, 15 - legMove);

        // Spear
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(18, -35 + walkBob, 4, 60);
        ctx.fillStyle = '#C0C0C0';
        ctx.beginPath();
        ctx.moveTo(20, -35 + walkBob);
        ctx.lineTo(25, -45 + walkBob);
        ctx.lineTo(15, -45 + walkBob);
        ctx.fill();

        ctx.restore();
    }
}

class Ghost extends Enemy {
    constructor(x, y, config, game) {
        super(x, y, config, game);
        this.width = 35;
        this.height = 45;
        this.speed = 1.5;
        this.floatOffset = Math.random() * Math.PI * 2;
    }

    update(dt) {
        super.update(dt);
        this.x += this.speed * this.direction * dt * 60;
        if (Math.abs(this.x - this.startX) > this.moveRange) {
            this.direction *= -1;
        }
        this.floatOffset += dt * 3;
        this.y = this.startY + Math.sin(this.floatOffset) * 10;
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width/2, this.y + this.height/2);
        if (this.direction < 0) ctx.scale(-1, 1);

        const wobble = Math.sin(this.animTimer * 5);

        // Ghost body
        ctx.fillStyle = 'rgba(200, 200, 255, 0.7)';
        ctx.beginPath();
        ctx.moveTo(-15, 20);
        for (let i = 0; i < 5; i++) {
            ctx.lineTo(-15 + i * 7.5, 15 + (i % 2) * 10 + wobble * 3);
        }
        ctx.lineTo(15, 20);
        ctx.lineTo(15, -10);
        ctx.arc(0, -10, 15, 0, Math.PI, true);
        ctx.lineTo(-15, -10);
        ctx.fill();

        // Eyes
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.ellipse(-5, -5, 4, 6, 0, 0, Math.PI * 2);
        ctx.ellipse(5, -5, 4, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Mouth
        ctx.beginPath();
        ctx.arc(0, 5, 5, 0, Math.PI);
        ctx.fill();

        ctx.restore();
    }
}

class Bird extends Enemy {
    constructor(x, y, config, game) {
        super(x, y, config, game);
        this.width = 30;
        this.height = 20;
        this.speed = 3;
        this.flyOffset = 0;
    }

    update(dt) {
        super.update(dt);
        this.x += this.speed * this.direction * dt * 60;
        if (Math.abs(this.x - this.startX) > this.moveRange) {
            this.direction *= -1;
        }
        this.flyOffset += dt * 6;
        this.y = this.startY + Math.sin(this.flyOffset) * 25;
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width/2, this.y + this.height/2);
        if (this.direction < 0) ctx.scale(-1, 1);

        // Wings
        const wingFlap = Math.sin(this.animTimer * 15) * 12;
        ctx.fillStyle = '#4169E1';
        ctx.beginPath();
        ctx.ellipse(-8, wingFlap, 10, 15, -0.3, 0, Math.PI * 2);
        ctx.ellipse(8, wingFlap, 10, 15, 0.3, 0, Math.PI * 2);
        ctx.fill();

        // Body
        ctx.fillStyle = '#4169E1';
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Head
        ctx.beginPath();
        ctx.arc(10, -2, 7, 0, Math.PI * 2);
        ctx.fill();

        // Beak
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.moveTo(15, -2);
        ctx.lineTo(22, 0);
        ctx.lineTo(15, 2);
        ctx.fill();

        // Eye
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(12, -3, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(13, -3, 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Tail
        ctx.fillStyle = '#4169E1';
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.lineTo(-22, -5);
        ctx.lineTo(-22, 5);
        ctx.fill();

        ctx.restore();
    }
}

class Vortex extends Enemy {
    constructor(x, y, config, game) {
        super(x, y, config, game);
        this.width = 50;
        this.height = 60;
        this.rotation = 0;
        this.pushForce = config.pushForce || 8;
    }

    update(dt) {
        super.update(dt);
        this.rotation += dt * 5;

        // Push player if nearby
        const player = this.game.player;
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 100) {
            const force = (1 - dist / 100) * this.pushForce;
            player.vx += (dx / dist) * force * dt;
            player.vy -= force * 0.5 * dt;
        }
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width/2, this.y + this.height/2);
        ctx.rotate(this.rotation);

        // Vortex spirals
        for (let i = 0; i < 3; i++) {
            ctx.rotate(Math.PI * 2 / 3);
            ctx.fillStyle = `rgba(135, 206, 235, ${0.6 - i * 0.15})`;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(20, -10, 10, -30);
            ctx.quadraticCurveTo(5, -20, 0, 0);
            ctx.fill();
        }

        // Center
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}
