// enemyPositioning.js
import { dataGame } from './gameData.js';

export function initEnemyShips() {
    const enemyState = dataGame.players.enemy.state;

    for (const shipName in dataGame.ships) {
        const shipData = dataGame.ships[shipName];
        for (let n = 0; n < shipData.number; n++) {
            let placed = false;
            while (!placed) {
                const orientation = Math.random() < 0.5 ? "horizontal" : "vertical";
                const row = Math.floor(Math.random() * dataGame.matrix_height);
                const col = Math.floor(Math.random() * dataGame.matrix_width);

                const positions = [];
                let outOfBoard = false;
                for (let k = 0; k < shipData.dimension; k++) {
                    let r = row, c = col;
                    if (orientation === "horizontal") c += k;
                    else r += k;
                    if (r >= dataGame.matrix_height || c >= dataGame.matrix_width) {
                        outOfBoard = true; break;
                    }
                    positions.push([r,c]);
                }
                if (outOfBoard) continue;

                // Check overlap
                if (enemyState.placedShips.some(s => s.positions.some(pos => positions.some(p => p[0]===pos[0] && p[1]===pos[1]))))
                    continue;

                enemyState.placedShips.push({ type: shipName, positions, orientation });
                placed = true;
            }
        }
    }
}