// battle.js
import { dataGame } from './gameData.js';
import { updatePlayerStatus } from './updateMessages.js';
import { capitalize } from './domUtils.js';

export const Battle = {

    // Initialize battle phase
    initBattlePhase() {
        // Set initial turn to user
        dataGame.currentTurn = "user";
        this.highlightTurn();

        // and show user message
        updatePlayerStatus("user", { 
            msg: "Your turn! Click a cell to shoot." 
        });

        // Attach click listener only to enemy board cells
        const enemyCells = document.querySelectorAll('td[id^="enemy,"]');

        // At the end, CANNOT remove the event listener, because that arrow function is anonymous
        enemyCells.forEach(cell => {
            cell.addEventListener("click", (event) => {
                const [_, row, col] = event.target.id.split(",").map(Number);
                this.shoot("user", row, col);
            });
        });
    },


    // General shoot function: used by both user and enemy
    shoot(shooterKey, row, col) {

        // Stop everything if game finished
        if (dataGame.gameOver) return;

        // Prevent shooting if it's not this player's turn
        if (dataGame.currentTurn !== shooterKey){return;}
        
        const targetKey = shooterKey === "user" ? "enemy" : "user";
        const target = dataGame.players[targetKey];

        const cell = document.getElementById(`${targetKey},${row},${col}`);

        // Prevent shooting same cell twice
        if (!cell) return;
        if (shooterKey === "user"){
            if (cell.innerHTML === dataGame.hit || cell.innerHTML === dataGame.miss || cell.innerHTML === dataGame.sink){
                return; // already shot
            }
        }

        let hitShip = null;

        // Check if any ship occupies this position
        for (const ship of target.state.placedShips) {
            if (ship.positions.some(p => p[0] === row && p[1] === col)) {
                hitShip = ship;
                break;
            }
        }

        let gameOver = false;

        if (hitShip) {

            // Mark hit
            cell.innerHTML = dataGame.hit;

            const sunk = this.checkIfSunk(hitShip, targetKey);

            updatePlayerStatus(shooterKey, { 
                msg: sunk 
                ? `${capitalize(hitShip.type)} sunk :D` 
                : "Hit :)" 
            });

            updatePlayerStatus(targetKey, { msg: sunk 
                ? `Your ${capitalize(hitShip.type)} sunk XC` 
                : "You were hit :C" 
            });

            // Only check game over if a ship was sunk
            if (sunk){
                gameOver = this.checkGameOver(targetKey);
            }
        } else {
            // Miss
            cell.innerHTML = dataGame.miss;
            updatePlayerStatus(shooterKey, { msg: "Miss :(" });
        }        

        // If game finished: stop
        if (gameOver){
            this.endBattle();
            return;
        }
        this.switchTurn();
    },


    // Check if playerKey's ship has been sunk 
    checkIfSunk(ship, playerKey) {
        const player = dataGame.players[playerKey];

        // ship is sunk if all its cells are hit or already sunk
        const isSunk = ship.positions.every(([r,c]) => {
            const td = document.getElementById(`${playerKey},${r},${c}`);
            return td.innerHTML === dataGame.hit || td.innerHTML === dataGame.sink;
        });

        if (!isSunk){ return false; }
        
        // Replace all ship cells with sunk icon
        ship.positions.forEach(([r,c]) => {
            document.getElementById(`${playerKey},${r},${c}`).innerHTML = dataGame.sink;
        });

        // Update player stats
        player.alive -= 1;
        player.sunk += 1;

        updatePlayerStatus(playerKey, { 
            alive: player.alive, 
            sunk: player.sunk });
        
        // Update legend counter for sunk ship
        const numSpan = document.querySelector(`.legend-${playerKey} .${ship.type}_num`);
        
        if (numSpan){
            numSpan.innerText = Math.max(0, parseInt(numSpan.innerText) - 1);
        }
        
        return true;
    },


    // Turn management: switch turn between user and enemy
    switchTurn() {

        if (dataGame.gameOver) return;

        dataGame.currentTurn = dataGame.currentTurn === "user" ? "enemy" : "user";
        
        this.highlightTurn();

        if (dataGame.currentTurn === "enemy") {
            // Block user clicks and simulate enemy shooting after 1.2 second
            this.blockEnemyBoard(true);
            setTimeout(() => this.enemyShoot(), 1200);
        } else {
            // Enable user clicks again
            this.blockEnemyBoard(false);
            updatePlayerStatus("user", { 
                msg: "Your turn! Shoot a cell." 
            });
        }
    },


    // Highlight the player whose turn it is
    highlightTurn() {
       /*  document.querySelectorAll(".player-box h3").forEach(h3 => h3.classList.toggle("turn")); */
        document.querySelectorAll(".player-box h3")
            .forEach(h3 => h3.classList.remove("turn"));

        document
            .querySelector(`#player-${dataGame.currentTurn} h3`)
            .classList.add("turn");
    },


    // Block or unblock clicks on enemy cells
    blockEnemyBoard(block) {
        const enemyCells = document.querySelectorAll('td[id^="enemy,"]');
        enemyCells.forEach(td => td.style.pointerEvents = block ? "none" : "auto");
    },
    

    // Enemy AI: shoots randomly at user cells - v1
    enemyShoot() {

        if (dataGame.gameOver) return;

        // always miss
        /* const userCells = [...document.querySelectorAll('td[id^="user,"]')]
            .filter(td => td.innerHTML === ""); */
        // available cells:
        const userCells = [...document.querySelectorAll('td[id^="user,"]')].filter(td =>
            td.innerHTML !== dataGame.hit &&
            td.innerHTML !== dataGame.miss &&
            td.innerHTML !== dataGame.sink
        );

        if (!userCells.length) return; // all cells filled

        const randomCell = userCells[Math.floor(Math.random() * userCells.length)];
        const [_, row, col] = randomCell.id.split(",").map(Number);

        // Shoot function used for both user and enemy
        this.shoot("enemy", row, col);
    },


    // Game over CHeck
    /* 
    Detect when alive === 0
    Stop all interaction
    Show final message
    Freeze the board
    Highlight winner
    */
    checkGameOver(playerKey){
        const player = dataGame.players[playerKey]; 
        console.log(player.name + ` --> ships alive: ${player.alive}`);
        if (player.alive === 0){
            dataGame.winner = playerKey === "user" ? "enemy" : "user";
            dataGame.gameOver = true;
            // Final messages:
            updatePlayerStatus(playerKey, { 
                msg: "All ships destroyed. You loose!" 
            });
            updatePlayerStatus(dataGame.winner, { 
                msg: "You win the battle!" 
            });
            return true;
1        }
        return false;
    },


    // disable interactions and show winner
    endBattle(){
        // Disable clicks on enemy board: cannot because of the fact that listener was defined with anonymous function
        /* const enemyCells = document.querySelectorAll('td[id^="enemy,"]');
        enemyCells.forEach(cell => cell.removeEventListener("click", this.shoot)); */

        //Highlight winner
        document.querySelector(`#player-${dataGame.winner} h3`).innerHTML = "🏆"+capitalize(dataGame.winner)+"🏆";
    }
};
