/*
    Clase Input: gestiona los eventos de teclado y ratón.
    El resto del juego no escucha eventos; le pregunta a esta clase
    en cada frame (EJ: "¿se está pulsado izquieda?", "¿dónde está el
    ratón?"). Así todos los eventos quedan en un único sitio. 
*/

class Input {
    constructor(canvas) {
        this.canvas = canvas;
        this.held = new Set(); // Teclas que se están manteniendo pulsadas
        this.pressed = new Set(); // Pulsaciones nuevas (acciones de un solo disparo)
        this.mouseX = null; // Posición X del ratón en coordenadas internas del canvas
        this.usingMouse = false; // True si el último control usado fue el ratón

        // Teclas que no queremos que no han scroll en la página
        this.blocked = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'];

        document.addEventListener('keydown', (e) => this.onKeyDown(e));
        document.addEventListener('keyup', (e) => this.held.delete(e.code));
        document.addEventListener('mousemove', (e) => this.onMouseMove(e));
        document.addEventListener('mousedown', () => this.pressed.add('Click'));

    }

    onKeyDown(e) {
        if (this.blocked.includes(e.code)) e.preventDefault();

        // e.repeat es true cuando la tecla se mantiene pulsada: lo ignoramos para
        // que la pausa o lanzar la bola solo se disparen una vez por pulsación.
        if (!e.repeat) this.pressed.add(e.code);
        this.held.add(e.code);

        // Si tocan el teclado de movimiento, dejamos de seguir al ratón
        if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code)) {
            this.usingMouse = false;
        }

    }

    onMouseMove(e) {
        // El canvas puede estar escalado por CSS: convertimos la posición de
        // pantalla a la posición interna del canvas (448 de ancho).
        const rect = this.canvas.getBoundingClientRect();
        this.mouseX = (e.clientX - rect - left) * (this.canvas.width / rect.width);
        this.usingMouse = true;
    }

    // -1 = izquierda, 1 = derecha, 0 = quieto
    get direction() {
        const left = this.held.has('ArrowLeft') || this.held.has('KeyA');
        const right = this.held.has('ArrowRight') || this.held.has('KeyD');
        return (right ? 1 : 0) - (left ? 1 : 0);
    }

    // ¿Se ha pulsado alguna de estas teclas desde la última vez? Si sí, la
    // "consume" para que no se dispare dos veces.
    wasPressed(...codes) {
        let result = false;
        for (const code of codes){
            if (this.pressed.delete(code)) {
                result = true;
            }
        }
        return result;
    }

    // Acción principal: Lanzar la bola / empezar / continuar
    get action(){
        return this.wasPressed('Space','Enter','Click');
    }

    // Se llama al final de cada frame para descartar pulsaciones no usadas
    endFrame(){
        this.pressed.clear();
    }

}