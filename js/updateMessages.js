// updateMessages.js
import { dataGame } from './gameData.js';

export function updatePlayerStatus(playerKey, {msg = null, alive = null, sunk = null} = {}) {
    const player = dataGame.players[playerKey];

    if (msg !== null) {
        player.msg = msg;
        // Select the message container
        const msgNode = document.querySelector(`.${playerKey}-msg`);
        if (msgNode) {
            // Create a new message div and append
            const newMsg = document.createElement("div");
            newMsg.innerText = "► " + msg;
            msgNode.appendChild(newMsg);
            // Scroll to the last message
            msgNode.scrollTop = msgNode.scrollHeight;
        }
    }

    if (alive !== null) {
        player.alive = alive;
        const aliveNode = document.querySelector(`.${playerKey}-score`);
        if (aliveNode) aliveNode.innerText = alive;
    }

    if (sunk !== null) {
        player.sunk = sunk;
        const sunkNode = document.querySelector(`.${playerKey}-sunk`);
        if (sunkNode) sunkNode.innerText = sunk;
    }
}