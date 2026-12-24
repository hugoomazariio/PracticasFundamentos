// game.js
// Autores: Hugo Mazarío Ros y Diego Sánchez Álvarez

// Controla la creación de objetos, el bucle principal y los estados del juego.
// En cada frame lee la entrada, actualiza la lógica y dibuja la escena.

class Game {
    static LIVES = 3;
    static BORDER = 16;      // grosor de los bordes (sprites)
    static BRICKS_TOP = 80;  // y donde empieza el bloque de ladrillos

    /**
     * Inicializa el canvas, los sprites, los controles y los objetos del juego.
     * @param {HTMLCanvasElement} canvas - Canvas principal.
     */
    constructor(canvas) {
        this.canvas = canvas;
        this.context = canvas.getContext('2d');

        canvas.width = 448;
        canvas.height = 400;
        // Los sprites son pixel art pequeño: sin suavizado se ven nítidos al escalarlos
        this.context.imageSmoothingEnabled = false;

        // Sprites cargados desde las etiquetas <img hidden> del HTML
        this.sprites = {
            racket: document.querySelector('#sprite'),
            ball: document.querySelector('#ball'),
            borderLeft: document.querySelector('#borderLeft'),
            borderRight: document.querySelector('#borderRight'),
            borderTop: document.querySelector('#borderTop'),
            background: document.querySelector('#bgPattern')
        };
        // El patrón de fondo se crea una sola vez (no en cada frame)
        this.bgPattern = (this.sprites.background && this.sprites.background.complete && this.sprites.background.naturalWidth > 0)
            ? this.context.createPattern(this.sprites.background, 'repeat')
            : null;

        // Zona jugable: el interior de los bordes
        this.bounds = {
            left: Game.BORDER,
            right: canvas.width - Game.BORDER,
            top: Game.BORDER
        };

        // Objetos que colaboran entre sí
        this.input = new Input(canvas);
        this.paddle = new Paddle(this.sprites.racket, canvas.height - Paddle.HEIGHT - 10, this.bounds);
        this.ball = new Ball(this.sprites.ball);
        this.field = null; // BrickField del nivel actual

        // Estado de la partida
        this.state = 'ready';
        this.score = 0;
        this.lives = Game.LIVES;
        this.levelIndex = 0;
        this.lastTime = 0;
        this.loop = this.loop.bind(this); // para usarlo como callback de requestAnimationFrame

        this.loadLevel(0);
    }

    /** Inicia el bucle principal del juego. */
    start() {
        window.requestAnimationFrame(this.loop);
    }

    /**
     * Ejecuta un frame del bucle principal.
     * @param {number} timestamp - Marca temporal de requestAnimationFrame.
     */
    loop(timestamp) {
        // dt = segundos desde el frame anterior. Lo limitamos a 1/30 s para que si
        // la pestaña se queda en segundo plano la bola no "teletransporte" al volver.
        const dt = Math.min((timestamp - this.lastTime) / 1000, 1 / 30) || 0;
        this.lastTime = timestamp;

        this.update(dt);
        this.draw();
        this.input.endFrame();

        window.requestAnimationFrame(this.loop);
    }

    /** Reinicia la puntuación y las vidas y comienza desde el primer nivel. */
    newGame() {
        this.score = 0;
        this.lives = Game.LIVES;
        this.loadLevel(0);
    }

    /**
     * Carga un nivel y prepara la bola y la pala.
     * @param {number} index - Índice del nivel.
     */
    loadLevel(index) {
        this.levelIndex = index;
        // El bloque de ladrillos se centra horizontalmente en el canvas
        const columns = LEVELS[index][0].length;
        const offsetLeft = (this.canvas.width - columns * Brick.WIDTH) / 2;
        this.field = new BrickField(LEVELS[index], offsetLeft, Game.BRICKS_TOP);
        this.resetBallAndPaddle();
        this.state = 'ready';
    }

    /** Reinicia la bola y la coloca pegada a la pala. */
    resetBallAndPaddle() {
        this.paddle.reset();
        this.ball.speed = Ball.START_SPEED;
        this.ball.attachTo(this.paddle);
    }

    /**
     * Actualiza la lógica según el estado actual.
     * @param {number} dt - Tiempo transcurrido desde el último frame.
     */
    update(dt) {
        if (this.input.wasPressed('KeyP', 'Escape')) {
            if (this.state === 'playing') this.state = 'paused';
            else if (this.state === 'paused') this.state = 'playing';
        }

        switch (this.state) {
            case 'ready':
                // La pala se mueve y la bola va pegada a ella hasta lanzarla
                this.paddle.update(dt, this.input);
                this.ball.attachTo(this.paddle);
                if (this.input.action) {
                    this.ball.launch();
                    this.state = 'playing';
                }
                break;

            case 'playing':
                this.updatePlaying(dt);
                break;

            case 'gameover':
            case 'win':
                if (this.input.action) this.newGame();
                break;

            // "paused": no se actualiza nada
        }
    }

    /**
     * Actualiza la lógica del estado de juego activo.
     * @param {number} dt - Tiempo transcurrido desde el último frame.
     */
    updatePlaying(dt) {
        this.paddle.update(dt, this.input);
        this.field.update(dt);

        // Dividimos el frame en 2 sub-pasos: con la bola rápida evita que
        // "atraviese" un ladrillo entre un frame y el siguiente (tunneling).
        const STEPS = 4;
        for (let i = 0; i < STEPS && this.state === 'playing'; i++) {
            this.stepBall(dt / STEPS);
        }
    }

    /**
     * Ejecuta un sub-paso de simulación de la bola.
     * @param {number} dt - Tiempo del sub-paso.
     */
    stepBall(dt) {
        const ball = this.ball;

        // 1. Movimiento + paredes
        ball.update(dt, this.bounds);

        // 2. Pala
        ball.collideWithPaddle(this.paddle);

        // 3. Ladrillos
        const hit = this.field.checkBall(ball);
        if (hit && hit.destroyed) {
            this.score += hit.brick.points;
            // Cada ladrillo destruido acelera un poco la bola (como en el original)
            ball.setSpeed(ball.speed + Ball.SPEED_STEP);
        }

        // 4. ¿Nivel completado?
        if (this.field.remaining === 0) {
            if (this.levelIndex + 1 >= LEVELS.length) this.state = 'win';
            else this.loadLevel(this.levelIndex + 1);
            return;
        }

        // 5. ¿Bola perdida?
        if (ball.isLost(this.canvas.height)) {
            this.lives--;
            if (this.lives <= 0) {
                this.state = 'gameover';
            } else {
                this.resetBallAndPaddle();
                this.state = 'ready';
            }
        }
    }

    /** Limpia el canvas y dibuja todos los elementos y textos de la partida. */
    draw() {
        const ctx = this.context;
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawBackground();
        this.field.draw(ctx);
        this.paddle.draw(ctx);
        this.ball.draw(ctx);
        this.drawHud();
        this.drawMessage();
    }

    /** Dibuja el patrón de fondo y los bordes del área jugable. */
    drawBackground() {
        const ctx = this.context;
        const { borderLeft, borderRight, borderTop } = this.sprites;
        if (this.bgPattern) {
            ctx.fillStyle = this.bgPattern;
            ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
        ctx.drawImage(borderLeft, 0, 0, Game.BORDER, this.canvas.height);
        ctx.drawImage(borderRight, this.canvas.width - Game.BORDER, 0, Game.BORDER, this.canvas.height);
        ctx.drawImage(borderTop, 0, 0, this.canvas.width, Game.BORDER);
    }

    /** Dibuja el marcador de puntos, nivel y vidas. */
    drawHud() {
        const ctx = this.context;
        ctx.font = 'bold 12px "Courier New", monospace';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff';

        ctx.textAlign = 'left';
        ctx.fillText(`PUNTOS ${this.score}`, Game.BORDER + 8, 40);
        ctx.textAlign = 'center';
        ctx.fillText(`NIVEL ${this.levelIndex + 1}`, this.canvas.width / 2, 40);

        for (let i = 0; i < this.lives; i++) {
            const x = this.canvas.width - Game.BORDER - 8 - (i + 1) * 28;
            ctx.drawImage(this.sprites.racket, x, 35, 24, 7);
        }
    }

    /** Dibuja el mensaje correspondiente al estado actual. */
    drawMessage() {
        const messages = {
            ready: ['Clic o ESPACIO para lanzar'],
            paused: ['PAUSA - pulsa P para continuar'],
            gameover: [`GAME OVER (${this.score} puntos)`, 'Clic o ESPACIO para reintentar'],
            win: [`¡HAS GANADO! (${this.score} puntos)`, 'Clic o ESPACIO para repetir']
        };
        const lines = messages[this.state];
        if (!lines) return;

        const ctx = this.context;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const y = this.canvas.height / 2 + 30;
        const innerMargin = 24;
        const maxWidth = this.canvas.width - Game.BORDER * 2 - innerMargin * 2;

        // Franja oscura detrás para que el texto se lea sobre el fondo
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        const boxHeight = lines.length === 1 ? 28 : 48;
        ctx.fillRect(
            Game.BORDER + innerMargin,
            y - boxHeight / 2,
            this.canvas.width - (Game.BORDER + innerMargin) * 2,
            boxHeight
        );

        ctx.fillStyle = '#fff';
        for (let i = 0; i < lines.length; i++) {
            let fontSize = 13;
            ctx.font = `bold ${fontSize}px "Courier New", monospace`;
            while (ctx.measureText(lines[i]).width > maxWidth && fontSize > 9) {
                fontSize--;
                ctx.font = `bold ${fontSize}px "Courier New", monospace`;
            }

            const lineY = lines.length === 1
                ? y
                : y + (i === 0 ? -10 : 10);
            ctx.fillText(lines[i], this.canvas.width / 2, lineY);
        }
    }
}