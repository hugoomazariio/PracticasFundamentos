// main.js
// Autores: Hugo Mazarío Ros y Diego Sánchez Álvarez

// Crea el mundo, define las figuras predefinidas, 
// controla la simulación (temporizador) y gestiona 
// los botones y el ratón.


// CONSTANTES 
// Para cambiar el tamaño o la velocidad del juego solo hay que modificar estos valores.

const TAMANO_MUNDO = 40; // Casillas por lado (el mundo es de 40 x 40).
const TAM_CELDA = 13; // Píxeles que mide cada casilla (40 x 13 = 520 px).
const PASOS_POR_SEGUNDO = 10; // Velocidad de la simulación.


// ELEMENTOS DEL HTML 

const canvas = document.getElementById("canvasMundo");

const btnReset = document.getElementById("btnReset");
const btnIniciar = document.getElementById("btnIniciar");
const btnDetener = document.getElementById("btnDetener");
const btnAnteriorGen = document.getElementById("btnAnteriorGen");
const btnSiguienteGen = document.getElementById("btnSiguienteGen");
const btnCuadricula = document.getElementById("btnCuadricula");

// Botones del panel de figuras.
const botonesFigura = document.querySelectorAll(".btn-figura");

// Canvas pequeño donde se dibuja la vista previa de la figura y su nombre
const canvasPrevia = document.getElementById("canvasVistaPrevia");
const contextoPrevia = canvasPrevia.getContext("2d");
const nombreFigura = document.getElementById("nombreFigura");


// ESTADO DEL PROGRAMA 

// El mundo (matriz de células + dibujo + lógica del juego).
const mundo = new Mundo(TAMANO_MUNDO, canvas, TAM_CELDA);

// Temporizador de la simulación. null significa "simulación detenida".
let timer = null;

// Herramienta elegida en el panel: "celula" o la clave de una figura de FIGURAS.
let figuraSeleccionada = "celula";


// FIGURAS PREESTABLECIDAS 

// Cada figura es una lista de posiciones relativas a la 
// casilla pulsada (que actúa como esquina superior izquierda de la figura).

const FIGURAS = {
    // Vidas estáticas: no cambian con el paso del tiempo.
    bote: [
        [0, 0], [0, 1],
        [1, 0], [1, 2],
        [2, 1]
    ],
    pan: [
        [0, 1], [0, 2],
        [1, 0], [1, 3],
        [2, 1], [2, 3],
        [3, 2]
    ],
    // Osciladores: repiten una secuencia de formas.
    intermitente: [
        [0, 0], [0, 1], [0, 2]
    ],
    sapo: [
        [0, 1], [0, 2], [0, 3],
        [1, 0], [1, 1], [1, 2]
    ],
    // Naves espaciales: se desplazan por el mundo
    planeador: [
        [0, 1],
        [1, 2],
        [2, 0], [2, 1], [2, 2]
    ],
    navePesada: [
        [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6],
        [1, 0], [1, 6],
        [2, 6],
        [3, 0], [3, 5],
        [4, 2], [4, 3]
    ]
};


// SIMULACIÓN 

// Párrafo donde se muestra el estado de la simulación y el número de paso
const infoPasos = document.getElementById("infoPasos");

/**
 * Actualiza el texto con el estado de la simulación (en marcha o detenida)
 * y el número de paso. Si hay un temporizador activo, está en marcha.
 */
function actualizarInfoPasos() {

    // Información de los pasos
    const estado = (timer !== null) ? "en marcha" : "detenida";
    infoPasos.textContent = "Simulación " + estado + ": paso " + mundo.turnos;
}

/**
 * Avanza la simulación un paso: calcula el turno siguiente, 
 * redibuja el mundo y actualiza la información de pantalla.
 * Se ejecuta cada vez que salta el temporizador y también 
 * con el botón "Siguiente generación".
 */
function paso() {
    mundo.siguienteTurno();
    mundo.dibujar();
    actualizarInfoPasos();
    actualizarInfoCelula();
    actualizarBotonAnterior();
}

/**
 * Activa el botón "Generación anterior" solo si hay un turno al que volver.
 */
function actualizarBotonAnterior() {
    btnAnteriorGen.disabled = !mundo.hayHistorial();
}

/**
 * Retrocede la simulación un paso. Si estaba en marcha, la detiene
 * para que se vea el resultado.
 */
function anterior() {
    detener();
    mundo.anteriorTurno();
    mundo.dibujar();
    actualizarInfoPasos();
    actualizarInfoCelula();
    actualizarBotonAnterior();
}

/**
 * Pone en marcha la simulación. Ejecuta paso() periódicamente.
 */
function iniciar() {
    // Si ya está en marcha no creamos otro temporizador.
    // Si no, se acumularían y la simulación iría cada vez más rápido.
    if (timer !== null) {
        return;
    }
    // setInterval ejecuta paso() cada X milisegundos:
    // 1000 ms / 10 pasos por segundo = 100 ms entre pasos.
    timer = setInterval(paso, 1000 / PASOS_POR_SEGUNDO);
    actualizarInfoPasos();
}

/**
 * Detiene la simulación. El mundo se queda tal como está, y se puede reanudar con "Jugar".
 */
function detener() {
    clearInterval(timer);
    timer = null; // Marcamos que ya no hay temporizador activo.
    actualizarInfoPasos();
}

/**
 * Detiene la simulación, mata todas las células, pone el contador de pasos 
 * a 0 y vuelve a colocar las figuras iniciales (planeador e intermitente).
 */
function reiniciar() {
    detener();
    mundo.limpiar();
    mundo.colocarFigura(FIGURAS.planeador, 2, 2);
    mundo.colocarFigura(FIGURAS.intermitente, 20, 20);
    mundo.dibujar();
    actualizarInfoPasos(); // Para que muestre "paso 0"
    actualizarInfoCelula();
    actualizarBotonAnterior();
}

/**
 * Muestra u oculta la cuadrícula y actualiza el icono y el aviso emergente (title)
 * del botón según el nuevo estado.
 */
function alternarCuadricula() {
    mundo.alternarCuadricula();
    btnCuadricula.title = mundo.mostrarCuadricula ? "Ocultar cuadrícula" : "Mostrar cuadrícula";
    btnCuadricula.classList.toggle("activo", mundo.mostrarCuadricula);
}


// SELECCIÓN DE FIGURA 

function dibujarVistaPrevia() {

    // La célula suelta no está en FIGURAS: es una única casilla en (0, 0)
    const figura = figuraSeleccionada === "celula" ? [[0, 0]] : FIGURAS[figuraSeleccionada];

    // Tamaño de la figura en casillas: la fila y la columna más grandes + 1
    let alto = 0;
    let ancho = 0;
    for (const [fila, columna] of figura) {
        if (fila + 1 > alto) {
            alto = fila + 1;
        }
        if (columna + 1 > ancho) {
            ancho = columna + 1;
        }
    }

    // La figura cabe en el recuadro dejando un margen de 18 px, y como máximo 27 px
    // (para que una célula sola no salga enorme)
    const lado = Math.max(alto, ancho);
    const tam = Math.min(27, Math.floor((canvasPrevia.width - 18) / lado));

    // Posición de la esquina superior izquierda para que la figura quede centrada
    const inicioX = (canvasPrevia.width - ancho * tam) / 2;
    const inicioY = (canvasPrevia.height - alto * tam) / 2;

    // Fondo del recuadro
    contextoPrevia.fillStyle = "#222222";
    contextoPrevia.fillRect(0, 0, canvasPrevia.width, canvasPrevia.height);

    // Cada posición de la figura es una célula viva (verde)
    for (const [fila, columna] of figura) {
        contextoPrevia.fillStyle = "#4cd964";
        contextoPrevia.fillRect(inicioX + columna * tam, inicioY + fila * tam, tam, tam);

        // Borde del color del fondo para que se distingan las casillas
        contextoPrevia.strokeStyle = "#222222";
        contextoPrevia.strokeRect(inicioX + columna * tam, inicioY + fila * tam, tam, tam);
    }
}

// Al pulsar un botón del panel, se marca como activo y se guarda su clave como herramienta elegida.
botonesFigura.forEach((boton) => {
    boton.addEventListener("click", () => {
        botonesFigura.forEach((b) => b.classList.remove("activo"));
        boton.classList.add("activo");
        figuraSeleccionada = boton.dataset.figura;
        nombreFigura.textContent = boton.textContent;
        dibujarVistaPrevia();
    });
});


// INTERACCIÓN CON EL RATÓN

/**
 * Convierte la posición de un evento del ratón en la casilla del mundo sobre la que está.
 * @param {MouseEvent} evento 
 * @returns {{fila: number, columna: number} | null } La casilla o null si el ratón está fuera.
 */
function obtenerCasilla(evento) {

    const rect = canvas.getBoundingClientRect();
    const x = evento.clientX - rect.left - canvas.clientLeft;
    const y = evento.clientY - rect.top - canvas.clientTop; // Al restar la posición del canvas queda relativo a su esquina.

    // De píxeles a casilla
    const columna = Math.floor(x / mundo.tamanioCelda);
    const fila = Math.floor(y / mundo.tamanioCelda);

    if (fila >= 0 && fila < mundo.casillasPorLado && columna >= 0 && columna < mundo.casillasPorLado) {
        return { fila: fila, columna: columna };
    }
    return null;
}

// Al hacer clic izquierdo sobre el mundo pone o quita una célula o coloca una figura.
// Funciona en cualquier momento, también con la simulación en marcha.
canvas.addEventListener("mousedown", function (evento) {
    const casilla = obtenerCasilla(evento);

    if (evento.button === 0 && casilla !== null) {
        if (figuraSeleccionada === "celula") {
            // Alterna entre viva y muerta.
            mundo.matriz[casilla.fila][casilla.columna].alternar();
        } else if (FIGURAS[figuraSeleccionada]) {
            // La coloca con la casilla como esquina.
            mundo.colocarFigura(FIGURAS[figuraSeleccionada], casilla.fila, casilla.columna);
        }
        mundo.dibujar();
        actualizarInfoCelula();
    }
});


// INFORMACIÓN DE LA CÉLULA

// Mostramos la información de la célula bajo el ratón
const infoCelula = document.getElementById("infoCelula");

let casillaRaton = null; // Nos sirve para poder refrescar el texto en cada paso de la simulación.

/**
 * Escribe cuánto tiempo lleva la célula bajo el ratón en su estado actual.
 */
function actualizarInfoCelula() {
    if (casillaRaton === null) {
        infoCelula.textContent = "Pasa el ratón sobre una célula";
        return;
    }
    const celula = mundo.matriz[casillaRaton.fila][casillaRaton.columna];
    const estado = celula.viva ? "viva" : "muerta";
    infoCelula.textContent = "Célula (" + casillaRaton.fila + ", " + casillaRaton.columna + "): " +
        estado + " desde hace " + celula.tiempo + " pasos";
}

// Al mover el ratón por el canvas, guardamos la casilla y actualizamos el texto.
canvas.addEventListener("mousemove", function (evento) {
    casillaRaton = obtenerCasilla(evento);
    actualizarInfoCelula();
});

canvas.addEventListener("mouseleave", function () {
    casillaRaton = null;
    actualizarInfoCelula();
});


// EVENTO DE LOS BOTONES

btnReset.addEventListener("click", reiniciar);
btnIniciar.addEventListener("click", iniciar);
btnDetener.addEventListener("click", detener);
btnAnteriorGen.addEventListener("click", anterior);
btnSiguienteGen.addEventListener("click", paso);
btnCuadricula.addEventListener("click", alternarCuadricula);


// ARRANQUE

// El estado inicial es un planeador y un intermitente para ver algo al abrir la página
mundo.colocarFigura(FIGURAS.planeador, 2, 2);
mundo.colocarFigura(FIGURAS.intermitente, 20, 20);
mundo.dibujar();
actualizarInfoPasos();
actualizarBotonAnterior();
dibujarVistaPrevia();