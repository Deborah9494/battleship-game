// start.js
import { dataGame } from './gameData.js';
import { addNode, createBoardTable, capitalize } from './domUtils.js';
import { handleUserShipPlacement } from './userPositioning.js';
import { updatePlayerStatus } from './updateMessages.js';

// ===== Private Helpers =====

function createShipLegend(parent, playerKey) {
    const legendDiv = addNode(parent, "div", "", "legend-" + playerKey);
    const table = addNode(legendDiv, "table");

    const trNames = addNode(table, "tr");
    const trShips = addNode(table, "tr");
    const trButtons = addNode(table, "tr", null, "positioning");
    if (playerKey !== "user") trButtons.classList.add("none");

    for (const shipName in dataGame.ships) {
        const ship = dataGame.ships[shipName];

        addNode(trNames, "td", `${capitalize(shipName)}<br>x<span class="${shipName}_num number">${ship.number}</span>`);

        let icons = "";
        for (let i = 0; i < ship.dimension; i++) icons += dataGame.ship_piece;
        addNode(trShips, "td", icons, "ship").classList.add(shipName);

        if (playerKey === "user") {
            addNode(trButtons, "td", `<button class="addShip" data-shiptype="${shipName}">Add<br>${shipName}</button>`);
        }
    }

    return legendDiv;
}

function createPlayerBoxes(parent) {
    for (const playerKey in dataGame.players) {
        const player = dataGame.players[playerKey];
        const playerDiv = addNode(parent, "div", "", "player-box");
        playerDiv.id = "player-" + playerKey;
        playerDiv.classList.add("box");

        addNode(playerDiv, "h3", player.name);

        addNode(playerDiv, "p", player.msg, playerKey + "-msg");

        addNode(playerDiv, "p",
            `Ships alive: <span class="${playerKey}-score">${player.alive}</span> | Ships sunk: <span class="${playerKey}-sunk">${player.sunk}</span>`
        );
        createShipLegend(playerDiv, playerKey)
    }
}


function generateBoard(parent, playerKey) {
    const container = addNode(parent, "div", "", playerKey);
    addNode(container, "h3", playerKey + " Ships", "title");
    createBoardTable(container, playerKey, handleUserShipPlacement);
    return container;
}

function initializeScores() {
    const totalShips = Object.values(dataGame.ships).reduce((sum, ship) => sum + ship.number, 0);
    for (const playerKey in dataGame.players) {
        dataGame.players[playerKey].alive = totalShips;
        dataGame.players[playerKey].sunk = 0;
        updatePlayerStatus(playerKey, { alive: totalShips, sunk: 0 });
    }
}

// ===== Public Function =====

export function generateHTML() {
    initializeScores();

    const gameDiv = document.getElementById("game");
    const userBoard = generateBoard(gameDiv, "user");
    const enemyBoard = generateBoard(gameDiv, "enemy");

    const msgDiv = document.getElementById("msg-box");
    createPlayerBoxes(msgDiv);

    // Hide start button and show info sections
    document.querySelector(".start").classList.add("none");
    document.querySelectorAll(".info").forEach(el => el.classList.remove("none"));

    // Hide enemy board until game starts
    enemyBoard.classList.add("none");
    document.getElementById("player-enemy").classList.add("none");
    document.querySelector(".legend-enemy").classList.add("none");
    
}