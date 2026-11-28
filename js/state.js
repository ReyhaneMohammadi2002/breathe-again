const gameState = {
    day: 1,
    maxDays: 5,

    budget: 200,
    initialBudget: 200,
    dailyIncome: 0,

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
