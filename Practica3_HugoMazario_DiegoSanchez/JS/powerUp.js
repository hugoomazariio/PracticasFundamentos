// powerUp.js
// Autores: Hugo Mazarío Ros y Diego Sánchez Álvarez

// Cápsulas de power-up (heredan de GameObject). Caen al romper algunos ladrillos
// y, si la pala las recoge, dan una ventaja. Están inspiradas en el Arkanoid original:
//   E (azul)    -> Ensanchar la pala
//   S (naranja) -> Ralentizar la bola
//   C (verde)   -> Atrapar la bola (se queda pegada a la pala hasta que hagas clic)
//   D (cian)    -> Multibola: la bola se divide en tres
//   P (gris)    -> Vida extra

class PowerUp extends GameObject {
    static WIDTH = 24;
    static HEIGHT = 10;
    static FALL_SPEED = 90; // Píxeles por segundo

    // Datos de cada tipo. "weight" es la probabilidad relativa de que toque ese tipo.
    static TYPES = {
        E: { color: '#1e88e5', name: 'ENSANCHAR', weight: 3 },
        S: { color: '#fb8c00', name: 'LENTA', weight: 2 },
        C: { color: '#43a047', name: 'ATRAPAR', weight: 2 },
        D: { color: '#00acc1', name: 'MULTIBOLA', weight: 2 },
        P: { color: '#cfd8dc', name: 'VIDA EXTRA', weight: 1 }
    };

    /**
     * Crea una cápsula centrada en una posición horizontal.
     * @param {number} centerX - Centro horizontal (el del ladrillo roto).
     * @param {number} y - Posición vertical inicial.
     * @param {string} type - Letra del tipo: E, S, C, D o P.
     */
    constructor(centerX, y, type) {
        super(centerX - PowerUp.WIDTH / 2, y, PowerUp.WIDTH, PowerUp.HEIGHT);
        this.type = type;
        this.info = PowerUp.TYPES[type];
        this.age = 0; // Segundos desde que apareció (para animar el brillo)
    }

    /**
     * Elige un tipo al azar teniendo en cuenta el peso de cada uno.
     * @returns {string} Letra del tipo elegido.
     */
    static randomType() {
        const keys = Object.keys(PowerUp.TYPES);
        const total = keys.reduce((sum, k) => sum + PowerUp.TYPES[k].weight, 0);
        let roll = Math.random() * total;
        for (const key of keys) {
            roll -= PowerUp.TYPES[key].weight;
            if (roll < 0) return key;
        }
        return keys[0];
    }

    /**
     * Hace caer la cápsula en línea recta.
     * @param {number} dt - Tiempo transcurrido desde el último frame.
     */
    update(dt) {
        this.y += PowerUp.FALL_SPEED * dt;
        this.age += dt;
    }

    /**
     * Dibuja la cápsula con un brillo que recorre su parte superior y su letra.
     * @param {CanvasRenderingContext2D} context - Contexto de dibujo del canvas.
     */
    draw(context) {
        context.fillStyle = this.info.color;
        context.fillRect(this.x, this.y, this.w, this.h);

        // Brillo animado: la franja superior parpadea suavemente
        const shine = (Math.sin(this.age * 8) + 1) / 2;
        context.fillStyle = `rgba(255, 255, 255, ${0.15 + 0.35 * shine})`;
        context.fillRect(this.x, this.y, this.w, this.h / 2);

        context.strokeStyle = '#000';
        context.strokeRect(this.x, this.y, this.w, this.h);

        context.fillStyle = '#000';
        context.font = 'bold 9px "Courier New", monospace';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(this.type, this.x + this.w / 2, this.y + this.h / 2 + 1);
    }
}
