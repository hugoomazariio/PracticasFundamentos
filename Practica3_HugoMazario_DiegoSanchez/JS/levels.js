/*
    Los niveles son DATOS, no código, cada nivel es una lista de 
    filas de texto de 12 caracteres (una letras por ladrillo).

    . -> Hueco vacío
    1-8 -> ladrillo normal (1 golpe), cada número un color.
    S -> Ladrillo plateado (2 golpes)
    # -> ladrillo dorado, indestructible.

    Para añadir un nivel nuevo hay que añadir otro array aquí: 
    Game y BrickField no hay que tocarlos.
*/
const LEVELS = [
    // Nivel 1: seis filas de colores, como en el juego original
    [
        '111111111111',
        '222222222222',
        '333333333333',
        '444444444444',
        '555555555555',
        '666666666666'
    ]
];