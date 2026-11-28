document.addEventListener("DOMContentLoaded", () => {

    const startScreen = document.getElementById("start-screen");
    const gameScreen = document.getElementById("game-screen");
    const startButton = document.getElementById("start-button");

    const cardsContainer = document.getElementById("action-cards");
    const resolveButton = document.getElementById("resolve-button");

    const reportSection = document.getElementById("report-section");
    const resultSection = document.getElementById("result-section");

    let hoveredActionId = null;

    // آیکون‌های برداری اختصاصی کارت‌های اقدام
    const ACTION_SVGS = {
        traffic: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="7" y="2" width="10" height="20" rx="3"/><circle cx="12" cy="7" r="1.7" fill="#ee7461" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="#f0c967" stroke="none"/><circle cx="12" cy="17" r="1.7" fill="#9fe06e" stroke="none"/></svg>`,
        transport: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="13" rx="3"/><path d="M4 11h16"/><circle cx="8" cy="19" r="1.5"/><circle cx="16" cy="19" r="1.5"/><path d="M9 4v7M15 4v7"/></svg>`,
        industry: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21V10l6 4V10l6 4V4h6v17H3z"/><path d="M17 8h2M17 12h2"/></svg>`,
        green: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21v-7"/><path d="M12 3c-3.5 0-6 2.8-6 6.2 0 2.8 2.1 4.8 6 4.8s6-2 6-4.8C18 5.8 15.5 3 12 3z"/></svg>`,
        warning: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M10.3 20a2 2 0 0 0 3.4 0"/></svg>`
    };

    const TREE_SVG = `<svg viewBox="0 0 46 56" aria-hidden="true">
        <ellipse cx="25" cy="50" rx="14" ry="4.5" fill="rgba(16, 40, 20, 0.28)"/>
        <rect x="20" y="34" width="6" height="16" rx="2.5" fill="#6b4a37"/>
        <circle cx="23" cy="24" r="15" fill="#3a8140"/>
        <circle cx="15" cy="21" r="10" fill="#4da24e"/>
        <circle cx="30" cy="23" r="10" fill="#439045"/>
        <circle cx="21" cy="14" r="10" fill="#68be62"/>
        <circle cx="18" cy="12" r="5" fill="#89d67c" opacity="0.8"/>
    </svg>`;

    const BUS_SVG = `<svg viewBox="0 0 68 30" aria-hidden="true">
        <ellipse cx="34" cy="27" rx="28" ry="3.2" fill="rgba(0, 0, 0, 0.3)"/>
        <rect x="4" y="5" width="58" height="19" rx="5" fill="#3fa36d" stroke="#18452c" stroke-width="2"/>
        <rect x="6" y="18" width="54" height="3.5" rx="1" fill="#e6f2ea"/>
        <rect x="16" y="2.5" width="22" height="3.5" rx="1.5" fill="#c9d6d0" stroke="#18452c" stroke-width="1"/>
        <rect x="8" y="8" width="11" height="7" rx="1.5" fill="#bce6fa" stroke="#18452c" stroke-width="1"/>
        <rect x="22" y="8" width="11" height="7" rx="1.5" fill="#bce6fa" stroke="#18452c" stroke-width="1"/>
        <rect x="36" y="8" width="11" height="7" rx="1.5" fill="#bce6fa" stroke="#18452c" stroke-width="1"/>
        <rect x="50" y="8" width="9" height="10" rx="2" fill="#d9f3ff" stroke="#18452c" stroke-width="1"/>
        <rect x="50" y="6" width="8" height="2" rx="1" fill="#ffcf56"/>
        <circle cx="16" cy="24" r="4" fill="#232a2d"/><circle cx="16" cy="24" r="1.8" fill="#b8c4c9"/>
        <circle cx="48" cy="24" r="4" fill="#232a2d"/><circle cx="48" cy="24" r="1.8" fill="#b8c4c9"/>
    </svg>`;

    // شروع بازی
    startButton.addEventListener("click", () => {
        startScreen.classList.add("hidden");
        gameScreen.classList.remove("hidden");

        renderActions();
        updateDashboard();
        updateCityVisuals();
        updateAirVisuals();
        syncCityHighlights();
    });

    // برجسته‌سازی نواحی مرتبط شهر هنگام انتخاب یا هاور روی کارت اقدام
    function syncCityHighlights() {
        const map = document.getElementById("city-map");
        if (!map) return;

        actions.forEach(action => {
            const active =
                gameState.selectedActions.includes(action.id) ||
                hoveredActionId === action.id;
            map.classList.toggle(`highlight-${action.id}`, active);
        });
    }

    // نمایش کارت اقدامات
    function renderActions() {
        cardsContainer.innerHTML = "";

        const selected = gameState.selectedActions;
        const selectedCost = selected.reduce((total, id) => {
            const item = actions.find(a => a.id === id);
            return total + (item ? item.cost : 0);
        }, 0);
        const remainingBudget = gameState.budget - selectedCost;

        actions.forEach(action => {
            const isSelected = selected.includes(action.id);
            const cantAfford = !isSelected && action.cost > remainingBudget;
            const limitReached = !isSelected && selected.length >= gameState.maxActions;
            const isDisabled = cantAfford || limitReached;

            const card = document.createElement("button");
            card.type = "button";
            card.className = "action-card";

            if (isSelected) {
                card.classList.add("selected");
            }

            if (isDisabled) {
                card.disabled = true;
            }

            const iconHtml = ACTION_SVGS[action.id] || action.icon;

            card.innerHTML = `
                <div class="action-card-top">
                    <div class="card-icon">${iconHtml}</div>
                    <h3>${action.name}</h3>
                </div>
                <p>${action.description}</p>
                <span class="cost">
                    هزینه: ${action.cost.toLocaleString("fa-IR")} واحد
                </span>
            `;

            card.addEventListener("click", () => {
                toggleAction(action.id);
            });

            card.addEventListener("mouseenter", () => {
                hoveredActionId = action.id;
                syncCityHighlights();
            });

            card.addEventListener("mouseleave", () => {
                if (hoveredActionId === action.id) {
                    hoveredActionId = null;
                    syncCityHighlights();
                }
            });

            cardsContainer.appendChild(card);
        });

        updateSelection();
        syncCityHighlights();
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

    // به‌روزرسانی نوارهای پیشرفت HUD
    function updateStatBar(barId, statName, value) {
        const bar = document.getElementById(barId);
        const card = document.querySelector(`.stat[data-stat="${statName}"]`);
        const clamped = Math.max(0, Math.min(100, value));

        if (bar) {
            bar.style.width = `${clamped}%`;
        }
        if (card) {
            card.classList.toggle("is-crit", value < 35);
        }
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

        updateStatBar("air-bar", "air", gameState.air);
        updateStatBar("health-bar", "health", gameState.health);
        updateStatBar("economy-bar", "economy", gameState.economy);
        updateStatBar("satisfaction-bar", "satisfaction", gameState.satisfaction);
        updateStatBar("budget-bar", "budget", gameState.budget);
    }

    // به‌روزرسانی برچسب وضعیت مناطق
    function setDistrictSubtitle(districtSelector, active, activeText) {
        const sub = document.querySelector(`${districtSelector} .district-sub`);
        if (!sub) return;
        sub.textContent = active ? activeText : (sub.dataset.default || sub.textContent);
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
            setDistrictSubtitle(
                '[data-district="factory"]',
                visuals.factoryRestricted,
                "فیلتر و محدودیت فعال ✓"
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
                tree.innerHTML = TREE_SVG;

                greenArea.appendChild(tree);
            }

            setDistrictSubtitle(
                '[data-district="green"]',
                visuals.extraTrees > 0,
                `+${visuals.extraTrees.toLocaleString("fa-IR")} درخت تازه`
            );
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
            setDistrictSubtitle(
                '[data-district="traffic"]',
                visuals.trafficReduced,
                "ترافیک روان شد ✓"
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
                bus.innerHTML = BUS_SVG;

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
            setDistrictSubtitle(
                '[data-district="residential"]',
                visuals.citizensWarned,
                "اطلاع‌رسانی فعال ✓"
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

    function setDeltaText(elementId, value, suffix = " واحد") {
        const el = document.getElementById(elementId);
        if (!el) return;
        el.textContent = `${formatChange(value)}${suffix}`;
        el.classList.remove("delta-pos", "delta-neg", "delta-neutral");
        if (value > 0) {
            el.classList.add("delta-pos");
        } else if (value < 0) {
            el.classList.add("delta-neg");
        } else {
            el.classList.add("delta-neutral");
        }
    }

    // اجرای اقدامات روزانه
    resolveButton.addEventListener("click", () => {

        if (gameState.selectedActions.length === 0) {
            alert("ابتدا حداقل یک اقدام انتخاب کنید.");
            return;
        }

        hoveredActionId = null;
        const report = resolveDay();

        updateDashboard();

        applyVisualActions(report.actionIds);
        updateAirVisuals();
        syncCityHighlights();

        const map = document.getElementById("city-map");
        if (map) {
            map.classList.remove("city-pulse");
            void map.offsetWidth;
            map.classList.add("city-pulse");
        }

        document.getElementById("report-title").textContent =
            `گزارش روز ${gameState.day.toLocaleString("fa-IR")}`;

        document.getElementById("report-description").textContent =
            report.event
                ? `${report.event.title}: ${report.event.description}`
                : "امروز رویداد ویژه‌ای ثبت نشده است.";

        document.getElementById("report-actions").textContent =
            `اقدامات انجام‌شده: ${report.actions.join("، ")}`;

        setDeltaText("report-air", report.changes.air);
        setDeltaText("report-health", report.changes.health);
        setDeltaText("report-economy", report.changes.economy);
        setDeltaText("report-satisfaction", report.changes.satisfaction);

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
