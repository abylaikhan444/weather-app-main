const currentWeatherTemperature = document.querySelector('.weather__degree');
const currentWeatherHumidity = document.querySelector('[data-weather="humidity"]');
const currentWeatherFeels = document.querySelector('[data-weather="feels-like"]');
const currentWeatherWind = document.querySelector('[data-weather="wind"]');
const currentWeatherPrecipitation = document.querySelector('[data-weather="precipitation"]');
const searchForm = document.querySelector('.search');
const searchInput = document.querySelector('#search-input');
const cityAndCountry = document.querySelector('.weather__city');
const searchBtn = document.querySelector('.search-btn');

const errorScreen = document.querySelector('.error-screen');
const mainScreen = document.querySelector('.main');
const notfoundScreen = document.querySelector('.notfound__error-screen');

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
    await loadWeather('Almaty');
  } catch (error) {
    console.error(error.message);
    if (error.message === 'City not found') {
      mainScreen.classList.add('is-hidden');
      notfoundScreen.classList.remove('is-hidden');
      errorScreen.classList.add('is-hidden');
    } else {
      mainScreen.classList.add('is-hidden');
      errorScreen.classList.remove('is-hidden');
      notfoundScreen.classList.add('is-hidden');
    }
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

function renderCity(name) {
  cityAndCountry.textContent = `${name.city}, ${name.country} `;
}

async function getCoordinates(city) {
  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=5&language=en&format=json&`,
  );
  if (!response.ok) {
    const status = response.status;
    throw new Error(`Error: ${status}`);
  }
  return await response.json();
}

async function getCityInfo(city) {
  const result = await getCoordinates(city);
  if (result.results === undefined || result.results.length < 1) {
    throw new Error('City not found');
  }
  const latitudeCoordinate = result.results[0].latitude;
  const longitudeCoordinate = result.results[0].longitude;
  const cityName = result.results[0].name;
  const countryName = result.results[0].country;
  console.log(cityName, countryName);

  return {
    latitude: latitudeCoordinate,
    longitude: longitudeCoordinate,
    city: cityName,
    country: countryName,
  };
}

searchForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const cityName = searchInput.value.trim();
  if (cityName === '') {
    return;
  }
  try {
    console.log('Loading...');
    searchBtn.textContent = 'Loading...';
    searchBtn.disabled = true;
    await loadWeather(cityName);
    mainScreen.classList.remove('is-hidden');
    notfoundScreen.classList.add('is-hidden');
    errorScreen.classList.add('is-hidden');
  } catch (error) {
    console.error(error.message);
    if (error.message === 'City not found') {
      mainScreen.classList.add('is-hidden');
      notfoundScreen.classList.remove('is-hidden');
      errorScreen.classList.add('is-hidden');
    } else {
      mainScreen.classList.add('is-hidden');
      errorScreen.classList.remove('is-hidden');
      notfoundScreen.classList.add('is-hidden');
    }
  } finally {
    console.log('Loading finished');
    searchBtn.textContent = 'Search';
    searchBtn.disabled = false;
  }
});

async function loadWeather(city) {
  const weatherInfo = await getCityInfo(city);
  const cityWeather = await getData(weatherInfo.latitude, weatherInfo.longitude);
  renderCity(weatherInfo);
  console.log(cityWeather);
  renderCurrentWeather(cityWeather.current);
}
