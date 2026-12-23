/*
    El conjunto de ladrillos del nivel actual. 
    Se construye a partir de un nivel de levels.js (mapa de texto),
    dibuja todps los ladrillos y comprueba los choques con la bola.
*/
class BrickField {

    // Rows: el nivel (array de strings)
    // offsetLeft/offsetTop: dónde empieza el bloque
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


    // Cuántos ladrillos que podemos destruir quedan (el nivel temina cuando son 0)
    get remaining(){
        return this.bricks.filter((b) => b.alive && b.destructible).length;
    }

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
                const destroyed = b.hit;
                return { brick: b, destroyed};
            }
        }
        return null;
    }

    draw(context){
        for (const b of this.bricks){
            if(b.alive) b.draw(context);
        }
    }

}