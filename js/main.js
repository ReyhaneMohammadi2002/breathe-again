
document.addEventListener("DOMContentLoaded", () => {

    const startScreen = document.getElementById("start-screen");
    const gameScreen = document.getElementById("game-screen");
    const startButton = document.getElementById("start-button");

    const cardsContainer = document.getElementById("action-cards");
    const resolveButton = document.getElementById("resolve-button");

    const reportSection = document.getElementById("report-section");
    const resultSection = document.getElementById("result-section");

    // شروع بازی
    startButton.addEventListener("click", () => {
        startScreen.classList.add("hidden");
        gameScreen.classList.remove("hidden");

        renderActions();
        updateDashboard();
        updateCityVisuals();
        updateAirVisuals();
    });

    // نمایش کارت اقدامات
    function renderActions() {
        cardsContainer.innerHTML = "";

        actions.forEach(action => {
            const isSelected =
                gameState.selectedActions.includes(action.id);

            const card = document.createElement("button");

            card.className = "action-card";

            if (isSelected) {
                card.classList.add("selected");
            }

            card.innerHTML = `
                <div class="card-icon">${action.icon}</div>
                <h3>${action.name}</h3>
                <p>${action.description}</p>
                <span class="cost">
                    هزینه: ${action.cost.toLocaleString("fa-IR")} واحد بودجه
                </span>
            `;

            card.addEventListener("click", () => {
                toggleAction(action.id);
            });

            cardsContainer.appendChild(card);
        });

        updateSelection();
    }

    // انتخاب یا لغو انتخاب اقدام
    function toggleAction(actionId) {
        const selected = gameState.selectedActions;
        const action = actions.find(item => item.id === actionId);

        if (!action) return;

        if (selected.includes(actionId)) {
            gameState.selectedActions =
                selected.filter(id => id !== actionId);

        } else {
            if (selected.length >= gameState.maxActions) {
                alert("در هر روز فقط می‌توانید دو اقدام انتخاب کنید!");
                return;
            }

            const selectedCost = selected.reduce((total, id) => {
                const item = actions.find(action => action.id === id);
                return total + item.cost;
            }, 0);

            if (selectedCost + action.cost > gameState.budget) {
                alert("بودجه کافی ندارید!");
                return;
            }

            selected.push(actionId);
        }

        renderActions();
    }

    // تعداد اقدامات انتخاب‌شده
    function updateSelection() {
        const count = gameState.selectedActions.length;

        document.getElementById("selection-count").textContent =
            `${count.toLocaleString("fa-IR")} از ۲ انتخاب شده`;

        resolveButton.disabled = count === 0;
    }

    // داشبورد
    function updateDashboard() {
        document.getElementById("air-value").textContent =
            gameState.air.toLocaleString("fa-IR");

        document.getElementById("health-value").textContent =
            gameState.health.toLocaleString("fa-IR");

        document.getElementById("economy-value").textContent =
            gameState.economy.toLocaleString("fa-IR");

        document.getElementById("satisfaction-value").textContent =
            gameState.satisfaction.toLocaleString("fa-IR");

        document.getElementById("budget-value").textContent =
            gameState.budget.toLocaleString("fa-IR");

        document.getElementById("day-label").textContent =
            `روز ${gameState.day.toLocaleString("fa-IR")} از ۳`;
    }

    // تغییرات ظاهری اقدامات در شهر
    function updateCityVisuals() {
        const visuals = gameState.cityVisuals;

        // کارخانه
        const factory = document.querySelector(
            '[data-district="factory"]'
        );

        if (factory) {
            factory.classList.toggle(
                "restricted",
                visuals.factoryRestricted
            );
        }

        // فضای سبز
        const greenArea = document.querySelector(
            '[data-district="green"] .scene-buildings'
        );

        if (greenArea) {
            greenArea.querySelectorAll(".extra-tree").forEach(tree => {
                tree.remove();
            });

            for (let i = 0; i < visuals.extraTrees; i++) {
                const tree = document.createElement("span");

                tree.className = "extra-tree";
                tree.textContent = i % 2 === 0 ? "🌳" : "🌲";

                greenArea.appendChild(tree);
            }
        }

        // ترافیک
        const trafficArea = document.querySelector(
            '[data-district="traffic"]'
        );

        if (trafficArea) {
            trafficArea.classList.toggle(
                "traffic-managed",
                visuals.trafficReduced
            );
        }

        // اتوبوس‌ها
        const trafficBuildings = document.querySelector(
            '[data-district="traffic"] .scene-buildings'
        );

        if (trafficBuildings) {
            trafficBuildings
                .querySelectorAll(".public-bus")
                .forEach(bus => bus.remove());

            for (let i = 0; i < visuals.buses; i++) {
                const bus = document.createElement("span");

                bus.className = "public-bus";
                bus.textContent = "🚌";

                trafficBuildings.appendChild(bus);
            }
        }

        // هشدار شهروندان
        const residential = document.querySelector(
            '[data-district="residential"]'
        );

        if (residential) {
            residential.classList.toggle(
                "citizens-warned",
                visuals.citizensWarned
            );
        }
    }

    // ثبت اقدامات اجراشده
    function applyVisualActions(actionIds) {
        if (actionIds.includes("industry")) {
            gameState.cityVisuals.factoryRestricted = true;
        }

        if (actionIds.includes("green")) {
            gameState.cityVisuals.extraTrees += 2;
        }

        if (actionIds.includes("traffic")) {
            gameState.cityVisuals.trafficReduced = true;
        }

        if (actionIds.includes("transport")) {
            gameState.cityVisuals.buses += 1;
        }

        if (actionIds.includes("warning")) {
            gameState.cityVisuals.citizensWarned = true;
        }

        updateCityVisuals();
    }

    // تعیین وضعیت بصری آلودگی هوا
    function updateAirVisuals() {
        const map = document.getElementById("city-map");
        const overlay = document.getElementById("pollution-overlay");
        const condition = document.getElementById("air-condition");
        const icon = document.getElementById("air-icon");
        const conditionText = document.getElementById("air-condition-text");

        if (!map || !overlay || !condition) return;

        // ابتدا کلاس‌های قبلی حذف می‌شوند
        map.classList.remove("air-clean", "air-moderate", "air-severe");

        condition.classList.remove("clean", "moderate", "severe");

        if (gameState.air >= 70) {
            // هوای پاک
            map.classList.add("air-clean");
            condition.classList.add("clean");

            icon.textContent = "☀️";
            conditionText.textContent = "هوای پاک";

            overlay.style.opacity = "0";

        } else if (gameState.air >= 40) {
            // آلودگی متوسط
            map.classList.add("air-moderate");
            condition.classList.add("moderate");

            icon.textContent = "🌤️";
            conditionText.textContent = "آلودگی متوسط";

            overlay.style.opacity = "1";

        } else {
            // آلودگی شدید
            map.classList.add("air-severe");
            condition.classList.add("severe");

            icon.textContent = "🌫️";
            conditionText.textContent = "آلودگی شدید";

            overlay.style.opacity = "1";
        }
    }

    // اجرای اقدامات روزانه
    resolveButton.addEventListener("click", () => {

        if (gameState.selectedActions.length === 0) {
            alert("ابتدا حداقل یک اقدام انتخاب کنید.");
            return;
        }

        const report = resolveDay();

        updateDashboard();

        applyVisualActions(report.actionIds);
        updateAirVisuals();

        document.getElementById("report-title").textContent =
            `گزارش روز ${gameState.day.toLocaleString("fa-IR")}`;

        document.getElementById("report-description").textContent =
            report.event
                ? report.event.description
                : "امروز رویداد ویژه‌ای ثبت نشده است.";

        document.getElementById("report-actions").textContent =
            `اقدامات انجام‌شده: ${report.actions.join("، ")}`;

        document.getElementById("report-air").textContent =
            `${formatChange(report.changes.air)} واحد`;

        document.getElementById("report-health").textContent =
            `${formatChange(report.changes.health)} واحد`;

        document.getElementById("report-economy").textContent =
            `${formatChange(report.changes.economy)} واحد`;

        document.getElementById("report-satisfaction").textContent =
            `${formatChange(report.changes.satisfaction)} واحد`;

        document.getElementById("report-cost").textContent =
            `${report.spent.toLocaleString("fa-IR")} واحد`;

        reportSection.classList.remove("hidden");

        cardsContainer.classList.add("hidden");
        resolveButton.classList.add("hidden");
    });

    // قالب‌بندی تغییر شاخص‌ها
    function formatChange(value) {
        const sign = value > 0 ? "+" : "";
        return sign + value.toLocaleString("fa-IR");
    }

    // رفتن به روز بعد
    document.getElementById("next-day-button")
        .addEventListener("click", () => {

            reportSection.classList.add("hidden");

            if (gameState.day >= gameState.maxDays) {
                showFinalResult();
                return;
            }

            startNextDay();

            cardsContainer.classList.remove("hidden");
            resolveButton.classList.remove("hidden");

            updateDashboard();
            renderActions();
            updateCityVisuals();
            updateAirVisuals();
        });

    // نتیجه نهایی
    function showFinalResult() {
        gameScreen.classList.add("hidden");
        resultSection.classList.remove("hidden");

        const score = calculateFinalScore();

        document.getElementById("final-score").textContent =
            score.toLocaleString("fa-IR");

        let rank;

        if (score >= 80) {
            rank = "شهردار قهرمان؛ شهر دوباره نفس می‌کشد! 🌳";
        } else if (score >= 65) {
            rank = "شهردار موفق؛ شهر در مسیر بهبودی است. 🌱";
        } else if (score >= 45) {
            rank = "شهردار تلاشگر؛ هنوز کار زیادی باقی مانده است.";
        } else {
            rank = "شهر همچنان در بحران است. باید دوباره تلاش کنی.";
        }

        document.getElementById("final-rank").textContent = rank;
    }

    // شروع مجدد
    document.getElementById("restart-button")
        .addEventListener("click", () => {
            location.reload();
        });

});
