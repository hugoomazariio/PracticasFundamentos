/*
    Clase Ball: Posición, velocidad y todas las colisiones de la 
    bola (paredes, pala y ladrillos).
    (x, y) es el centro de la bola.
*/

class Ball {

    static RADIUS = 4;
    static START_SPEED = 210; // Píxeles por segundo
    static MAX_SPEED = 340; // La bola nunca irá más rápido que esto
    static SPEED_STEP = 3; // Cuánto acelera cada ladrillo destruido
    static MAX_ANGLE = Math.PI / 3; // 60º, ángulo máximo al rebotar en el borde de la pala

    constructor(sprite) {
        this.sprite = sprite;
        this.r = Ball.RADIUS;
        this.speed = Ball.START_SPEED;
        this.x = 0;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        this.stuck = true; // True si está pegada a la pala, está esperando al lanzamiento
    }

    // Deja la bola pegada encima de la pala (al empezar o al perder una vida)
    attachTo(paddle) {
        this.stuck = true;
        this.vx = 0;
        this.vy = 0;
        this.x = paddle.centerX;
        this.y = paddle.y - this.r;
    }

    // Cambia el módulo de la velocidad conservando la dirección
    setSpeed(newSpeed){
        const current = Math.hypot(this.vx, this.vy);
        this.speed = Math.min(newSpeed, Ball.MAX_SPEED);
        if (current > 0){
            this.vx = (this.vx / current) * this.speed;
            this.vy = (this.vy / current) * this.speed;
        }
    }

    // Mueve la bola y rebota con las paredes. Devuelve true si ha rebotado.
    // bounds = { left, right, top }: la zona jugable (dentro de los bordes).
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

    // La bola se pierde cuando sale completamente por la parte de abajo
    isLost(floorY) {
        return this.y - this.r > floorY;
    }

    // Rebote con la pala. Como en el Arkanoid original, el ángulo depende de
    // DÓNDE golpea: centro = casi vertical, bordes = muy inclinado.
    collideWithPaddle(p) {
        if (this.vy <= 0) return false; // solo si la bola va hacia abajo

        const touching =
            this.y + this.r >= p.y && this.y - this.r <= p.y + p.h &&
            this.x + this.r >= p.x && this.x - this.r <= p.x + p.w;
        if (!touching) return false;

        // rel va de -1 (borde izquierdo de la pala) a 1 (borde derecho)
        const rel = Math.max(-1, Math.min(1, (this.x - p.centerX) / (p.w / 2)));
        const angle = rel * Ball.MAX_ANGLE;

        this.vx = this.speed * Math.sin(angle);
        this.vy = -this.speed * Math.cos(angle);
        this.y = p.y - this.r; // la sacamos de la pala para no volver a colisionar
        return true;
    }

    // Colisión círculo contra rectángulo (ladrillos).
    // Idea: buscamos el punto del rectángulo más cercano al centro de la bola;
    // si está a menos de un radio, hay choque. La dirección de ese punto
    // respecto al centro nos dice si rebotamos en horizontal o en vertical.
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

    draw(context) {
        context.drawImage(this.sprite, this.x - this.r, this.y - this.r, this.r * 2, this.r * 2);
    }
}