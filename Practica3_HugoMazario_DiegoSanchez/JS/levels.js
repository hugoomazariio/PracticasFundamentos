// levels.js
// Autores: Hugo Mazarío Ros y Diego Sánchez Álvarez

// Define los niveles mediante mapas de texto. Cada carácter representa un ladrillo.
// Para añadir un nivel nuevo se incluye otro array; no hace falta modificar Game ni BrickField.

const LEVELS = [
    // Nivel 1: seis filas de colores, como en el juego original
    [
        '111111111111',
        '222222222222',
        '333333333333',
        '444444444444',
        '555555555555',
        '666666666666'
    ],

    // Nivel 2: escalera ascendente de izquierda a derecha con base resistente
    [
        '1           ',
        '12          ',
        '123         ',
        '1234        ',
        '12345       ',
        '123456      ',
        '1234561     ',
        '12345612    ',
        '123456123   ',
        '1234561234  ',
        '12345612345 ',
        '777777777778'
    ],

    // Nivel 3: franjas horizontales alternadas con filas indestructibles
    [
        '333333333333',
        '            ',
        '888         ',
        '            ',
        '444444444444',
        '            ',
        '         888',
        '            ',
        '222222222222',
        '            ',
        '888         ',
        '            ',
        '555555555555'
    ],

    // Nivel 4: columnas verticales separadas por pasillos
    [
        ' 1234 5 6123 ',
        ' 2345 6 1234 ',
        ' 3456 1 2345 ',
        ' 4561 2 3456 ',
        ' 5612 3 4561 ',
        ' 6123 4 5612 ',
        ' 1234 5 6123 ',
        ' 2345 6 1234 ',
        ' 3456 1 2345 ',
        ' 4561 2 3456 '
    ],

    // Nivel 5: silueta clásica del alienígena
    [
        '   2     2  ',
        '    2   2   ',
        '   7777777  ',
        '  77 777 77 ',
        ' 77777777777',
        ' 7 7777777 7',
        ' 7 7     7 7',
        '    77 77   '
    ]
];