// Select DOM elements
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const errorMessage = document.getElementById('error-message');
const weatherCard = document.getElementById('weather-card');

const cityNameElem = document.getElementById('city-name');
const temperatureElem = document.getElementById('temperature');
const descriptionElem = document.getElementById('weather-description');
const feelsLikeElem = document.getElementById('feels-like');
const humidityElem = document.getElementById('humidity');
const windSpeedElem = document.getElementById('wind-speed');
const weatherIconElem = document.getElementById('weather-icon');
const moodTextElem = document.getElementById('mood-text');
const moodBox = document.querySelector('.mood-suggestion');

// API Key - REPLACE THIS WITH YOUR ACTUAL API KEY
const apiKey = "285e3c697d4b7cb84ab830699d4fded9";

// Event Listener for the Search Button
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city === "") {
        showError("Please enter a city name");
        return;
    }
    getWeather(city);
});

// Allow pressing "Enter" key to search
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchBtn.click();
    }
});

// Function to fetch weather data
async function getWeather(city) {
    // Reset UI
    errorMessage.style.display = 'none';
    weatherCard.style.display = 'none';
    searchBtn.textContent = "Loading...";
    searchBtn.disabled = true;

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`;

    try {
        const response = await fetch(url);

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error("City not found");
            } else {
                throw new Error("Unable to fetch data. Please check your API key or connection.");
            }
        }

        const data = await response.json();
        displayWeather(data);

    } catch (error) {
        showError(error.message);
    } finally {
        searchBtn.textContent = "Get Weather";
        searchBtn.disabled = false;
    }
}

// Function to display weather data
function displayWeather(data) {
    // Extract data
    const { name } = data;
    const { country } = data.sys;
    const { temp, feels_like, humidity } = data.main;
    const { description, icon, main: weatherMain } = data.weather[0];
    const { speed } = data.wind;

    // Update DOM
    cityNameElem.textContent = `${name}, ${country}`;
    temperatureElem.textContent = `${Math.round(temp)}°C`;
    descriptionElem.textContent = description;
    feelsLikeElem.textContent = `${Math.round(feels_like)}°C`;
    humidityElem.textContent = `${humidity}%`;
    windSpeedElem.textContent = `${speed} m/s`;

    // Set Weather Icon
    weatherIconElem.src = `https://openweathermap.org/img/wn/${icon}@2x.png`;

    // Get and Set Mood Suggestion
    const suggestion = getMoodSuggestion(weatherMain, temp, description, icon);
    moodTextElem.textContent = suggestion.text;
    moodBox.style.borderLeftColor = suggestion.color;

    // Show Card
    weatherCard.style.display = 'block';
}

// Function to determine mood-based suggestion
function getMoodSuggestion(mainWeather, temp, description, icon) {
    // Normalize description for easier matching
    const desc = description.toLowerCase();
    const main = mainWeather.toLowerCase();
    const isNight = icon.includes('n'); // Check if it's night based on icon code

    let suggestion = {
        text: "Enjoy your day! 😊",
        color: "#f1c40f" // Default Yellow
    };

    // Rain / Drizzle
    if (main.includes('rain') || desc.includes('rain') || main.includes('drizzle')) {
        suggestion = {
            text: "It's raining! Carry an umbrella ☔ and maybe enjoy some hot coffee ☕",
            color: "#3498db" // Blue
        };
    }
    // Thunderstorm
    else if (main.includes('thunderstorm')) {
        suggestion = {
            text: "Stormy weather alert! Stay indoors and stay safe ⚡🏠",
            color: "#8e44ad" // Purple
        };
    }
    // Snow / Cold
    else if (main.includes('snow') || temp < 5) {
        suggestion = {
            text: "Brrr! It's freezing. Don't forget a warm jacket and scarf 🧣❄️",
            color: "#ecf0f1" // White/Light Grey
        };
    }
    // Fog / Mist / Haze
    else if (main.includes('fog') || main.includes('mist') || main.includes('haze')) {
        suggestion = {
            text: "Visibility is low due to fog/mist. Drive safely! 🌫️🚗",
            color: "#95a5a6" // Dark Grey
        };
    }
    // Clear Sky
    else if (main.includes('clear')) {
        if (isNight) {
            suggestion = {
                text: "Clear night sky! Perfect for stargazing 🌙✨",
                color: "#2c3e50" // Dark Blue
            };
        } else {
            suggestion = {
                text: "Sunny and bright! Perfect day to go outside ☀️😎",
                color: "#f39c12" // Orange
            };
        }
    }
    // Clouds
    else if (main.includes('clouds')) {
        suggestion = {
            text: "A bit cloudy today. A calm and cozy weather ☁️",
            color: "#bdc3c7" // Grey
        };
    }
    // High Temperature
    else if (temp > 30) {
        suggestion = {
            text: "It's quite hot outside! Stay hydrated and seek shade 🥤🔥",
            color: "#e74c3c" // Red
        };
    }
    // Low Temperature (if not covered by snow/freezing)
    else if (temp < 15) {
        suggestion = {
            text: "A bit chilly! Wear warm clothes 🧥",
            color: "#34495e" // Dark Blue
        };
    }

    return suggestion;
}

// Function to show error messages
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    weatherCard.style.display = 'none';
}
