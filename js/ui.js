class UI {
    constructor(game) {
        this.game = game;
    }

    init() {
        this.setupMenuButtons();
        this.updateLevelSelect();
    }

    setupMenuButtons() {
        // Main menu buttons
        document.getElementById('btn-play').addEventListener('click', () => {
            this.game.startGame(1);
        });

        document.getElementById('btn-levels').addEventListener('click', () => {
            this.updateLevelSelect();
            document.getElementById('main-menu').classList.add('hidden');
            document.getElementById('level-select').classList.remove('hidden');
        });

        document.getElementById('btn-controls').addEventListener('click', () => {
            document.getElementById('main-menu').classList.add('hidden');
            document.getElementById('controls-screen').classList.remove('hidden');
        });

        // Back buttons
        document.getElementById('btn-back-menu').addEventListener('click', () => {
            document.getElementById('level-select').classList.add('hidden');
            document.getElementById('main-menu').classList.remove('hidden');
        });

        document.getElementById('btn-back-controls').addEventListener('click', () => {
            document.getElementById('controls-screen').classList.add('hidden');
            document.getElementById('main-menu').classList.remove('hidden');
        });

        // Pause menu buttons
        document.getElementById('btn-resume').addEventListener('click', () => {
            this.game.togglePause();
        });

        document.getElementById('btn-restart').addEventListener('click', () => {
            document.getElementById('pause-menu').classList.add('hidden');
            this.game.startGame(this.game.currentLevel);
        });

        document.getElementById('btn-quit').addEventListener('click', () => {
            document.getElementById('pause-menu').classList.add('hidden');
            this.showMenu();
        });

        // Game over buttons
        document.getElementById('btn-retry').addEventListener('click', () => {
            document.getElementById('game-over').classList.add('hidden');
            this.game.startGame(this.game.currentLevel);
        });

        document.getElementById('btn-menu-gameover').addEventListener('click', () => {
            document.getElementById('game-over').classList.add('hidden');
            this.showMenu();
        });

        // Victory buttons
        document.getElementById('btn-next-level').addEventListener('click', () => {
            document.getElementById('victory-screen').classList.add('hidden');
            if (this.game.currentLevel < 5) {
                this.game.startGame(this.game.currentLevel + 1);
            } else {
                this.showMenu();
            }
        });

        document.getElementById('btn-menu-victory').addEventListener('click', () => {
            document.getElementById('victory-screen').classList.add('hidden');
            this.showMenu();
        });

        // Level select buttons
        document.querySelectorAll('.level-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const level = parseInt(btn.dataset.level);
                if (level <= this.game.maxUnlockedLevel) {
                    this.game.startGame(level);
                }
            });
        });
    }

    updateLevelSelect() {
        document.querySelectorAll('.level-btn').forEach(btn => {
            const level = parseInt(btn.dataset.level);
            if (level <= this.game.maxUnlockedLevel) {
                btn.classList.remove('locked');
                btn.classList.add('unlocked');
                const lock = btn.querySelector('.lock');
                if (lock) lock.style.display = 'none';
            } else {
                btn.classList.add('locked');
                btn.classList.remove('unlocked');
                const lock = btn.querySelector('.lock');
                if (lock) lock.style.display = 'block';
            }
        });
    }

    showMenu() {
        this.game.state = 'menu';
        document.getElementById('hud').classList.add('hidden');
        document.getElementById('mobile-controls').classList.add('hidden');
        document.getElementById('main-menu').classList.remove('hidden');
        this.updateLevelSelect();
    }

    updateHUD() {
        // Lives - using safe DOM methods
        const livesContainer = document.getElementById('lives');
        while (livesContainer.firstChild) {
            livesContainer.removeChild(livesContainer.firstChild);
        }
        for (let i = 0; i < 3; i++) {
            const heart = document.createElement('span');
            heart.textContent = i < this.game.lives ? '❤️' : '🖤';
            livesContainer.appendChild(heart);
        }

        // Coins
        document.getElementById('coin-count').textContent = this.game.coinCount;

        // Level
        document.getElementById('level-number').textContent = this.game.currentLevel;
    }

    showPowerupBar(type, duration) {
        const bar = document.getElementById('powerup-bar');
        const fill = document.getElementById('powerup-fill');

        bar.classList.remove('hidden');
        fill.className = 'powerup-fill ' + type;
        fill.style.width = '100%';
    }

    hidePowerupBar() {
        document.getElementById('powerup-bar').classList.add('hidden');
    }

    updatePowerupBar(progress) {
        const fill = document.getElementById('powerup-fill');
        fill.style.width = (progress * 100) + '%';
    }
}
