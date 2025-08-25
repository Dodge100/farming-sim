import { fieldUnlock } from "./crops.mjs";

let currentXP = 0;
let xpLevel = 0;
const XP_TO_LEVEL_UP_MULTIPLIER = 1.5;
const initialXPRequired = 150;
let globalXPmulti = 1;

export function initXP() {
    updateXPBar();

    const xpBarContainer = document.getElementById('xpBarContainer');
    xpBarContainer.addEventListener('mouseover', showXPInfo);
    xpBarContainer.addEventListener('mouseout', hideXPInfo);
}

export function gainXP(lower=3,upper=5,multi=1) {
    const xpGained = (Math.floor(Math.random() * (upper - lower)) + lower) * globalXPmulti * multi;
    currentXP += xpGained;

    while (currentXP >= calculateRequiredXP()) {
        currentXP -= calculateRequiredXP();
        levelUp();
    }

    updateXPBar();
}

function calculateRequiredXP() {
    return Math.ceil(initialXPRequired * Math.pow(XP_TO_LEVEL_UP_MULTIPLIER, xpLevel - 1));
}

let onLevelUpCallback = () => {};

export function onLevelUp(cb) {
    onLevelUpCallback = cb;
}

function levelUp() {
    xpLevel++;
    document.getElementById('xpLevel').innerText = `${xpLevel}`;
    fieldUnlock(xpLevel);
}

function updateXPBar() {
    const xpBar = document.getElementById('xpBar');
    const filledXP = document.getElementById('filledXP');
    const xpPercentage = (currentXP / calculateRequiredXP()) * 100;
    filledXP.style.width = `${xpPercentage}%`;
}

function showXPInfo() {
    const xpLevelEl = document.getElementById('xpLevel');
    const requiredXP = calculateRequiredXP();
    xpLevelEl.innerText = `${xpLevel} (Current XP: ${currentXP}/${requiredXP})`;
}

function hideXPInfo() {
    const xpLevelEl = document.getElementById('xpLevel');
    xpLevelEl.innerText = `${xpLevel}`;
}
