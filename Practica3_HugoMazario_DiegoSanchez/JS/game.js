// game.js
// Autores: Hugo Mazarío Ros y Diego Sánchez Álvarez

// Controla la creación de objetos, el bucle principal y los estados del juego.
// En cada frame lee la entrada, actualiza la lógica y dibuja la escena.

class Game {
    static LIVES = 3;
    static MAX_LIVES = 5;    // Límite de vidas (caben en el marcador)
    static BORDER = 16;      // grosor de los bordes (sprites)
    static BRICKS_TOP = 80;  // y donde empieza el bloque de ladrillos

    // Puntuaciones a las que se gana una vida extra (una vez cada una).
    // Con los 5 niveles actuales se pueden conseguir unos 31.000 puntos, por eso
    // están a 10.000 y 25.000. Si se añaden más niveles, se pueden subir.
    static EXTRA_LIFE_SCORES = [10000, 25000];

    static POWERUP_DROP_CHANCE = 0.15; // Probabilidad de que un ladrillo roto suelte cápsula
    static POWERUP_SCORE = 500;        // Puntos por recoger una cápsula
    static MAX_BALLS = 5;              // Máximo de bolas a la vez con el power-up D
    static EFFECT_SECONDS = { S: 8, C: 12 }; // Duración en seguyndos de los power-ups temporales (E y D no caducan por tiempo)
    static HIGHSCORE_KEY = 'arkanoid-record';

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
        this.balls = [];            // Puede haber varias bolas con el power-up D
        this.field = null;          // BrickField del nivel actual
        this.powerups = [];         // Cápsulas que están cayendo
        this.particles = new ParticleSystem();

        // Efectos de power-up activos
        this.catchActive = false;   // Power-up C: la pala atrapa la bola
        this.activeEffect = null;   // Letra del último efecto recogido (para el marcador)
        this.effectTime = 0;        // Segundos que le quedan al efecto temporal activo
        this.effectTotal = 0;       // Duración total del efecto (para dibujar la barra)

        // Estado de la partida
        this.state = 'ready';
        this.score = 0;
        this.highScore = this.loadHighScore();
        this.nextLifeIndex = 0;     // Siguiente umbral de EXTRA_LIFE_SCORES por alcanzar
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
        this.nextLifeIndex = 0;
        this.lives = Game.LIVES;
        this.loadLevel(0);
    }

    /**
     * Carga un nivel y prepara la bola y la pala.
     * La puntuación y las vidas NO se tocan: se conservan al pasar de nivel.
     * @param {number} index - Índice del nivel.
     */
    loadLevel(index) {
        this.levelIndex = index;
        // El bloque de ladrillos se centra horizontalmente en el canvas
        const columns = LEVELS[index][0].length;
        const offsetLeft = (this.canvas.width - columns * Brick.WIDTH) / 2;
        this.field = new BrickField(LEVELS[index], offsetLeft, Game.BRICKS_TOP);
        this.particles.clear();
        this.resetBallAndPaddle();
        this.particles.floatText(this.canvas.width / 2, 200, `NIVEL ${index + 1}`, '#fff', 1.6);
        this.state = 'ready';
    }

    /**
     * Deja una sola bola pegada a la pala y quita power-ups y efectos activos
     * (al empezar un nivel o al perder una vida).
     */
    resetBallAndPaddle() {
        this.powerups = [];
        this.clearEffects();
        this.paddle.reset();
        const ball = new Ball(this.sprites.ball);
        ball.attachTo(this.paddle);
        this.balls = [ball];
    }

    /** Quita los efectos de power-up activos (pala ancha y bola atrapadora). */
    clearEffects() {
        this.catchActive = false;
        this.activeEffect = null;
        this.effectTime = 0;
        this.effectTotal = 0;

        // Si había bola lenta, cada bola recupera la velocidad que llevaba
        for (const b of this.balls) {
            if (b.preSlowSpeed !== null) {
                b.setSpeed(b.preSlowSpeed);
                b.preSlowSpeed = null;
            }
        }
        this.paddle.normalize();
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

        // Las partículas siguen animándose en todos los estados menos en pausa
        if (this.state !== 'paused') this.particles.update(dt);

        switch (this.state) {
            case 'ready':
                // La pala se mueve y la bola va pegada a ella hasta lanzarla
                this.paddle.update(dt, this.input);
                this.balls[0].attachTo(this.paddle);
                if (this.input.action) {
                    this.balls[0].launch();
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
        this.updatePowerUps(dt);
        this.updateEffectTimer(dt);
        this.updateStuckBalls();

        // Un clic (o espacio) suelta las bolas atrapadas por el power-up C
        if (this.input.action) this.releaseBalls();

        // Estela de cada bola en movimiento (una vez por frame)
        for (const ball of this.balls) {
            if (!ball.stuck) this.particles.trail(ball.x, ball.y);
        }

        // Dividimos el frame en 4 sub-pasos: con la bola rápida evita que
        // "atraviese" un ladrillo entre un frame y el siguiente (tunneling).
        const STEPS = 4;
        for (let i = 0; i < STEPS && this.state === 'playing'; i++) {
            this.stepBalls(dt / STEPS);
        }
    }

    /**
     * Ejecuta un sub-paso de simulación de todas las bolas.
     * @param {number} dt - Tiempo del sub-paso.
     */
    stepBalls(dt) {
        for (const ball of this.balls) {
            if (ball.stuck) continue; // Una bola atrapada no se mueve sola

            // 1. Movimiento + paredes
            ball.update(dt, this.bounds);

            // 2. Pala
            if (ball.collideWithPaddle(this.paddle)) {
                this.particles.sparks(ball.x, this.paddle.y, '#9be7ff', 3);
                if (this.catchActive) this.catchBall(ball);
            }

            // 3. Ladrillos
            const hit = this.field.checkBall(ball);
            if (hit) this.handleBrickHit(hit, ball);
        }

        // 4. ¿Nivel completado?
        if (this.field.remaining === 0) {
            this.completeLevel();
            return;
        }

        // 5. Bolas perdidas: se quitan las que han caído. Si no queda ninguna, se pierde una vida.
        this.balls = this.balls.filter((b) => !b.isLost(this.canvas.height));
        if (this.balls.length === 0) this.loseLife();
    }

    /**
     * Gestiona un golpe de la bola contra un ladrillo: puntos, partículas, velocidad y cápsulas.
     * @param {{brick: Brick, destroyed: boolean}} hit - Resultado de la colisión.
     * @param {Ball} ball - Bola que ha golpeado.
     */
    handleBrickHit(hit, ball) {
        const brick = hit.brick;
        if (hit.destroyed) {
            this.addScore(brick.points);
            this.particles.burst(brick.getCenterX(), brick.y + brick.h / 2, brick.color);
            // Cada ladrillo destruido acelera un poco la bola (como en el original).
            // Con la bola lenta no acelera: la aceleración se guarda y se aplica al terminar el efecto.
            if (ball.preSlowSpeed !== null) {
                ball.preSlowSpeed += Ball.SPEED_STEP;
            } else {
                ball.setSpeed(ball.speed + Ball.SPEED_STEP);
            }
            this.maybeDropPowerUp(brick);
        } else {
            // Golpe a un ladrillo duro: solo chispas
            this.particles.sparks(ball.x, ball.y, '#ffffff', 4);
        }
    }

    /** Pasa al siguiente nivel o termina el juego si era el último. */
    completeLevel() {
        if (this.levelIndex + 1 >= LEVELS.length) this.state = 'win';
        else this.loadLevel(this.levelIndex + 1);
    }

    /** Resta una vida y deja la bola lista, o termina la partida si no quedan. */
    loseLife() {
        this.lives--;
        // Explosión roja en la pala al perder la bola
        this.particles.burst(this.paddle.getCenterX(), this.paddle.y, '#ff595e', 24);
        if (this.lives <= 0) {
            this.state = 'gameover';
        } else {
            this.resetBallAndPaddle();
            this.state = 'ready';
        }
    }

    // ---------- Puntuación y vidas ----------

    /**
     * Suma puntos, actualiza el récord y da vidas extra al pasar los umbrales.
     * @param {number} points - Puntos a sumar.
     */
    addScore(points) {
        this.score += points;
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.saveHighScore();
        }
        // "while" por si una sola suma de puntos cruzara dos umbrales a la vez
        while (this.nextLifeIndex < Game.EXTRA_LIFE_SCORES.length &&
            this.score >= Game.EXTRA_LIFE_SCORES[this.nextLifeIndex]) {
            this.nextLifeIndex++;
            this.gainLife();
        }
    }

    /** Da una vida extra (hasta el máximo) y muestra un aviso. */
    gainLife() {
        if (this.lives < Game.MAX_LIVES) this.lives++;
        this.particles.floatText(this.canvas.width / 2, this.paddle.y - 40, '¡VIDA EXTRA!', '#ffd54f', 1.6);
    }

    /** @returns {number} Récord guardado en el navegador (0 si no hay). */
    loadHighScore() {
        try {
            return parseInt(localStorage.getItem(Game.HIGHSCORE_KEY), 10) || 0;
        } catch (e) {
            return 0; // localStorage puede estar bloqueado: no pasa nada
        }
    }

    /** Guarda el récord en el navegador. */
    saveHighScore() {
        try {
            localStorage.setItem(Game.HIGHSCORE_KEY, String(this.highScore));
        } catch (e) { /* Sin almacenamiento: el récord solo dura la partida */ }
    }

    // ---------- Power-ups ----------

    /**
     * Con cierta probabilidad, suelta una cápsula desde el ladrillo roto.
     * @param {Brick} brick - Ladrillo destruido.
     */
    maybeDropPowerUp(brick) {
        if (this.powerups.length >= 3) return; // Nunca demasiadas a la vez
        if (Math.random() < Game.POWERUP_DROP_CHANCE) {
            this.powerups.push(new PowerUp(brick.getCenterX(), brick.y, PowerUp.randomType()));
        }
    }

    /**
     * Mueve las cápsulas, recoge las que toca la pala y elimina las que caen fuera.
     * @param {number} dt - Tiempo transcurrido desde el último frame.
     */
    updatePowerUps(dt) {
        for (const p of this.powerups) {
            p.update(dt);
            if (p.intersects(this.paddle)) {
                this.collectPowerUp(p);
                p.collected = true;
            }
        }
        this.powerups = this.powerups.filter((p) => !p.collected && p.y < this.canvas.height);
    }

    /**
     * Aplica el efecto de una cápsula recogida.
     * @param {PowerUp} p - Cápsula recogida.
     */
    collectPowerUp(p) {
        this.addScore(Game.POWERUP_SCORE);
        this.particles.floatText(p.getCenterX(), this.paddle.y - 14, p.info.name, p.info.color);

        if (p.type === 'P') {
            this.gainLife(); // La vida extra no cancela los otros efectos
            return;
        }

        // Como en el original, una cápsula nueva sustituye al efecto anterior
        this.clearEffects();
        this.activeEffect = p.type;

        const seconds = Game.EFFECT_SECONDS[p.type];
        if (seconds) {
            this.effectTime = seconds;
            this.effectTotal = seconds;
        }

        switch (p.type) {
            case 'E':
                this.paddle.widen();
                break;
            case 'S':
                for (const b of this.balls) {
                    b.preSlowSpeed = b.speed; // Se guarda para restaurarla al acabar el efecto.
                    b.setSpeed(Ball.START_SPEED * 0.7);
                }
                break;
            case 'C':
                this.catchActive = true;
                break;
            case 'D':
                this.splitBalls();
                break;
        }
    }

    updateEffectTimer(dt) {
        if (this.effectTime <= 0) return;
        this.effectTime -= dt;
        if (this.effectTime <= 0) {
            this.releaseBalls(); // Si el efecto era C, la bola atrapada sale sola
            this.clearEffects();
            this.particles.floatText(this.canvas.width / 2, this.paddle.y - 30, 'FIN DEL EFECTO', '#fff', 1);
        }
    }

    /** Power-up D: cada bola en juego se divide en tres (hasta MAX_BALLS). */
    splitBalls() {
        this.releaseBalls(); // Si alguna estaba atrapada, la soltamos primero
        for (const ball of [...this.balls]) {
            if (this.balls.length + 2 > Game.MAX_BALLS) break;
            this.balls.push(ball.spawnRotated(0.4));
            this.balls.push(ball.spawnRotated(-0.4));
        }
    }

    /**
     * Power-up C: deja la bola pegada a la pala en el punto donde la ha tocado.
     * @param {Ball} ball - Bola que acaba de rebotar en la pala.
     */
    catchBall(ball) {
        ball.stuck = true;
        ball.vx = 0;
        ball.vy = 0;
        ball.y = this.paddle.y - ball.r;
        const half = this.paddle.w / 2;
        ball.stickOffset = Math.max(-half, Math.min(half, ball.x - this.paddle.getCenterX()));
    }

    /** Mantiene las bolas atrapadas pegadas a la pala mientras esta se mueve. */
    updateStuckBalls() {
        for (const ball of this.balls) {
            if (!ball.stuck) continue;
            ball.x = this.paddle.getCenterX() + ball.stickOffset;
            ball.y = this.paddle.y - ball.r;
        }
    }

    /** Suelta las bolas atrapadas con un ángulo según dónde estén en la pala. */
    releaseBalls() {
        for (const ball of this.balls) {
            if (!ball.stuck) continue;
            const rel = ball.stickOffset / (this.paddle.w / 2); // -1 (izquierda) a 1 (derecha)
            ball.launch(rel * Ball.MAX_ANGLE * 0.8);
        }
    }

    // ---------- Dibujado ----------

    /** Limpia el canvas y dibuja todos los elementos y textos de la partida. */
    draw() {
        const ctx = this.context;
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawBackground();
        this.field.draw(ctx);
        for (const p of this.powerups) p.draw(ctx);
        this.paddle.draw(ctx);
        for (const ball of this.balls) ball.draw(ctx);
        this.particles.draw(ctx);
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

    /** Dibuja el marcador: puntos, récord, nivel, efecto activo y vidas. */
    drawHud() {
        const ctx = this.context;
        ctx.font = 'bold 12px "Courier New", monospace';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff';

        ctx.textAlign = 'left';
        ctx.fillText(`PUNTOS ${this.score}`, Game.BORDER + 8, 34);
        ctx.fillStyle = '#ffd54f';
        ctx.fillText(`RÉCORD ${this.highScore}`, Game.BORDER + 8, 52);

        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.fillText(`NIVEL ${this.levelIndex + 1}`, this.canvas.width / 2, 34);

        // Nombre del power-up activo, con su color
        if (this.activeEffect) {
            const info = PowerUp.TYPES[this.activeEffect];
            ctx.font = 'bold 10px "Courier New", monospace';
            ctx.fillStyle = info.color;
            const timed = this.effectTotal > 0;
            const label = timed ? `${info.name} ${Math.ceil(this.effectTime)}s` : info.name;
            ctx.fillText(label, this.canvas.width / 2, 50);

            // Barra que se vacía con el tiempo; parpadea en los últimos 3 segundos
            if (timed) {
                const barWidth = 70;
                const barX = (this.canvas.width - barWidth) / 2;
                const blink = this.effectTime < 3 && Math.floor(this.effectTime * 4) % 2 === 0;
                ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
                ctx.fillRect(barX - 1, 57, barWidth + 2, 6);
                ctx.globalAlpha = blink ? 0.35 : 1;
                ctx.fillStyle = info.color;
                ctx.fillRect(barX, 58, barWidth * (this.effectTime / this.effectTotal), 4);
                ctx.globalAlpha = 1;
            }
        }

        // Una mini-pala por vida
        for (let i = 0; i < this.lives; i++) {
            const x = this.canvas.width - Game.BORDER - 8 - (i + 1) * 28;
            ctx.drawImage(this.sprites.racket, x, 40, 24, 7);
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
