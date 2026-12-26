// silverBrick.js
// Autores: Hugo Mazarío Ros y Diego Sánchez Álvarez

// Ladrillo plateado: necesita 2 golpes
class SilverBrick extends Brick {
    constructor(x, y) {
        super(x, y, '#cfd8dc', 100, 2);
    }

    get color() {
        return this.hitsLeft === 2 ? this.baseColor : '#78909c';
    }
}
