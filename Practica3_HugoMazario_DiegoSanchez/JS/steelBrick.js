// steelBrick.js
// Autores: Hugo Mazarío Ros y Diego Sánchez Álvarez

// Ladrillo de acero: indestructible, solo hace de obstáculo.
class SteelBrick extends Brick {
    constructor(x, y) {
        super(x, y, '#212121', 0, Infinity);
    }

    get destructible() {
        return false;
    }

    draw(context) {
        super.draw(context);
        context.strokeStyle = '#757575';
        context.strokeRect(this.x + 2.5, this.y + 2.5, this.w - 5, this.h - 5);
    }

    hit() {
        this.flash = 0.12;
        return false;
    }
}
