// Power-up types and their effects are handled in player.js
// This file contains helper functions for power-up rendering and effects

const POWERUP_TYPES = {
    speed: {
        name: 'Rýchlosť',
        color: '#FFD700',
        glowColor: 'rgba(255, 215, 0, 0.4)',
        icon: '⚡',
        duration: 5,
        effect: 'speedMultiplier',
        value: 1.8
    },
    invincible: {
        name: 'Nezraniteľnosť',
        color: '#00CED1',
        glowColor: 'rgba(0, 206, 209, 0.4)',
        icon: '🛡️',
        duration: 5,
        effect: 'invincible',
        value: true
    },
    superjump: {
        name: 'Super skok',
        color: '#32CD32',
        glowColor: 'rgba(50, 205, 50, 0.4)',
        icon: '🚀',
        duration: 5,
        effect: 'jumpMultiplier',
        value: 1.5
    }
};

function getPowerupInfo(type) {
    return POWERUP_TYPES[type] || POWERUP_TYPES.speed;
}

function createPowerupParticles(x, y, type, game) {
    const info = getPowerupInfo(type);
    for (let i = 0; i < 15; i++) {
        game.particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10 - 3,
            life: 0.6 + Math.random() * 0.4,
            color: info.color,
            size: 4 + Math.random() * 5
        });
    }
}

// Floating text effect for power-up collection
class FloatingText {
    constructor(x, y, text, color) {
        this.x = x;
        this.y = y;
        this.text = text;
        this.color = color;
        this.life = 1.5;
        this.vy = -2;
    }

    update(dt) {
        this.y += this.vy;
        this.life -= dt;
    }

    render(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.font = 'bold 16px Arial';
        ctx.fillStyle = this.color;
        ctx.textAlign = 'center';
        ctx.fillText(this.text, this.x, this.y);
        ctx.restore();
    }
}
