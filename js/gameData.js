export const dataGame = {
    matrix_height: 10,
    matrix_width: 10,
    miss: "🌊",
    hit: "💥",
    sink: "💀",
    ship_piece: "🚢",
    ships: {
        carrier:   { dimension: 5, number: 1 },
        battleship:{ dimension: 4, number: 1 },
        cruiser:   { dimension: 3, number: 1 },
        /* submarine: { dimension: 3, number: 2 }, 
        destroyer: { dimension: 2, number: 2 }, */
    },
    players: {
        user: {
            name: "User",
            msg: "► Turn",
            alive: 0,
            sunk: 0,
            state: {
                selectedShip: null,
                orientation: "horizontal",
                placedShips: [],
                sunkedShips: []
            }
        },
        enemy: {
            name: "Enemy",
            msg: "► Wait...",
            alive: 0,
            sunk: 0,
            state: {
                placedShips: [],
                sunkedShips: []
            }
        }
    },
    currentTurn: "user",
    gameOver: false,
    winner: ""
};