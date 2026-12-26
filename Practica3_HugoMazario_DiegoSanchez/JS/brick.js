// brick.js
// Autores: Hugo Mazarío Ros y Diego Sánchez Álvarez

// Clase base de todos los ladrillos. Hereda de GameObject.
// Los tipos concretos viven en archivos separados y se registran en brickFactory.js.

class Brick extends GameObject {
    static WIDTH = 30;
    static HEIGHT = 14;

    /**
     * Inicializa el ladrillo con su posición, apariencia y resistencia.
     * @param {number} x - Posición horizontal.
     * @param {number} y - Posición vertical.
     * @param {string} color - Color base.
     * @param {number} points - Puntos que aporta al destruirse.
     * @param {number} hits - Golpes necesarios.
     */
    constructor(x, y, color, points, hits) {
        super(x, y, Brick.WIDTH, Brick.HEIGHT);
        this.baseColor = color;
        this.points = points;
        this.hitsLeft = hits;
        this.alive = true;
        this.flash = 0; // segundos restantes de destello blanco tras un golpe
    }

    /** 
     * @returns {string} Color actual del ladrillo. */
    get color() {
        return this.baseColor;
    }

    /** 
     * @returns {boolean} Verdadero si cuenta para completar el nivel. */
    get destructible() {
        return true;
    }

    draw(context){
        super.draw(context);
        context.strokeStyle = '#757575';
        context.strokeRect(this.x + 2.5, this.y + 2.5, this.w -5, this.h -5);
    }
    /**
     * Registra un golpe sobre el ladrillo.
     * @returns {boolean} Verdadero si el ladrillo ha sido destruido.
     */
    hit() {
        this.flash = 0.12;
        this.hitsLeft--;
        if (this.hitsLeft <= 0) {
            this.alive = false;
            return true;
        }
        return false;
    }

    /**
     * Actualiza el tiempo que permanece activo el destello blanco.
     * @param {number} dt - Tiempo transcurrido desde el último frame.
     */
    update(dt) {
        if (this.flash > 0) this.flash -= dt;
    }

    /**
     * Dibuja el ladrillo y su destello.
     * @param {CanvasRenderingContext2D} context - Contexto de dibujo del canvas.
     */
    draw(context) {
        context.fillStyle = this.color; // color es polimórfico (SilverBrick cambia al golpearlo)
        context.fillRect(this.x, this.y, this.w, this.h);
        context.strokeStyle = '#000';
        context.strokeRect(this.x, this.y, this.w, this.h);

        // Destello blanco justo después de un golpe
        if (this.flash > 0) {
            context.fillStyle = `rgba(255, 255, 255, ${Math.min(1, this.flash / 0.12) * 0.8})`;
            context.fillRect(this.x, this.y, this.w, this.h);
        }
    }
}