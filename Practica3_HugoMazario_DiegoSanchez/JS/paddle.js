/*
    Clase paddle, hereda de GameObject: la pala del jugador.
    Se controla con el ratón y, como alternativa, con las flechas
    del teclado.
*/

class Paddle extends GameObject {
    static WIDTH = 50;
    static HEIGHT = 10;
    static SPEED = 300; // Píxeles por segundo con teclado

    // Spripte: imagen de la pala | y: posición vertical fija
    // bounds: {left, right} límites horizontales (el interior de los bordes)
    constructor(sprite, y, bounds) {
        super(0, y, Paddle.WIDTH, Paddle.HEIGHT);
        this.sprite = sprite;
        this.bounds = bounds;
        this.reset();
    }

    // Centrada entre los dos bordes
    reset() {
        this.x = (this.bounds.left + this.bounds.right - this.w) / 2;
    }

    // dt -> Segundos desde el último frame. Multiplicar por dt hace que la
    // velocidad sea la misma en un monitor de 60 Hz que en uno de 144 Hz.
    update(dt, input) {
        if (input.usingMouse && input.mouseX !== null) {
            // Con ratón, el centro de la pala sigue al cursor
            this.x = input.mouseX - this.w / 2;
        } else {
            this.x += input.direction * Paddle.SPEED * dt;
        }

        // La pala no puede entrar en los bordes
        this.x = Math.max(this.bounds.left, Math.min(this.bounds.right - this.w, this.x));
    }

    draw(context) {
        context.drawImage(this.sprite, this.x, this.y, this.w, this.h);
    }

}