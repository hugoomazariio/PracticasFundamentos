/* 
    Punto de entrada, espera a que carguen todas las imágenes 
    y arranca el juego.
*/

window.addEventListener('load', () => {
    const canvas = document.querySelector('#canvas');
    const game = new Game (canvas);
    game.start();
})