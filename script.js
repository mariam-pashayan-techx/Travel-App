const API_URL = "https://restcountries.com/v3.1/name/";

const input = document.getElementById("countryInput");
const searchBtn = document.getElementById("searchBtn");
const detailsContainer = document.getElementById("countryDetails");
const errorMessage = document.getElementById("errorMessage");
const likedList = document.getElementById("likedList");

let likedCountries = [];

/* ---------- Cookies ---------- */

function setCookie(name, value, days) {
  const expires = new Date(Date.now() + days * 86400000).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`;
}

function getCookie(name) {
  const cookies = document.cookie.split("; ");
  for (const cookie of cookies) {
    const [key, value] = cookie.split("=");
    if (key === name) {          
      return decodeURIComponent(value);                   
    }
  }
  return null;
}

function saveLikedCountries() {
  setCookie("likedCountries", JSON.stringify(likedCountries), 7);
}

function loadLikedCountries() {
  const data = getCookie("likedCountries");
  if (data) {
    likedCountries = JSON.parse(data);
    renderLikedCountries();
  }
}

/* ---------- Fetch ---------- */

async function fetchCountry(countryName) {
  errorMessage.textContent = "";
  detailsContainer.innerHTML = "";

  try {
    const response = await fetch(
      `${API_URL}${countryName}?fullText=true`
    );

    if (!response.ok) {
      throw new Error("Country not found");
    }

    const data = await response.json();
    renderCountry(data[0]);
  } catch {
    showError("Please enter a valid country name.");
  }
}


/* ---------- Render ---------- */

function renderCountry(country) {
  const currencies = country.currencies
    ? Object.values(country.currencies)
        .map(c => `${c.name} (${c.symbol})`)
        .join(", ")
    : "N/A";

  const languages = country.languages
    ? Object.values(country.languages).join(", ")
    : "N/A";

  detailsContainer.innerHTML = `
    <div class="country-card">
      <h2>${country.name.common}</h2>
      <img src="${country.flags.svg}" alt="Flag of ${country.name.common}">
      <p><strong>Capital:</strong> ${country.capital?.[0] || "N/A"}</p>
      <p><strong>Population:</strong> ${country.population.toLocaleString()}</p>
      <p><strong>Region:</strong> ${country.region}</p>
      <p><strong>Currencies:</strong> ${currencies}</p>
      <p><strong>Languages:</strong> ${languages}</p>
      <p><strong>Timezones:</strong> ${country.timezones.join(", ")}</p>
      <p>
        <a href="${country.maps.googleMaps}" target="_blank">
          View on Google Maps
        </a>
      </p>
      <button class="like-btn" onclick="likeCountry('${country.name.common}')">
        Like ❤️
      </button>
    </div>
  `;
}

function renderLikedCountries() {
  likedList.innerHTML = "";

  likedCountries.forEach(country => {
    const li = document.createElement("li");
    li.innerHTML = `
      ${country}
      <button class="remove-btn" onclick="removeCountry('${country}')">
        Remove
      </button>
    `;
    likedList.appendChild(li);
  });
}

/* ---------- Actions ---------- */

function likeCountry(name) {
  if (!likedCountries.includes(name)) {
    likedCountries.push(name);
    saveLikedCountries();
    renderLikedCountries();
  }
}

function removeCountry(name) {
  likedCountries = likedCountries.filter(c => c !== name);
  saveLikedCountries();
  renderLikedCountries();
}

function showError(message) {
  errorMessage.textContent = message;
}

/* ---------- Events ---------- */

searchBtn.addEventListener("click", () => {
  const countryName = input.value.trim();

  if (!countryName) {
    showError("Please enter a country name.");
    return;
  }

  fetchCountry(countryName);
});

/* ---------- Init ---------- */

loadLikedCountries();
