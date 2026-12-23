/*
    Clase base GameObject: cualquier cosa rectangular del juego 
    tiene posición (x, y) y tamaño (w, h).

    Paddle y Brick heredan de esta clase, así compartimos el código 
    común y la bola puede colisionar con un rectángulo sin importar
    de que objeto se trate.
*/ 
class GameObject {
    constructor(x, y, w, h) {
        this.x = x; // Esquina superior izquierda
        this.y = y;
        this.w = w;
        this.h = h;
    }

    getCenterX() {
        return this.x + this.w / 2;
    }

    // Si se solapa este rectángulo con otro GameObject - Colisión AABB
    intersects(other) {
        return this.x < other.x + other.w && this.x + this.w > other.x &&
            this.y < other.y + other.h && this.y + this.h > other.y;

    }
}