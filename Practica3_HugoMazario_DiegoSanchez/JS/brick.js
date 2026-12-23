/* 

   Jerarquía de ladrillos (herencia + polimorfismo):

        GameObject
            └── Brick            (comportamiento común)
                 ├── NormalBrick (1 golpe)
                 ├── SilverBrick (2 golpes, se oscurece tras el primero)
                 └── GoldBrick   (indestructible)

   Para añadir un tipo nuevo de ladrillo basta con crear otra
   subclase y registrarla en BRICK_FACTORY: ni BrickField ni Game cambian.
 */

class Brick extends GameObject {
    static WIDTH = 30;
    static HEIGHT = 14;

    constructor(x, y, color, points, hits) {
        super(x, y, Brick.WIDTH, Brick.HEIGHT);
        this.baseColor = color;
        this.points = points;
        this.hitsLeft = hits;
        this.alive = true;
        this.flash = 0; // segundos restantes de destello blanco tras un golpe
    }

    // Las subclases pueden cambiar el color según su estado
    get color() {
        return this.baseColor;
    }

    // ¿Cuenta este ladrillo para terminar el nivel?
    get destructible() {
        return true;
    }

    // Registra un golpe. Devuelve true si el ladrillo ha sido destruido.
    hit() {
        this.flash = 0.12;
        this.hitsLeft--;
        if (this.hitsLeft <= 0) {
            this.alive = false;
            return true;
        }
        return false;
    }

    update(dt) {
        if (this.flash > 0) this.flash -= dt;
    }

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

// Ladrillo de color normal: se rompe a la primera
class NormalBrick extends Brick {
    constructor(x, y, color, points) {
        super(x, y, color, points, 1);
    }
}

// Ladrillo plateado: necesita 2 golpes
class SilverBrick extends Brick {
    constructor(x, y) {
        super(x, y, '#cfd8dc', 50, 2);
    }

    get color() {
        return this.hitsLeft === 2 ? this.baseColor : '#78909c';
    }
}

// Ladrillo dorado: indestructible, solo hace de obstáculo
class GoldBrick extends Brick {
    constructor(x, y) {
        super(x, y, '#fbc02d', 0, Infinity);
    }

    get destructible() {
        return false;
    }

    hit() {
        this.flash = 0.12; // solo destella, nunca se destruye
        return false;
    }
}

// Fábrica: relaciona cada carácter de levels.js con el ladrillo que crea
const BRICK_FACTORY = {
    '1': (x, y) => new NormalBrick(x, y, '#ff595e', 10),
    '2': (x, y) => new NormalBrick(x, y, '#ffca3a', 20),
    '3': (x, y) => new NormalBrick(x, y, '#8ac926', 30),
    '4': (x, y) => new NormalBrick(x, y, '#1982c4', 40),
    '5': (x, y) => new NormalBrick(x, y, '#6a4c93', 50),
    '6': (x, y) => new NormalBrick(x, y, '#ff924c', 60),
    '7': (x, y) => new NormalBrick(x, y, '#00bbf9', 70),
    '8': (x, y) => new NormalBrick(x, y, '#f15bb5', 80),
    'S': (x, y) => new SilverBrick(x, y),
    '#': (x, y) => new GoldBrick(x, y)
};