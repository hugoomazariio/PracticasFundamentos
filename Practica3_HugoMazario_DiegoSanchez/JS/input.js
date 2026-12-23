// input.js
// Autores: Hugo Mazarío Ros y Diego Sánchez Álvarez

// Gestiona los eventos de teclado y ratón en un único punto de entrada.
// El resto del juego consulta a esta clase el estado de los controles.

class Input {
    /**
     * Inicializa los estados de entrada y registra los eventos.
     * @param {HTMLCanvasElement} canvas - Canvas utilizado para convertir posiciones del ratón.
     */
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

    /**
     * Registra una tecla pulsada y evita el desplazamiento de las teclas bloqueadas.
     * @param {KeyboardEvent} e - Evento de teclado.
     */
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

    /**
     * Convierte la posición del ratón a las coordenadas internas del canvas.
     * @param {MouseEvent} e - Evento de movimiento del ratón.
     */
    onMouseMove(e) {
        // El canvas puede estar escalado por CSS: convertimos la posición de
        // pantalla a la posición interna del canvas (448 de ancho).
        const rect = this.canvas.getBoundingClientRect();
        this.mouseX = (e.clientX - rect - left) * (this.canvas.width / rect.width);
        this.usingMouse = true;
    }

    /**
     * Indica la dirección horizontal solicitada por el teclado.
     * @returns {number} -1 izquierda, 1 derecha o 0 quieto.
     */
    get direction() {
        const left = this.held.has('ArrowLeft') || this.held.has('KeyA');
        const right = this.held.has('ArrowRight') || this.held.has('KeyD');
        return (right ? 1 : 0) - (left ? 1 : 0);
    }

    /**
     * Comprueba y consume las pulsaciones indicadas.
     * @param {...string} codes - Códigos de tecla o acción a comprobar.
     * @returns {boolean} Verdadero si se ha pulsado alguna.
     */
    wasPressed(...codes) {
        let result = false;
        for (const code of codes){
            if (this.pressed.delete(code)) {
                result = true;
            }
        }
        return result;
    }

    /**
     * Comprueba la acción principal de lanzar, empezar o continuar.
     * @returns {boolean} Verdadero si se ha solicitado la acción.
     */
    get action(){
        return this.wasPressed('Space','Enter','Click');
    }

    /** Descarta las pulsaciones no utilizadas al final del frame. */
    endFrame(){
        this.pressed.clear();
    }

}