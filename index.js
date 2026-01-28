#!/usr/bin/env node

const axios = require('axios');
const chalk = require('chalk');

async function getWeather(city) {
  try {
    if (!city) {
      console.log(chalk.red('Error: Please provide a city name'));
      console.log(chalk.yellow('Usage: weather <city_name>'));
      process.exit(1);
    }

    console.log(chalk.cyan(`Fetching weather for ${city}...`));

    // Using Open-Meteo API (free, no API key required)
    const response = await axios.get(
      `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=en&format=json`
    );

    if (!response.data.results || response.data.results.length === 0) {
      console.log(chalk.red(`City "${city}" not found`));
      process.exit(1);
    }

    const location = response.data.results[0];
    const { latitude, longitude, name, country } = location;

    // Get weather data
    const weatherResponse = await axios.get(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&temperature_unit=celsius`
    );

    const weather = weatherResponse.data.current;
    const weatherCode = weather.weather_code;

    // Weather code descriptions
    const weatherDescriptions = {
      0: 'Clear sky',
      1: 'Mainly clear',
      2: 'Partly cloudy',
      3: 'Overcast',
      45: 'Foggy',
      51: 'Light drizzle',
      61: 'Slight rain',
      71: 'Slight snow',
      80: 'Slight rain showers',
      95: 'Thunderstorm'
    };

    const description = weatherDescriptions[weatherCode] || 'Unknown';

    // Display weather information
    console.log('\n' + chalk.bold.cyan('═══════════════════════════════════'));
    console.log(chalk.bold.yellow(`Weather for ${name}, ${country}`));
    console.log(chalk.bold.cyan('═══════════════════════════════════'));
    console.log(chalk.white(`Temperature: ${chalk.bold.red(weather.temperature_2m + '°C')}`));
    console.log(chalk.white(`Condition: ${chalk.bold.blue(description)}`));
    console.log(chalk.white(`Humidity: ${chalk.bold.green(weather.relative_humidity_2m + '%')}`));
    console.log(chalk.white(`Wind Speed: ${chalk.bold.magenta(weather.wind_speed_10m + ' km/h')}`));
    console.log(chalk.bold.cyan('═══════════════════════════════════\n'));

  } catch (error) {
    console.error(chalk.red('Error fetching weather:'), error.message);
    process.exit(1);
  }
}

// Get city name from command line arguments
const city = process.argv.slice(2).join(' ');
getWeather(city);