// ball.js
// Autores: Hugo Mazarío Ros y Diego Sánchez Álvarez

// Gestiona la posición, la velocidad y las colisiones de la bola.
// (x, y) representa el centro de la bola.

class Ball {

    static RADIUS = 4;
    static START_SPEED = 210; // Píxeles por segundo
    static MAX_SPEED = 380; // La bola nunca irá más rápido que esto
    static SPEED_STEP = 3; // Cuánto acelera cada ladrillo destruido
    static MAX_ANGLE = Math.PI / 3; // 60º, ángulo máximo al rebotar en el borde de la pala

    /**
     * Inicializa la bola con su sprite y sus valores de posición y velocidad.
     * @param {HTMLImageElement} sprite - Imagen utilizada para dibujar la bola.
     */
    constructor(sprite) {
        this.sprite = sprite;
        this.r = Ball.RADIUS;
        this.speed = Ball.START_SPEED;
        this.x = 0;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        this.stuck = true; // True si está pegada a la pala, está esperando al lanzamiento
        this.stickOffset = 0; // Distancia al centro de la pala cuando la atrapa (power-up C)
        this.preSlowSpeed = null; // Velocidad que tenía antes del power-up S, null si no está ralentizado.
    }

    /**
     * Deja la bola pegada encima de la pala.
     * @param {Paddle} paddle - Pala sobre la que se coloca la bola.
     */
    attachTo(paddle) {
        this.stuck = true;
        this.vx = 0;
        this.vy = 0;
        this.x = paddle.getCenterX();
        this.y = paddle.y - this.r;
    }

    /**
     * Lanza la bola hacia arriba cuando está pegada a la pala.
     * @param {number} angle - Ángulo respecto a la vertical (por defecto, uno ligero aleatorio).
     */
    launch(angle = Math.random() * 0.6 - 0.3) { // Por defecto entre -0.3 y 0.3 rad
        this.vx = this.speed * Math.sin(angle);
        this.vy = -this.speed * Math.cos(angle);
        this.stuck = false;
    }

    /**
     * Crea una bola nueva en el mismo punto con la dirección girada (power-up D, multibola).
     * @param {number} angle - Giro en radianes respecto a la dirección actual.
     * @returns {Ball} La bola nueva, ya en movimiento.
     */
    spawnRotated(angle) {
        const b = new Ball(this.sprite);
        b.x = this.x;
        b.y = this.y;
        b.speed = this.speed;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        b.vx = this.vx * cos - this.vy * sin;
        b.vy = this.vx * sin + this.vy * cos;
        b.stuck = false;

        // Evita que la bola nueva salga casi horizontal (tardaría mucho en bajar)
        const minVy = b.speed * 0.3;
        if (Math.abs(b.vy) < minVy) {
            b.vy = (b.vy < 0 ? -1 : 1) * minVy;
            b.vx = (b.vx < 0 ? -1 : 1) * Math.sqrt(b.speed * b.speed - minVy * minVy);
        }
        return b;
    }

    /**
     * Cambia el módulo de la velocidad conservando su dirección.
     * @param {number} newSpeed - Nueva velocidad de la bola.
     */
    setSpeed(newSpeed){
        const current = Math.hypot(this.vx, this.vy);
        this.speed = Math.min(newSpeed, Ball.MAX_SPEED);
        if (current > 0){
            this.vx = (this.vx / current) * this.speed;
            this.vy = (this.vy / current) * this.speed;
        }
    }

    /**
     * Mueve la bola y gestiona los rebotes con las paredes.
     * @param {number} dt - Tiempo transcurrido desde el último frame.
     * @param {{left: number, right: number, top: number}} bounds - Límites de la zona jugable.
     * @returns {boolean} Verdadero si la bola ha rebotado.
     */
    update(dt, bounds) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;

        let bounced = false;

        // Forzamos el signo de la velocidad (en vez de invertirla) para que la
        // bola no se quede "atrapada" rebotando dentro de la pared.
        if (this.x - this.r < bounds.left) {
            this.x = bounds.left + this.r;
            this.vx = Math.abs(this.vx);
            bounced = true;
        } else if (this.x + this.r > bounds.right) {
            this.x = bounds.right - this.r;
            this.vx = -Math.abs(this.vx);
            bounced = true;
        }

        if (this.y - this.r < bounds.top) {
            this.y = bounds.top + this.r;
            this.vy = Math.abs(this.vy);
            bounced = true;
        }
        return bounced;
    }

    /**
     * Comprueba si la bola ha salido completamente por la parte inferior.
     * @param {number} floorY - Coordenada inferior del área de juego.
     * @returns {boolean} Verdadero si la bola se ha perdido.
     */
    isLost(floorY) {
        return this.y - this.r > floorY;
    }

    /**
     * Gestiona el rebote de la bola con la pala.
     * @param {Paddle} p - Pala con la que puede colisionar la bola.
     * @returns {boolean} Verdadero si ha habido colisión.
     */
    collideWithPaddle(p) {
        if (this.vy <= 0) return false; // solo si la bola va hacia abajo

        const touching =
            this.y + this.r >= p.y && this.y - this.r <= p.y + p.h &&
            this.x + this.r >= p.x && this.x - this.r <= p.x + p.w;
        if (!touching) return false;

        // rel va de -1 (borde izquierdo de la pala) a 1 (borde derecho)
        const rel = Math.max(-1, Math.min(1, (this.x - p.getCenterX()) / (p.w / 2)));
        const angle = rel * Ball.MAX_ANGLE;

        this.vx = this.speed * Math.sin(angle);
        this.vy = -this.speed * Math.cos(angle);
        this.y = p.y - this.r; // la sacamos de la pala para no volver a colisionar
        return true;
    }

    /**
     * Comprueba y resuelve la colisión con un rectángulo.
     * @param {{x: number, y: number, w: number, h: number}} rect - Rectángulo con el que colisionar.
     * @returns {boolean} Verdadero si ha habido colisión.
     */
    collideWithRect(rect) {
        const cx = Math.max(rect.x, Math.min(this.x, rect.x + rect.w));
        const cy = Math.max(rect.y, Math.min(this.y, rect.y + rect.h));
        const dx = this.x - cx;
        const dy = this.y - cy;
        const dist2 = dx * dx + dy * dy;

        if (dist2 >= this.r * this.r) return false; // no hay choque

        if (dist2 === 0) {
            // Caso raro: el centro de la bola está dentro del ladrillo.
            // Salimos por el lado con menos penetración.
            const left = this.x - rect.x;
            const right = rect.x + rect.w - this.x;
            const top = this.y - rect.y;
            const bottom = rect.y + rect.h - this.y;
            const min = Math.min(left, right, top, bottom);
            if (min === left)       { this.x = rect.x - this.r;          this.vx = -Math.abs(this.vx); }
            else if (min === right) { this.x = rect.x + rect.w + this.r; this.vx = Math.abs(this.vx); }
            else if (min === top)   { this.y = rect.y - this.r;          this.vy = -Math.abs(this.vy); }
            else                    { this.y = rect.y + rect.h + this.r; this.vy = Math.abs(this.vy); }
            return true;
        }

        // Caso normal: sacamos la bola del ladrillo...
        const dist = Math.sqrt(dist2);
        const overlap = this.r - dist;
        this.x += (dx / dist) * overlap;
        this.y += (dy / dist) * overlap;

        // ...y rebotamos en el eje dominante (golpe lateral o golpe arriba/abajo)
        if (Math.abs(dx) > Math.abs(dy)) {
            this.vx = dx > 0 ? Math.abs(this.vx) : -Math.abs(this.vx);
        } else {
            this.vy = dy > 0 ? Math.abs(this.vy) : -Math.abs(this.vy);
        }
        return true;
    }

    /**
     * Dibuja la bola en su posición actual.
     * @param {CanvasRenderingContext2D} context - Contexto de dibujo del canvas.
     */
    draw(context) {
        context.drawImage(this.sprite, this.x - this.r, this.y - this.r, this.r * 2, this.r * 2);
    }
}