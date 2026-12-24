// menu.js
// Autores: Hugo Mazarío Ros y Diego Sánchez Álvarez

// Gestiona el menú inicial del juego: dibuja el logo y el texto de inicio,
// y detecta cuándo el jugador pulsa Espacio o hace clic para empezar.

class Menu {
    /**
     * @param {HTMLCanvasElement} canvas Lienzo del juego.
     * @param {CanvasRenderingContext2D} context Contexto 2D del canvas.
     * @param {Function} onStart Función que se ejecutará al iniciar el nivel 1.
     */
    constructor(canvas, context, onStart) {
        this.canvas = canvas;
        this.context = context;
        this.onStart = onStart;
        this.active = true;

        this.logo = new Image();
        this.logo.src = './Arkanoid_Sprites/ArkanoidLogo.png';

        this.blinkTimer = 0;

        this.handleKeyDown = this.handleKeyDown.bind(this);
        this.handleClick = this.handleClick.bind(this);

        this.initEvents();
    }

    initEvents() {
        document.addEventListener('keydown', this.handleKeyDown);
        this.canvas.addEventListener('mousedown', this.handleClick);
    }

    removeEvents() {
        document.removeEventListener('keydown', this.handleKeyDown);
        this.canvas.removeEventListener('mousedown', this.handleClick);
    }

    handleKeyDown(event) {
        if (!this.active) return;

        if (event.code === 'Space' || event.key === ' ') {
            event.preventDefault();
            this.startGame();
        }
    }

    handleClick() {
        if (!this.active) return;
        this.startGame();
    }

    startGame() {
        this.active = false;
        this.removeEvents();
        if (typeof this.onStart === 'function') {
            this.onStart();
        }
    }

    draw() {
        if (!this.active) return;

        const ctx = this.context;
        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.clearRect(0, 0, w, h);

        // Dibujar el logo centrado y un poco por encima de la mitad
        if (this.logo.complete && this.logo.naturalWidth > 0) {
            const maxLogoWidth = w * 0.8;
            const scale = Math.min(1, maxLogoWidth / this.logo.naturalWidth);
            const logoWidth = this.logo.naturalWidth * scale;
            const logoHeight = this.logo.naturalHeight * scale;

            const logoX = (w - logoWidth) / 2;
            const logoY = (h * 0.36) - (logoHeight / 2);

            ctx.drawImage(this.logo, logoX, logoY, logoWidth, logoHeight);
        }

        // Texto inferior con parpadeo suave
        this.blinkTimer += 0.04;
        const alpha = 0.45 + 0.55 * Math.abs(Math.sin(this.blinkTimer));

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Pulsa ESPACIO o haz clic para empezar', w / 2, h - 55);
        ctx.restore();
    }
}