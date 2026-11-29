const currentWeatherTemperature = document.querySelector('.weather__degree');
const currentWeatherHumidity = document.querySelector('[data-weather="humidity"]');
const currentWeatherFeels = document.querySelector('[data-weather="feels-like"]');
const currentWeatherWind = document.querySelector('[data-weather="wind"]');
const currentWeatherPrecipitation = document.querySelector('[data-weather="precipitation"]');

async function getData(latitude, longitude) {
  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,wind_speed_10m&`,
  );
  if (!response.ok) {
    const status = response.status;
    throw new Error(`Error: ${status}`);
  }
  return await response.json();
}

async function init() {
  try {
    const cityCoordinates = await initCoordinates();
    const data = await getData(cityCoordinates.latitude, cityCoordinates.longitude);
    renderCurrentWeather(data.current);
  } catch (error) {
    console.error(error.message);
  }
}

init();

function renderCurrentWeather(weather) {
  currentWeatherTemperature.textContent = `${Math.round(weather.temperature_2m)}°`;
  currentWeatherHumidity.textContent = `${weather.relative_humidity_2m}%`;
  currentWeatherFeels.textContent = `${Math.round(weather.apparent_temperature)}°`;
  currentWeatherWind.textContent = `${weather.wind_speed_10m} km/h`;
  currentWeatherPrecipitation.textContent = `${weather.precipitation} mm`;
}

async function getCoordinates() {
  const response = await fetch(
    'https://geocoding-api.open-meteo.com/v1/search?name=Almaty&count=5&language=en&format=json&utm_source=chatgpt.com',
  );
  if (!response.ok) {
    const status = response.status;
    throw new Error(`Error: ${status}`);
  }
  return await response.json();
}

async function initCoordinates() {
  const result = await getCoordinates();
  const latitudeCoordinate = result.results[0].latitude;
  const longitudeCoordinate = result.results[0].longitude;
  return {
    latitude: latitudeCoordinate,
    longitude: longitudeCoordinate,
  };
}
