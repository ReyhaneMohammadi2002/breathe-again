
const actions = [
    {
        id: "traffic",
        icon: "🚦",
        name: "مدیریت ترافیک",
        description: "کنترل تردد خودروها و کاهش ترافیک در مناطق پرتردد.",
        cost: 20,
        effects: {
            air: 10,
            health: 3,
            economy: 0,
            satisfaction: 3
        }
    },
    {
        id: "transport",
        icon: "🚌",
        name: "تقویت حمل‌ونقل عمومی",
        description: "افزایش ناوگان اتوبوس و تشویق شهروندان به استفاده از آن.",
        cost: 30,
        effects: {
            air: 15,
            health: 5,
            economy: -2,
            satisfaction: 5
        }
    },
    {
        id: "industry",
        icon: "🏭",
        name: "محدودیت فعالیت صنایع",
        description: "کاهش فعالیت کارخانه‌های آلاینده در روزهای بحرانی.",
        cost: 20,
        effects: {
            air: 18,
            health: 4,
            economy: -12,
            satisfaction: -3
        }
    },
    {
        id: "green",
        icon: "🌳",
        name: "توسعه فضای سبز",
        description: "افزایش پوشش گیاهی و ایجاد فضاهای سبز شهری.",
        cost: 40,
        effects: {
            air: 5,
            health: 7,
            economy: -3,
            satisfaction: 4
        }
    },
    {
        id: "warning",
        icon: "📢",
        name: "هشدار به شهروندان",
        description: "اطلاع‌رسانی درباره شرایط آلودگی و کاهش مواجهه گروه‌های حساس.",
        cost: 15,
        effects: {
            air: 0,
            health: 8,
            economy: 0,
            satisfaction: 2
        }
    }
];
