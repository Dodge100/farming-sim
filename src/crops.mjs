import { gainXP } from './xp.mjs';

const crop_types = ['wheat', 'corn', 'barley', 'cotton', 'potatoes', 'carrots'];
const seed_types = ['wheat', 'corn', 'barley', 'cotton'];

const unlockable_crops = ['wheat', 'corn', 'barley', 'cotton', 'potatoes', 'carrots'];
let unlocked_crops = ['wheat']

const cropPlantTimes = {
    wheat: 5_000,
    corn: 2_000,
    barley: 3_000,
    cotton: 2_000,
    potatoes: 1_000,
    carrots: 6_000
};
const cropGrowTimes = {
    wheat: 5_000,
    corn: 8_000,
    barley: 8_000,
    cotton: 12_000,
    potatoes: 9_000,
    carrots: 6_000
};
const cropHarvTimes = {
    wheat: 5_000,
    corn: 5_000,
    barley: 6_000,
    cotton: 4_000,
    potatoes: 3_000,
    carrots: 3_000
};

let SILO_CAP = 15_000_000;
let MAX_CROPS = 3_000_000;
let MAX_SEEDS = 2_000_000;

let unlocked_fields = 1;
let selected_crop = "wheat";


export function fieldUnlock(level) {
    if(unlocked_fields < 12) {
        unlocked_fields++;
    } else if (level >= 12 + 10 && unlocked_fields < 24) {
        unlocked_fields++;
    }
    if (level % 10 == 0 && unlocked_crops.length < unlockable_crops.length) {
        unlocked_crops.push(unlockable_crops[unlocked_crops.length]);
        setupCropSelector();
    }
    updateFieldUnlocks();
}

export function updateFieldUnlocks() {
    const allFields = document.querySelectorAll(".farmland");

    allFields.forEach((btn, index) => {
        if (index < unlocked_fields) {
            btn.disabled = false;
            btn.classList.add("farm");
            btn.classList.remove("locked");
            btn.innerHTML = "Click me to plant!";
        } else {
            btn.disabled = true;
            btn.classList.remove("farm");
            btn.classList.add("locked");
            btn.innerHTML = "Level up to unlock me!";
        }
    });
}

let silos = [
    createSilo(),
    createSilo()
]

function createSilo() {
    return {
        crops: Object.fromEntries(crop_types.map(c => [c,0])),
        seeds: Object.fromEntries(crop_types.map(s => [s,0]))
    };
}

function storeCrop(crop, amount) {
    for(const silo of silos) {
        const current = silo.crops[crop] || 0;
        const space = Math.min(MAX_CROPS - current, siloSpace(silo), amount);

        if (space > 0) {
            silo.crops[crop] += space;
            amount -= space;
        }

        if (amount < 1) break;
    }

    renderSilo();
}

function siloSpace(silo) {
    const cropTotal = Object.values(silo.crops).reduce((a,b) => a + b, 0);
    const seedTotal = Object.values(silo.seeds).reduce((a,b) => a + b, 0);
    return SILO_CAP - cropTotal - seedTotal;
}

export function plant(element) {
    const crop = selected_crop;
    element.disabled = true;
    element.classList.remove("farm");
    element.classList.add("planting");

    showCountdown(element, cropPlantTimes[crop], "Planting", () => {
        element.classList.remove("planting");
        element.classList.add("growing");

        showCountdown(element, cropGrowTimes[crop], "Growing", () => {
            element.classList.remove("growing");
            element.classList.add("ready");
            element.disabled = false;

            const readyStart = Date.now();
            const decayDur = 10_000;

            const decayInter = setInterval(() => {
                const elapsed = Date.now - readyStart;
                const remaining = Math.max(0, decayDur - elapsed);
                const yieldAmt = Math.max(3, Math.floor(3 + 7*remaining/decayDur));
                element.dataset.yield = yieldAmt;
            }, 100);

            element.dataset.decayInterID = decayInter;

            element.addEventListener("click", function harvestClick() {
                clearInterval(decayInter);
                const elapsed = Date.now()-readyStart;
                const yieldAmt = Math.max(3, Math.floor(3+7*Math.max(0,decayDur - elapsed)/decayDur));

                element.removeElementListener("click", harvestClick);
                element.disabled=true;
                element.classList.remove("ready");
                element.classList.add("harvesting");

                showCountdown(element,harvestDur, "Harvesting", () => {
                    gainXP(3,5,1);
                    storeCrop(crop, yieldAmt);
                    element.innerHTML="Click me to plant!";
                    element.classList.remove("harvesting");
                    element.classList.remove("farm");
                    element.disabled = false;
                });
            });
        });
    });
}

function showCountdown(element, duration, label, callback) {
    const start = Date.now();
    const interval = setInterval(() => {
        const elapsed = Date.now() - start;
        const remaining = Math.max(0, duration-elapsed);
        element.innerHTML = `${label}: ${(remaining /1000).toFixed(0)}s`;

        if (remaining <= 0) {
            clearInterval(interval);
            callback();
        }
    }, 100);
}

function renderSilo() {
    const siloElements = document.querySelectorAll('.silo');

    silos.forEach((silo,i) => {
        const siloElement = siloElements[i];
        if (!siloElement) return;

        siloElement.innerHTML = '';
        const windowStrip = document.createElement('div');
        windowStrip.classList.add('silo-peek');

        crop_types.forEach(crop => {
            const amount = silo.crops[crop];
            if (amount > 0) {
                const bar = document.createElement('div');
                bar.classList.add('crop-bar', crop);
                const pct = (amount / MAX_CROPS) * 100;
                bar.style.height = `${pct}%`;
                bar.title = `${crop}: ${amount}`;
                windowStrip.appendChild(bar);
            }
        });

        siloElement.appendChild(windowStrip);
    });
}

export function setupCropSelector() {
    const select = document.getElementById('cropSelector');
    if (!select) { console.error("element not found!!!"); }

    select.replaceChildren();
    unlocked_crops.forEach(crop => {
        const opt = document.createElement('option');
        opt.value = crop;
        opt.textContent = crop;
        select.appendChild(opt);
    });

    select.value = selected_crop;
    select.addEventListener('change', (e) => {
        selected_crop = e.target.value;
    });
}