// code fo stuff related to import/export also local storage

export function saveGame(gameState) {
    localStorage.setItem("save", btoa(JSON.stringify(gameState)));
}

export function loadGame() {
    const data = localStorage.getItem("save");
    if (data) {
        return JSON.parse(atob(data))
    }
    return null;
}

export function exportSave() {
    const data = localStorage.getItem("save");
    if (!data) return;

    const blob = new Blob([data], {type: "application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'farm-save.json';
    a.click();
    URL.revokeObjectURL(url);
}

export function importSave(jsonString) {
    try {
        const data = JSON.parse(jsonString);
        localStorage.setItem("save", btoa(JSON.stringify(data)));
        return true;
    } catch(e) {
        console.error("Save import failed: " + e);
        return false;
    }
}