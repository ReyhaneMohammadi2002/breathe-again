
function clamp(value) {
    return Math.max(0, Math.min(100, value));
}

function applyEffects(effects) {
    gameState.air = clamp(gameState.air + (effects.air || 0));
    gameState.health = clamp(gameState.health + (effects.health || 0));
    gameState.economy = clamp(gameState.economy + (effects.economy || 0));

    gameState.satisfaction = clamp(
        gameState.satisfaction + (effects.satisfaction || 0)
    );
}

function getCurrentStats() {
    return {
        air: gameState.air,
        health: gameState.health,
        economy: gameState.economy,
        satisfaction: gameState.satisfaction
    };
}

function resolveDay() {
    const report = {
        actions: [],
        actionIds: [],
        event: null,

        before: getCurrentStats(),

        actionChanges: {
            air: 0,
            health: 0,
            economy: 0,
            satisfaction: 0
        },

        eventChanges: {
            air: 0,
            health: 0,
            economy: 0,
            satisfaction: 0
        },

        changes: {
            air: 0,
            health: 0,
            economy: 0,
            satisfaction: 0
        },

        after: null,
        spent: 0
    };

    // محاسبه اثر اقدامات شهردار (حداکثر ۲ اقدام و بدون امکان منفی شدن بودجه)
    const uniqueActionIds = [...new Set(gameState.selectedActions)].slice(0, gameState.maxActions);

    uniqueActionIds.forEach(actionId => {
        const action = actions.find(item => item.id === actionId);

        if (!action) return;
        if (report.spent + action.cost > gameState.budget) return;

        report.spent += action.cost;
        report.actions.push(action.name);
        report.actionIds.push(action.id);

        Object.keys(report.actionChanges).forEach(key => {
            report.actionChanges[key] += action.effects[key] || 0;
        });
    });

    gameState.budget = Math.max(0, gameState.budget - report.spent);

    applyEffects(report.actionChanges);

    // اعمال رویداد روز
    const event = dailyEvents[gameState.day];
    report.event = event;

    if (event) {
        report.eventChanges = { ...event.effects };
        applyEffects(event.effects);
    }

    // محاسبه تغییر نهایی شاخص‌ها
    Object.keys(report.changes).forEach(key => {
        report.changes[key] = report.actionChanges[key] + report.eventChanges[key];
    });

    report.after = getCurrentStats();

    // ذخیره وضعیت گزارش
    gameState.selectedActions = [];

    return report;
}

function startNextDay() {
    gameState.day++;
    gameState.selectedActions = [];
}

function calculateFinalScore() {
    return Math.round(
        gameState.air * 0.40 +
        gameState.health * 0.25 +
        gameState.economy * 0.20 +
        gameState.satisfaction * 0.15
    );
}
