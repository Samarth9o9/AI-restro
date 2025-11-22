/* ============================================================
   DineData Pro – Stable Frontend Logic
   ------------------------------------------------------------
   - Dark Mode Toggle
   - Weather API
   - Footfall Prediction (Flask)
   ============================================================ */


/* ------------------------------------------------------------
   1. DARK MODE HANDLING
   ------------------------------------------------------------ */

const htmlEl = document.documentElement;
const themeBtn = document.getElementById("themeToggleDashboard");
const themeIcon = document.getElementById("themeIconDashboard");
const themeText = document.getElementById("themeTextDashboard");

function updateThemeUI(isDark) {
    if (!themeIcon || !themeText) return;

    themeIcon.textContent = isDark ? "light_mode" : "dark_mode";
    themeText.textContent = isDark ? "Light Mode" : "Dark Mode";
}

// Initial state
const darkStored = localStorage.getItem("theme") === "dark";
if (darkStored) htmlEl.classList.add("dark");
updateThemeUI(darkStored);

// Toggle
if (themeBtn) {
    themeBtn.addEventListener("click", () => {
        htmlEl.classList.toggle("dark");
        const isDarkNow = htmlEl.classList.contains("dark");
        localStorage.setItem("theme", isDarkNow ? "dark" : "light");
        updateThemeUI(isDarkNow);
    });
}



/* ------------------------------------------------------------
   2. WEATHER API
   ------------------------------------------------------------ */

const WEATHER_API_KEY = "36421c0e4d02fd00584284434afe866a";
const CITY = "Bengaluru";

function mapWeatherIcon(iconCode) {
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

function loadWeather() {
    fetch(`https://api.openweathermap.org/data/2.5/weather?q=${CITY}&appid=${WEATHER_API_KEY}&units=metric`)
        .then(res => res.json())
        .then(data => {
            if (data.cod !== 200) return;

            document.getElementById("weather-temp").textContent = `${Math.round(data.main.temp)}°C`;
            document.getElementById("weather-city").textContent = data.name;
            document.getElementById("weather-desc").textContent = data.weather[0].description;
            document.getElementById("weather-icon").textContent =
                mapWeatherIcon(data.weather[0].icon);
        })
        .catch(err => {
            console.log("Weather load failed:", err);
        });
}

// Run on load
loadWeather();



/* ------------------------------------------------------------
   3. FOOTFALL PREDICTION (Flask Backend)
   ------------------------------------------------------------ */

async function predictFootfall() {
    const date = document.getElementById("predict-date").value;
    const hour = parseInt(document.getElementById("predict-hour").value);
    const eventValue = parseInt(document.getElementById("predict-event").value);

    if (!date || isNaN(hour) || isNaN(eventValue)) {
        alert("Please fill all fields correctly.");
        return;
    }

    try {
        const response = await fetch("http://127.0.0.1:8000/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                date: date,
                hour: hour,
                event_value: eventValue   // Must match Flask key
            })
        });

        const data = await response.json();
        console.log("Prediction Response:", data);

        if (data.error) {
            alert("Backend Error: " + data.error);
            return;
        }

        // Update UI
        document.getElementById("footfall-result").textContent =
            `Predicted Footfall: ${data.predicted_footfall}`;

    } catch (error) {
        console.error("Prediction failed:", error);
        alert("Could not reach backend server!");
    }
}
