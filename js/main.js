const currentWeatherTemperature = document.querySelector('.weather__degree');
const currentWeatherHumidity = document.querySelector('[data-weather="humidity"]');
const currentWeatherFeels = document.querySelector('[data-weather="feels-like"]');
const currentWeatherWind = document.querySelector('[data-weather="wind"]');
const currentWeatherPrecipitation = document.querySelector('[data-weather="precipitation"]');
const searchForm = document.querySelector('.search');
const searchInput = document.querySelector('#search-input');
const cityAndCountry = document.querySelector('.weather__city');
const forecastContainer = document.querySelector('.forecast__container');
const hourlyContainer = document.querySelector('.hourly-forecast__box');
const hourlyDropdown = document.querySelector('.hourly-forecast__dropdown');
const hourlyDayLabel = document.querySelector('.hourly-forecast__days');
const currentWeatherIcon = document.querySelector('.weather__info-icon');
const currentWeatherTime = document.querySelector('.weather__date');

const hourlyBtn = document.querySelector('.hourly-forecast__btn');
const searchBtn = document.querySelector('.search-btn');
const retryBtn = document.querySelector('#retry-btn');
const errorScreen = document.querySelector('.api__error-screen');
const mainScreen = document.querySelector('.main');
const notfoundScreen = document.querySelector('.notfound__error-screen');

let lastRequestedCity = 'Almaty';
let latestRequestId = 0;
let weatherData = null;

async function getData(latitude, longitude) {
  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=7&hourly=temperature_2m,weather_code`,
  );
  if (!response.ok) {
    const status = response.status;
    throw new Error(`Error: ${status}`);
  }

  return await response.json();
}

async function init() {
  const requestId = ++latestRequestId;

  try {
    setLoading(true);
    await loadWeather('Almaty', requestId);
    if (requestId !== latestRequestId) {
      return;
    }
    showScreen('main');
  } catch (error) {
    if (requestId !== latestRequestId) {
      return;
    }
    handleWeatherError(error);
  } finally {
    if (requestId === latestRequestId) {
      setLoading(false);
    }
  }
}

init();

function renderCurrentWeather(weather) {
  const date = new Date(weather.time.slice(0, 10));
  const formatter = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
  currentWeatherTemperature.textContent = `${Math.round(weather.temperature_2m)}°`;
  currentWeatherHumidity.textContent = `${weather.relative_humidity_2m}%`;
  currentWeatherFeels.textContent = `${Math.round(weather.apparent_temperature)}°`;
  currentWeatherWind.textContent = `${weather.wind_speed_10m} km/h`;
  currentWeatherPrecipitation.textContent = `${weather.precipitation} mm`;
  currentWeatherIcon.src = `${getWeatherIcon(weather.weather_code)}`;
  currentWeatherTime.textContent = formatter.format(new Date(date));
}

function renderCity(name) {
  cityAndCountry.textContent = `${name.city}, ${name.country} `;
}

function showScreen(screen) {
  mainScreen.classList.add('is-hidden');
  notfoundScreen.classList.add('is-hidden');
  errorScreen.classList.add('is-hidden');

  if (screen === 'main') {
    mainScreen.classList.remove('is-hidden');
  } else if (screen === 'notfound') {
    notfoundScreen.classList.remove('is-hidden');
  } else if (screen === 'error') {
    errorScreen.classList.remove('is-hidden');
  }
}

function handleWeatherError(error) {
  console.error(error.message);
  if (error.message === 'City not found') {
    showScreen('notfound');
  } else {
    showScreen('error');
  }
}

function setLoading(isLoading) {
  searchBtn.disabled = isLoading;
  retryBtn.disabled = isLoading;
  searchBtn.textContent = isLoading ? 'Loading...' : 'Search';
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

  const requestId = ++latestRequestId;

  try {
    console.log('Loading...');
    setLoading(true);
    lastRequestedCity = cityName;
    await loadWeather(cityName, requestId);
    if (requestId !== latestRequestId) {
      return;
    }
    showScreen('main');
  } catch (error) {
    if (requestId !== latestRequestId) {
      return;
    }
    handleWeatherError(error);
  } finally {
    console.log('Loading finished');
    if (requestId === latestRequestId) {
      setLoading(false);
    }
  }
});

retryBtn.addEventListener('click', async () => {
  const requestId = ++latestRequestId;

  try {
    setLoading(true);
    await loadWeather(lastRequestedCity, requestId);
    if (requestId !== latestRequestId) {
      return;
    }
    showScreen('main');
  } catch (error) {
    if (requestId !== latestRequestId) {
      return;
    }
    handleWeatherError(error);
  } finally {
    if (requestId === latestRequestId) {
      setLoading(false);
    }
  }
});

function renderDailyForecast(daily) {
  forecastContainer.innerHTML = '';
  const formatter = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    timeZone: 'UTC',
  });
  for (let i = 0; i < daily.time.length; i++) {
    const day = {
      date: daily.time[i],
      minTemp: daily.temperature_2m_min[i],
      maxTemp: daily.temperature_2m_max[i],
      weatherCode: daily.weather_code[i],
    };
    const card = document.createElement('div');
    const forecastTitle = document.createElement('h3');
    const forecastTemperatures = document.createElement('div');
    const forecastSpanMin = document.createElement('span');
    const forecastSpanMax = document.createElement('span');
    const iconImage = document.createElement('img');

    forecastTitle.classList.add('forecast__day');
    card.classList.add('forecast__box');
    forecastTemperatures.classList.add('forecast__temperature');
    forecastSpanMax.classList.add('forecast__value');
    forecastSpanMin.classList.add('forecast__value');
    iconImage.classList.add('forecast__weather-icon');

    forecastTitle.textContent = formatter.format(new Date(day.date));
    forecastSpanMin.textContent = `${Math.round(day.minTemp)}°`;
    forecastSpanMax.textContent = `${Math.round(day.maxTemp)}°`;

    iconImage.src = getWeatherIcon(day.weatherCode);
    iconImage.alt = '';

    card.append(forecastTitle);
    card.append(iconImage);
    forecastTemperatures.append(forecastSpanMax);
    forecastTemperatures.append(forecastSpanMin);
    card.append(forecastTemperatures);
    forecastContainer.append(card);
  }
}

function getWeatherIcon(weatherCode) {
  if (weatherCode === 0) {
    return './assets/images/icon-sunny.webp';
  } else if (weatherCode === 1 || weatherCode === 2) {
    return './assets/images/icon-partly-cloudy.webp';
  } else if (weatherCode === 3) {
    return './assets/images/icon-overcast.webp';
  } else if (weatherCode === 45 || weatherCode === 48) {
    return './assets/images/icon-fog.webp';
  } else if (weatherCode === 51 || weatherCode === 53 || weatherCode === 55) {
    return './assets/images/icon-drizzle.webp';
  } else if (weatherCode === 61 || weatherCode === 63 || weatherCode === 65) {
    return './assets/images/icon-rain.webp';
  } else if (weatherCode === 71 || weatherCode === 73 || weatherCode === 75) {
    return './assets/images/icon-snow.webp';
  } else if (weatherCode === 95 || weatherCode === 96 || weatherCode === 99) {
    return './assets/images/icon-storm.webp';
  }
  return './assets/images/icon-overcast.webp';
}

function getHourlyForDay(hourly, selectedDay) {
  const result = [];

  for (let i = 0; i < hourly.time.length; i++) {
    if (hourly.time[i].startsWith(selectedDay)) {
      result.push({
        time: hourly.time[i],
        temperature: hourly.temperature_2m[i],
        weatherCode: hourly.weather_code[i],
      });
    }
  }

  return result;
}

function renderDayOptions(dates) {
  hourlyDropdown.innerHTML = '';
  const formatter = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    timeZone: 'UTC',
  });
  for (let i = 0; i < dates.length; i++) {
    const hourlyVariantBtn = document.createElement('button');

    hourlyVariantBtn.classList.add('hourly-forecast__day');

    hourlyVariantBtn.textContent = formatter.format(new Date(dates[i]));

    hourlyDropdown.append(hourlyVariantBtn);

    hourlyVariantBtn.dataset.date = dates[i];
  }
  console.log(dates);
}

hourlyDropdown.addEventListener('click', (event) => {
  const clickedBtn = event.target.closest('.hourly-forecast__day');
  if (!clickedBtn || !weatherData) {
    return;
  }
  const btnDate = clickedBtn.dataset.date;
  const hours = getHourlyForDay(weatherData.hourly, btnDate);
  renderHourlyForecast(hours);
  hourlyDayLabel.textContent = clickedBtn.textContent;
  hourlyDropdown.classList.add('is-hidden');
});

function renderHourlyForecast(hours) {
  hourlyContainer.innerHTML = '';

  for (let i = 0; i < hours.length; i++) {
    const hourlyCard = document.createElement('div');
    const hourlyCardLeft = document.createElement('div');
    const hourlyIcon = document.createElement('img');
    const hourlyLabel = document.createElement('p');
    const hourlyValue = document.createElement('span');

    hourlyCard.classList.add('hourly-forecast__times');
    hourlyCardLeft.classList.add('hourly-forecast__left-side');
    hourlyIcon.classList.add('hourly-forecast__weather-icon');
    hourlyLabel.classList.add('hourly-forecast__label');
    hourlyValue.classList.add('hourly-forecast__value');

    hourlyIcon.src = getWeatherIcon(hours[i].weatherCode);
    hourlyIcon.alt = '';

    hourlyLabel.textContent = hours[i].time.slice(11, 16);
    hourlyValue.textContent = `${Math.round(hours[i].temperature)}°`;

    hourlyCardLeft.append(hourlyIcon);
    hourlyCardLeft.append(hourlyLabel);
    hourlyCard.append(hourlyCardLeft);
    hourlyCard.append(hourlyValue);
    hourlyContainer.append(hourlyCard);
  }
}

hourlyBtn.addEventListener('click', () => {
  if (weatherData === null) {
    return;
  }
  console.log(weatherData.daily.time);
});

async function loadWeather(city, requestId) {
  const weatherInfo = await getCityInfo(city);
  const cityWeather = await getData(weatherInfo.latitude, weatherInfo.longitude);

  if (requestId !== latestRequestId) {
    return;
  }
  const formatter = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    timeZone: 'UTC',
  });
  weatherData = cityWeather;
  // console.log(cityWeather);
  const selectedDay = cityWeather.daily.time[0];
  hourlyDayLabel.textContent = formatter.format(new Date(selectedDay));
  const hours = getHourlyForDay(cityWeather.hourly, selectedDay);
  renderHourlyForecast(hours);

  renderDailyForecast(cityWeather.daily);
  renderCity(weatherInfo);
  renderCurrentWeather(cityWeather.current);
  renderDayOptions(cityWeather.daily.time);
  // console.log(cityWeather.daily.time);
}
