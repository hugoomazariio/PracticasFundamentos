// brickFactory.js
// Autores: Hugo Mazarío Ros y Diego Sánchez Álvarez

// Fábrica: relaciona cada carácter de levels.js con el ladrillo que crea.
const BRICK_FACTORY = {
    '1': (x, y) => new NormalBrick(x, y, '#ff595e', 90),
    '2': (x, y) => new NormalBrick(x, y, '#ffca3a', 120),
    '3': (x, y) => new NormalBrick(x, y, '#8ac926', 80),
    '4': (x, y) => new NormalBrick(x, y, '#1982c4', 100),
    '5': (x, y) => new NormalBrick(x, y, '#6a4c93', 110),
    '6': (x, y) => new NormalBrick(x, y, '#ff924c', 60),
    '7': (x, y) => new NormalBrick(x, y, '#00bbf9', 70),
    '8': (x, y) => new NormalBrick(x, y, '#f15bb5', 50),
    'S': (x, y) => new SilverBrick(x, y),
    '#': (x, y) => new SteelBrick(x, y)
};
