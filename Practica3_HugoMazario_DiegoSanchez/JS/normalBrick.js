// normalBrick.js
// Autores: Hugo Mazarío Ros y Diego Sánchez Álvarez

// Ladrillo de color normal: se rompe a la primera
class NormalBrick extends Brick {
    constructor(x, y, color, points) {
        super(x, y, color, points, 1);
    }
}
