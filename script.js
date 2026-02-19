// WeatherAPI Configuration
const API_KEY = "2d66b3ae3968479f8ed55432261702";
const BASE_URL = "https://api.weatherapi.com/v1";

// DOM Elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const statusText = document.getElementById("statusText");
const loader = document.getElementById("loader");
const weatherCard = document.getElementById("weatherCard");
const cityName = document.getElementById("cityName");
const dateText = document.getElementById("dateText");
const tempEl = document.getElementById("temp");
const conditionEl = document.getElementById("condition");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const weatherIcon = document.getElementById("weatherIcon");
const feelsLikeEl = document.getElementById("feelsLike");
const lastUpdatedEl = document.getElementById("lastUpdated");
const themeToggle = document.getElementById("themeToggle");
const unitToggle = document.getElementById("unitToggle");
const forecastSection = document.getElementById("forecastSection");
const forecastContainer = document.getElementById("forecastContainer");
const pressureEl = document.getElementById("pressure");

// State Management
const state = {
  currentCity: "",
  temperatureUnit: "C",
  weatherData: null,
  isLoading: false
};

// Initialize App
function init() {
  loadTheme();
  loadUnit();
  const lastCity = loadLastCity();
  if (lastCity) {
    cityInput.value = lastCity;
    fetchWeather(lastCity);
  }
}

// Fetch Weather Data
async function fetchWeather(city) {
  if (!city || state.isLoading) return;
  
  try {
    state.isLoading = true;
    showLoader();
    hideError();
    weatherCard.classList.add("hidden");
    forecastSection.classList.add("hidden");

    const response = await fetch(
      `${BASE_URL}/forecast.json?key=${API_KEY}&q=${encodeURIComponent(city)}&days=6&aqi=no`
    );

    if (!response.ok) {
      throw new Error(response.status === 400 ? "City not found" : "Failed to fetch weather data");
    }

    const data = await response.json();
    state.weatherData = data;
    state.currentCity = city;
    
    updateUI(data);
    updateBackground(data.current.condition.text.toLowerCase());
    updateForecast(data);
    saveLastCity(city);
    
  } catch (error) {
    showError(error.message || "Failed to fetch weather data. Please try again.");
  } finally {
    state.isLoading = false;
    hideLoader();
  }
}

// Update UI with Weather Data
function updateUI(data) {
  const temp = state.temperatureUnit === "C" ? data.current.temp_c : data.current.temp_f;
  const feelsLike = state.temperatureUnit === "C" ? data.current.feelslike_c : data.current.feelslike_f;
  const unit = state.temperatureUnit === "C" ? "°C" : "°F";
  
  cityName.textContent = `${data.location.name}, ${data.location.country}`;
  dateText.textContent = new Date(data.location.localtime).toLocaleDateString("en-US", { 
    weekday: "long", 
    year: "numeric", 
    month: "long", 
    day: "numeric" 
  });
  
  tempEl.textContent = `${Math.round(temp)}${unit}`;
  conditionEl.textContent = data.current.condition.text.toUpperCase();
  feelsLikeEl.textContent = `${Math.round(feelsLike)}${unit}`;
  humidityEl.textContent = `${data.current.humidity}%`;
  windEl.textContent = `${data.current.wind_kph} km/h`;
  pressureEl.textContent = `${data.current.pressure_mb} mb`;
  weatherIcon.src = `https:${data.current.condition.icon}`;
  
  lastUpdatedEl.textContent = new Date(data.current.last_updated).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  
  weatherCard.classList.remove("hidden");
}

// Update 5-Day Forecast
function updateForecast(data) {
  forecastContainer.innerHTML = "";
  
  data.forecast.forecastday.slice(1, 6).forEach(forecast => {
    const date = new Date(forecast.date);
    const temp = state.temperatureUnit === "C" ? forecast.day.avgtemp_c : forecast.day.avgtemp_f;
    const unit = state.temperatureUnit === "C" ? "°C" : "°F";
    
    const forecastItem = document.createElement("div");
    forecastItem.className = "forecast-item";
    forecastItem.innerHTML = `
      <div class="forecast-day">${date.toLocaleDateString("en-US", { weekday: "short" })}</div>
      <img src="https:${forecast.day.condition.icon}" alt="Weather" class="forecast-icon">
      <div class="forecast-temp">${Math.round(temp)}${unit}</div>
    `;
    forecastContainer.appendChild(forecastItem);
  });
  
  forecastSection.classList.remove("hidden");
}

// Show Loader
function showLoader() {
  loader.classList.remove("hidden");
}

// Hide Loader
function hideLoader() {
  loader.classList.add("hidden");
}

// Show Error
function showError(message) {
  statusText.textContent = `❌ ${message}`;
  statusText.style.color = "#ff6b6b";
}

// Hide Error
function hideError() {
  statusText.textContent = "";
}

// Toggle Theme
function toggleTheme() {
  document.body.classList.toggle("light-theme");
  const isLight = document.body.classList.contains("light-theme");
  themeToggle.querySelector(".icon").textContent = isLight ? "☀️" : "🌙";
  localStorage.setItem("theme", isLight ? "light" : "dark");
}

// Load Theme
function loadTheme() {
  const theme = localStorage.getItem("theme");
  if (theme === "light") {
    document.body.classList.add("light-theme");
    themeToggle.querySelector(".icon").textContent = "☀️";
  }
}

// Toggle Temperature Unit
function toggleUnit() {
  state.temperatureUnit = state.temperatureUnit === "C" ? "F" : "C";
  unitToggle.textContent = state.temperatureUnit === "C" ? "°F" : "°C";
  localStorage.setItem("unit", state.temperatureUnit);
  
  if (state.weatherData) {
    updateUI(state.weatherData);
    updateForecast(state.weatherData);
  }
}

// Load Unit
function loadUnit() {
  const unit = localStorage.getItem("unit");
  if (unit) {
    state.temperatureUnit = unit;
    unitToggle.textContent = unit === "C" ? "°F" : "°C";
  }
}

// Update Background Based on Weather
function updateBackground(condition) {
  const body = document.body;
  body.className = body.className.replace(/\b(clear-sky|clouds|rain|drizzle|thunderstorm|snow|mist|fog|haze)\b/g, "");
  
  if (condition.includes("clear") || condition.includes("sunny")) body.classList.add("clear-sky");
  else if (condition.includes("cloud") || condition.includes("overcast")) body.classList.add("clouds");
  else if (condition.includes("rain")) body.classList.add("rain");
  else if (condition.includes("drizzle")) body.classList.add("drizzle");
  else if (condition.includes("thunder")) body.classList.add("thunderstorm");
  else if (condition.includes("snow")) body.classList.add("snow");
  else if (condition.includes("mist") || condition.includes("fog") || condition.includes("haze")) body.classList.add("mist");
}

// Helper Functions
function saveLastCity(city) {
  localStorage.setItem("lastCity", city);
}

function loadLastCity() {
  return localStorage.getItem("lastCity");
}

// Event Listeners
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (!city) {
    showError("Please enter a city name");
    return;
  }
  fetchWeather(city);
});

cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    searchBtn.click();
  }
});

themeToggle.addEventListener("click", toggleTheme);
unitToggle.addEventListener("click", toggleUnit);

// Initialize on Load
init();