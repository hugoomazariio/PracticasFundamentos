// gameObject.js
// Autores: Hugo Mazarío Ros y Diego Sánchez Álvarez

// Clase base para los objetos rectangulares del juego.
// Paddle y Brick heredan de GameObject y comparten posición y tamaño.

class GameObject {
    /**
     * Inicializa la posición y el tamaño del objeto rectangular.
     * @param {number} x - Coordenada horizontal.
     * @param {number} y - Coordenada vertical.
     * @param {number} w - Ancho del objeto.
     * @param {number} h - Alto del objeto.
     */
    constructor(x, y, w, h) {
        this.x = x; // Esquina superior izquierda
        this.y = y;
        this.w = w;
        this.h = h;
    }

    /**
     * Devuelve la coordenada horizontal del centro del objeto.
     * @returns {number} Coordenada horizontal central.
     */
    getCenterX() {
        return this.x + this.w / 2;
    }

    /**
     * Comprueba si este rectángulo se solapa con otro objeto.
     * @param {GameObject} other - Objeto con el que comprobar la colisión.
     * @returns {boolean} Verdadero si ambos rectángulos se solapan.
     */
    intersects(other) {
        return this.x < other.x + other.w && this.x + this.w > other.x &&
            this.y < other.y + other.h && this.y + this.h > other.y;

    }
}