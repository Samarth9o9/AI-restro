/* ============================================================
   DineData Pro – Full Frontend Logic (Final Version)
   ------------------------------------------------------------
   - Weather
   - Footfall Prediction
   - Dashboard Charts
   ============================================================ */


/* ------------------------------------------------------------
   1. WEATHER — OpenWeather API
   ------------------------------------------------------------ */

const WEATHER_API_KEY = "36421c0e4d02fd00584284434afe866a";
const CITY = "Bengaluru";

function getWeatherIcon(iconCode) {
    const icons = {
        "01d": "clear_day", "01n": "clear_night",
        "02d": "partly_cloudy_day", "02n": "partly_cloudy_night",
        "03d": "cloudy", "03n": "cloudy",
        "04d": "cloudy", "04n": "cloudy",
        "09d": "rainy", "09n": "rainy",
        "10d": "rainy", "10n": "rainy",
        "11d": "thunderstorm", "11n": "thunderstorm",
        "13d": "ac_unit", "13n": "ac_unit",
        "50d": "foggy", "50n": "foggy"
    };
    return icons[iconCode] || "cloud";
}

function fetchWeather() {
    fetch(`https://api.openweathermap.org/data/2.5/weather?q=${CITY}&appid=${WEATHER_API_KEY}&units=metric`)
        .then(res => res.json())
        .then(data => {
            if (data.cod !== 200) return;

            document.getElementById("weather-temp").textContent = `${Math.round(data.main.temp)}°C`;
            document.getElementById("weather-city").textContent = data.name;
            document.getElementById("weather-icon").textContent = getWeatherIcon(data.weather[0].icon);
        })
        .catch(err => console.error("Weather error:", err));
}

fetchWeather();


/* ------------------------------------------------------------
   2. FOOTFALL PREDICTION — Flask backend
   ------------------------------------------------------------ */

async function predictFootfall() {
    const date = document.getElementById("predict-date").value;
    const hour = parseInt(document.getElementById("predict-hour").value);
    const eventValue = parseInt(document.getElementById("predict-event").value);

    if (!date || isNaN(hour) || isNaN(eventValue)) {
        alert("Please fill all fields!");
        return;
    }

    try {
        const res = await fetch("http://127.0.0.1:8000/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                date: date,
                hour: hour,
                event_value: eventValue
            })
        });

        const data = await res.json();
        console.log("Prediction Response:", data);

        if (data.error) {
            alert("Error: " + data.error);
            return;
        }

        document.getElementById("footfall-result").textContent =
            "Predicted Footfall: " + data.predicted_footfall;

    } catch (err) {
        console.error("Predict Error:", err);
        alert("Unable to reach backend. Is Flask running?");
    }
}

document.getElementById("predict-btn")?.addEventListener("click", predictFootfall);



/* ------------------------------------------------------------
   3. CHART.js — Dashboard Graphs
   ------------------------------------------------------------ */

document.addEventListener("DOMContentLoaded", () => {

    /* -------------------------------
       Line Chart — Footfall Trend
       ------------------------------- */
    const ctxLine = document.getElementById("chart-area");

    if (ctxLine) {
        new Chart(ctxLine, {
            type: "line",
            data: {
                labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
                datasets: [
                    {
                        label: "Current Period",
                        data: [120, 90, 140, 110],
                        borderColor: "#ff7a2b",
                        backgroundColor: "rgba(255,122,43,0.25)",
                        tension: 0.4,
                        borderWidth: 3
                    },
                    {
                        label: "Previous Period",
                        data: [100, 80, 100, 95],
                        borderColor: "#7f8c8d",
                        backgroundColor: "rgba(127,140,141,0.25)",
                        tension: 0.4,
                        borderWidth: 2,
                        borderDash: [6, 6]
                    }
                ]
            },
            options: {
                responsive: true,
                plugins: { legend: { labels: { color: "white" }}},
                scales: {
                    x: { ticks: { color: "white" }},
                    y: { ticks: { color: "white" }}
                }
            }
        });
    }



    /* -------------------------------
       Bar Chart — Top Selling Items
       ------------------------------- */
    const ctxBar = document.getElementById("chart-bar");

    if (ctxBar) {
        new Chart(ctxBar, {
            type: "bar",
            data: {
                labels: ["Benne Masala Dose"," Khara Baath", "Coffee", "Kesri Bath", "Vangi Bath", "Puliogare"],
                datasets: [
                    {
                        label: "Units Sold",
                        data: [124, 98, 81, 65, 43],
                        backgroundColor: ["#ff7a2b", "#ff7a2b", "#ff7a2b", "#ff7a2b", "#ff7a2b"]
                    }
                ]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false }},
                scales: {
                    x: { ticks: { color: "white" }},
                    y: { ticks: { color: "white" }}
                }
            }
        });
    }



    /* -------------------------------
       Donut Chart — Food Wastage
       ------------------------------- */
    const ctxDonut = document.getElementById("chart-donut");

    if (ctxDonut) {
        new Chart(ctxDonut, {
            type: "doughnut",
            data: {
                labels: ["Prep Waste", "Plate Waste", "Spoilage"],
                datasets: [{
                    data: [35, 45, 20],
                    backgroundColor: ["#ff4b6e", "#7ee3a2", "#ff9f43"]
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { labels: { color: "white" }}}
            }
        });
    }

});
