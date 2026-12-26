// levels.js
// Autores: Hugo Mazarío Ros y Diego Sánchez Álvarez

// Define los niveles mediante mapas de texto. Cada carácter representa un ladrillo.
// Para añadir un nivel nuevo se incluye otro array; no hace falta modificar Game ni BrickField.

const LEVELS = [
    // Nivel 1: seis filas de colores como en el juego original, con una fila plateada
    // arriba (S, necesita 2 golpes) para que el jugador aprenda que algunos ladrillos aguantan más
    [
        'SSSSSSSSSSSS',
        '111111111111',
        '222222222222',
        '333333333333',
        '444444444444',
        '555555555555',
        '666666666666'
    ],

    // Nivel 2: escalera ascendente de izquierda a derecha con base resistente (plateada, 2 golpes)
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
        'SSSSSSSSSSSS'
    ],

    // Nivel 3: franjas horizontales con bloques de acero indestructibles (#) que desvían la bola
    // y una franja plateada (S) en el centro
    [
        '333333333333',
        '            ',
        '###         ',
        '            ',
        'SSSSSSSSSSSS',
        '            ',
        '         ###',
        '            ',
        '222222222222',
        '            ',
        '###         ',
        '            ',
        '555555555555'
    ],

    // Nivel 4: columnas verticales separadas por pasillos, con la columna central plateada (S)
    // y cuatro bloques de acero (#) en los costados que desvían la bola
    [
        ' 1234 S 6123 ',
        ' 2345 S 1234 ',
        ' 3456 S 2345 ',
        ' #561 S 345# ',
        ' 5612 S 4561 ',
        ' 6123 S 5612 ',
        ' 1234 S 6123 ',
        ' 2345 S 1234 ',
        ' 3456 S 2345 ',
        ' #561 S 345# '
    ],

    // Nivel 5: silueta clásica del alienígena, con antenas y núcleo plateados (S)
    // y los costados de acero (#)
    [
        '   S     S   ',
        '    2   2    ',
        '   7777777   ',
        '  77 777 77  ',
        ' 777SSSSS777 ',
        ' # 7777777 # ',
        ' # 7     7 # ',
        '    77 77    '
    ]
];