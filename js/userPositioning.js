// userPositioning.js
import { dataGame } from './gameData.js';
import { updatePlayerStatus } from './updateMessages.js';
import { Battle } from './battle.js';

const positioningData = {};

export function initUserShipPlacement() {
    positioningData.ships = JSON.parse(JSON.stringify(dataGame.ships));
    updatePlayerStatus("user", { msg: "Position your ships" });

    const addShipButtons = document.querySelectorAll(".addShip");
    addShipButtons.forEach(btn => btn.addEventListener("click", selectShip));

    window.addEventListener("keydown", handleOrientationChange);
}

function selectShip(event) {
    const shipType = event.target.dataset.shiptype;
    const shipData = positioningData.ships[shipType];

    if (!shipData || shipData.number <= 0) {
        updatePlayerStatus("user", { msg: `No more ${shipType} to place` });
        return;
    }

    dataGame.players.user.state.selectedShip = shipType;
    updatePlayerStatus("user", { msg: `Place ${shipType} (orientation: ${dataGame.players.user.state.orientation})` });
}

function handleOrientationChange(event) {
    const userState = dataGame.players.user.state;
    if (!userState.selectedShip) return;

    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        userState.orientation = userState.orientation === "horizontal" ? "vertical" : "horizontal";
        updatePlayerStatus("user", { msg: `Orientation: ${userState.orientation}` });
    }
}

// Expose event handler for placing ship
export function handleUserShipPlacement(event) {
    const cellId = event.target.id;
    const userState = dataGame.players.user.state;
    const shipType = userState.selectedShip;
    if (!shipType) return;

    const dimension = positioningData.ships[shipType].dimension;
    const [_, i, j] = cellId.split(",").map(Number);

    let positions = [];
    for (let k = 0; k < dimension; k++) {
        let row = i, col = j;
        if (userState.orientation === "horizontal") col += k;
        else row += k;
        if (row >= dataGame.matrix_height || col >= dataGame.matrix_width) {
            updatePlayerStatus("user", { msg: "Ship goes out of board!" });
            return;
        }
        positions.push([row, col]);
    }

    // Check overlap
    for (const ship of userState.placedShips) {
        for (const pos of ship.positions) {
            if (positions.some(p => p[0] === pos[0] && p[1] === pos[1])) {
                updatePlayerStatus("user", { msg: "Ship overlaps another ship!" });
                return;
            }
        }
    }

    // Place ship in DOM
    positions.forEach(([r,c]) => {
        const td = document.getElementById(`user,${r},${c}`);
        td.innerHTML = dataGame.ship_piece;
        td.classList.add(shipType);
    });

    userState.placedShips.push({ type: shipType, positions, orientation: userState.orientation });
    positioningData.ships[shipType].number -= 1;
    userState.selectedShip = null;

    updatePlayerStatus("user", { msg: `Placed ${shipType}. Choose next ship.` });

    if (positioningData.ships[shipType].number === 0)
        document.querySelector(`button[data-shiptype=${shipType}]`).classList.add("none");

    if (allShipsPlaced()) finishUserPlacement();
}

function allShipsPlaced() {
    return Object.values(positioningData.ships).every(s => s.number === 0);
}

function finishUserPlacement() {
    document.querySelector(".positioning").classList.add("none");
    document.querySelector(".enemy").classList.remove("none");
    document.getElementById("player-enemy").classList.remove("none");
    document.querySelector(".legend-enemy").classList.remove("none");
    window.removeEventListener("keydown", handleOrientationChange);
    document.querySelectorAll('td[id^="user,"]').forEach(td => td.removeEventListener("click", handleUserShipPlacement));

    // Start battle    
    Battle.initBattlePhase(); 
}