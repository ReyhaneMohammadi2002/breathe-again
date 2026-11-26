
const gameState = {
    day: 1,
    maxDays: 3,

    budget: 60,
    dailyIncome: 40,

    air: 40,
    health: 65,
    economy: 75,
    satisfaction: 60,

    maxActions: 2,
    selectedActions: [],

    // وضعیت ظاهری و تغییرات شهر
    cityVisuals: {
        factoryRestricted: false,
        extraTrees: 0,
        trafficReduced: false,
        buses: 0,
        citizensWarned: false
    },

    gameOver: false
};
