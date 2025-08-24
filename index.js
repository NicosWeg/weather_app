async function fetchData(city) {
  try {
    const API = 'NYE6M3TWQD9EFA7SV732P4Y7V';
    const data = await fetch(
      `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${encodeURIComponent(city)}/?key=${API}`
    );
    if (!data.ok) {
      throw new Error(`HTTP error: ${data.status}`);
    }
    const response = await data.json();
    if (response.days && response.days.length > 0) {
      return {
        city: response.resolvedAddress,
        ...response.days[0],
      };
    }
    throw new Error('City not found');
  } catch (error) {
    console.error('Fetch error:', error.message); // Log for debugging
    throw error; // Propagate the error
  }
}
/// Above fetching data through weather API where city is inputted and passed
/// Then returned promise is jsonified to read and access the data inside
/// Finally desired data is squizzed from it. NOTE! Response was an array
/// with 15 objects, where at index 0 is current forecast and forward

///// For DOM
const descDom = document.querySelector(".desc");
const locationDom = document.querySelector(".location");
const tempNumDom = document.querySelector(".temp-num");
const feelsLikeDom = document.querySelector(".flnum");
const sunriseDom = document.querySelector(".snum");
const humidityDom = document.querySelector(".hnum");
const searchBtn = document.querySelector(".icon-button");
/// Display DOM

let initialTemp, initialFeel;

async function display(city) {
  try {
    descDom.textContent = "--";
    locationDom.textContent = "Loading a forecast...";
    tempNumDom.textContent = "--";
    feelsLikeDom.textContent = "--";
    sunriseDom.textContent = "--";
    humidityDom.textContent = "--";

    const weather = await fetchData(city);
    const currentLocation = weather.city;
    initialTemp = weather.temp;
    initialFeel = weather.feelslike;
    descDom.textContent = weather.conditions;
    locationDom.textContent = currentLocation.toUpperCase();
    tempNumDom.textContent = Math.round(weather.temp);
    document.getElementById('fahrenheit-unit').classList.remove('hidden');
    document.getElementById('celsius-unit').classList.add('hidden');
    feelsLikeDom.textContent = `Feels like: ${Math.round(weather.feelslike)} °F`;
    sunriseDom.textContent = `Sunrise: ${weather.sunrise.substring(0,5)}`;
    humidityDom.textContent = `Humidity: ${weather.humidity}%`;
  } catch (error) {
    console.error('Display error:', error.message); // Log for debugging
    descDom.textContent = "--";
    locationDom.textContent = error.message === 'City not found' ? 'City not found, try again' : 'Failed to load';
    tempNumDom.textContent = "--";
    feelsLikeDom.textContent = "--";
    sunriseDom.textContent = "--";
    humidityDom.textContent = "--";
    alert(error.message === 'City not found' ? 'City not found, try again' : 'Failed to load weather data');
  }
}
/// Global variable; not sure if this best way to use it

const clock = document.querySelector(".clock");

function updateTime() {
  const date = new Date();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  const formatted = `${hours}:${minutes}:${seconds}`;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const formattedDate = `${year}/${month}/${day}`;
  if (clock) {
    clock.textContent = `${formatted} ${formattedDate}`;
  }
}

/// Formatted time and date; made it two-digit clock
setInterval(updateTime, 1000);
/// To infinetely update the time every second

//// 1. Get the input
let locationValue;
const locInput = document.querySelector(".search-input");

searchBtn.addEventListener("click", () => {
  let locValue = locInput.value;
  if (locValue) {
    locationValue = formatInput(locValue);
    locInput.blur();
    locInput.value = "";
    display(locationValue);
  } else {
    alert("Enter a city name");
  }
});
locInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    document.querySelector(".icon").classList.add("hidden");
    let locValue = locInput.value;
    if (locValue) {
      locationValue = formatInput(locValue);
      locInput.blur();
      locInput.value = "";
      display(locationValue);
    } else {
      alert("Enter a city name");
    }
  }
});
///  2.  Format it ---> if all lower case, london - London
function formatInput(value) {
  const offSpaced = value.trim();
  return offSpaced.charAt(0).toUpperCase() + offSpaced.slice(1).toLowerCase();
}

function convertTo(value) {
  return {
    fahren: value,
    celcius: Math.round(((value - 32) * 5) / 9),
  };
}

let initialUnit = "F";

tempNumDom.addEventListener("click", () => {
  if (initialUnit === "F") {
    tempNumDom.textContent = convertTo(initialTemp).celcius;
    feelsLikeDom.textContent = `Feels like: ${convertTo(initialFeel).celcius} °C`;
    document.getElementById("fahrenheit-unit").classList.add("hidden");
    document.getElementById("celsius-unit").classList.remove("hidden");
    initialUnit = "C";
  } else {
    tempNumDom.textContent = Math.round(initialTemp);
    feelsLikeDom.textContent = `Feels like: ${Math.round(initialFeel)} °F`;
    document.getElementById("fahrenheit-unit").classList.remove("hidden");
    document.getElementById("celsius-unit").classList.add("hidden");
    initialUnit = "F";
  }
});
///  3. Fetch data with input
///  4. If failed err message, else display it
///   4.1. Change the loc, temp, other.
///   4.2. Toggle between temp func
