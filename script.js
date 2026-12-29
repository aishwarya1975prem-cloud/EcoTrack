/* =====================================================
   ECOTRACK - SMART SUSTAINABILITY TRACKER
   Calculator + Dashboard + Analytics + Challenges
   + History + Monthly Goal + PDF-ready Report
===================================================== */

const carbonForm = document.getElementById("carbonForm");
const travelMode = document.getElementById("travelMode");
const distanceInput = document.getElementById("distance");
const electricityInput = document.getElementById("electricity");

const travelResult = document.getElementById("travelResult");
const electricityResult = document.getElementById("electricityResult");
const totalResult = document.getElementById("totalResult");
const monthlyResult = document.getElementById("monthlyResult");
const yearlyResult = document.getElementById("yearlyResult");

const impactMeter = document.getElementById("impactMeter");
const impactMessage = document.getElementById("impactMessage");
const ecoProgress = document.getElementById("ecoProgress");
const progressText = document.getElementById("progressText");

const historyContainer = document.getElementById("historyContainer");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const resetBtn = document.getElementById("resetBtn");
const weeklyChart = document.getElementById("weeklyChart");
const analyticsMessage = document.getElementById("analyticsMessage");

const ecoPoints = document.getElementById("ecoPoints");
const challengeMessage = document.getElementById("challengeMessage");
const challengeButtons = document.querySelectorAll(".complete-challenge");

const goalForm = document.getElementById("goalForm");
const monthlyGoalInput = document.getElementById("monthlyGoalInput");
const goalCurrent = document.getElementById("goalCurrent");
const goalTarget = document.getElementById("goalTarget");
const goalRemaining = document.getElementById("goalRemaining");
const goalProgressBar = document.getElementById("goalProgressBar");
const goalProgressText = document.getElementById("goalProgressText");

const downloadReportBtn = document.getElementById("downloadReportBtn");
const reportMessage = document.getElementById("reportMessage");

const travelFactors = {
    "Car": 0.192,
    "Bike": 0.103,
    "Bus": 0.089,
    "Train": 0.041,
    "Electric Vehicle": 0.053,
    "Walking": 0,
    "Cycling": 0
};
const electricityFactor = 0.70;

function loadStorage(key, fallback) {
    try {
        const data = localStorage.getItem(key);
        return data === null ? fallback : JSON.parse(data);
    } catch (error) {
        console.warn("Storage loading error:", error);
        return fallback;
    }
}

function saveStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.warn("Storage saving error:", error);
        return false;
    }
}

function formatEmission(value) {
    return Number(value).toFixed(2) + " kg CO₂";
}

let history = loadStorage("ecoTrackHistory", []);
if (!Array.isArray(history)) history = [];
history = history.filter(item =>
    item &&
    typeof item.totalEmission === "number" &&
    Number.isFinite(item.totalEmission) &&
    item.totalEmission >= 0 &&
    typeof item.date === "string" &&
    !Number.isNaN(new Date(item.date).getTime())
).slice(0, 10);

const challengeRewards = { travel: 10, electricity: 10, plastic: 15, tree: 20 };
const savedChallenges = loadStorage("ecoTrackChallenges", []);
let completedChallenges = new Set(
    Array.isArray(savedChallenges)
        ? savedChallenges.filter(id => Object.prototype.hasOwnProperty.call(challengeRewards, id))
        : []
);

let monthlyGoal = Number(loadStorage("ecoTrackMonthlyGoal", 300));
if (!Number.isFinite(monthlyGoal) || monthlyGoal <= 0) monthlyGoal = 300;

function saveHistory() {
    if (!saveStorage("ecoTrackHistory", history)) {
        alert("Unable to save history. Check your browser storage settings.");
    }
}

function updateDashboard(travelEmission, electricityEmission, totalEmission) {
    travelResult.textContent = formatEmission(travelEmission);
    electricityResult.textContent = formatEmission(electricityEmission);
    totalResult.textContent = formatEmission(totalEmission);
    monthlyResult.textContent = formatEmission(totalEmission * 30);
    yearlyResult.textContent = formatEmission(totalEmission * 365);

    impactMeter.value = Math.min(totalEmission, 50);

    if (totalEmission < 5) {
        impactMessage.textContent = "🌱 Low Impact! Great job. Keep it green.";
    } else if (totalEmission < 15) {
        impactMessage.textContent = "🌿 Moderate Impact! Try reducing emissions.";
    } else if (totalEmission < 30) {
        impactMessage.textContent = "⚠️ High Impact! Consider greener alternatives.";
    } else {
        impactMessage.textContent = "🚨 Very High Impact! Make more sustainable choices.";
    }

    const progress = Math.max(0, Math.min(100, 100 - (totalEmission / 50) * 100));
    ecoProgress.value = progress;
    progressText.textContent = Math.round(progress) + "% eco efficiency score";
}

if (carbonForm) {
    carbonForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const mode = travelMode.value.trim();
        const distance = Number(distanceInput.value);
        const electricity = Number(electricityInput.value);

        if (!Object.prototype.hasOwnProperty.call(travelFactors, mode)) {
            alert("Please select a valid travel mode.");
            return;
        }

        if (
            distanceInput.value.trim() === "" ||
            electricityInput.value.trim() === "" ||
            !Number.isFinite(distance) ||
            !Number.isFinite(electricity) ||
            distance < 0 || electricity < 0 ||
            distance > 1000 || electricity > 10000
        ) {
            alert("Please enter valid values within the allowed limits.");
            return;
        }

        const travelEmission = distance * travelFactors[mode];
        const electricityEmission = electricity * electricityFactor;
        const totalEmission = travelEmission + electricityEmission;

        updateDashboard(travelEmission, electricityEmission, totalEmission);

        const calculation = {
            id: Date.now(),
            date: new Date().toISOString(),
            mode,
            distance,
            electricity,
            travelEmission,
            electricityEmission,
            totalEmission
        };

        history.unshift(calculation);
        history = history.slice(0, 10);
        saveHistory();
        displayHistory();
        updateWeeklyChart();
        updateGoalTracker();

        analyticsMessage.textContent = "Your latest carbon footprint has been recorded successfully.";
        alert("🌿 Carbon footprint calculated successfully!");
    });
}

function displayHistory() {
    if (!historyContainer) return;
    historyContainer.innerHTML = "";

    if (history.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.id = "emptyHistory";
        emptyMessage.textContent = "No calculations available yet.";
        historyContainer.appendChild(emptyMessage);
        return;
    }

    history.forEach(item => {
        const card = document.createElement("article");
        card.className = "history-card";

        const heading = document.createElement("h3");
        heading.textContent = "🌍 " + formatEmission(item.totalEmission);

        const details = document.createElement("p");
        details.textContent =
            "Travel: " + item.mode +
            " | Distance: " + item.distance + " km" +
            " | Electricity: " + item.electricity + " kWh";

        const date = document.createElement("small");
        date.textContent = "Calculated on: " + new Date(item.date).toLocaleString();

        card.append(heading, details, date);
        historyContainer.appendChild(card);
    });
}

function updateWeeklyChart() {
    if (!weeklyChart) return;
    const ctx = weeklyChart.getContext("2d");
    if (!ctx) return;

    const width = Math.max(weeklyChart.clientWidth || 600, 280);
    const height = 280;
    const dpr = window.devicePixelRatio || 1;
    weeklyChart.width = Math.round(width * dpr);
    weeklyChart.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const days = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() - i);
        days.push({
            date,
            label: date.toLocaleDateString("en-IN", { weekday: "short" }),
            emission: 0
        });
    }

    history.forEach(item => {
        const itemDate = new Date(item.date);
        const day = days.find(dayItem =>
            dayItem.date.getFullYear() === itemDate.getFullYear() &&
            dayItem.date.getMonth() === itemDate.getMonth() &&
            dayItem.date.getDate() === itemDate.getDate()
        );
        if (day) day.emission += item.totalEmission;
    });

    const left = 48, right = 15, top = 25, bottom = 42;
    const chartWidth = width - left - right;
    const chartHeight = height - top - bottom;
    const maxEmission = Math.max(5, ...days.map(day => day.emission));
    const scaleMax = maxEmission * 1.2;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.font = "11px Arial";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    for (let i = 0; i <= 4; i++) {
        const y = top + chartHeight - (i / 4) * chartHeight;
        const value = (scaleMax * i / 4).toFixed(1);
        ctx.strokeStyle = "#e3eee6";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(width - right, y);
        ctx.stroke();
        ctx.fillStyle = "#607a68";
        ctx.fillText(value, left - 8, y);
    }

    const slotWidth = chartWidth / 7;
    const barWidth = Math.min(34, slotWidth * 0.55);

    days.forEach((day, index) => {
        const barHeight = (day.emission / scaleMax) * chartHeight;
        const x = left + index * slotWidth + (slotWidth - barWidth) / 2;
        const y = top + chartHeight - barHeight;
        const gradient = ctx.createLinearGradient(0, y, 0, top + chartHeight);
        gradient.addColorStop(0, "#38b76c");
        gradient.addColorStop(1, "#087f5b");
        ctx.fillStyle = gradient;
        ctx.beginPath();

        if (typeof ctx.roundRect === "function") {
            ctx.roundRect(x, y, barWidth, Math.max(barHeight, 3), 5);
        } else {
            ctx.rect(x, y, barWidth, Math.max(barHeight, 3));
        }
        ctx.fill();

        if (day.emission > 0) {
            ctx.fillStyle = "#126b48";
            ctx.font = "bold 10px Arial";
            ctx.textAlign = "center";
            ctx.fillText(day.emission.toFixed(1), x + barWidth / 2, Math.max(top + 10, y - 8));
        }

        ctx.fillStyle = "#526b59";
        ctx.font = "11px Arial";
        ctx.textAlign = "center";
        ctx.fillText(day.label, x + barWidth / 2, height - 17);
    });

    const weeklyTotal = days.reduce((sum, day) => sum + day.emission, 0);
    const activeDays = days.filter(day => day.emission > 0).length;
    analyticsMessage.textContent = activeDays === 0
        ? "Complete a calculation to start tracking your weekly emissions."
        : "Total recorded emissions: " + weeklyTotal.toFixed(2) +
          " kg CO₂ across " + activeDays + " day(s).";
}

if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener("click", function() {
        if (history.length === 0) {
            alert("There is no calculation history to clear.");
            return;
        }
        if (confirm("Are you sure you want to clear all calculation history?")) {
            history = [];
            saveHistory();
            displayHistory();
            updateWeeklyChart();
            updateGoalTracker();
            alert("Calculation history cleared successfully!");
        }
    });
}

if (resetBtn) {
    resetBtn.addEventListener("click", function() {
        setTimeout(function() {
            travelResult.textContent = "0 kg CO₂";
            electricityResult.textContent = "0 kg CO₂";
            totalResult.textContent = "0 kg CO₂";
            monthlyResult.textContent = "0 kg CO₂";
            yearlyResult.textContent = "0 kg CO₂";
            impactMeter.value = 0;
            impactMessage.textContent = "Calculate your footprint to see your impact.";
            ecoProgress.value = 0;
            progressText.textContent = "0% progress";
        }, 0);
    });
}

function calculateEcoPoints() {
    let totalPoints = 0;
    completedChallenges.forEach(id => totalPoints += challengeRewards[id]);
    return totalPoints;
}

function updateEcoPoints() {
    if (ecoPoints) ecoPoints.textContent = calculateEcoPoints();
}

function saveChallenges() {
    return saveStorage("ecoTrackChallenges", Array.from(completedChallenges));
}

function restoreChallenges() {
    challengeButtons.forEach(button => {
        const id = button.dataset.id;
        if (completedChallenges.has(id)) {
            button.textContent = "Completed ✓";
            button.disabled = true;
        } else {
            button.textContent = "Complete Challenge (+" + challengeRewards[id] + ")";
            button.disabled = false;
        }
    });
    updateEcoPoints();
}

challengeButtons.forEach(button => {
    button.addEventListener("click", function() {
        const id = button.dataset.id;
        if (!Object.prototype.hasOwnProperty.call(challengeRewards, id)) return;

        if (completedChallenges.has(id)) {
            challengeMessage.textContent = "You have already completed this challenge!";
            return;
        }

        completedChallenges.add(id);
        const saved = saveChallenges();
        updateEcoPoints();
        button.textContent = "Completed ✓";
        button.disabled = true;

        challengeMessage.textContent =
            "🎉 Congratulations! You earned " + challengeRewards[id] + " eco points!" +
            (saved ? "" : " Note: Progress could not be saved.");
    });
});

/* FEATURE 1: MONTHLY CARBON GOAL TRACKER
   Uses the latest daily calculation multiplied by 30 as an estimate. */
function updateGoalTracker() {
    const latest = history.length ? history[0] : null;
    const estimatedMonthly = latest ? latest.totalEmission * 30 : 0;
    const remaining = monthlyGoal - estimatedMonthly;
    const percentage = monthlyGoal > 0
        ? Math.min(100, (estimatedMonthly / monthlyGoal) * 100)
        : 0;

    goalCurrent.textContent = formatEmission(estimatedMonthly);
    goalTarget.textContent = formatEmission(monthlyGoal);
    goalRemaining.textContent = (remaining >= 0 ? formatEmission(remaining) : formatEmission(Math.abs(remaining)) + " over target");
    goalProgressBar.style.width = percentage + "%";
    goalProgressBar.classList.toggle("over-goal", estimatedMonthly > monthlyGoal);

    if (!latest) {
        goalProgressText.textContent = "Complete a carbon calculation to see your estimated monthly emissions.";
    } else if (estimatedMonthly <= monthlyGoal) {
        goalProgressText.textContent = "🌱 You're within your monthly target. " + percentage.toFixed(1) + "% of your target is used.";
    } else {
        goalProgressText.textContent = "⚠️ Your estimate is above the target by " + formatEmission(estimatedMonthly - monthlyGoal) + ". Try reducing your daily emissions.";
    }
}

if (goalForm) {
    monthlyGoalInput.value = monthlyGoal;
    goalForm.addEventListener("submit", function(event) {
        event.preventDefault();
        const newGoal = Number(monthlyGoalInput.value);
        if (!Number.isFinite(newGoal) || newGoal <= 0 || newGoal > 1000000) {
            alert("Please enter a monthly target greater than 0 and no more than 1,000,000 kg CO₂.");
            return;
        }
        monthlyGoal = newGoal;
        saveStorage("ecoTrackMonthlyGoal", monthlyGoal);
        updateGoalTracker();
        goalProgressText.textContent = "✅ Your monthly carbon goal has been saved.";
    });
}

/* FEATURE 2: PRINTABLE REPORT
   In the print dialog choose "Save as PDF" to download the report. */
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
}

if (downloadReportBtn) {
    downloadReportBtn.addEventListener("click", function() {
        const latest = history.length ? history[0] : null;
        const points = calculateEcoPoints();
        const historyRows = history.length
            ? history.map(item => `
                <tr>
                    <td>${escapeHTML(new Date(item.date).toLocaleString())}</td>
                    <td>${escapeHTML(item.mode)}</td>
                    <td>${Number(item.distance).toFixed(1)} km</td>
                    <td>${Number(item.electricity).toFixed(1)} kWh</td>
                    <td>${Number(item.totalEmission).toFixed(2)} kg CO₂</td>
                </tr>`).join("")
            : '<tr><td colspan="5">No calculations recorded yet.</td></tr>';

        const reportWindow = window.open("", "_blank");
        if (!reportWindow) {
            reportMessage.textContent = "Please allow pop-ups for this site, then try downloading the report again.";
            return;
        }

        reportWindow.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>EcoTrack Sustainability Report</title>
<style>
    body{font-family:Arial,sans-serif;color:#263d30;margin:36px;line-height:1.5}
    h1,h2{color:#087f5b} .sub{color:#668071}
    .summary{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:22px 0}
    .box{border:1px solid #cfe8d6;border-left:5px solid #16a36a;padding:14px;border-radius:8px}
    .box strong{display:block;font-size:20px;color:#087f5b;margin-top:5px}
    table{width:100%;border-collapse:collapse;margin-top:15px;font-size:12px}
    th,td{border:1px solid #cbded0;padding:9px;text-align:left}
    th{background:#e8f7ed;color:#075c3c}
    .note{font-size:12px;color:#668071;margin-top:24px}
    @media print{body{margin:15mm}.no-print{display:none}}
</style>
</head>
<body>
<h1>🌿 EcoTrack Sustainability Report</h1>
<p class="sub">Generated on ${escapeHTML(new Date().toLocaleString())}</p>
<h2>Carbon Footprint Summary</h2>
<div class="summary">
    <div class="box">Latest daily carbon footprint<strong>${latest ? formatEmission(latest.totalEmission) : "No data yet"}</strong></div>
    <div class="box">Estimated monthly emissions<strong>${latest ? formatEmission(latest.totalEmission * 30) : "No data yet"}</strong></div>
    <div class="box">Monthly carbon target<strong>${formatEmission(monthlyGoal)}</strong></div>
    <div class="box">Eco points earned<strong>${points}</strong></div>
</div>
<h2>Latest Calculation Details</h2>
<p>${latest
    ? "Travel mode: " + escapeHTML(latest.mode) + " | Distance: " + Number(latest.distance).toFixed(1) +
      " km | Electricity: " + Number(latest.electricity).toFixed(1) + " kWh"
    : "No calculation has been recorded yet."}</p>
<h2>Calculation History</h2>
<table>
<thead><tr><th>Date</th><th>Travel mode</th><th>Distance</th><th>Electricity</th><th>Total emissions</th></tr></thead>
<tbody>${historyRows}</tbody>
</table>
<p class="note">Note: Emission values are estimates based on the emission factors used by EcoTrack. Actual emissions may vary. This report is generated locally in your browser.</p>
<script>window.addEventListener("load",function(){window.focus();window.print();});<\/script>
</body>
</html>`);
        reportWindow.document.close();
        reportMessage.textContent = "Your report is ready. In the print window, choose “Save as PDF”.";
    });
}

window.addEventListener("resize", updateWeeklyChart);

displayHistory();
updateWeeklyChart();
restoreChallenges();
updateGoalTracker();

console.log("🌿 EcoTrack loaded successfully!");
