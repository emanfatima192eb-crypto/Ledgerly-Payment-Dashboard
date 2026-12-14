
const monthSelect = document.getElementById("monthSelect");
const totalAmount = document.getElementById("totalAmount");
const paidAmount = document.getElementById("paidAmount");
const pendingAmount = document.getElementById("pendingAmount");
const totalCount = document.getElementById("totalCount");
const paidCount = document.getElementById("paidCount");
const pendingCount = document.getElementById("pendingCount");
const weeklyChart = document.getElementById("weeklyChart");
const nextPaymentList = document.getElementById("nextPaymentList");
const paymentTableBody = document.getElementById("paymentTableBody");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const statusFilter = document.getElementById("statusFilter");
const paymentForm = document.getElementById("paymentForm");
const addPaymentBtn = document.getElementById("addPaymentBtn");
const cancelFormBtn = document.getElementById("cancelFormBtn");
const emptyMessage = document.getElementById("emptyMessage");

const paymentTitle = document.getElementById("paymentTitle");
const paymentCategory = document.getElementById("paymentCategory");
const paymentDate = document.getElementById("paymentDate");
const paymentAmount = document.getElementById("paymentAmount");

const defaultPayments = [
    {
        id: 1,
        title: "Office rent",
        category: "Office",
        date: "2026-12-01",
        amount: 40000,
        status: "Paid"
    },
    {
        id: 2,
        title: "Internet",
        category: "Utilities",
        date: "2026-12-03",
        amount: 10000,
        status: "Paid"
    },
    {
        id: 3,
        title: "Grocery budget",
        category: "Household",
        date: "2026-12-09",
        amount: 20000,
        status: "Pending"
    },
    {
        id: 4,
        title: "Electricity bill",
        category: "Utilities",
        date: "2026-12-16",
        amount: 18000,
        status: "Pending"
    },
    {
        id: 5,
        title: "Office supplies",
        category: "Office",
        date: "2026-12-23",
        amount: 12000,
        status: "Pending"
    }
];

function loadPayments() {
    try {
        const savedPayments = localStorage.getItem("ledgerlyPayments");

        if (savedPayments === null) {
            return defaultPayments;
        }

        const parsedPayments = JSON.parse(savedPayments);

        if (
            !Array.isArray(parsedPayments) ||
            !parsedPayments.every(function (payment) {
                return payment &&
                    Number.isFinite(Number(payment.id)) &&
                    typeof payment.title === "string" &&
                    typeof payment.category === "string" &&
                    typeof payment.date === "string" &&
                    Number.isFinite(Number(payment.amount)) &&
                    Number(payment.amount) > 0 &&
                    ["Paid", "Pending"].includes(payment.status);
            })
        ) {
            return defaultPayments;
        }

        return parsedPayments;

    } catch (error) {
        console.error("Error loading payments:", error);
        return defaultPayments;
    }
}

let payments = loadPayments();

function savePayments() {
    try {
        localStorage.setItem(
            "ledgerlyPayments",
            JSON.stringify(payments)
        );
    } catch (error) {
        console.error("Error saving payments:", error);
        alert("Unable to save payments. Please check your browser storage.");
    }
}

function formatAmount(amount) {
    return "PKR " + Number(amount).toLocaleString("en-PK");
}

function getSelectedMonthPayments() {
    return payments.filter(function (payment) {
        return payment.date.slice(0, 7) === monthSelect.value;
    });
}

function formatDate(date) {
    return new Date(date + "T00:00:00").toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric"
    });
}

function updateSummary() {
    const monthPayments = getSelectedMonthPayments();

    const paidPayments = monthPayments.filter(function (payment) {
        return payment.status === "Paid";
    });

    const pendingPayments = monthPayments.filter(function (payment) {
        return payment.status === "Pending";
    });

    const total = monthPayments.reduce(function (sum, payment) {
        return sum + Number(payment.amount);
    }, 0);

    const paid = paidPayments.reduce(function (sum, payment) {
        return sum + Number(payment.amount);
    }, 0);

    const pending = pendingPayments.reduce(function (sum, payment) {
        return sum + Number(payment.amount);
    }, 0);

    totalAmount.textContent = formatAmount(total);
    paidAmount.textContent = formatAmount(paid);
    pendingAmount.textContent = formatAmount(pending);

    totalCount.textContent = monthPayments.length + " payments this month";
    paidCount.textContent = paidPayments.length + " payments completed";
    pendingCount.textContent = pendingPayments.length + " payments remaining";
}

function updateChart() {
    const monthPayments = getSelectedMonthPayments();

    const [year, month] = monthSelect.value.split("-").map(Number);

    const monthName = new Date(year, month - 1, 1)
        .toLocaleDateString("en-US", {
            month: "short"
        });

    const daysInMonth = new Date(year, month, 0).getDate();

    const weeklyRanges = [];

    for (let start = 1; start <= daysInMonth; start += 7) {
        const end = Math.min(start + 6, daysInMonth);

        weeklyRanges.push({
            label: `${start}–${end} ${monthName}`,
            start: start,
            end: end
        });
    }

    const weeklyTotals = weeklyRanges.map(function (range) {
        return monthPayments
            .filter(function (payment) {
                const day = Number(payment.date.slice(8, 10));

                return day >= range.start && day <= range.end;
            })
            .reduce(function (sum, payment) {
                return sum + Number(payment.amount);
            }, 0);
    });

    const maxTotal = Math.max(50000, ...weeklyTotals);
    const chartMax = Math.ceil(maxTotal / 10000) * 10000;

    const yAxisLabels = [
        chartMax,
        chartMax * 0.8,
        chartMax * 0.6,
        chartMax * 0.4,
        chartMax * 0.2,
        0
    ];

    weeklyChart.innerHTML = `
        <div class="chart-y-axis">
            ${yAxisLabels.map(function (value) {
                return `<span>${value === 0 ? "0" : (value / 1000) + "k"}</span>`;
            }).join("")}
        </div>

        <div class="chart-main">
            <div class="chart-plot">
                <div class="chart-grid">
                    ${yAxisLabels.map(function () {
                        return `<div class="grid-line"></div>`;
                    }).join("")}
                </div>

                <div class="chart-bars">
                    ${weeklyRanges.map(function (range, index) {
                        const total = weeklyTotals[index];

                        const height = (total / chartMax) * 100;

                        const chartAmount = total === 0
                            ? "0"
                            : Number.isInteger(total / 1000)
                                ? (total / 1000) + "k"
                                : (total / 1000).toFixed(1) + "k";

                        return `
                            <div class="chart-column"
                                style="--bar-height: ${height}%">

                                <span class="chart-value">
                                    ${chartAmount}
                                </span>

                                <div class="chart-bar-area">
                                    <div class="chart-bar"></div>
                                </div>
                            </div>
                        `;
                    }).join("")}
                </div>
            </div>

            <div class="chart-labels">
                ${weeklyRanges.map(function (range) {
                    return `
                        <span class="chart-label">
                            ${range.label}
                        </span>
                    `;
                }).join("")}
            </div>
        </div>
    `;
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[character];
    });
}

function getPaymentIcon(payment) {
    const title = payment.title.toLowerCase();

    if (title.includes("internet")) {
        return `
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 9a11 11 0 0 1 14 0"></path>
                <path d="M8 12a7 7 0 0 1 8 0"></path>
                <path d="M11 15a2 2 0 0 1 2 0"></path>
                <circle cx="12" cy="18" r="1"></circle>
            </svg>
        `;
    }

    if (title.includes("electricity")) {
        return `
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m13 2-3 9h7l-6 11 1-9H5l8-11z"></path>
            </svg>
        `;
    }

    const paymentIcons = {
        "Household": `
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"></path>
            </svg>
        `,
        "Utilities": `
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 5h16l-6.5 7.5v5l-3 1.5v-6.5L4 5z"></path>
            </svg>
        `,
        "Office": `
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m12 3 9 5-9 5-9-5 9-5z"></path>
                <path d="m3 12 9 5 9-5"></path>
                <path d="m3 16 9 5 9-5"></path>
            </svg>
        `,
        "Food": `
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 2v8"></path>
                <path d="M7 2v8"></path>
                <path d="M3 6h4"></path>
                <path d="M5 10v12"></path>
                <path d="M15 2c-2 2-3 5-3 9h5V2"></path>
                <path d="M15 11v11"></path>
            </svg>
        `,
        "Transport": `
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 17h14l1-6-2-6H6l-2 6 1 6z"></path>
                <path d="M4 11h16"></path>
                <circle cx="7.5" cy="17.5" r="1.5"></circle>
                <circle cx="16.5" cy="17.5" r="1.5"></circle>
            </svg>
        `,
        "Shopping": `
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 8h14l1 13H4L5 8z"></path>
                <path d="M9 8V6a3 3 0 0 1 6 0v2"></path>
            </svg>
        `,
        "Other": `
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="5" y="3" width="14" height="18" rx="2"></rect>
                <path d="M9 8h6"></path>
                <path d="M9 12h6"></path>
                <path d="M9 16h4"></path>
            </svg>
        `
    };

    return paymentIcons[payment.category] || paymentIcons["Other"];
}

function updateNextPayments() {
    const monthPayments = getSelectedMonthPayments();

    const upcomingPayments = monthPayments
        .filter(function (payment) {
            return payment.status === "Pending";
        })
        .sort(function (a, b) {
            return a.date.localeCompare(b.date);
        })
        .slice(0, 3);

    if (upcomingPayments.length === 0) {
        nextPaymentList.innerHTML =
            "<p class='empty-message'>No pending payments this month.</p>";
        return;
    }

    nextPaymentList.innerHTML = upcomingPayments.map(function (payment) {
        const icon = getPaymentIcon(payment);

        return `
            <div class="next-payment-item">

                <div class="next-payment-left">
                    <div class="next-payment-icon">
                        ${icon}
                    </div>

                    <div class="payment-info">
                        <h3>${escapeHTML(payment.title)}</h3>
                        <p>${escapeHTML(payment.category)} · ${formatDate(payment.date)}</p>
                    </div>
                </div>

                <div class="payment-amount">
                    <strong>${formatAmount(payment.amount)}</strong>
                    <span class="pending-badge">Pending</span>
                </div>

            </div>
        `;
    }).join("");
}

function updateTable() {
    const monthPayments = getSelectedMonthPayments();

    const searchValue = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;
    const selectedStatus = statusFilter.value;

    const filteredPayments = monthPayments.filter(function (payment) {
        const matchesSearch =
            payment.title.toLowerCase().includes(searchValue);

        const matchesCategory =
            selectedCategory === "all" ||
            payment.category === selectedCategory;

        const matchesStatus =
            selectedStatus === "all" ||
            payment.status === selectedStatus;

        return matchesSearch && matchesCategory && matchesStatus;
    });

    if (filteredPayments.length === 0) {
        paymentTableBody.innerHTML = "";
        emptyMessage.textContent = "No matching payments.";
        emptyMessage.hidden = false;
        return;
    }

    emptyMessage.hidden = true;

    paymentTableBody.innerHTML = filteredPayments
        .sort(function (a, b) {
            return a.date.localeCompare(b.date);
        })
        .map(function (payment) {
            const badgeClass =
                payment.status === "Paid" ? "paid-badge" : "pending-badge";

            const icon = getPaymentIcon(payment);

            return `
                <tr>
                    <td>
                        <div class="table-payment-info">
                            <div class="table-payment-icon">
                                ${icon}
                            </div>
                            <span>${escapeHTML(payment.title)}</span>
                        </div>
                    </td>

                    <td>${escapeHTML(payment.category)}</td>

                    <td>${formatDate(payment.date)}</td>

                    <td>${formatAmount(payment.amount)}</td>

                    <td>
                        <button
                            type="button"
                            class="status-toggle ${badgeClass}"
                            data-id="${payment.id}"
                            aria-label="Change ${escapeHTML(payment.title)} status, currently ${payment.status}"
                        >
                            ${payment.status}
                        </button>
                    </td>
                </tr>
            `;
        }).join("");
}

function renderDashboard() {
    updateSummary();
    updateChart();
    updateNextPayments();
    updateTable();
}

paymentTableBody.addEventListener("click", function (event) {
    const statusButton = event.target.closest(".status-toggle");

    if (!statusButton) {
        return;
    }

    const paymentId = Number(statusButton.dataset.id);

    const payment = payments.find(function (item) {
        return item.id === paymentId;
    });

    if (!payment) {
        return;
    }

    payment.status = payment.status === "Paid" ? "Pending" : "Paid";

    savePayments();
    renderDashboard();
});

addPaymentBtn.addEventListener("click", function () {
    paymentForm.hidden = !paymentForm.hidden;

    if (!paymentForm.hidden) {
        paymentDate.value = monthSelect.value + "-01";

        paymentForm.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }
});

cancelFormBtn.addEventListener("click", function () {
    paymentForm.reset();
    paymentForm.hidden = true;
});

paymentForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const title = paymentTitle.value.trim();
    const category = paymentCategory.value;
    const date = paymentDate.value;
    const amount = Number(paymentAmount.value);

    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        !Number.isNaN(new Date(date + "T00:00:00").getTime()) &&
        new Date(date + "T00:00:00").toISOString().slice(0, 10) === date;

    const validCategories = [
        "Office",
        "Utilities",
        "Household",
        "Food",
        "Transport",
        "Shopping",
        "Other"
    ];

    if (
        !title ||
        !validCategories.includes(category) ||
        !validDate ||
        !Number.isSafeInteger(amount) ||
        amount <= 0
    ) {
        alert("Please fill in all fields with valid information.");
        return;
    }

    const newPayment = {
        id: Date.now(),
        title: title,
        category: category,
        date: date,
        amount: amount,
        status: "Pending"
    };

    payments.push(newPayment);

    savePayments();

    paymentForm.reset();
    paymentForm.hidden = true;

    monthSelect.value = date.slice(0, 7);

    renderDashboard();
});

searchInput.addEventListener("input", updateTable);
categoryFilter.addEventListener("change", updateTable);
statusFilter.addEventListener("change", updateTable);
monthSelect.addEventListener("change", renderDashboard);

savePayments();
renderDashboard();
