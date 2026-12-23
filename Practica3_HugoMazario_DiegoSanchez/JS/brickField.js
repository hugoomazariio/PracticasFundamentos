// brickField.js
// Autores: Hugo Mazarío Ros y Diego Sánchez Álvarez

// Construye el conjunto de ladrillos del nivel a partir del mapa de levels.js.
// Controla el dibujo, la actualización y las colisiones de los ladrillos.

class BrickField {

    /**
     * Crea los ladrillos del nivel a partir del mapa de texto.
     * @param {string[]} rows - Filas del nivel.
     * @param {number} offsetLeft - Posición horizontal inicial.
     * @param {number} offsetTop - Posición vertical inicial.
     */
    constructor(rows, offsetLeft, offsetTop) {
        this.bricks = [];

        // Recorremos el mapa de texto y creamos un ladrillo por cada carácter
        rows.forEach((row, r) => {
            for (let c = 0; c < row.length; c++) {
                const create = BRICK_FACTORY[row[c]];
                if (!create) continue; // "." u otro carácter = hueco
                const x = offsetLeft + c * Brick.WIDTH;
                const y = offsetTop + r * Brick.HEIGHT;
                this.bricks.push(create(x, y));
            }
        });
    }


    /**
     * Obtiene cuántos ladrillos destructibles quedan.
     * @returns {number} Número de ladrillos restantes.
     */
    get remaining(){
        return this.bricks.filter((b) => b.alive && b.destructible).length;
    }

    /**
     * Actualiza la animación de todos los ladrillos.
     * @param {number} dt - Tiempo transcurrido desde el último frame.
     */
    update (dt){
        for(const b of this.bricks) b.update(dt);
    }

    /**
     * Comprueba la bola contra los ladrillos. Solo procesa un choque por llamada
     * para evitar rebotes dobles que anulen el cambio de dirección. 
     * @param {*} ball 
     * @returns {brick, destroyed} o null si no hubo choque.
     */
    checkBall(ball){
        for (const b of this.bricks){
            if(!b.alive) continue;
            if(ball.collideWithRect(b)){
                const destroyed = b.hit();
                return { brick: b, destroyed};
            }
        }
        return null;
    }

    /**
     * Dibuja únicamente los ladrillos que siguen vivos.
     * @param {CanvasRenderingContext2D} context - Contexto de dibujo del canvas.
     */
    draw(context){
        for (const b of this.bricks){
            if(b.alive) b.draw(context);
        }
    }

}