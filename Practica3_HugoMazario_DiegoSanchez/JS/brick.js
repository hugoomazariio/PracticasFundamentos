// brick.js
// Autores: Hugo Mazarío Ros y Diego Sánchez Álvarez

// Jerarquía de ladrillos: Brick hereda de GameObject y las subclases
// NormalBrick, SilverBrick y SteelBrick cambian el comportamiento y la apariencia.
// Para añadir un tipo nuevo se crea una subclase y se registra en BRICK_FACTORY.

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

// Ladrillo de color normal: se rompe a la primera
class NormalBrick extends Brick {
    /**
     * Crea un ladrillo normal.
     * @param {number} x - Posición horizontal.
     * @param {number} y - Posición vertical.
     * @param {string} color - Color del ladrillo.
     * @param {number} points - Puntos que aporta.
     */
    constructor(x, y, color, points) {
        super(x, y, color, points, 1);
    }
}

// Ladrillo plateado: necesita 2 golpes
class SilverBrick extends Brick {
    /**
     * Crea un ladrillo plateado.
     * @param {number} x - Posición horizontal.
     * @param {number} y - Posición vertical.
     */
    constructor(x, y) {
        super(x, y, '#cfd8dc', 100, 2); // 100 puntos: aguanta 2 golpes
    }

    /** @returns {string} Color según los golpes restantes. */
    get color() {
        return this.hitsLeft === 2 ? this.baseColor : '#78909c';
    }
}

// Ladrillo de acero: indestructible, solo hace de obstáculo
class SteelBrick extends Brick {
    /**
     * Crea un ladrillo dorado indestructible.
     * @param {number} x - Posición horizontal.
     * @param {number} y - Posición vertical.
     */
    constructor(x, y) {
        super(x, y, '#212121', 0, Infinity);
    }

    /** @returns {boolean} Siempre falso para los ladrillos dorados. */
    get destructible() {
        return false;
    }

    /**
     * Hace destellar el ladrillo dorado sin destruirlo.
     * @returns {boolean} Siempre falso.
     */
    hit() {
        this.flash = 0.12; // solo destella, nunca se destruye
        return false;
    }
}

// Fábrica: relaciona cada carácter de levels.js con el ladrillo que crea.
// Los puntos siguen la escala del Arkanoid original (50 a 120 por ladrillo).
const BRICK_FACTORY = {
    '1': (x, y) => new NormalBrick(x, y, '#ff595e', 90),
    '2': (x, y) => new NormalBrick(x, y, '#ffca3a', 120),
    '3': (x, y) => new NormalBrick(x, y, '#8ac926', 80),
    '4': (x, y) => new NormalBrick(x, y, '#1982c4', 100),
    '5': (x, y) => new NormalBrick(x, y, '#6a4c93', 110),
    '6': (x, y) => new NormalBrick(x, y, '#ff924c', 60),
    '7': (x, y) => new NormalBrick(x, y, '#00bbf9', 70),
    '8': (x, y) => new NormalBrick(x, y, '#f15bb5', 50),
    'S': (x, y) => new SilverBrick(x, y),
    '#': (x, y) => new SteelBrick(x, y)
};