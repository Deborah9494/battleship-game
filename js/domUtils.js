// domUtils.js
export function addNode(parent, type, text = null, className = null) {
    const el = document.createElement(type);
    if (text) el.innerHTML = text;
    if (className) el.classList.add(className);
    parent.appendChild(el);
    return el;
}

export function createBoardTable(parent, playerKey, clickHandler = null) {
    const table = addNode(parent, "table", "", playerKey + "_table");
    for (let i = 0; i < 10; i++) {
        const tr = addNode(table, "tr");
        for (let j = 0; j < 10; j++) {
            const td = addNode(tr, "td");
            td.id = `${playerKey},${i},${j}`;
            if (clickHandler && playerKey === "user") {
                td.addEventListener("click", clickHandler);
            }
        }
    }
    return table;
}

export function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}