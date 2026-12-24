// main.js
// Autores: Hugo Mazarío Ros y Diego Sánchez Álvarez

// Punto de entrada: espera a que cargue la página, crea el juego y lo inicia.

window.addEventListener('load', () => {
    const canvas = document.querySelector('#canvas');
    const context = canvas.getContext('2d');
    canvas.width = 448;
    canvas.height = 400;

    let gameStarted = false;

    const menu = new Menu(canvas, context, () => {
        gameStarted = true;
        const game = new Game(canvas);
        game.start();
    });

    function menuLoop() {
        if (!gameStarted) {
            menu.draw();
            window.requestAnimationFrame(menuLoop);
        }
    }

    menuLoop();
})