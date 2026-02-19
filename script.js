// Sélection des éléments DOM
const form = document.getElementById("expense-form");
const expenseList = document.getElementById("expense-list");
const totalDisplay = document.getElementById("total");
const filterCategory = document.getElementById("filter-category");
const darkModeToggle = document.getElementById("darkModeToggle");

// Chargement des données depuis localStorage
let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let budget = parseFloat(localStorage.getItem("budget")) || 0;
let editIndex = -1;

// Affichage budget initial
document.getElementById("budget-value").textContent = budget;

// Fonction principale mise à jour interface
function updateUI() {

    expenseList.innerHTML = "";
    let total = 0;

    let filteredExpenses = expenses.filter(exp =>
        filterCategory.value === "all" || exp.category === filterCategory.value
    );

    filteredExpenses.forEach((expense, index) => {

        total += parseFloat(expense.amount);

        const li = document.createElement("li");

        li.innerHTML = `
            ${expense.category} - ${expense.amount}$ (${expense.date})
            <div>
                <button class="edit-btn" onclick="editExpense(${index})">✏️</button>
                <button class="delete-btn" onclick="deleteExpense(${index})">X</button>
            </div>
        `;

        expenseList.appendChild(li);
    });

    totalDisplay.textContent = total;

    // Mise à jour budget et barre progression
    if (budget > 0) {
        let percentage = (total / budget) * 100;
        document.getElementById("percentage").textContent = percentage.toFixed(1);

        const progress = document.getElementById("progress");
        progress.style.width = percentage + "%";

        progress.style.background = percentage > 100 ? "red" : "green";
    }

    localStorage.setItem("expenses", JSON.stringify(expenses));

    updateChart();
}

// Ajouter ou Modifier
form.addEventListener("submit", function(e) {

    e.preventDefault();

    const expense = {
        amount: document.getElementById("amount").value,
        category: document.getElementById("category").value,
        date: document.getElementById("date").value
    };

    if (editIndex === -1) {
        expenses.push(expense);
    } else {
        expenses[editIndex] = expense;
        editIndex = -1;
    }

    form.reset();
    updateUI();
});

// Supprimer
function deleteExpense(index) {
    expenses.splice(index, 1);
    updateUI();
}

// Modifier
function editExpense(index) {
    const expense = expenses[index];

    document.getElementById("amount").value = expense.amount;
    document.getElementById("category").value = expense.category;
    document.getElementById("date").value = expense.date;

    editIndex = index;
}

// Définir Budget
function setBudget() {
    budget = parseFloat(document.getElementById("budget").value);
    localStorage.setItem("budget", budget);
    document.getElementById("budget-value").textContent = budget;
    updateUI();
}

// Filtre
filterCategory.addEventListener("change", updateUI);

// Mode sombre
darkModeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
});

// ===== GRAPHIQUE =====
let chart;

function updateChart() {

    const ctx = document.getElementById("expenseChart").getContext("2d");

    const categories = ["Alimentation", "Transport", "Loisirs", "Autres"];
    const data = categories.map(cat =>
        expenses
            .filter(e => e.category === cat)
            .reduce((sum, e) => sum + parseFloat(e.amount), 0)
    );

    if (chart) chart.destroy();

    chart = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: categories,
            datasets: [{
                data: data,
                backgroundColor: ["#FF6384", "#36A2EB", "#FFCE56", "#8E44AD"]
            }]
        }
    });
}

updateUI();
