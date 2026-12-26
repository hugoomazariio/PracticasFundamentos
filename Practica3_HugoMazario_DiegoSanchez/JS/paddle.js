// paddle.js
// Autores: Hugo Mazarío Ros y Diego Sánchez Álvarez

// Gestiona la pala del jugador, heredada de GameObject.
// Se controla con el ratón o con las flechas del teclado.

class Paddle extends GameObject {
    static WIDTH = 50;
    static HEIGHT = 10;
    static SPEED = 300; // Píxeles por segundo con teclado
    static WIDE_FACTOR = 1.5; // Cuánto se ensancha con el power-up E

    /**
     * Crea la pala a partir de su sprite, posición vertical y límites de movimiento.
     * @param {HTMLImageElement} sprite - Imagen de la pala.
     * @param {number} y - Posición vertical fija.
     * @param {{left: number, right: number}} bounds - Límites horizontales.
     */
    constructor(sprite, y, bounds) {
        super(0, y, Paddle.WIDTH, Paddle.HEIGHT);
        this.sprite = sprite;
        this.bounds = bounds;
        this.reset();
    }

    /** Devuelve la pala a su tamaño normal y la centra entre los límites de movimiento. */
    reset() {
        this.w = Paddle.WIDTH;
        this.x = (this.bounds.left + this.bounds.right - this.w) / 2;
    }

    /** Power-up E: ensancha la pala manteniendo su centro. */
    widen() {
        this.setWidth(Paddle.WIDTH * Paddle.WIDE_FACTOR);
    }

    /** Vuelve al ancho normal manteniendo el centro. */
    normalize() {
        this.setWidth(Paddle.WIDTH);
    }

    /**
     * Cambia el ancho de la pala sin que se salga de los bordes.
     * @param {number} newWidth - Nuevo ancho.
     */
    setWidth(newWidth) {
        this.x -= (newWidth - this.w) / 2; // Crece o encoge desde el centro
        this.w = newWidth;
        this.clampToBounds();
    }

    /** Impide que la pala entre en los bordes. */
    clampToBounds() {
        this.x = Math.max(this.bounds.left, Math.min(this.bounds.right - this.w, this.x));
    }

    /**
     * Actualiza la posición de la pala según el ratón o el teclado.
     * @param {number} dt - Tiempo transcurrido desde el último frame.
     * @param {Input} input - Estado de los controles.
     */
    update(dt, input) {
        if (input.usingMouse && input.mouseX !== null) {
            // Con ratón, el centro de la pala sigue al cursor
            this.x = input.mouseX - this.w / 2;
        } else {
            this.x += input.direction * Paddle.SPEED * dt;
        }

        this.clampToBounds();
    }

    /**
     * Dibuja la pala en su posición actual.
     * @param {CanvasRenderingContext2D} context - Contexto de dibujo del canvas.
     */
    draw(context) {
        context.drawImage(this.sprite, this.x, this.y, this.w, this.h);
    }

}