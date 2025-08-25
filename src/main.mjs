import * as crops from './crops.mjs'
import * as xp from './xp.mjs'
import * as storage from './save.mjs'

window.addEventListener('DOMContentLoaded', () => {
    startGame();
});

window.startGame = () => {
    console.log("starting game...");
    xp.initXP();
    xp.onLevelUp(crops.fieldUnlock);
    crops.updateFieldUnlocks();
    crops.setupCropSelector()
}

window.plant = crops.plant;
window.gainXP = xp.gainXP

let silos = [
    {
        crops: { wheat: 0, corn: 0, barley: 0, cotton: 0, potatoes: 0, carrots: 0 },
        seeds: { wheat: 0, corn: 0, barley: 0, cotton: 0 }
    },
    {
        crops: { wheat: 0, corn: 0, barley: 0, cotton: 0, potatoes: 0, carrots: 0 },
        seeds: { wheat: 0, corn: 0, barley: 0, cotton: 0 }
    }
]

const farmlands = document.querySelectorAll('.farmland');
farmlands.forEach(button => {
    button.addEventListener('click', () => {
        crops.plant(button);
    });
})