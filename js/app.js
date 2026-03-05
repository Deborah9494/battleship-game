// app.js
import { generateHTML } from './start.js';
import { initUserShipPlacement } from './userPositioning.js';
import { initEnemyShips } from './enemyPositioning.js';
import { dataGame } from './gameData.js';

window.addEventListener("DOMContentLoaded", () => {
    document.querySelector(".start").addEventListener("click", () => {
        generateHTML();
        initEnemyShips();  
        initUserShipPlacement();
        console.log(JSON.stringify(dataGame.players.enemy.state.placedShips));
    });
});