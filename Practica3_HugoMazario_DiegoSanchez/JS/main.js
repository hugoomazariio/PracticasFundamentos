// main.js
// Autores: Hugo Mazarío Ros y Diego Sánchez Álvarez

// Punto de entrada: espera a que cargue la página, crea el juego y lo inicia.

window.addEventListener('load', () => {
    const canvas = document.querySelector('#canvas');
    const game = new Game (canvas);
    game.start();
})