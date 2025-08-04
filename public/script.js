// Global variables
let map;
let markers = [];
let currentLocation = null;
let incomeChart = null;
let regionChart = null;
let gniChart = null;
let heatmapChart = null;
let bubbleChart = null;
let treemapChart = null;
let networkGraph = null;
let allCountries = [];
let filteredCountries = [];
let currentTheme = "light";
let chartConfigs = {};
let advancedChartConfigs = {};
let is3DMode = false;
let isAnimating = false;
let autoRefreshInterval = null;
let isAutoRefreshActive = false;
let lastDataSnapshot = {};
let weatherData = {};
let newsData = [];

// Timeline and Analytics variables
let timelineChart = null;
let correlationChart = null;
let clusteringChart = null;
let predictionChart = null;
let timelineInterval = null;
let isTimelinePlaying = false;
let currentTimelineYear = 2024;
let historicalData = {};
let analyticsData = {};

// Initialize the application
document.addEventListener("DOMContentLoaded", function () {
  console.log("DOM loaded, initializing application...");

  // Test if canvas elements exist
  const incomeCanvas = document.getElementById("incomeChart");
  const regionCanvas = document.getElementById("regionChart");
  const gniCanvas = document.getElementById("gniChart");

  console.log("Canvas elements found:", {
    income: !!incomeCanvas,
    region: !!regionCanvas,
    gni: !!gniCanvas,
  });

  initializeMap();
  loadLocations();
  setupEventListeners();
  initializeSearchAndFilters();
  initializeTheme();
  initializeStatistics();
  initializeAdvancedVisualizations();
  initializeRealTimeData();
  initializeTimeline();
  initializeAdvancedAnalytics();
});

// Initialize Leaflet map
function initializeMap() {
  // Create map centered on a world view
  map = L.map("map", {
    zoomControl: true,
    scrollWheelZoom: true,
    doubleClickZoom: true,
    boxZoom: true,
    keyboard: true,
    dragging: true,
    touchZoom: true,
  }).setView([20, 0], 2);

  // Add multiple tile layers for better visual appeal
  const baseMaps = {
    "نقشه روشن": L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
      {
        attribution: "© OpenStreetMap contributors, © CartoDB",
        subdomains: "abcd",
        maxZoom: 19,
      }
    ),
    "نقشه تیره": L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
      {
        attribution: "© OpenStreetMap contributors, © CartoDB",
        subdomains: "abcd",
        maxZoom: 19,
      }
    ),
    "نقشه ماهواره‌ای": L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        attribution: "© Esri",
        maxZoom: 19,
      }
    ),
  };

  // Add default base map
  baseMaps["نقشه روشن"].addTo(map);

  // Add layer control
  L.control.layers(baseMaps).addTo(map);

  // Add country boundaries layer
  addCountryBoundaries();

  // Add income level legend
  addIncomeLegend();

  // Add sample country markers
  addSampleCountries();

  // Add click event to map for showing country details
  map.on("click", function (e) {
    // Check if the click was on a marker or popup
    const clickedElement = e.originalEvent.target;
    const isMarkerClick =
      clickedElement.closest(".leaflet-marker-icon") ||
      clickedElement.closest(".country-marker") ||
      clickedElement.closest(".leaflet-popup") ||
      clickedElement.closest(".leaflet-popup-content") ||
      clickedElement.closest(".leaflet-popup-tip");

    // If clicking on empty area, show country selection modal
    if (!isMarkerClick) {
      showCountrySelectionModal(e.latlng);
    }
  });

  // Add fullscreen control
  L.control
    .fullscreen({
      position: "topleft",
      title: {
        false: "نمایش تمام صفحه",
        true: "خروج از تمام صفحه",
      },
    })
    .addTo(map);
}

// Load locations from API
async function loadLocations() {
  try {
    const response = await fetch("/api/locations");
    const locations = await response.json();

    // Clear existing markers
    clearMarkers();

    // Add markers for each location
    locations.forEach((location) => {
      addMarkerToMap(location);
    });

    // Update the locations list
    updateLocationsList(locations);
  } catch (error) {
    console.error("Error loading locations:", error);
    showAlert(persianTranslations.messages.errorLoading, "danger");
  }
}

// Add marker to map
function addMarkerToMap(location) {
  // Handle both location objects (with lat/lng) and saved locations (with latitude/longitude)
  const lat = location.lat || location.latitude;
  const lng = location.lng || location.longitude;

  // Create popup content based on whether it's a country or saved location
  let popupContent;

  if (location.color) {
    // Country popup with real-time data
    popupContent = `
            <div class="country-popup">
                <div class="popup-header">
                    <h6><strong>${location.name}</strong></h6>
                    <div class="country-flag">${getCountryFlag(
                      location.name
                    )}</div>
                </div>
                
                <!-- Real-time Country Data -->
                <div class="country-live-data">
                    <div class="live-data-grid">
                        <div class="live-data-item">
                            <div class="live-data-icon">🏛️</div>
                            <div class="live-data-content">
                                <div class="live-data-value">${
                                  location.capital || "نامشخص"
                                }</div>
                                <div class="live-data-label">پایتخت</div>
                            </div>
                        </div>
                        
                        <div class="live-data-item">
                            <div class="live-data-icon">💰</div>
                            <div class="live-data-content">
                                <div class="live-data-value">$${
                                  location.gniPerCapita || "نامشخص"
                                }</div>
                                <div class="live-data-label">GNI سرانه</div>
                            </div>
                        </div>
                        
                        <div class="live-data-item">
                            <div class="live-data-icon">📊</div>
                            <div class="live-data-content">
                                <div class="live-data-value">${
                                  location.incomeLevel || "نامشخص"
                                }</div>
                                <div class="live-data-label">سطح درآمد</div>
                            </div>
                        </div>
                        
                        <div class="live-data-item">
                            <div class="live-data-icon">🌍</div>
                            <div class="live-data-content">
                                <div class="live-data-value">${getCountryRegion(
                                  location.name
                                )}</div>
                                <div class="live-data-label">منطقه</div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Country Weather -->
                    <div class="country-weather" id="countryWeather_${location.name.replace(
                      /\s+/g,
                      "_"
                    )}">
                        <div class="weather-loading">
                            <i class="bi bi-cloud-arrow-down"></i>
                            <span>در حال بارگذاری آب و هوا...</span>
                        </div>
                    </div>
                    
                    <!-- Country News -->
                    <div class="country-news" id="countryNews_${location.name.replace(
                      /\s+/g,
                      "_"
                    )}">
                        <div class="news-loading">
                            <i class="bi bi-newspaper"></i>
                            <span>در حال بارگذاری اخبار...</span>
                        </div>
                    </div>
                </div>
                
                <div class="popup-actions">
                    <button class="btn btn-sm btn-primary" onclick="addToFavorites('${
                      location.name
                    }')">
                        <i class="bi bi-heart"></i> علاقه‌مندی
                    </button>
                    <button class="btn btn-sm btn-outline-secondary" onclick="shareCountry('${
                      location.name
                    }')">
                        <i class="bi bi-share"></i> اشتراک
                    </button>
                    <button class="btn btn-sm btn-outline-info" onclick="showCountryDetails('${
                      location.name
                    }')">
                        <i class="bi bi-info-circle"></i> جزئیات
                    </button>
                </div>
            </div>
        `;
  } else {
    // Saved location popup
    popupContent = `
            <div class="text-center persian-text">
                <h6><strong>${location.name}</strong></h6>
                <p class="mb-1"><small>${
                  location.description ||
                  persianTranslations.messages.noDescription
                }</small></p>
                <p class="mb-1"><small>${
                  persianTranslations.messages.category
                }: ${
      persianTranslations.categories[location.category] ||
      persianTranslations.messages.uncategorized
    }</small></p>
                ${
                  location._id
                    ? `<button class="btn btn-sm btn-danger mt-2" onclick="deleteLocation('${location._id}')">
                    ${persianTranslations.messages.delete}
                </button>`
                    : ""
                }
            </div>
        `;
  }

  const marker = L.marker([lat, lng]).addTo(map).bindPopup(popupContent);

  // Use different icons for countries vs saved locations
  if (location.color) {
    // Country marker
    marker.setIcon(
      L.divIcon({
        className: "country-marker",
        html: `<div style="
                background: linear-gradient(135deg, ${location.color} 0%, ${location.color}dd 100%);
                width: 16px;
                height: 16px;
                border-radius: 50%;
                border: 3px solid white;
                box-shadow: 0 4px 8px rgba(0,0,0,0.3);
                position: relative;
                animation: markerGlow 2s ease-in-out infinite alternate;
            "></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      })
    );
  }

  if (location._id) {
    // Saved location
    markers.push({ id: location._id, marker: marker });
  } else {
    // Country marker
    markers.push(marker);
  }
}

// Clear all markers from map
function clearMarkers() {
  markers.forEach((markerObj) => {
    if (markerObj.marker) {
      // Saved location marker
      map.removeLayer(markerObj.marker);
    } else {
      // Country marker
      map.removeLayer(markerObj);
    }
  });
  markers = [];
}

// Update locations list in sidebar
function updateLocationsList(locations) {
  const locationsList = document.getElementById("locationsList");

  if (locations.length === 0) {
    locationsList.innerHTML = `<p class="text-muted text-center persian-text">${persianTranslations.messages.noLocations}</p>`;
    return;
  }

  locationsList.innerHTML = locations
    .map(
      (location) => `
        <div class="card mb-2 location-card">
            <div class="card-body p-3">
                <div class="d-flex justify-content-between align-items-start">
                    <div class="persian-text">
                        <h6 class="card-title mb-1">${location.name}</h6>
                        <p class="card-text small mb-1">${
                          location.description ||
                          persianTranslations.messages.noDescription
                        }</p>
                        <span class="badge bg-secondary">${
                          persianTranslations.categories[location.category] ||
                          persianTranslations.messages.uncategorized
                        }</span>
                    </div>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteLocation('${
                      location._id
                    }')" title="${persianTranslations.messages.delete}">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
                <small class="text-muted persian-text">
                    ${location.latitude.toFixed(
                      4
                    )}, ${location.longitude.toFixed(4)}
                </small>
            </div>
        </div>
    `
    )
    .join("");
}

// Setup event listeners
function setupEventListeners() {
  // Country selection button
  document
    .getElementById("showCountrySelection")
    .addEventListener("click", function () {
      // Show a list of countries to select from
      showCountryListModal();
    });

  // Initialize export functionality
  initializeExport();
}

// Save new location
async function saveLocation() {
  const formData = {
    name: document.getElementById("locationName").value,
    description: document.getElementById("locationDescription").value,
    category: document.getElementById("locationCategory").value,
    latitude: parseFloat(document.getElementById("latitude").value),
    longitude: parseFloat(document.getElementById("longitude").value),
  };

  // Validate form
  if (!formData.name || isNaN(formData.latitude) || isNaN(formData.longitude)) {
    showAlert(persianTranslations.messages.fillRequired, "warning");
    return;
  }

  try {
    const response = await fetch("/api/locations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    if (response.ok) {
      const newLocation = await response.json();

      // Add marker to map
      addMarkerToMap(newLocation);

      // Reload locations list
      loadLocations();

      // Close modal
      const modal = bootstrap.Modal.getInstance(
        document.getElementById("addLocationModal")
      );
      modal.hide();

      // Reset form
      document.getElementById("locationForm").reset();

      showAlert(persianTranslations.messages.locationSaved, "success");
    } else {
      throw new Error("Failed to save location");
    }
  } catch (error) {
    console.error("Error saving location:", error);
    showAlert(persianTranslations.messages.errorSaving, "danger");
  }
}

// Delete location
async function deleteLocation(locationId) {
  if (!confirm(persianTranslations.messages.confirmDelete)) {
    return;
  }

  try {
    const response = await fetch(`/api/locations/${locationId}`, {
      method: "DELETE",
    });

    if (response.ok) {
      // Remove marker from map
      const markerObj = markers.find((m) => m.id === locationId);
      if (markerObj) {
        map.removeLayer(markerObj.marker);
        markers = markers.filter((m) => m.id !== locationId);
      }

      // Reload locations list
      loadLocations();

      showAlert(persianTranslations.messages.locationDeleted, "success");
    } else {
      throw new Error("Failed to delete location");
    }
  } catch (error) {
    console.error("Error deleting location:", error);
    showAlert(persianTranslations.messages.errorDeleting, "danger");
  }
}

// Show alert message
function showAlert(message, type) {
  // Remove existing alerts
  const existingAlert = document.querySelector(".alert");
  if (existingAlert) {
    existingAlert.remove();
  }

  // Create new alert
  const alertDiv = document.createElement("div");
  alertDiv.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
  alertDiv.style.cssText =
    "top: 20px; right: 20px; z-index: 9999; min-width: 300px;";
  alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

  document.body.appendChild(alertDiv);

  // Auto-remove after 3 seconds
  setTimeout(() => {
    if (alertDiv.parentNode) {
      alertDiv.remove();
    }
  }, 3000);
}

// Get user's current location (if available)
function getCurrentLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      function (position) {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        // Center map on user's location
        map.setView([lat, lng], 15);

        // Add a special marker for current location
        if (currentLocation) {
          map.removeLayer(currentLocation);
        }

        currentLocation = L.marker([lat, lng])
          .addTo(map)
          .bindPopup("Your current location")
          .openPopup();

        // Use a different icon for current location
        currentLocation.setIcon(
          L.divIcon({
            className: "current-location",
            html: '<div style="background-color: #007bff; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.3);"></div>',
            iconSize: [20, 20],
            iconAnchor: [10, 10],
          })
        );
      },
      function (error) {
        console.error("Error getting current location:", error);
        showAlert("Unable to get your current location", "warning");
      }
    );
  } else {
    showAlert("Geolocation is not supported by this browser", "warning");
  }
}

// Add country boundaries using GeoJSON with income levels
function addCountryBoundaries() {
  // Load country boundaries from a public GeoJSON source
  fetch(
    "https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson"
  )
    .then((response) => response.json())
    .then((data) => {
      L.geoJSON(data, {
        style: function (feature) {
          return getCountryStyle(feature.properties.name);
        },
        onEachFeature: function (feature, layer) {
          const countryInfo = getCountryInfo(feature.properties.name);
          layer.bindTooltip(
            `
                        <div class="country-tooltip-content persian-text">
                            <strong>${feature.properties.name}</strong><br>
                            <small>${
                              persianTranslations.messages.incomeLevel
                            }: ${
              persianTranslations.incomeLevels[countryInfo.incomeLevel] ||
              countryInfo.incomeLevel
            }</small><br>
                            <small>${
                              persianTranslations.messages.gniPerCapita
                            }: $${countryInfo.gniPerCapita}</small>
                        </div>
                    `,
            {
              permanent: false,
              direction: "top",
              className: "country-tooltip",
            }
          );
        },
      }).addTo(map);
    })
    .catch((error) => {
      console.log("Could not load country boundaries:", error);
      // Fallback: add a simple world outline
      addSimpleWorldOutline();
    });
}

// Persian translations
const persianTranslations = {
  incomeLevels: {
    "High Income": "درآمد بالا",
    "Upper-Middle Income": "درآمد متوسط بالا",
    "Lower-Middle Income": "درآمد متوسط پایین",
    "Low Income": "درآمد پایین",
    "Not Classified": "طبقه‌بندی نشده",
  },
  categories: {
    restaurant: "رستوران",
    park: "پارک",
    shopping: "خرید",
    entertainment: "سرگرمی",
    other: "سایر",
  },
  messages: {
    noLocations:
      "هنوز موقعیتی ذخیره نشده است. روی نقشه کلیک کنید تا یکی اضافه کنید!",
    locationSaved: "موقعیت با موفقیت ذخیره شد!",
    locationDeleted: "موقعیت با موفقیت حذف شد!",
    errorLoading: "خطا در بارگذاری موقعیت‌ها",
    errorSaving: "خطا در ذخیره موقعیت",
    errorDeleting: "خطا در حذف موقعیت",
    fillRequired: "لطفاً تمام فیلدهای ضروری را پر کنید",
    confirmDelete: "آیا مطمئن هستید که می‌خواهید این موقعیت را حذف کنید؟",
    noDescription: "بدون توضیحات",
    uncategorized: "دسته‌بندی نشده",
    addToLocations: "افزودن به موقعیت‌های من",
    delete: "حذف",
    capital: "پایتخت",
    incomeLevel: "سطح درآمد",
    gniPerCapita: "درآمد ناخالص ملی سرانه",
  },
};

// Country income level data (based on World Bank classifications)
const countryIncomeData = {
  // High Income Countries (> $13,936)
  "United States": {
    incomeLevel: "High Income",
    gniPerCapita: "76,370",
    color: "#08519c",
  },
  Canada: {
    incomeLevel: "High Income",
    gniPerCapita: "48,720",
    color: "#08519c",
  },
  "United Kingdom": {
    incomeLevel: "High Income",
    gniPerCapita: "45,380",
    color: "#08519c",
  },
  Germany: {
    incomeLevel: "High Income",
    gniPerCapita: "53,390",
    color: "#08519c",
  },
  France: {
    incomeLevel: "High Income",
    gniPerCapita: "43,880",
    color: "#08519c",
  },
  Japan: {
    incomeLevel: "High Income",
    gniPerCapita: "42,440",
    color: "#08519c",
  },
  Australia: {
    incomeLevel: "High Income",
    gniPerCapita: "60,430",
    color: "#08519c",
  },
  "South Korea": {
    incomeLevel: "High Income",
    gniPerCapita: "35,990",
    color: "#08519c",
  },
  Netherlands: {
    incomeLevel: "High Income",
    gniPerCapita: "57,430",
    color: "#08519c",
  },
  Switzerland: {
    incomeLevel: "High Income",
    gniPerCapita: "91,100",
    color: "#08519c",
  },
  Sweden: {
    incomeLevel: "High Income",
    gniPerCapita: "58,530",
    color: "#08519c",
  },
  Norway: {
    incomeLevel: "High Income",
    gniPerCapita: "95,510",
    color: "#08519c",
  },
  Denmark: {
    incomeLevel: "High Income",
    gniPerCapita: "68,090",
    color: "#08519c",
  },
  Finland: {
    incomeLevel: "High Income",
    gniPerCapita: "54,330",
    color: "#08519c",
  },
  Belgium: {
    incomeLevel: "High Income",
    gniPerCapita: "52,180",
    color: "#08519c",
  },
  Austria: {
    incomeLevel: "High Income",
    gniPerCapita: "53,640",
    color: "#08519c",
  },
  Italy: {
    incomeLevel: "High Income",
    gniPerCapita: "35,800",
    color: "#08519c",
  },
  Spain: {
    incomeLevel: "High Income",
    gniPerCapita: "30,330",
    color: "#08519c",
  },
  Portugal: {
    incomeLevel: "High Income",
    gniPerCapita: "25,800",
    color: "#08519c",
  },
  Greece: {
    incomeLevel: "High Income",
    gniPerCapita: "21,740",
    color: "#08519c",
  },
  Poland: {
    incomeLevel: "High Income",
    gniPerCapita: "15,840",
    color: "#08519c",
  },
  "Czech Republic": {
    incomeLevel: "High Income",
    gniPerCapita: "24,470",
    color: "#08519c",
  },
  Slovenia: {
    incomeLevel: "High Income",
    gniPerCapita: "29,540",
    color: "#08519c",
  },
  Estonia: {
    incomeLevel: "High Income",
    gniPerCapita: "27,940",
    color: "#08519c",
  },
  Lithuania: {
    incomeLevel: "High Income",
    gniPerCapita: "23,720",
    color: "#08519c",
  },
  Latvia: {
    incomeLevel: "High Income",
    gniPerCapita: "21,850",
    color: "#08519c",
  },
  Slovakia: {
    incomeLevel: "High Income",
    gniPerCapita: "21,060",
    color: "#08519c",
  },
  Hungary: {
    incomeLevel: "High Income",
    gniPerCapita: "18,700",
    color: "#08519c",
  },
  Croatia: {
    incomeLevel: "High Income",
    gniPerCapita: "17,680",
    color: "#08519c",
  },
  Romania: {
    incomeLevel: "High Income",
    gniPerCapita: "14,630",
    color: "#08519c",
  },
  Bulgaria: {
    incomeLevel: "High Income",
    gniPerCapita: "12,630",
    color: "#08519c",
  },
  Chile: {
    incomeLevel: "High Income",
    gniPerCapita: "15,360",
    color: "#08519c",
  },
  Uruguay: {
    incomeLevel: "High Income",
    gniPerCapita: "18,030",
    color: "#08519c",
  },
  "Saudi Arabia": {
    incomeLevel: "High Income",
    gniPerCapita: "27,590",
    color: "#08519c",
  },
  "United Arab Emirates": {
    incomeLevel: "High Income",
    gniPerCapita: "48,950",
    color: "#08519c",
  },
  Qatar: {
    incomeLevel: "High Income",
    gniPerCapita: "70,500",
    color: "#08519c",
  },
  Kuwait: {
    incomeLevel: "High Income",
    gniPerCapita: "39,570",
    color: "#08519c",
  },
  Bahrain: {
    incomeLevel: "High Income",
    gniPerCapita: "26,080",
    color: "#08519c",
  },
  Oman: {
    incomeLevel: "High Income",
    gniPerCapita: "19,510",
    color: "#08519c",
  },
  Israel: {
    incomeLevel: "High Income",
    gniPerCapita: "54,650",
    color: "#08519c",
  },
  Singapore: {
    incomeLevel: "High Income",
    gniPerCapita: "67,200",
    color: "#08519c",
  },
  "New Zealand": {
    incomeLevel: "High Income",
    gniPerCapita: "48,350",
    color: "#08519c",
  },
  Iceland: {
    incomeLevel: "High Income",
    gniPerCapita: "68,840",
    color: "#08519c",
  },
  Luxembourg: {
    incomeLevel: "High Income",
    gniPerCapita: "85,500",
    color: "#08519c",
  },
  Ireland: {
    incomeLevel: "High Income",
    gniPerCapita: "79,930",
    color: "#08519c",
  },
  Malta: {
    incomeLevel: "High Income",
    gniPerCapita: "33,550",
    color: "#08519c",
  },
  Cyprus: {
    incomeLevel: "High Income",
    gniPerCapita: "31,720",
    color: "#08519c",
  },

  // Upper-Middle Income Countries ($4,496 - $13,935)
  China: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "12,850",
    color: "#3182bd",
  },
  Brazil: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "8,140",
    color: "#3182bd",
  },
  Mexico: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "10,410",
    color: "#3182bd",
  },
  Argentina: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "11,620",
    color: "#3182bd",
  },
  Thailand: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "7,230",
    color: "#3182bd",
  },
  Malaysia: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "11,780",
    color: "#3182bd",
  },
  Turkey: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "10,590",
    color: "#3182bd",
  },
  Russia: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "12,750",
    color: "#3182bd",
  },
  Kazakhstan: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "9,470",
    color: "#3182bd",
  },
  "South Africa": {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "6,530",
    color: "#3182bd",
  },
  Colombia: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "6,510",
    color: "#3182bd",
  },
  Peru: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "6,770",
    color: "#3182bd",
  },
  Ecuador: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "6,310",
    color: "#3182bd",
  },
  Venezuela: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "3,540",
    color: "#3182bd",
  },
  Paraguay: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "5,920",
    color: "#3182bd",
  },
  Guyana: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "9,350",
    color: "#3182bd",
  },
  Suriname: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "5,880",
    color: "#3182bd",
  },
  Indonesia: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "4,580",
    color: "#3182bd",
  },
  Philippines: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "3,950",
    color: "#3182bd",
  },
  Vietnam: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "4,010",
    color: "#3182bd",
  },
  Mongolia: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "4,410",
    color: "#3182bd",
  },
  Azerbaijan: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "5,350",
    color: "#3182bd",
  },
  Georgia: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "5,350",
    color: "#3182bd",
  },
  Armenia: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "5,350",
    color: "#3182bd",
  },
  Albania: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "6,770",
    color: "#3182bd",
  },
  "North Macedonia": {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "6,770",
    color: "#3182bd",
  },
  Serbia: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "7,400",
    color: "#3182bd",
  },
  "Bosnia and Herzegovina": {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "7,400",
    color: "#3182bd",
  },
  Montenegro: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "9,470",
    color: "#3182bd",
  },
  Mauritius: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "12,740",
    color: "#3182bd",
  },
  Seychelles: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "14,340",
    color: "#3182bd",
  },
  Namibia: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "4,880",
    color: "#3182bd",
  },
  Botswana: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "7,350",
    color: "#3182bd",
  },
  Gabon: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "7,540",
    color: "#3182bd",
  },
  "Equatorial Guinea": {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "7,540",
    color: "#3182bd",
  },
  Libya: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "7,540",
    color: "#3182bd",
  },
  Lebanon: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "4,970",
    color: "#3182bd",
  },
  Jordan: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "4,260",
    color: "#3182bd",
  },
  Iran: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "3,980",
    color: "#3182bd",
  },
  Iraq: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "5,270",
    color: "#3182bd",
  },
  Algeria: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "3,980",
    color: "#3182bd",
  },
  Tunisia: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "3,980",
    color: "#3182bd",
  },
  Morocco: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "3,980",
    color: "#3182bd",
  },
  Egypt: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "4,100",
    color: "#3182bd",
  },
  Ukraine: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "4,270",
    color: "#3182bd",
  },
  Belarus: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "7,400",
    color: "#3182bd",
  },
  Moldova: {
    incomeLevel: "Upper-Middle Income",
    gniPerCapita: "5,350",
    color: "#3182bd",
  },

  // Lower-Middle Income Countries ($1,136 - $4,495)
  India: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "2,380",
    color: "#fdbe85",
  },
  Pakistan: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "1,580",
    color: "#fdbe85",
  },
  Bangladesh: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "2,820",
    color: "#fdbe85",
  },
  "Sri Lanka": {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "3,870",
    color: "#fdbe85",
  },
  Nepal: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "1,340",
    color: "#fdbe85",
  },
  Bhutan: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "3,040",
    color: "#fdbe85",
  },
  Myanmar: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "1,140",
    color: "#fdbe85",
  },
  Cambodia: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "1,610",
    color: "#fdbe85",
  },
  Laos: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "2,630",
    color: "#fdbe85",
  },
  Mongolia: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "4,410",
    color: "#fdbe85",
  },
  Kyrgyzstan: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "1,410",
    color: "#fdbe85",
  },
  Tajikistan: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "1,140",
    color: "#fdbe85",
  },
  Uzbekistan: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "2,190",
    color: "#fdbe85",
  },
  Turkmenistan: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "7,400",
    color: "#fdbe85",
  },
  Afghanistan: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "390",
    color: "#fdbe85",
  },
  Yemen: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "940",
    color: "#fdbe85",
  },
  Syria: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "1,140",
    color: "#fdbe85",
  },
  Palestine: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "3,040",
    color: "#fdbe85",
  },
  "Gaza Strip": {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "3,040",
    color: "#fdbe85",
  },
  "West Bank": {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "3,040",
    color: "#fdbe85",
  },
  Sudan: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "760",
    color: "#fdbe85",
  },
  "South Sudan": {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "760",
    color: "#fdbe85",
  },
  Ethiopia: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "1,020",
    color: "#fdbe85",
  },
  Kenya: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "2,170",
    color: "#fdbe85",
  },
  Tanzania: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "1,140",
    color: "#fdbe85",
  },
  Uganda: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "930",
    color: "#fdbe85",
  },
  Rwanda: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "930",
    color: "#fdbe85",
  },
  Burundi: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "220",
    color: "#fdbe85",
  },
  Somalia: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "430",
    color: "#fdbe85",
  },
  Djibouti: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "3,040",
    color: "#fdbe85",
  },
  Eritrea: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "760",
    color: "#fdbe85",
  },
  Zimbabwe: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "1,140",
    color: "#fdbe85",
  },
  Zambia: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "1,140",
    color: "#fdbe85",
  },
  Malawi: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "640",
    color: "#fdbe85",
  },
  Mozambique: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "480",
    color: "#fdbe85",
  },
  Madagascar: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "520",
    color: "#fdbe85",
  },
  Comoros: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "1,340",
    color: "#fdbe85",
  },
  Mauritania: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "1,610",
    color: "#fdbe85",
  },
  Mali: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "850",
    color: "#fdbe85",
  },
  "Burkina Faso": {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "850",
    color: "#fdbe85",
  },
  Niger: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "590",
    color: "#fdbe85",
  },
  Chad: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "690",
    color: "#fdbe85",
  },
  "Central African Republic": {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "480",
    color: "#fdbe85",
  },
  Cameroon: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "1,610",
    color: "#fdbe85",
  },
  Nigeria: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "2,100",
    color: "#fdbe85",
  },
  Ghana: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "2,350",
    color: "#fdbe85",
  },
  "Côte d'Ivoire": {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "2,620",
    color: "#fdbe85",
  },
  Senegal: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "1,610",
    color: "#fdbe85",
  },
  Gambia: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "750",
    color: "#fdbe85",
  },
  "Guinea-Bissau": {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "820",
    color: "#fdbe85",
  },
  Guinea: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "1,180",
    color: "#fdbe85",
  },
  "Sierra Leone": {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "1,620",
    color: "#fdbe85",
  },
  Liberia: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "680",
    color: "#fdbe85",
  },
  Togo: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "1,140",
    color: "#fdbe85",
  },
  Benin: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "1,340",
    color: "#fdbe85",
  },
  Congo: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "1,610",
    color: "#fdbe85",
  },
  "Democratic Republic of the Congo": {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "590",
    color: "#fdbe85",
  },
  Angola: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "2,520",
    color: "#fdbe85",
  },
  Lesotho: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "1,340",
    color: "#fdbe85",
  },
  Eswatini: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "3,840",
    color: "#fdbe85",
  },
  Bolivia: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "3,540",
    color: "#fdbe85",
  },
  Honduras: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "2,740",
    color: "#fdbe85",
  },
  Nicaragua: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "2,090",
    color: "#fdbe85",
  },
  "El Salvador": {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "4,720",
    color: "#fdbe85",
  },
  Guatemala: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "4,620",
    color: "#fdbe85",
  },
  Haiti: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "1,610",
    color: "#fdbe85",
  },
  "Dominican Republic": {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "8,520",
    color: "#fdbe85",
  },
  Jamaica: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "5,140",
    color: "#fdbe85",
  },
  Belize: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "4,620",
    color: "#fdbe85",
  },
  "Costa Rica": {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "12,670",
    color: "#fdbe85",
  },
  Panama: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "15,120",
    color: "#fdbe85",
  },
  Cuba: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "9,500",
    color: "#fdbe85",
  },
  "Trinidad and Tobago": {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "15,830",
    color: "#fdbe85",
  },
  Grenada: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "9,340",
    color: "#fdbe85",
  },
  "Saint Vincent and the Grenadines": {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "8,520",
    color: "#fdbe85",
  },
  "Saint Lucia": {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "11,160",
    color: "#fdbe85",
  },
  Dominica: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "7,400",
    color: "#fdbe85",
  },
  "Antigua and Barbuda": {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "14,090",
    color: "#fdbe85",
  },
  "Saint Kitts and Nevis": {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "19,720",
    color: "#fdbe85",
  },
  Barbados: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "14,340",
    color: "#fdbe85",
  },
  Bahamas: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "31,090",
    color: "#fdbe85",
  },
  Fiji: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "5,270",
    color: "#fdbe85",
  },
  Vanuatu: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "3,040",
    color: "#fdbe85",
  },
  "Solomon Islands": {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "2,630",
    color: "#fdbe85",
  },
  "Papua New Guinea": {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "2,630",
    color: "#fdbe85",
  },
  Kiribati: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "3,040",
    color: "#fdbe85",
  },
  Tuvalu: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "5,270",
    color: "#fdbe85",
  },
  Nauru: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "12,740",
    color: "#fdbe85",
  },
  Palau: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "12,740",
    color: "#fdbe85",
  },
  "Marshall Islands": {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "5,270",
    color: "#fdbe85",
  },
  Micronesia: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "4,100",
    color: "#fdbe85",
  },
  Samoa: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "4,100",
    color: "#fdbe85",
  },
  Tonga: {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "4,620",
    color: "#fdbe85",
  },
  "Timor-Leste": {
    incomeLevel: "Lower-Middle Income",
    gniPerCapita: "2,630",
    color: "#fdbe85",
  },

  // Low Income Countries (< $1,135)
  Niger: { incomeLevel: "Low Income", gniPerCapita: "590", color: "#d94801" },
  "Central African Republic": {
    incomeLevel: "Low Income",
    gniPerCapita: "480",
    color: "#d94801",
  },
  "Democratic Republic of the Congo": {
    incomeLevel: "Low Income",
    gniPerCapita: "590",
    color: "#d94801",
  },
  Burundi: { incomeLevel: "Low Income", gniPerCapita: "220", color: "#d94801" },
  "South Sudan": {
    incomeLevel: "Low Income",
    gniPerCapita: "760",
    color: "#d94801",
  },
  Malawi: { incomeLevel: "Low Income", gniPerCapita: "640", color: "#d94801" },
  Mozambique: {
    incomeLevel: "Low Income",
    gniPerCapita: "480",
    color: "#d94801",
  },
  Madagascar: {
    incomeLevel: "Low Income",
    gniPerCapita: "520",
    color: "#d94801",
  },
  Somalia: { incomeLevel: "Low Income", gniPerCapita: "430", color: "#d94801" },
  Afghanistan: {
    incomeLevel: "Low Income",
    gniPerCapita: "390",
    color: "#d94801",
  },
  Yemen: { incomeLevel: "Low Income", gniPerCapita: "940", color: "#d94801" },
  Syria: { incomeLevel: "Low Income", gniPerCapita: "1,140", color: "#d94801" },
  Haiti: { incomeLevel: "Low Income", gniPerCapita: "1,610", color: "#d94801" },
};

// Get country style based on income level
function getCountryStyle(countryName) {
  const countryInfo = getCountryInfo(countryName);
  return {
    color: "#666",
    weight: 1,
    fillColor: countryInfo.color,
    fillOpacity: 0.7,
  };
}

// Get country information
function getCountryInfo(countryName) {
  return (
    countryIncomeData[countryName] || {
      incomeLevel: "Not Classified",
      gniPerCapita: "N/A",
      color: "#999",
    }
  );
}

// Add income level legend
function addIncomeLegend() {
  const legend = L.control({ position: "topright" });

  legend.onAdd = function (map) {
    const div = L.DomUtil.create("div", "info legend");
    div.style.backgroundColor = "white";
    div.style.padding = "10px";
    div.style.borderRadius = "5px";
    div.style.boxShadow = "0 0 15px rgba(0,0,0,0.2)";
    div.style.fontSize = "12px";
    div.style.minWidth = "200px";

    div.innerHTML = `
            <h4 style="margin: 0 0 10px 0; font-size: 14px; color: #333;" class="persian-text">
                <i class="bi bi-globe"></i> سطوح درآمد جهانی
            </h4>
            <div style="margin-bottom: 5px;" class="persian-text">
                <span style="display: inline-block; width: 15px; height: 15px; background-color: #08519c; margin-right: 8px; border-radius: 2px;"></span>
                <strong>درآمد بالا</strong><br>
                <small style="color: #666; margin-right: 23px;">> $13,936</small>
            </div>
            <div style="margin-bottom: 5px;" class="persian-text">
                <span style="display: inline-block; width: 15px; height: 15px; background-color: #3182bd; margin-right: 8px; border-radius: 2px;"></span>
                <strong>درآمد متوسط بالا</strong><br>
                <small style="color: #666; margin-right: 23px;">$4,496 - $13,935</small>
            </div>
            <div style="margin-bottom: 5px;" class="persian-text">
                <span style="display: inline-block; width: 15px; height: 15px; background-color: #fdbe85; margin-right: 8px; border-radius: 2px;"></span>
                <strong>درآمد متوسط پایین</strong><br>
                <small style="color: #666; margin-right: 23px;">$1,136 - $4,495</small>
            </div>
            <div style="margin-bottom: 5px;" class="persian-text">
                <span style="display: inline-block; width: 15px; height: 15px; background-color: #d94801; margin-right: 8px; border-radius: 2px;"></span>
                <strong>درآمد پایین</strong><br>
                <small style="color: #666; margin-right: 23px;">< $1,135</small>
            </div>
            <div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid #eee; font-size: 10px; color: #999;" class="persian-text">
                منبع: گروه بانک جهانی
            </div>
        `;

    return div;
  };

  legend.addTo(map);
}

// Fallback function for world outline
function addSimpleWorldOutline() {
  // Simple world outline coordinates
  const worldOutline = [
    [90, -180],
    [90, 180],
    [-90, 180],
    [-90, -180],
    [90, -180],
  ];

  L.polyline(worldOutline, {
    color: "#666",
    weight: 2,
    fill: false,
  }).addTo(map);
}

// Add sample country markers
function addSampleCountries() {
  // Extended list of countries with coordinates
  const countriesWithCoords = {
    "United States": {
      lat: 39.8283,
      lng: -98.5795,
      capital: "Washington D.C.",
    },
    Canada: { lat: 56.1304, lng: -106.3468, capital: "Ottawa" },
    "United Kingdom": { lat: 55.3781, lng: -3.436, capital: "London" },
    France: { lat: 46.2276, lng: 2.2137, capital: "Paris" },
    Germany: { lat: 51.1657, lng: 10.4515, capital: "Berlin" },
    Italy: { lat: 41.8719, lng: 12.5674, capital: "Rome" },
    Spain: { lat: 40.4637, lng: -3.7492, capital: "Madrid" },
    Netherlands: { lat: 52.1326, lng: 5.2913, capital: "Amsterdam" },
    Switzerland: { lat: 46.8182, lng: 8.2275, capital: "Bern" },
    Sweden: { lat: 60.1282, lng: 18.6435, capital: "Stockholm" },
    Norway: { lat: 60.472, lng: 8.4689, capital: "Oslo" },
    Denmark: { lat: 56.2639, lng: 9.5018, capital: "Copenhagen" },
    Finland: { lat: 61.9241, lng: 25.7482, capital: "Helsinki" },
    Belgium: { lat: 50.8503, lng: 4.3517, capital: "Brussels" },
    Austria: { lat: 47.5162, lng: 14.5501, capital: "Vienna" },
    Portugal: { lat: 39.3999, lng: -8.2245, capital: "Lisbon" },
    Greece: { lat: 39.0742, lng: 21.8243, capital: "Athens" },
    Poland: { lat: 51.9194, lng: 19.1451, capital: "Warsaw" },
    "Czech Republic": { lat: 49.8175, lng: 15.473, capital: "Prague" },
    Hungary: { lat: 47.1625, lng: 19.5033, capital: "Budapest" },
    Romania: { lat: 45.9432, lng: 24.9668, capital: "Bucharest" },
    Bulgaria: { lat: 42.7339, lng: 25.4858, capital: "Sofia" },
    Croatia: { lat: 45.1, lng: 15.2, capital: "Zagreb" },
    Slovenia: { lat: 46.0569, lng: 14.5058, capital: "Ljubljana" },
    Slovakia: { lat: 48.669, lng: 19.699, capital: "Bratislava" },
    Lithuania: { lat: 55.1694, lng: 23.8813, capital: "Vilnius" },
    Latvia: { lat: 56.8796, lng: 24.6032, capital: "Riga" },
    Estonia: { lat: 58.3776, lng: 26.729, capital: "Tallinn" },
    Ireland: { lat: 53.1424, lng: -7.6921, capital: "Dublin" },
    Iceland: { lat: 64.9631, lng: -19.0208, capital: "Reykjavik" },
    Luxembourg: { lat: 49.6116, lng: 6.1319, capital: "Luxembourg" },
    Malta: { lat: 35.9375, lng: 14.3754, capital: "Valletta" },
    Cyprus: { lat: 35.1264, lng: 33.4299, capital: "Nicosia" },
    Japan: { lat: 36.2048, lng: 138.2529, capital: "Tokyo" },
    "South Korea": { lat: 35.9078, lng: 127.7669, capital: "Seoul" },
    Australia: { lat: -25.2744, lng: 133.7751, capital: "Canberra" },
    "New Zealand": { lat: -40.9006, lng: 174.886, capital: "Wellington" },
    China: { lat: 35.8617, lng: 104.1954, capital: "Beijing" },
    India: { lat: 20.5937, lng: 78.9629, capital: "New Delhi" },
    Pakistan: { lat: 30.3753, lng: 69.3451, capital: "Islamabad" },
    Bangladesh: { lat: 23.685, lng: 90.3563, capital: "Dhaka" },
    "Sri Lanka": { lat: 7.8731, lng: 80.7718, capital: "Colombo" },
    Nepal: { lat: 28.3949, lng: 84.124, capital: "Kathmandu" },
    Bhutan: { lat: 27.5142, lng: 90.4336, capital: "Thimphu" },
    Myanmar: { lat: 21.9162, lng: 95.956, capital: "Naypyidaw" },
    Cambodia: { lat: 12.5657, lng: 104.991, capital: "Phnom Penh" },
    Laos: { lat: 19.8563, lng: 102.4955, capital: "Vientiane" },
    Vietnam: { lat: 14.0583, lng: 108.2772, capital: "Hanoi" },
    Thailand: { lat: 15.87, lng: 100.9925, capital: "Bangkok" },
    Malaysia: { lat: 4.2105, lng: 108.9758, capital: "Kuala Lumpur" },
    Singapore: { lat: 1.3521, lng: 103.8198, capital: "Singapore" },
    Indonesia: { lat: -0.7893, lng: 113.9213, capital: "Jakarta" },
    Philippines: { lat: 12.8797, lng: 121.774, capital: "Manila" },
    Mongolia: { lat: 46.8625, lng: 103.8467, capital: "Ulaanbaatar" },
    Kazakhstan: { lat: 48.0196, lng: 66.9237, capital: "Nur-Sultan" },
    Uzbekistan: { lat: 41.2995, lng: 69.2401, capital: "Tashkent" },
    Kyrgyzstan: { lat: 41.2044, lng: 74.7661, capital: "Bishkek" },
    Tajikistan: { lat: 38.5358, lng: 68.7791, capital: "Dushanbe" },
    Turkmenistan: { lat: 38.9697, lng: 59.5563, capital: "Ashgabat" },
    Azerbaijan: { lat: 40.1431, lng: 47.5769, capital: "Baku" },
    Georgia: { lat: 42.3154, lng: 43.3569, capital: "Tbilisi" },
    Armenia: { lat: 40.0691, lng: 45.0382, capital: "Yerevan" },
    Iran: { lat: 32.4279, lng: 53.688, capital: "Tehran" },
    Iraq: { lat: 33.2232, lng: 43.6793, capital: "Baghdad" },
    "Saudi Arabia": { lat: 23.8859, lng: 45.0792, capital: "Riyadh" },
    Yemen: { lat: 15.5527, lng: 48.5164, capital: "Sana'a" },
    Oman: { lat: 21.4735, lng: 55.9754, capital: "Muscat" },
    "United Arab Emirates": { lat: 24.0, lng: 54.0, capital: "Abu Dhabi" },
    Qatar: { lat: 25.3548, lng: 51.1839, capital: "Doha" },
    Kuwait: { lat: 29.3117, lng: 47.4818, capital: "Kuwait City" },
    Bahrain: { lat: 26.0667, lng: 50.5577, capital: "Manama" },
    Jordan: { lat: 30.5852, lng: 36.2384, capital: "Amman" },
    Lebanon: { lat: 33.8547, lng: 35.8623, capital: "Beirut" },
    Syria: { lat: 34.8021, lng: 38.9968, capital: "Damascus" },
    Israel: { lat: 31.0461, lng: 34.8516, capital: "Jerusalem" },
    Brazil: { lat: -14.235, lng: -51.9253, capital: "Brasília" },
    Argentina: { lat: -38.4161, lng: -63.6167, capital: "Buenos Aires" },
    Chile: { lat: -35.6751, lng: -71.543, capital: "Santiago" },
    Colombia: { lat: 4.5709, lng: -74.2973, capital: "Bogotá" },
    Peru: { lat: -9.19, lng: -75.0152, capital: "Lima" },
    Venezuela: { lat: 6.4238, lng: -66.5897, capital: "Caracas" },
    Ecuador: { lat: -1.8312, lng: -78.1834, capital: "Quito" },
    Bolivia: { lat: -16.2902, lng: -63.5887, capital: "La Paz" },
    Paraguay: { lat: -23.4425, lng: -58.4438, capital: "Asunción" },
    Uruguay: { lat: -32.5228, lng: -55.7658, capital: "Montevideo" },
    Guyana: { lat: 4.8604, lng: -58.9302, capital: "Georgetown" },
    Suriname: { lat: 3.9193, lng: -56.0278, capital: "Paramaribo" },
    Mexico: { lat: 23.6345, lng: -102.5528, capital: "Mexico City" },
    Honduras: { lat: 15.1999, lng: -86.2419, capital: "Tegucigalpa" },
    Nicaragua: { lat: 12.8654, lng: -85.2072, capital: "Managua" },
    "El Salvador": { lat: 13.7942, lng: -88.8965, capital: "San Salvador" },
    Guatemala: { lat: 15.7835, lng: -90.2308, capital: "Guatemala City" },
    Belize: { lat: 17.1899, lng: -88.4976, capital: "Belmopan" },
    "Costa Rica": { lat: 9.9281, lng: -84.0907, capital: "San José" },
    Panama: { lat: 8.538, lng: -80.7821, capital: "Panama City" },
    Cuba: { lat: 21.5218, lng: -77.7812, capital: "Havana" },
    Haiti: { lat: 18.9712, lng: -72.2852, capital: "Port-au-Prince" },
    "Dominican Republic": {
      lat: 18.4861,
      lng: -69.9312,
      capital: "Santo Domingo",
    },
    Jamaica: { lat: 18.1096, lng: -77.2975, capital: "Kingston" },
    "Trinidad and Tobago": {
      lat: 10.6598,
      lng: -61.519,
      capital: "Port of Spain",
    },
    Grenada: { lat: 12.1165, lng: -61.679, capital: "Saint George's" },
    "Saint Vincent and the Grenadines": {
      lat: 12.9843,
      lng: -61.2872,
      capital: "Kingstown",
    },
    "Saint Lucia": { lat: 13.9094, lng: -60.9789, capital: "Castries" },
    Dominica: { lat: 15.415, lng: -61.371, capital: "Roseau" },
    "Antigua and Barbuda": {
      lat: 17.0608,
      lng: -61.7964,
      capital: "Saint John's",
    },
    "Saint Kitts and Nevis": {
      lat: 17.3578,
      lng: -62.783,
      capital: "Basseterre",
    },
    Barbados: { lat: 13.1939, lng: -59.5432, capital: "Bridgetown" },
    Bahamas: { lat: 25.0343, lng: -77.3963, capital: "Nassau" },
    "South Africa": { lat: -30.5595, lng: 22.9375, capital: "Pretoria" },
    Egypt: { lat: 26.8206, lng: 30.8025, capital: "Cairo" },
    Nigeria: { lat: 9.082, lng: 8.6753, capital: "Abuja" },
    Kenya: { lat: -0.0236, lng: 37.9062, capital: "Nairobi" },
    Ethiopia: { lat: 9.145, lng: 40.4897, capital: "Addis Ababa" },
    Tanzania: { lat: -6.369, lng: 34.8888, capital: "Dodoma" },
    Uganda: { lat: 1.3733, lng: 32.2903, capital: "Kampala" },
    Ghana: { lat: 7.9465, lng: -1.0232, capital: "Accra" },
    Morocco: { lat: 31.7917, lng: -7.0926, capital: "Rabat" },
    Algeria: { lat: 28.0339, lng: 1.6596, capital: "Algiers" },
    Tunisia: { lat: 33.8869, lng: 9.5375, capital: "Tunis" },
    Libya: { lat: 26.3351, lng: 17.2283, capital: "Tripoli" },
    Sudan: { lat: 12.8628, lng: 30.2176, capital: "Khartoum" },
    "South Sudan": { lat: 6.877, lng: 31.307, capital: "Juba" },
    Somalia: { lat: 5.1521, lng: 46.1996, capital: "Mogadishu" },
    Djibouti: { lat: 11.8251, lng: 42.5903, capital: "Djibouti" },
    Eritrea: { lat: 15.1794, lng: 39.7823, capital: "Asmara" },
    Chad: { lat: 15.4542, lng: 18.7322, capital: "N'Djamena" },
    Niger: { lat: 17.6078, lng: 8.0817, capital: "Niamey" },
    Mali: { lat: 17.5707, lng: -3.9962, capital: "Bamako" },
    "Burkina Faso": { lat: 12.2383, lng: -1.5616, capital: "Ouagadougou" },
    Senegal: { lat: 14.4974, lng: -14.4524, capital: "Dakar" },
    Gambia: { lat: 13.4432, lng: -15.3101, capital: "Banjul" },
    "Guinea-Bissau": { lat: 11.8037, lng: -15.1804, capital: "Bissau" },
    Guinea: { lat: 9.9456, lng: -9.6966, capital: "Conakry" },
    "Sierra Leone": { lat: 8.4606, lng: -11.7799, capital: "Freetown" },
    Liberia: { lat: 6.4281, lng: -9.4295, capital: "Monrovia" },
    "Côte d'Ivoire": { lat: 7.54, lng: -5.5471, capital: "Yamoussoukro" },
    Togo: { lat: 8.6195, lng: 0.8248, capital: "Lomé" },
    Benin: { lat: 9.3077, lng: 2.3158, capital: "Porto-Novo" },
    Cameroon: { lat: 7.3697, lng: 12.3547, capital: "Yaoundé" },
    "Central African Republic": {
      lat: 6.6111,
      lng: 20.9394,
      capital: "Bangui",
    },
    "Democratic Republic of the Congo": {
      lat: -4.0383,
      lng: 21.7587,
      capital: "Kinshasa",
    },
    Congo: { lat: -0.228, lng: 15.8277, capital: "Brazzaville" },
    Gabon: { lat: -0.8037, lng: 11.6094, capital: "Libreville" },
    "Equatorial Guinea": { lat: 1.6508, lng: 10.2679, capital: "Malabo" },
    Angola: { lat: -11.2027, lng: 17.8739, capital: "Luanda" },
    Zambia: { lat: -13.1339, lng: 27.8493, capital: "Lusaka" },
    Zimbabwe: { lat: -19.0154, lng: 29.1549, capital: "Harare" },
    Malawi: { lat: -13.2543, lng: 34.3015, capital: "Lilongwe" },
    Mozambique: { lat: -18.6657, lng: 35.5296, capital: "Maputo" },
    Madagascar: { lat: -18.7669, lng: 46.8691, capital: "Antananarivo" },
    Comoros: { lat: -11.6455, lng: 43.3333, capital: "Moroni" },
    Mauritius: { lat: -20.3484, lng: 57.5522, capital: "Port Louis" },
    Seychelles: { lat: -4.6796, lng: 55.492, capital: "Victoria" },
    Namibia: { lat: -22.9576, lng: 18.4904, capital: "Windhoek" },
    Botswana: { lat: -22.3285, lng: 24.6849, capital: "Gaborone" },
    Lesotho: { lat: -29.6099, lng: 28.2336, capital: "Maseru" },
    Eswatini: { lat: -26.5225, lng: 31.4659, capital: "Mbabane" },
    Mauritania: { lat: 21.0079, lng: -10.9408, capital: "Nouakchott" },
    Burundi: { lat: -3.3731, lng: 29.9189, capital: "Gitega" },
    Rwanda: { lat: -1.9403, lng: 29.8739, capital: "Kigali" },
    Fiji: { lat: -17.7134, lng: 178.065, capital: "Suva" },
    Vanuatu: { lat: -15.3767, lng: 166.9592, capital: "Port Vila" },
    "Solomon Islands": { lat: -9.6457, lng: 160.1562, capital: "Honiara" },
    "Papua New Guinea": { lat: -6.315, lng: 143.9555, capital: "Port Moresby" },
    Kiribati: { lat: -3.3704, lng: -168.734, capital: "South Tarawa" },
    Tuvalu: { lat: -7.1095, lng: 177.6493, capital: "Funafuti" },
    Nauru: { lat: -0.5228, lng: 166.9315, capital: "Yaren" },
    Palau: { lat: 7.515, lng: 134.5825, capital: "Ngerulmud" },
    "Marshall Islands": { lat: 7.1315, lng: 171.1845, capital: "Majuro" },
    Micronesia: { lat: 7.4256, lng: 150.5508, capital: "Palikir" },
    Samoa: { lat: -13.759, lng: -172.1046, capital: "Apia" },
    Tonga: { lat: -21.139, lng: -175.2022, capital: "Nuku'alofa" },
    "Timor-Leste": { lat: -8.8742, lng: 125.7275, capital: "Dili" },
  };

  // Populate allCountries array with data from countryIncomeData
  allCountries = Object.keys(countryIncomeData).map((countryName) => {
    const countryInfo = countryIncomeData[countryName];
    const countryCoords = countriesWithCoords[countryName];
    return {
      name: countryName,
      lat: countryCoords ? countryCoords.lat : 0,
      lng: countryCoords ? countryCoords.lng : 0,
      capital: countryCoords ? countryCoords.capital : "",
      incomeLevel: countryInfo.incomeLevel,
      gniPerCapita: countryInfo.gniPerCapita,
      color: countryInfo.color,
    };
  });

  console.log("Loaded countries:", allCountries.length);
  console.log("Sample countries:", allCountries.slice(0, 5));

  // Initialize filtered countries
  filteredCountries = [...allCountries];

  // Add markers for all countries
  allCountries.forEach((country) => {
    if (country.lat && country.lng) {
      addMarkerToMap(country);
    }
  });

  // Update statistics
  updateStatistics();
}

// Function to add a country as a location
function addCountryAsLocation(countryName, lat, lng) {
  // Fill the form with country data
  document.getElementById("locationName").value = countryName;
  document.getElementById(
    "locationDescription"
  ).value = `شهر پایتخت و جاذبه‌های اصلی`;
  document.getElementById("locationCategory").value = "other";
  document.getElementById("latitude").value = lat.toFixed(6);
  document.getElementById("longitude").value = lng.toFixed(6);

  // Show the modal
  const modal = new bootstrap.Modal(
    document.getElementById("addLocationModal")
  );
  modal.show();
}

// Initialize search and filter functionality
function initializeSearchAndFilters() {
  const searchInput = document.getElementById("searchInput");
  const incomeFilter = document.getElementById("incomeFilter");
  const regionFilter = document.getElementById("regionFilter");
  const clearFiltersBtn = document.getElementById("clearFilters");

  // Search functionality
  searchInput.addEventListener("input", function () {
    filterCountries();
  });

  // Filter functionality
  incomeFilter.addEventListener("change", filterCountries);
  regionFilter.addEventListener("change", filterCountries);

  // Clear filters
  clearFiltersBtn.addEventListener("click", function () {
    searchInput.value = "";
    incomeFilter.value = "";
    regionFilter.value = "";
    filterCountries();
  });
}

// Initialize theme functionality
function initializeTheme() {
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("mapTheme") || "light";

  setTheme(savedTheme);

  themeToggle.addEventListener("click", function () {
    currentTheme = currentTheme === "light" ? "dark" : "light";
    setTheme(currentTheme);
    localStorage.setItem("mapTheme", currentTheme);
  });
}

// Set theme
function setTheme(theme) {
  currentTheme = theme;
  document.documentElement.setAttribute("data-theme", theme);

  const themeToggle = document.getElementById("themeToggle");
  if (theme === "dark") {
    themeToggle.innerHTML = '<i class="bi bi-sun"></i>';
    themeToggle.title = "تم روشن";
  } else {
    themeToggle.innerHTML = '<i class="bi bi-moon"></i>';
    themeToggle.title = "تم تیره";
  }

  // Update chart themes
  updateChartThemes();
}

// Initialize statistics
function initializeStatistics() {
  console.log("Initializing statistics...");

  // Test if Chart.js is loaded
  if (typeof Chart === "undefined") {
    console.error("Chart.js is not loaded!");
    return;
  }

  console.log("Chart.js is loaded successfully");

  // Wait a bit for DOM to be ready
  setTimeout(() => {
    // Create a simple test chart first
    const testCtx = document.getElementById("incomeChart");
    if (!testCtx) {
      console.error("Income chart canvas not found!");
      return;
    }

    console.log("Creating income chart...");

    // Simple test chart
    incomeChart = new Chart(testCtx, {
      type: "doughnut",
      data: {
        labels: [
          "درآمد بالا",
          "درآمد متوسط بالا",
          "درآمد متوسط پایین",
          "درآمد پایین",
        ],
        datasets: [
          {
            data: [25, 30, 20, 25],
            backgroundColor: ["#08519c", "#3182bd", "#fdbe85", "#d94801"],
            borderWidth: 2,
            borderColor: "#ffffff",
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              font: {
                family: "Tahoma, Arial, sans-serif",
                size: 10,
              },
              color: "#333",
            },
          },
          title: {
            display: true,
            text: "توزیع سطوح درآمد",
            color: "#333",
            font: {
              family: "Tahoma, Arial, sans-serif",
              size: 14,
              weight: "bold",
            },
          },
        },
      },
    });

    console.log("Income chart created successfully");

    // Create region chart
    const regionCtx = document.getElementById("regionChart");
    if (regionCtx) {
      console.log("Creating region chart...");
      regionChart = new Chart(regionCtx, {
        type: "bar",
        data: {
          labels: ["آسیا", "اروپا", "آفریقا", "آمریکا", "اقیانوسیه"],
          datasets: [
            {
              label: "تعداد کشورها",
              data: [20, 15, 25, 18, 12],
              backgroundColor: [
                "#1f77b4",
                "#ff7f0e",
                "#2ca02c",
                "#d62728",
                "#9467bd",
              ],
              borderColor: "#e2e8f0",
              borderWidth: 1,
              borderRadius: 6,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: {
              beginAtZero: true,
              grid: {
                color: "#e2e8f0",
              },
              ticks: {
                color: "#333",
                font: {
                  family: "Tahoma, Arial, sans-serif",
                  size: 10,
                },
              },
            },
            x: {
              grid: {
                color: "#e2e8f0",
              },
              ticks: {
                color: "#333",
                font: {
                  family: "Tahoma, Arial, sans-serif",
                  size: 10,
                },
              },
            },
          },
          plugins: {
            legend: {
              position: "bottom",
              labels: {
                font: {
                  family: "Tahoma, Arial, sans-serif",
                  size: 10,
                },
                color: "#333",
              },
            },
            title: {
              display: true,
              text: "توزیع منطقه‌ای",
              color: "#333",
              font: {
                family: "Tahoma, Arial, sans-serif",
                size: 14,
                weight: "bold",
              },
            },
          },
        },
      });
      console.log("Region chart created successfully");
    }

    // Create GNI chart
    const gniCtx = document.getElementById("gniChart");
    if (gniCtx) {
      console.log("Creating GNI chart...");
      gniChart = new Chart(gniCtx, {
        type: "line",
        data: {
          labels: ["0-5K", "5K-10K", "10K-20K", "20K-50K", "50K+"],
          datasets: [
            {
              label: "تعداد کشورها",
              data: [15, 25, 30, 20, 10],
              borderColor: "#08519c",
              backgroundColor: "rgba(8, 81, 156, 0.1)",
              borderWidth: 3,
              fill: true,
              tension: 0.4,
              pointBackgroundColor: "#08519c",
              pointBorderColor: "#ffffff",
              pointBorderWidth: 2,
              pointRadius: 6,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: {
              beginAtZero: true,
              grid: {
                color: "#e2e8f0",
              },
              ticks: {
                color: "#333",
                font: {
                  family: "Tahoma, Arial, sans-serif",
                  size: 10,
                },
              },
            },
            x: {
              grid: {
                color: "#e2e8f0",
              },
              ticks: {
                color: "#333",
                font: {
                  family: "Tahoma, Arial, sans-serif",
                  size: 10,
                },
              },
            },
          },
          plugins: {
            legend: {
              position: "bottom",
              labels: {
                font: {
                  family: "Tahoma, Arial, sans-serif",
                  size: 10,
                },
                color: "#333",
              },
            },
            title: {
              display: true,
              text: "توزیع GNI سرانه",
              color: "#333",
              font: {
                family: "Tahoma, Arial, sans-serif",
                size: 14,
                weight: "bold",
              },
            },
          },
        },
      });
      console.log("GNI chart created successfully");
    }

    // Store chart configurations
    chartConfigs = {
      income: incomeChart,
      region: regionChart,
      gni: gniChart,
    };

    // Initialize chart controls
    initializeChartControls();

    console.log("All charts initialized successfully");

    // Update with real data after a delay
    setTimeout(() => {
      updateStatistics();
      updateAdvancedCharts(); // Initialize advanced charts with real data
    }, 1000);
  }, 200);
}

// Filter countries based on search and filters
function filterCountries() {
  const searchTerm = document.getElementById("searchInput").value.toLowerCase();
  const incomeFilter = document.getElementById("incomeFilter").value;
  const regionFilter = document.getElementById("regionFilter").value;

  filteredCountries = allCountries.filter((country) => {
    const matchesSearch = country.name.toLowerCase().includes(searchTerm);
    const matchesIncome = !incomeFilter || country.incomeLevel === incomeFilter;
    const matchesRegion =
      !regionFilter || getCountryRegion(country.name) === regionFilter;

    return matchesSearch && matchesIncome && matchesRegion;
  });

  updateMapMarkers();
  updateStatistics();
  updateAdvancedCharts(); // Update advanced charts when filtering
  updateRealTimeDataOnFilter(); // Update real-time data when filtering
}

// Get country region
function getCountryRegion(countryName) {
  const regionMap = {
    // Asia
    China: "Asia",
    Japan: "Asia",
    India: "Asia",
    "South Korea": "Asia",
    Indonesia: "Asia",
    Thailand: "Asia",
    Vietnam: "Asia",
    Malaysia: "Asia",
    Philippines: "Asia",
    Singapore: "Asia",
    Pakistan: "Asia",
    Bangladesh: "Asia",
    "Sri Lanka": "Asia",
    Myanmar: "Asia",
    Cambodia: "Asia",
    Laos: "Asia",
    Mongolia: "Asia",
    Nepal: "Asia",
    Bhutan: "Asia",
    Afghanistan: "Asia",
    Kazakhstan: "Asia",
    Uzbekistan: "Asia",
    Kyrgyzstan: "Asia",
    Tajikistan: "Asia",
    Turkmenistan: "Asia",
    Azerbaijan: "Asia",
    Georgia: "Asia",
    Armenia: "Asia",
    Iran: "Asia",
    Iraq: "Asia",
    "Saudi Arabia": "Asia",
    Yemen: "Asia",
    Oman: "Asia",
    "United Arab Emirates": "Asia",
    Qatar: "Asia",
    Kuwait: "Asia",
    Bahrain: "Asia",
    Jordan: "Asia",
    Lebanon: "Asia",
    Syria: "Asia",
    Israel: "Asia",
    Palestine: "Asia",
    "Timor-Leste": "Asia",

    // Europe
    "United Kingdom": "Europe",
    Germany: "Europe",
    France: "Europe",
    Italy: "Europe",
    Spain: "Europe",
    Netherlands: "Europe",
    Switzerland: "Europe",
    Sweden: "Europe",
    Norway: "Europe",
    Denmark: "Europe",
    Finland: "Europe",
    Belgium: "Europe",
    Austria: "Europe",
    Portugal: "Europe",
    Greece: "Europe",
    Poland: "Europe",
    "Czech Republic": "Europe",
    Hungary: "Europe",
    Romania: "Europe",
    Bulgaria: "Europe",
    Croatia: "Europe",
    Slovenia: "Europe",
    Slovakia: "Europe",
    Lithuania: "Europe",
    Latvia: "Europe",
    Estonia: "Europe",
    Ireland: "Europe",
    Iceland: "Europe",
    Luxembourg: "Europe",
    Malta: "Europe",
    Cyprus: "Europe",
    Albania: "Europe",
    "North Macedonia": "Europe",
    Serbia: "Europe",
    "Bosnia and Herzegovina": "Europe",
    Montenegro: "Europe",
    Moldova: "Europe",
    Ukraine: "Europe",
    Belarus: "Europe",
    Russia: "Europe",

    // Africa
    "South Africa": "Africa",
    Egypt: "Africa",
    Nigeria: "Africa",
    Kenya: "Africa",
    Ethiopia: "Africa",
    Tanzania: "Africa",
    Uganda: "Africa",
    Ghana: "Africa",
    Morocco: "Africa",
    Algeria: "Africa",
    Tunisia: "Africa",
    Libya: "Africa",
    Sudan: "Africa",
    "South Sudan": "Africa",
    Somalia: "Africa",
    Djibouti: "Africa",
    Eritrea: "Africa",
    Chad: "Africa",
    Niger: "Africa",
    Mali: "Africa",
    "Burkina Faso": "Africa",
    Senegal: "Africa",
    Gambia: "Africa",
    "Guinea-Bissau": "Africa",
    Guinea: "Africa",
    "Sierra Leone": "Africa",
    Liberia: "Africa",
    "Côte d'Ivoire": "Africa",
    Togo: "Africa",
    Benin: "Africa",
    Cameroon: "Africa",
    "Central African Republic": "Africa",
    "Democratic Republic of the Congo": "Africa",
    Congo: "Africa",
    Gabon: "Africa",
    "Equatorial Guinea": "Africa",
    Angola: "Africa",
    Zambia: "Africa",
    Zimbabwe: "Africa",
    Malawi: "Africa",
    Mozambique: "Africa",
    Madagascar: "Africa",
    Comoros: "Africa",
    Mauritius: "Africa",
    Seychelles: "Africa",
    Namibia: "Africa",
    Botswana: "Africa",
    Lesotho: "Africa",
    Eswatini: "Africa",
    Mauritania: "Africa",
    Burundi: "Africa",
    Rwanda: "Africa",

    // Americas
    "United States": "Americas",
    Canada: "Americas",
    Mexico: "Americas",
    Brazil: "Americas",
    Argentina: "Americas",
    Chile: "Americas",
    Colombia: "Americas",
    Peru: "Americas",
    Venezuela: "Americas",
    Ecuador: "Americas",
    Bolivia: "Americas",
    Paraguay: "Americas",
    Uruguay: "Americas",
    Guyana: "Americas",
    Suriname: "Americas",
    Honduras: "Americas",
    Nicaragua: "Americas",
    "El Salvador": "Americas",
    Guatemala: "Americas",
    Belize: "Americas",
    "Costa Rica": "Americas",
    Panama: "Americas",
    Cuba: "Americas",
    Haiti: "Americas",
    "Dominican Republic": "Americas",
    Jamaica: "Americas",
    "Trinidad and Tobago": "Americas",
    Grenada: "Americas",
    "Saint Vincent and the Grenadines": "Americas",
    "Saint Lucia": "Americas",
    Dominica: "Americas",
    "Antigua and Barbuda": "Americas",
    "Saint Kitts and Nevis": "Americas",
    Barbados: "Americas",
    Bahamas: "Americas",

    // Oceania
    Australia: "Oceania",
    "New Zealand": "Oceania",
    Fiji: "Oceania",
    Vanuatu: "Oceania",
    "Solomon Islands": "Oceania",
    "Papua New Guinea": "Oceania",
    Kiribati: "Oceania",
    Tuvalu: "Oceania",
    Nauru: "Oceania",
    Palau: "Oceania",
    "Marshall Islands": "Oceania",
    Micronesia: "Oceania",
    Samoa: "Oceania",
    Tonga: "Oceania",
  };

  return regionMap[countryName] || "Other";
}

// Update map markers based on filtered countries
function updateMapMarkers() {
  // Clear existing markers
  clearMarkers();

  // Add markers for filtered countries
  filteredCountries.forEach((country) => {
    if (country.lat && country.lng) {
      addMarkerToMap(country);
    }
  });
}

// Update statistics
function updateStatistics() {
  console.log("Updating statistics...");
  console.log("Filtered countries:", filteredCountries.length);
  console.log("All countries:", allCountries.length);

  const totalCountries = filteredCountries.length;
  const myLocations = markers.filter((m) => m.id).length; // Only saved locations

  document.getElementById("totalCountries").textContent = totalCountries;
  document.getElementById("myLocations").textContent = myLocations;

  // Update Income Distribution Chart
  const incomeData = {
    "High Income": 0,
    "Upper-Middle Income": 0,
    "Lower-Middle Income": 0,
    "Low Income": 0,
  };

  // Update Regional Distribution
  const regionData = {
    Asia: 0,
    Europe: 0,
    Africa: 0,
    Americas: 0,
    Oceania: 0,
  };

  // Update GNI Distribution
  const gniRanges = {
    "0-5K": 0,
    "5K-10K": 0,
    "10K-20K": 0,
    "20K-50K": 0,
    "50K+": 0,
  };

  filteredCountries.forEach((country) => {
    // Count income levels
    if (incomeData.hasOwnProperty(country.incomeLevel)) {
      incomeData[country.incomeLevel]++;
    }

    // Count regions
    const region = getCountryRegion(country.name);
    if (regionData.hasOwnProperty(region)) {
      regionData[region]++;
    }

    // Count GNI ranges
    const gni = parseInt(country.gniPerCapita.replace(/,/g, ""));
    if (gni < 5000) gniRanges["0-5K"]++;
    else if (gni < 10000) gniRanges["5K-10K"]++;
    else if (gni < 20000) gniRanges["10K-20K"]++;
    else if (gni < 50000) gniRanges["20K-50K"]++;
    else gniRanges["50K+"]++;
  });

  console.log("Income data:", incomeData);
  console.log("Region data:", regionData);
  console.log("GNI ranges:", gniRanges);

  // Update Income Chart
  if (incomeChart) {
    incomeChart.data.datasets[0].data = [
      incomeData["High Income"],
      incomeData["Upper-Middle Income"],
      incomeData["Lower-Middle Income"],
      incomeData["Low Income"],
    ];
    incomeChart.update("none"); // Update without animation for better performance
    console.log("Income chart updated");
  }

  // Update Region Chart
  if (regionChart) {
    regionChart.data.datasets[0].data = [
      regionData["Asia"],
      regionData["Europe"],
      regionData["Africa"],
      regionData["Americas"],
      regionData["Oceania"],
    ];
    regionChart.update("none");
    console.log("Region chart updated");
  }

  // Update GNI Chart
  if (gniChart) {
    gniChart.data.datasets[0].data = [
      gniRanges["0-5K"],
      gniRanges["5K-10K"],
      gniRanges["10K-20K"],
      gniRanges["20K-50K"],
      gniRanges["50K+"],
    ];
    gniChart.update("none");
    console.log("GNI chart updated");
  }

  // Add animation after data update
  setTimeout(() => {
    if (incomeChart) incomeChart.update();
    if (regionChart) regionChart.update();
    if (gniChart) gniChart.update();
    console.log("Charts animated");
  }, 100);

  // Update advanced charts
  updateAdvancedCharts();
}

// Export functionality
function initializeExport() {
  const exportBtn = document.getElementById("exportBtn");
  exportBtn.addEventListener("click", exportData);
}

// Export data to CSV
function exportData() {
  const data = [
    [
      "نام کشور",
      "سطح درآمد",
      "درآمد ناخالص ملی سرانه",
      "منطقه",
      "عرض جغرافیایی",
      "طول جغرافیایی",
    ],
  ];

  filteredCountries.forEach((country) => {
    data.push([
      country.name,
      persianTranslations.incomeLevels[country.incomeLevel] ||
        country.incomeLevel,
      `$${country.gniPerCapita}`,
      getCountryRegion(country.name),
      country.lat || "",
      country.lng || "",
    ]);
  });

  const csvContent = data.map((row) => row.join(",")).join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `کشورهای جهان_${new Date().toLocaleDateString("fa-IR")}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

// Add a button to get current location (optional feature)
// You can add this to the HTML if you want users to be able to center on their location
// document.addEventListener('DOMContentLoaded', function() {
//     const currentLocationBtn = document.createElement('button');
//     const currentLocationBtn = document.createElement('button');
//     currentLocationBtn.className = 'btn btn-outline-primary position-fixed';
//     currentLocationBtn.style.cssText = 'bottom: 20px; left: 20px; z-index: 1000;';
//     currentLocationBtn.innerHTML = '<i class="bi bi-geo-alt"></i> My Location';
//     currentLocationBtn.onclick = getCurrentLocation;
//     document.body.appendChild(currentLocationBtn);
// });

// Initialize chart controls
function initializeChartControls() {
  // Export charts functionality
  document
    .getElementById("exportCharts")
    .addEventListener("click", exportCharts);

  // Fullscreen charts functionality
  document
    .getElementById("fullscreenCharts")
    .addEventListener("click", toggleFullscreenCharts);

  // Chart tab switching with animations
  const chartTabs = document.querySelectorAll("#chartTabs .nav-link");
  chartTabs.forEach((tab) => {
    tab.addEventListener("click", function () {
      // Add loading animation
      const targetId = this.getAttribute("data-bs-target").substring(1);
      const targetPane = document.getElementById(targetId);
      targetPane.style.opacity = "0.5";

      setTimeout(() => {
        targetPane.style.opacity = "1";
        // Trigger chart resize for better rendering
        const chartId = targetId + "Chart";
        const chart = chartConfigs[targetId.replace("Chart", "")];
        if (chart) {
          chart.resize();
        }
      }, 200);
    });
  });
}

// Export charts as images
function exportCharts() {
  const activeTab = document.querySelector("#chartTabs .nav-link.active");
  const chartType = activeTab.getAttribute("data-bs-target").substring(1);
  const chart = chartConfigs[chartType];

  if (chart) {
    const canvas = chart.canvas;
    const link = document.createElement("a");
    link.download = `نمودار_${chartType}_${new Date().toLocaleDateString(
      "fa-IR"
    )}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }
}

// Toggle fullscreen charts
function toggleFullscreenCharts() {
  const chartContainer = document.querySelector(".card-body");
  const isFullscreen = document.fullscreenElement;

  if (!isFullscreen) {
    chartContainer.requestFullscreen().then(() => {
      // Resize charts for fullscreen
      Object.values(chartConfigs).forEach((chart) => {
        if (chart) chart.resize();
      });
    });
  } else {
    document.exitFullscreen().then(() => {
      // Resize charts back to normal
      Object.values(chartConfigs).forEach((chart) => {
        if (chart) chart.resize();
      });
    });
  }
}

// Update chart themes when theme changes
function updateChartThemes() {
  const textColor = currentTheme === "dark" ? "#f1f5f9" : "#333";
  const gridColor = currentTheme === "dark" ? "#334155" : "#e2e8f0";
  const borderColor = currentTheme === "dark" ? "#475569" : "#e2e8f0";

  Object.values(chartConfigs).forEach((chart) => {
    if (chart) {
      // Update legend colors
      chart.options.plugins.legend.labels.color = textColor;

      // Update tooltip colors
      chart.options.plugins.tooltip.backgroundColor =
        currentTheme === "dark"
          ? "rgba(30, 41, 59, 0.9)"
          : "rgba(255, 255, 255, 0.9)";
      chart.options.plugins.tooltip.titleColor = textColor;
      chart.options.plugins.tooltip.bodyColor = textColor;
      chart.options.plugins.tooltip.borderColor = borderColor;

      // Update title colors
      if (chart.options.plugins.title) {
        chart.options.plugins.title.color = textColor;
      }

      // Update scales if they exist
      if (chart.options.scales) {
        Object.values(chart.options.scales).forEach((scale) => {
          if (scale.grid) scale.grid.color = gridColor;
          if (scale.ticks) scale.ticks.color = textColor;
        });
      }

      chart.update();
    }
  });
}

// Initialize advanced visualizations
function initializeAdvancedVisualizations() {
  console.log("Initializing advanced visualizations...");

  // Wait for DOM and libraries to be ready
  setTimeout(() => {
    // Check if required libraries are loaded
    if (typeof Chart === "undefined") {
      console.error("Chart.js not loaded for advanced visualizations");
      return;
    }

    if (typeof d3 === "undefined") {
      console.error("D3.js not loaded for network graphs");
      return;
    }

    // Check if Chart.js plugins are loaded
    if (typeof Chart.controllers.TreemapController === "undefined") {
      console.log("Treemap plugin not available, will use fallback chart");
    }

    console.log("All libraries loaded, creating advanced charts...");

    try {
      // Initialize Heatmap Chart
      initializeHeatmapChart();

      // Initialize Bubble Chart
      initializeBubbleChart();

      // Initialize Treemap Chart (with fallback if plugin not available)
      initializeTreemapChart();

      // Initialize Network Graph
      initializeNetworkGraph();

      // Initialize advanced chart controls
      initializeAdvancedChartControls();

      console.log("Advanced visualizations initialized successfully");
    } catch (error) {
      console.error("Error initializing advanced visualizations:", error);
    }
  }, 1000); // Increased delay to ensure data is loaded
}

// Initialize Heatmap Chart
function initializeHeatmapChart() {
  const heatmapCtx = document.getElementById("heatmapChart");
  if (!heatmapCtx) {
    console.error("Heatmap canvas not found");
    return;
  }

  // Create heatmap data based on GNI values
  const heatmapData = createHeatmapData();

  heatmapChart = new Chart(heatmapCtx, {
    type: "scatter",
    data: {
      datasets: [
        {
          label: "کشورها بر اساس GNI",
          data: heatmapData,
          backgroundColor: function (context) {
            const value = context.parsed.r;
            return getHeatmapColor(value);
          },
          borderColor: "#ffffff",
          borderWidth: 1,
          pointRadius: function (context) {
            const value = context.parsed.r;
            return Math.max(5, Math.min(20, value / 1000));
          },
          pointHoverRadius: function (context) {
            const value = context.parsed.r;
            return Math.max(8, Math.min(25, value / 800));
          },
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
        title: {
          display: true,
          text: "نقشه حرارتی GNI کشورها",
          color: "#333",
          font: {
            family: "Tahoma, Arial, sans-serif",
            size: 14,
            weight: "bold",
          },
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              const country = context.raw.country;
              const gni = context.raw.gni;
              const region = context.raw.region;
              return `${country}: $${gni} (${region})`;
            },
          },
        },
      },
      scales: {
        x: {
          title: {
            display: true,
            text: "عرض جغرافیایی",
            color: "#333",
          },
          grid: {
            color: "#e2e8f0",
          },
        },
        y: {
          title: {
            display: true,
            text: "طول جغرافیایی",
            color: "#333",
          },
          grid: {
            color: "#e2e8f0",
          },
        },
      },
    },
  });

  console.log("Heatmap chart created");
}

// Initialize Bubble Chart
function initializeBubbleChart() {
  const bubbleCtx = document.getElementById("bubbleChart");
  if (!bubbleCtx) {
    console.error("Bubble chart canvas not found");
    return;
  }

  const bubbleData = createBubbleData();

  bubbleChart = new Chart(bubbleCtx, {
    type: "bubble",
    data: {
      datasets: [
        {
          label: "کشورها",
          data: bubbleData,
          backgroundColor: function (context) {
            const incomeLevel = context.raw.incomeLevel;
            return getIncomeColor(incomeLevel);
          },
          borderColor: "#ffffff",
          borderWidth: 2,
          hoverBorderWidth: 3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
        title: {
          display: true,
          text: "نمودار حبابی: GNI، جمعیت و منطقه",
          color: "#333",
          font: {
            family: "Tahoma, Arial, sans-serif",
            size: 14,
            weight: "bold",
          },
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              const country = context.raw.country;
              const gni = context.raw.gni;
              const population = context.raw.population;
              const region = context.raw.region;
              return [
                `کشور: ${country}`,
                `GNI: $${gni}`,
                `جمعیت: ${population}M`,
                `منطقه: ${region}`,
              ];
            },
          },
        },
      },
      scales: {
        x: {
          title: {
            display: true,
            text: "GNI سرانه ($)",
            color: "#333",
          },
          grid: {
            color: "#e2e8f0",
          },
        },
        y: {
          title: {
            display: true,
            text: "جمعیت (میلیون)",
            color: "#333",
          },
          grid: {
            color: "#e2e8f0",
          },
        },
      },
    },
  });

  console.log("Bubble chart created");
}

// Initialize Treemap Chart
function initializeTreemapChart() {
  const treemapCtx = document.getElementById("treemapChart");
  if (!treemapCtx) {
    console.error("Treemap canvas not found");
    return;
  }

  // Check if treemap plugin is available
  if (typeof Chart.controllers.TreemapController === "undefined") {
    console.log("Treemap plugin not available, creating fallback chart");
    createFallbackTreemap(treemapCtx);
    return;
  }

  const treemapData = createTreemapData();

  try {
    treemapChart = new Chart(treemapCtx, {
      type: "treemap",
      data: {
        datasets: [
          {
            tree: treemapData,
            key: "value",
            groups: ["group"],
            spacing: 1,
            borderWidth: 1,
            borderColor: "#ffffff",
            backgroundColor: function (ctx) {
              try {
                const value = ctx.raw.value || ctx.raw.v || 0;
                return getTreemapColor(value);
              } catch (error) {
                console.warn("Error in treemap backgroundColor:", error);
                return "#999";
              }
            },
            labels: {
              display: true,
              formatter: function (ctx) {
                try {
                  return ctx.raw.g || ctx.raw.group || "";
                } catch (error) {
                  console.warn("Error in treemap label formatter:", error);
                  return "";
                }
              },
              color: "#333",
              font: {
                family: "Tahoma, Arial, sans-serif",
                size: 10,
              },
            },
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false,
          },
          title: {
            display: true,
            text: "نقشه درختی: توزیع GNI جهانی",
            color: "#333",
            font: {
              family: "Tahoma, Arial, sans-serif",
              size: 14,
              weight: "bold",
            },
          },
          tooltip: {
            callbacks: {
              title: function (context) {
                try {
                  return context[0].raw.g || context[0].raw.group;
                } catch (error) {
                  return "Unknown";
                }
              },
              label: function (context) {
                try {
                  const value = context.raw.v || context.raw.value || 0;
                  return `GNI: $${value.toLocaleString()}`;
                } catch (error) {
                  return "GNI: $0";
                }
              },
            },
          },
        },
      },
    });

    console.log("Treemap chart created successfully");
  } catch (error) {
    console.error("Error creating treemap chart:", error);
    // Fallback to regular chart
    createFallbackTreemap(treemapCtx);
  }
}

// Fallback treemap using regular chart
function createFallbackTreemap(canvas) {
  const treemapData = createTreemapData();

  // Convert treemap data to bar chart format
  const labels = treemapData.map((item) => item.group);
  const values = treemapData.map((item) => item.value);
  const colors = treemapData.map((item) => getTreemapColor(item.value));

  treemapChart = new Chart(canvas, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        {
          label: "مجموع GNI منطقه",
          data: values,
          backgroundColor: colors,
          borderColor: "#ffffff",
          borderWidth: 2,
          borderRadius: 8,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
        title: {
          display: true,
          text: "توزیع GNI منطقه‌ای (نمودار جایگزین)",
          color: "#333",
          font: {
            family: "Tahoma, Arial, sans-serif",
            size: 14,
            weight: "bold",
          },
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              return `GNI: $${context.parsed.y.toLocaleString()}`;
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: "مجموع GNI ($)",
            color: "#333",
          },
          grid: {
            color: "#e2e8f0",
          },
        },
        x: {
          title: {
            display: true,
            text: "منطقه",
            color: "#333",
          },
          grid: {
            color: "#e2e8f0",
          },
        },
      },
    },
  });

  console.log("Fallback treemap chart created");
}

// Initialize Network Graph
function initializeNetworkGraph() {
  const networkContainer = document.getElementById("networkGraph");
  if (!networkContainer) {
    console.error("Network graph container not found");
    return;
  }

  const networkData = createNetworkData();

  // Clear container
  networkContainer.innerHTML = "";

  // Set up D3 network graph
  const width = networkContainer.clientWidth;
  const height = networkContainer.clientHeight;

  const svg = d3
    .select(networkContainer)
    .append("svg")
    .attr("width", width)
    .attr("height", height);

  const simulation = d3
    .forceSimulation(networkData.nodes)
    .force(
      "link",
      d3.forceLink(networkData.links).id((d) => d.id)
    )
    .force("charge", d3.forceManyBody().strength(-100))
    .force("center", d3.forceCenter(width / 2, height / 2));

  const link = svg
    .append("g")
    .selectAll("line")
    .data(networkData.links)
    .enter()
    .append("line")
    .attr("class", "network-link")
    .attr("stroke-width", 1);

  const node = svg
    .append("g")
    .selectAll("circle")
    .data(networkData.nodes)
    .enter()
    .append("circle")
    .attr("class", "network-node")
    .attr("r", (d) => {
      const radius = Math.max(3, Math.min(8, (d.value || 0) / 1000));
      return isNaN(radius) ? 5 : radius;
    })
    .attr("fill", (d) => getIncomeColor(d.incomeLevel))
    .call(
      d3
        .drag()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended)
    );

  // Add tooltips
  node
    .append("title")
    .text((d) => `${d.id}\nGNI: $${d.value}\n${d.incomeLevel}`);

  simulation.on("tick", () => {
    link
      .attr("x1", (d) => d.source.x)
      .attr("y1", (d) => d.source.y)
      .attr("x2", (d) => d.target.x)
      .attr("y2", (d) => d.target.y);

    node.attr("cx", (d) => d.x).attr("cy", (d) => d.y);
  });

  function dragstarted(event, d) {
    if (!event.active) simulation.alphaTarget(0.3).restart();
    d.fx = d.x;
    d.fy = d.y;
  }

  function dragged(event, d) {
    d.fx = event.x;
    d.fy = event.y;
  }

  function dragended(event, d) {
    if (!event.active) simulation.alphaTarget(0);
    d.fx = null;
    d.fy = null;
  }

  networkGraph = { svg, simulation, node, link };
  console.log("Network graph created");
}

// Initialize advanced chart controls
function initializeAdvancedChartControls() {
  // Animation toggle
  document
    .getElementById("animateCharts")
    .addEventListener("click", function () {
      isAnimating = !isAnimating;
      toggleChartAnimations();
      this.innerHTML = isAnimating
        ? '<i class="bi bi-pause-circle"></i> توقف'
        : '<i class="bi bi-play-circle"></i> انیمیشن';
    });

  // 3D mode toggle
  document.getElementById("toggle3D").addEventListener("click", function () {
    is3DMode = !is3DMode;
    toggle3DMode();
    this.innerHTML = is3DMode
      ? '<i class="bi bi-box-arrow-down"></i> حالت عادی'
      : '<i class="bi bi-box"></i> حالت 3D';
  });

  // Export advanced charts
  document
    .getElementById("exportAdvanced")
    .addEventListener("click", exportAdvancedCharts);

  // Advanced tab switching
  const advancedTabs = document.querySelectorAll(
    "#advancedChartTabs .nav-link"
  );
  advancedTabs.forEach((tab) => {
    tab.addEventListener("click", function () {
      const targetId = this.getAttribute("data-bs-target").substring(1);
      const targetPane = document.getElementById(targetId);

      // Add loading animation
      targetPane.style.opacity = "0.5";

      setTimeout(() => {
        targetPane.style.opacity = "1";
        // Only resize once when tab is first shown
        if (!targetPane.dataset.initialized) {
          resizeAdvancedCharts();
          targetPane.dataset.initialized = "true";
        }
      }, 200);
    });
  });
}

// Helper functions for advanced visualizations
function getHeatmapColor(value) {
  // Create a color scale from blue (low) to red (high)
  const maxGNI = 80000;
  const normalized = Math.min(value / maxGNI, 1);

  if (normalized < 0.2) return "#313695"; // Dark blue
  if (normalized < 0.4) return "#4575b4"; // Blue
  if (normalized < 0.6) return "#74add1"; // Light blue
  if (normalized < 0.8) return "#fdae61"; // Orange
  return "#d73027"; // Red
}

function getTreemapColor(value) {
  // Create a color scale for treemap
  const maxGNI = 80000;
  const normalized = Math.min(value / maxGNI, 1);

  if (normalized < 0.25) return "#08519c";
  if (normalized < 0.5) return "#3182bd";
  if (normalized < 0.75) return "#fdbe85";
  return "#d94801";
}

function getIncomeColor(incomeLevel) {
  const colors = {
    "High Income": "#08519c",
    "Upper-Middle Income": "#3182bd",
    "Lower-Middle Income": "#fdbe85",
    "Low Income": "#d94801",
  };
  return colors[incomeLevel] || "#999";
}

// Data generation functions
function createHeatmapData() {
  const data = [];
  filteredCountries.forEach((country) => {
    if (country.lat && country.lng && country.gniPerCapita) {
      data.push({
        x: country.lat,
        y: country.lng,
        r: country.gniPerCapita,
        country: country.name,
        gni: country.gniPerCapita,
        region: getCountryRegion(country.name),
      });
    }
  });
  return data;
}

function createBubbleData() {
  const data = [];
  filteredCountries.forEach((country) => {
    if (country.gniPerCapita) {
      // Generate random population data for demonstration
      const population = Math.random() * 1000 + 1; // 1-1000M
      data.push({
        x: country.gniPerCapita,
        y: population,
        r: Math.max(5, Math.min(30, country.gniPerCapita / 2000)),
        country: country.name,
        gni: country.gniPerCapita,
        population: Math.round(population),
        region: getCountryRegion(country.name),
        incomeLevel: country.incomeLevel,
      });
    }
  });
  return data;
}

function createTreemapData() {
  const regionData = {};

  filteredCountries.forEach((country) => {
    const region = getCountryRegion(country.name);
    if (!regionData[region]) {
      regionData[region] = {
        group: region,
        value: 0,
        children: [],
      };
    }

    regionData[region].value += country.gniPerCapita || 0;
    regionData[region].children.push({
      group: country.name,
      value: country.gniPerCapita || 0,
      v: country.gniPerCapita || 0, // Add v property for compatibility
    });
  });

  return Object.values(regionData);
}

function createNetworkData() {
  const nodes = [];
  const links = [];

  // Create nodes for each country
  filteredCountries.forEach((country, index) => {
    const gniValue = parseInt(country.gniPerCapita?.replace(/,/g, "")) || 0;
    if (gniValue > 0) {
      nodes.push({
        id: country.name,
        value: gniValue,
        incomeLevel: country.incomeLevel,
      });
    }
  });

  // Create links between countries in the same region
  const regionGroups = {};
  filteredCountries.forEach((country) => {
    const region = getCountryRegion(country.name);
    if (!regionGroups[region]) {
      regionGroups[region] = [];
    }
    regionGroups[region].push(country.name);
  });

  // Connect countries within the same region
  Object.values(regionGroups).forEach((regionCountries) => {
    for (let i = 0; i < regionCountries.length - 1; i++) {
      links.push({
        source: regionCountries[i],
        target: regionCountries[i + 1],
      });
    }
  });

  return { nodes, links };
}

// Chart control functions
function toggleChartAnimations() {
  const chartContainers = document.querySelectorAll(
    "#advancedChartTabContent .tab-pane"
  );

  chartContainers.forEach((container) => {
    if (isAnimating) {
      container.classList.add("chart-animated");
    } else {
      container.classList.remove("chart-animated");
    }
  });
}

function toggle3DMode() {
  const chartContainers = document.querySelectorAll(
    "#advancedChartTabContent .tab-pane"
  );

  chartContainers.forEach((container) => {
    if (is3DMode) {
      container.classList.add("chart-3d");
    } else {
      container.classList.remove("chart-3d");
    }
  });
}

function resizeAdvancedCharts() {
  // Only resize if charts exist and haven't been resized recently
  const now = Date.now();
  if (!window.lastResizeTime || now - window.lastResizeTime > 1000) {
    window.lastResizeTime = now;

    // Resize Chart.js charts with fixed dimensions
    if (heatmapChart) {
      heatmapChart.canvas.style.height = "400px";
      heatmapChart.canvas.style.maxHeight = "400px";
    }
    if (bubbleChart) {
      bubbleChart.canvas.style.height = "400px";
      bubbleChart.canvas.style.maxHeight = "400px";
    }
    if (treemapChart) {
      treemapChart.canvas.style.height = "400px";
      treemapChart.canvas.style.maxHeight = "400px";
    }

    // Resize D3 network graph with fixed dimensions
    if (networkGraph) {
      const container = document.getElementById("networkGraph");
      if (container) {
        container.style.height = "400px";
        container.style.maxHeight = "400px";

        networkGraph.svg
          .attr("width", container.clientWidth)
          .attr("height", 400);

        networkGraph.simulation
          .force("center", d3.forceCenter(container.clientWidth / 2, 200))
          .alpha(0.3)
          .restart();
      }
    }
  }
}

function exportAdvancedCharts() {
  // Export the currently active advanced chart
  const activeTab = document.querySelector(
    "#advancedChartTabs .nav-link.active"
  );
  const targetId = activeTab.getAttribute("data-bs-target").substring(1);

  let chartToExport = null;
  let chartName = "";

  switch (targetId) {
    case "heatmap":
      chartToExport = heatmapChart;
      chartName = "heatmap";
      break;
    case "bubble":
      chartToExport = bubbleChart;
      chartName = "bubble";
      break;
    case "treemap":
      chartToExport = treemapChart;
      chartName = "treemap";
      break;
    case "network":
      // Export network graph as SVG
      if (networkGraph) {
        const svgData = new XMLSerializer().serializeToString(
          networkGraph.svg.node()
        );
        const svgBlob = new Blob([svgData], {
          type: "image/svg+xml;charset=utf-8",
        });
        const svgUrl = URL.createObjectURL(svgBlob);
        const downloadLink = document.createElement("a");
        downloadLink.href = svgUrl;
        downloadLink.download = `network_graph_${new Date()
          .toISOString()
          .slice(0, 10)}.svg`;
        downloadLink.click();
        URL.revokeObjectURL(svgUrl);
      }
      return;
  }

  if (chartToExport) {
    const canvas = chartToExport.canvas;
    const link = document.createElement("a");
    link.download = `${chartName}_chart_${new Date()
      .toISOString()
      .slice(0, 10)}.png`;
    link.href = canvas.toDataURL();
    link.click();
  }
}

// Update advanced charts when data changes
function updateAdvancedCharts() {
  console.log("Updating advanced charts...");

  // Update heatmap
  if (heatmapChart) {
    const heatmapData = createHeatmapData();
    heatmapChart.data.datasets[0].data = heatmapData;
    heatmapChart.update("none");
  }

  // Update bubble chart
  if (bubbleChart) {
    const bubbleData = createBubbleData();
    bubbleChart.data.datasets[0].data = bubbleData;
    bubbleChart.update("none");
  }

  // Update treemap
  if (treemapChart) {
    const treemapData = createTreemapData();
    treemapChart.data.datasets[0].tree = treemapData;
    treemapChart.update("none");
  }

  // Update network graph
  if (networkGraph) {
    const networkData = createNetworkData();

    // Update nodes
    networkGraph.node
      .data(networkData.nodes)
      .join("circle")
      .attr("r", (d) => {
        const radius = Math.max(3, Math.min(8, (d.value || 0) / 1000));
        return isNaN(radius) ? 5 : radius;
      })
      .attr("fill", (d) => getIncomeColor(d.incomeLevel));

    // Update links
    networkGraph.link.data(networkData.links).join("line");

    // Restart simulation
    networkGraph.simulation
      .nodes(networkData.nodes)
      .force("link")
      .links(networkData.links);

    networkGraph.simulation.alpha(0.3).restart();
  }

  console.log("Advanced charts updated");
}

// Initialize real-time data features
function initializeRealTimeData() {
  console.log("Initializing real-time data features...");

  // Initialize live statistics
  updateLiveStatistics();

  // Initialize weather widget
  initializeWeatherWidget();

  // Initialize news feed
  initializeNewsFeed();

  // Initialize real-time controls
  initializeRealTimeControls();

  console.log("Real-time data features initialized");
}

// Update live statistics
function updateLiveStatistics() {
  const activeCountries = filteredCountries.length;
  const avgGNI = calculateAverageGNI();
  const totalPopulation = calculateTotalPopulation();

  // Calculate changes
  const countriesChange =
    activeCountries - (lastDataSnapshot.activeCountries || activeCountries);
  const gniChange =
    ((avgGNI - (lastDataSnapshot.avgGNI || avgGNI)) /
      (lastDataSnapshot.avgGNI || avgGNI)) *
    100;
  const populationChange =
    ((totalPopulation - (lastDataSnapshot.totalPopulation || totalPopulation)) /
      (lastDataSnapshot.totalPopulation || totalPopulation)) *
    100;

  // Update display
  document.getElementById("liveCountries").textContent = activeCountries;
  document.getElementById("avgGNI").textContent = `$${avgGNI.toLocaleString()}`;
  document.getElementById(
    "totalPopulation"
  ).textContent = `${totalPopulation.toLocaleString()}M`;

  // Update change indicators
  updateChangeIndicator("countriesChange", countriesChange, "");
  updateChangeIndicator("gniChange", gniChange, "%");
  updateChangeIndicator("populationChange", populationChange, "%");

  // Store snapshot
  lastDataSnapshot = {
    activeCountries,
    avgGNI,
    totalPopulation,
  };
}

// Calculate average GNI
function calculateAverageGNI() {
  const validCountries = filteredCountries.filter((country) => {
    const gni = parseInt(country.gniPerCapita?.replace(/,/g, "")) || 0;
    return gni > 0;
  });

  if (validCountries.length === 0) return 0;

  const totalGNI = validCountries.reduce((sum, country) => {
    return sum + (parseInt(country.gniPerCapita?.replace(/,/g, "")) || 0);
  }, 0);

  return Math.round(totalGNI / validCountries.length);
}

// Calculate total population
function calculateTotalPopulation() {
  return filteredCountries.reduce((sum, country) => {
    // Generate random population for demonstration
    const population = Math.random() * 1000 + 1;
    return sum + population;
  }, 0);
}

// Update change indicator
function updateChangeIndicator(elementId, change, suffix) {
  const element = document.getElementById(elementId);
  const isPositive = change >= 0;
  const sign = isPositive ? "+" : "";

  element.textContent = `${sign}${change.toFixed(1)}${suffix}`;
  element.className = `live-stat-change ${
    isPositive ? "positive" : "negative"
  }`;
}

// Initialize weather widget
function initializeWeatherWidget() {
  // Get user's location for weather
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        fetchWeatherData(latitude, longitude);
      },
      (error) => {
        console.log("Weather location not available, using default");
        fetchWeatherData(35.6892, 51.389); // Tehran coordinates
      }
    );
  } else {
    fetchWeatherData(35.6892, 51.389); // Default to Tehran
  }
}

// Fetch weather data
async function fetchWeatherData(lat, lng) {
  try {
    // Simulate weather API call
    const weatherData = {
      location: "تهران",
      temperature: Math.round(Math.random() * 30 + 10),
      humidity: Math.round(Math.random() * 40 + 40),
      windSpeed: Math.round(Math.random() * 20 + 5),
      condition: getRandomWeatherCondition(),
    };

    updateWeatherDisplay(weatherData);
  } catch (error) {
    console.error("Error fetching weather data:", error);
    updateWeatherDisplay({
      location: "تهران",
      temperature: 22,
      humidity: 65,
      windSpeed: 12,
      condition: "🌤️",
    });
  }
}

// Get random weather condition
function getRandomWeatherCondition() {
  const conditions = [
    "☀️",
    "🌤️",
    "⛅",
    "🌥️",
    "☁️",
    "🌦️",
    "🌧️",
    "⛈️",
    "🌩️",
    "❄️",
  ];
  return conditions[Math.floor(Math.random() * conditions.length)];
}

// Update weather display
function updateWeatherDisplay(data) {
  document.getElementById("weatherLocation").textContent = data.location;
  document.getElementById("weatherIcon").textContent = data.condition;
  document.getElementById("weatherTemp").textContent = `${data.temperature}°C`;
  document.getElementById("weatherHumidity").textContent = `${data.humidity}%`;
  document.getElementById("weatherWind").textContent = `${data.windSpeed} km/h`;
}

// Initialize news feed
function initializeNewsFeed() {
  fetchEconomicNews();
}

// Fetch economic news
async function fetchEconomicNews() {
  try {
    // Simulate news API call
    const news = [
      {
        time: "14:30",
        content: "رشد اقتصادی چین در سه ماهه اول سال 2024 به 5.3% رسید",
      },
      {
        time: "13:45",
        content: "بانک مرکزی اروپا نرخ بهره را بدون تغییر نگه داشت",
      },
      {
        time: "12:20",
        content: "قیمت نفت خام به بالاترین سطح در 6 ماه گذشته رسید",
      },
      {
        time: "11:15",
        content: "دلار آمریکا در برابر یورو تقویت شد",
      },
      {
        time: "10:30",
        content: "بازارهای آسیایی با رشد مثبت بسته شدند",
      },
    ];

    updateNewsDisplay(news);
  } catch (error) {
    console.error("Error fetching news:", error);
    updateNewsDisplay([
      {
        time: "--:--",
        content: "خطا در بارگذاری اخبار",
      },
    ]);
  }
}

// Update news display
function updateNewsDisplay(news) {
  const newsList = document.getElementById("newsList");
  newsList.innerHTML = "";

  news.forEach((item) => {
    const newsItem = document.createElement("div");
    newsItem.className = "news-item";
    newsItem.innerHTML = `
            <div class="news-time">${item.time}</div>
            <div class="news-content">${item.content}</div>
        `;
    newsList.appendChild(newsItem);
  });
}

// Initialize real-time controls
function initializeRealTimeControls() {
  // Manual refresh button
  document.getElementById("refreshData").addEventListener("click", function () {
    refreshAllData();
    this.classList.add("data-refreshing");
    setTimeout(() => this.classList.remove("data-refreshing"), 500);
  });

  // Auto-refresh toggle
  document.getElementById("autoRefresh").addEventListener("click", function () {
    toggleAutoRefresh();
  });
}

// Refresh all data
function refreshAllData() {
  updateLiveStatistics();
  fetchWeatherData(35.6892, 51.389);
  fetchEconomicNews();
  updateAdvancedCharts();
}

// Toggle auto-refresh
function toggleAutoRefresh() {
  const button = document.getElementById("autoRefresh");

  if (isAutoRefreshActive) {
    // Stop auto-refresh
    clearInterval(autoRefreshInterval);
    isAutoRefreshActive = false;
    button.innerHTML = '<i class="bi bi-play-circle"></i>';
    button.classList.remove("auto-refresh-active");
    console.log("Auto-refresh stopped");
  } else {
    // Start auto-refresh
    autoRefreshInterval = setInterval(() => {
      refreshAllData();
    }, 30000); // Refresh every 30 seconds

    isAutoRefreshActive = true;
    button.innerHTML = '<i class="bi bi-pause-circle"></i>';
    button.classList.add("auto-refresh-active");
    console.log("Auto-refresh started");
  }
}

// Update real-time data when filtering
function updateRealTimeDataOnFilter() {
  updateLiveStatistics();
  updateAdvancedCharts();
}

// Get country flag emoji
function getCountryFlag(countryName) {
  const flagMap = {
    "United States": "🇺🇸",
    Canada: "🇨🇦",
    "United Kingdom": "🇬🇧",
    Germany: "🇩🇪",
    France: "🇫🇷",
    Japan: "🇯🇵",
    Australia: "🇦🇺",
    "South Korea": "🇰🇷",
    Netherlands: "🇳🇱",
    Switzerland: "🇨🇭",
    Sweden: "🇸🇪",
    Norway: "🇳🇴",
    Denmark: "🇩🇰",
    Finland: "🇫🇮",
    Belgium: "🇧🇪",
    Austria: "🇦🇹",
    Italy: "🇮🇹",
    Spain: "🇪🇸",
    Portugal: "🇵🇹",
    Greece: "🇬🇷",
    Poland: "🇵🇱",
    "Czech Republic": "🇨🇿",
    Slovenia: "🇸🇮",
    Estonia: "🇪🇪",
    Lithuania: "🇱🇹",
    Latvia: "🇱🇻",
    Slovakia: "🇸🇰",
    Hungary: "🇭🇺",
    Croatia: "🇭🇷",
    Romania: "🇷🇴",
    Bulgaria: "🇧🇬",
    Chile: "🇨🇱",
    Uruguay: "🇺🇾",
    "Saudi Arabia": "🇸🇦",
    "United Arab Emirates": "🇦🇪",
    Qatar: "🇶🇦",
    Kuwait: "🇰🇼",
    Bahrain: "🇧🇭",
    Oman: "🇴🇲",
    Israel: "🇮🇱",
    Singapore: "🇸🇬",
    "New Zealand": "🇳🇿",
    Iceland: "🇮🇸",
    Luxembourg: "🇱🇺",
    Ireland: "🇮🇪",
    Malta: "🇲🇹",
    Cyprus: "🇨🇾",
    China: "🇨🇳",
    Brazil: "🇧🇷",
    Mexico: "🇲🇽",
    Argentina: "🇦🇷",
    Thailand: "🇹🇭",
    Malaysia: "🇲🇾",
    Turkey: "🇹🇷",
    Russia: "🇷🇺",
    Kazakhstan: "🇰🇿",
    "South Africa": "🇿🇦",
    Colombia: "🇨🇴",
    Peru: "🇵🇪",
    Ecuador: "🇪🇨",
    Venezuela: "🇻🇪",
    Paraguay: "🇵🇾",
    Guyana: "🇬🇾",
    Suriname: "🇸🇷",
    Indonesia: "🇮🇩",
    Philippines: "🇵🇭",
    Vietnam: "🇻🇳",
    Mongolia: "🇲🇳",
    Azerbaijan: "🇦🇿",
    Georgia: "🇬🇪",
    Armenia: "🇦🇲",
    Albania: "🇦🇱",
    "North Macedonia": "🇲🇰",
    Serbia: "🇷🇸",
    "Bosnia and Herzegovina": "🇧🇦",
    Montenegro: "🇲🇪",
    Mauritius: "🇲🇺",
    Seychelles: "🇸🇨",
    Namibia: "🇳🇦",
    Botswana: "🇧🇼",
    Gabon: "🇬🇦",
    "Equatorial Guinea": "🇬🇶",
    Libya: "🇱🇾",
    Lebanon: "🇱🇧",
    Jordan: "🇯🇴",
    Iran: "🇮🇷",
    Iraq: "🇮🇶",
    Algeria: "🇩🇿",
    Tunisia: "🇹🇳",
    Morocco: "🇲🇦",
    Egypt: "🇪🇬",
    Ukraine: "🇺🇦",
    Belarus: "🇧🇾",
    Moldova: "🇲🇩",
    India: "🇮🇳",
    Pakistan: "🇵🇰",
    Bangladesh: "🇧🇩",
    "Sri Lanka": "🇱🇰",
    Nepal: "🇳🇵",
    Bhutan: "🇧🇹",
    Myanmar: "🇲🇲",
    Cambodia: "🇰🇭",
    Laos: "🇱🇦",
    Kyrgyzstan: "🇰🇬",
    Tajikistan: "🇹🇯",
    Uzbekistan: "🇺🇿",
    Turkmenistan: "🇹🇲",
    Afghanistan: "🇦🇫",
    Yemen: "🇾🇪",
    Syria: "🇸🇾",
    Palestine: "🇵🇸",
    "Gaza Strip": "🇵🇸",
    "West Bank": "🇵🇸",
    Sudan: "🇸🇩",
    "South Sudan": "🇸🇸",
    Ethiopia: "🇪🇹",
    Kenya: "🇰🇪",
    Tanzania: "🇹🇿",
    Uganda: "🇺🇬",
    Rwanda: "🇷🇼",
    Burundi: "🇧🇮",
    Somalia: "🇸🇴",
    Djibouti: "🇩🇯",
    Eritrea: "🇪🇷",
    Zimbabwe: "🇿🇼",
    Zambia: "🇿🇲",
    Malawi: "🇲🇼",
    Mozambique: "🇲🇿",
    Madagascar: "🇲🇬",
    Comoros: "🇰🇲",
    Mauritania: "🇲🇷",
    Mali: "🇲🇱",
    "Burkina Faso": "🇧🇫",
    Niger: "🇳🇪",
    Chad: "🇹🇩",
    "Central African Republic": "🇨🇫",
    Cameroon: "🇨🇲",
    Nigeria: "🇳🇬",
    Ghana: "🇬🇭",
    "Côte d'Ivoire": "🇨🇮",
    Senegal: "🇸🇳",
    Gambia: "🇬🇲",
    "Guinea-Bissau": "🇬🇼",
    Guinea: "🇬🇳",
    "Sierra Leone": "🇸🇱",
    Liberia: "🇱🇷",
    Togo: "🇹🇬",
    Benin: "🇧🇯",
    Congo: "🇨🇬",
    "Democratic Republic of the Congo": "🇨🇩",
    Angola: "🇦🇴",
    Lesotho: "🇱🇸",
    Eswatini: "🇸🇿",
    Bolivia: "🇧🇴",
    Honduras: "🇭🇳",
    Nicaragua: "🇳🇮",
    "El Salvador": "🇸🇻",
    Guatemala: "🇬🇹",
    Haiti: "🇭🇹",
    "Dominican Republic": "🇩🇴",
    Jamaica: "🇯🇲",
    Belize: "🇧🇿",
    "Costa Rica": "🇨🇷",
    Panama: "🇵🇦",
    Cuba: "🇨🇺",
    "Trinidad and Tobago": "🇹🇹",
    Grenada: "🇬🇩",
    "Saint Vincent and the Grenadines": "🇻🇨",
    "Saint Lucia": "🇱🇨",
    Dominica: "🇩🇲",
    "Antigua and Barbuda": "🇦🇬",
    "Saint Kitts and Nevis": "🇰🇳",
    Barbados: "🇧🇧",
    Bahamas: "🇧🇸",
    Fiji: "🇫🇯",
    Vanuatu: "🇻🇺",
    "Solomon Islands": "🇸🇧",
    "Papua New Guinea": "🇵🇬",
    Kiribati: "🇰🇮",
    Tuvalu: "🇹🇻",
    Nauru: "🇳🇷",
    Palau: "🇵🇼",
    "Marshall Islands": "🇲🇭",
    Micronesia: "🇫🇲",
    Samoa: "🇼🇸",
    Tonga: "🇹🇴",
    "Timor-Leste": "🇹🇱",
  };

  return flagMap[countryName] || "🌍";
}

// Add to favorites
function addToFavorites(countryName) {
  const favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
  if (!favorites.includes(countryName)) {
    favorites.push(countryName);
    localStorage.setItem("favorites", JSON.stringify(favorites));
    showAlert(`${countryName} به علاقه‌مندی‌ها اضافه شد`, "success");
  } else {
    showAlert(`${countryName} قبلاً در علاقه‌مندی‌ها موجود است`, "info");
  }
}

// Share country
function shareCountry(countryName) {
  if (navigator.share) {
    navigator.share({
      title: `اطلاعات ${countryName}`,
      text: `اطلاعات اقتصادی و جغرافیایی ${countryName}`,
      url: window.location.href,
    });
  } else {
    // Fallback: copy to clipboard
    const text = `اطلاعات ${countryName}: ${window.location.href}`;
    navigator.clipboard.writeText(text).then(() => {
      showAlert("لینک در کلیپ‌بورد کپی شد", "success");
    });
  }
}

// Show country details
function showCountryDetails(countryName) {
  const country = allCountries.find((c) => c.name === countryName);
  if (country) {
    // Create detailed modal
    const modalContent = `
            <div class="modal fade" id="countryDetailsModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">${getCountryFlag(
                              countryName
                            )} ${countryName}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row">
                                <div class="col-md-6">
                                    <h6>اطلاعات پایه</h6>
                                    <ul class="list-unstyled">
                                        <li><strong>پایتخت:</strong> ${
                                          country.capital || "نامشخص"
                                        }</li>
                                        <li><strong>منطقه:</strong> ${getCountryRegion(
                                          countryName
                                        )}</li>
                                        <li><strong>سطح درآمد:</strong> ${
                                          country.incomeLevel || "نامشخص"
                                        }</li>
                                        <li><strong>GNI سرانه:</strong> $${
                                          country.gniPerCapita || "نامشخص"
                                        }</li>
                                    </ul>
                                </div>
                                <div class="col-md-6">
                                    <h6>آمار زنده</h6>
                                    <div id="countryLiveStats">
                                        <div class="loading-pulse">در حال بارگذاری...</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

    // Remove existing modal if any
    const existingModal = document.getElementById("countryDetailsModal");
    if (existingModal) {
      existingModal.remove();
    }

    // Add new modal
    document.body.insertAdjacentHTML("beforeend", modalContent);

    // Show modal
    const modal = new bootstrap.Modal(
      document.getElementById("countryDetailsModal")
    );
    modal.show();

    // Load live stats
    loadCountryLiveStats(countryName);
  }
}

// Load country live statistics
function loadCountryLiveStats(countryName) {
  const statsContainer = document.getElementById("countryLiveStats");

  // Simulate loading live data
  setTimeout(() => {
    const stats = {
      population: Math.round(Math.random() * 1000 + 1) + "M",
      gdp: "$" + Math.round(Math.random() * 5000 + 1000) + "B",
      inflation: (Math.random() * 10 + 1).toFixed(1) + "%",
      unemployment: (Math.random() * 15 + 2).toFixed(1) + "%",
    };

    statsContainer.innerHTML = `
            <ul class="list-unstyled">
                <li><strong>جمعیت:</strong> ${stats.population}</li>
                <li><strong>تولید ناخالص:</strong> ${stats.gdp}</li>
                <li><strong>تورم:</strong> ${stats.inflation}</li>
                <li><strong>بیکاری:</strong> ${stats.unemployment}</li>
            </ul>
        `;
  }, 1000);
}

// Show country selection modal
function showCountrySelectionModal(latlng) {
  // Find the closest country to the clicked location
  const closestCountry = findClosestCountry(latlng.lat, latlng.lng);

  if (closestCountry) {
    showCountryDetailsModal(closestCountry);
  } else {
    showAlert("کشوری در این منطقه یافت نشد", "warning");
  }
}

// Find closest country to coordinates
function findClosestCountry(lat, lng) {
  let closestCountry = null;
  let minDistance = Infinity;

  allCountries.forEach((country) => {
    if (country.lat && country.lng) {
      const distance = calculateDistance(lat, lng, country.lat, country.lng);
      if (distance < minDistance) {
        minDistance = distance;
        closestCountry = country;
      }
    }
  });

  return closestCountry;
}

// Calculate distance between two points
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Show country details modal
function showCountryDetailsModal(country) {
  // Update modal header
  document.getElementById("modalCountryFlag").textContent = getCountryFlag(
    country.name
  );
  document.getElementById("modalCountryName").textContent = country.name;

  // Update basic info
  updateModalBasicInfo(country);

  // Update live stats
  updateModalLiveStats(country);

  // Update weather
  updateModalWeather(country);

  // Update news
  updateModalNews(country);

  // Set up modal action buttons
  setupModalActions(country);

  // Show modal
  const modal = new bootstrap.Modal(
    document.getElementById("countryDetailsModal")
  );
  modal.show();
}

// Update modal basic info
function updateModalBasicInfo(country) {
  const basicInfo = document.getElementById("countryBasicInfo");
  basicInfo.innerHTML = `
        <ul class="list-unstyled">
            <li><strong>پایتخت:</strong> ${country.capital || "نامشخص"}</li>
            <li><strong>منطقه:</strong> ${getCountryRegion(country.name)}</li>
            <li><strong>سطح درآمد:</strong> ${
              country.incomeLevel || "نامشخص"
            }</li>
            <li><strong>GNI سرانه:</strong> $${
              country.gniPerCapita || "نامشخص"
            }</li>
            <li><strong>مختصات:</strong> ${country.lat?.toFixed(
              4
            )}, ${country.lng?.toFixed(4)}</li>
        </ul>
    `;
}

// Update modal live stats
function updateModalLiveStats(country) {
  const liveStats = document.getElementById("countryLiveStats");

  // Simulate loading live data
  setTimeout(() => {
    const stats = {
      population: Math.round(Math.random() * 1000 + 1) + "M",
      gdp: "$" + Math.round(Math.random() * 5000 + 1000) + "B",
      inflation: (Math.random() * 10 + 1).toFixed(1) + "%",
      unemployment: (Math.random() * 15 + 2).toFixed(1) + "%",
      growth: (Math.random() * 8 - 2).toFixed(1) + "%",
    };

    liveStats.innerHTML = `
            <ul class="list-unstyled">
                <li><strong>جمعیت:</strong> ${stats.population}</li>
                <li><strong>تولید ناخالص:</strong> ${stats.gdp}</li>
                <li><strong>تورم:</strong> ${stats.inflation}</li>
                <li><strong>بیکاری:</strong> ${stats.unemployment}</li>
                <li><strong>رشد اقتصادی:</strong> ${stats.growth}</li>
            </ul>
        `;
  }, 1000);
}

// Update modal weather
function updateModalWeather(country) {
  document.getElementById("modalWeatherLocation").textContent = country.name;

  // Simulate weather data
  setTimeout(() => {
    const weather = {
      temperature: Math.round(Math.random() * 30 + 10),
      humidity: Math.round(Math.random() * 40 + 40),
      windSpeed: Math.round(Math.random() * 20 + 5),
      condition: getRandomWeatherCondition(),
    };

    document.getElementById("modalWeatherIcon").textContent = weather.condition;
    document.getElementById(
      "modalWeatherTemp"
    ).textContent = `${weather.temperature}°C`;
    document.getElementById(
      "modalWeatherHumidity"
    ).textContent = `${weather.humidity}%`;
    document.getElementById(
      "modalWeatherWind"
    ).textContent = `${weather.windSpeed} km/h`;
  }, 1500);
}

// Update modal news
function updateModalNews(country) {
  const newsList = document.getElementById("modalNewsList");

  // Simulate country-specific news
  setTimeout(() => {
    const news = [
      {
        time: "14:30",
        content: `رشد اقتصادی ${country.name} در سه ماهه اول سال 2024 به ${(
          Math.random() * 5 +
          2
        ).toFixed(1)}% رسید`,
      },
      {
        time: "13:45",
        content: `بانک مرکزی ${country.name} نرخ بهره را ${
          Math.random() > 0.5 ? "کاهش" : "افزایش"
        } داد`,
      },
      {
        time: "12:20",
        content: `قیمت ارز در ${country.name} ${
          Math.random() > 0.5 ? "افزایش" : "کاهش"
        } یافت`,
      },
      {
        time: "11:15",
        content: `سرمایه‌گذاری خارجی در ${country.name} ${
          Math.random() > 0.5 ? "افزایش" : "کاهش"
        } یافت`,
      },
      {
        time: "10:30",
        content: `بازارهای مالی ${country.name} با ${
          Math.random() > 0.5 ? "رشد" : "کاهش"
        } بسته شدند`,
      },
    ];

    newsList.innerHTML = "";
    news.forEach((item) => {
      const newsItem = document.createElement("div");
      newsItem.className = "news-item";
      newsItem.innerHTML = `
                <div class="news-time">${item.time}</div>
                <div class="news-content">${item.content}</div>
            `;
      newsList.appendChild(newsItem);
    });
  }, 2000);
}

// Setup modal actions
function setupModalActions(country) {
  // Add to favorites
  document.getElementById("modalAddToFavorites").onclick = () => {
    addToFavorites(country.name);
  };

  // Share country
  document.getElementById("modalShareCountry").onclick = () => {
    shareCountry(country.name);
  };

  // Export data
  document.getElementById("modalExportData").onclick = () => {
    exportCountryData(country);
  };
}

// Export country data
function exportCountryData(country) {
  const data = {
    name: country.name,
    capital: country.capital,
    region: getCountryRegion(country.name),
    incomeLevel: country.incomeLevel,
    gniPerCapita: country.gniPerCapita,
    coordinates: `${country.lat}, ${country.lng}`,
    exportDate: new Date().toISOString(),
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${country.name}_data.json`;
  a.click();
  URL.revokeObjectURL(url);

  showAlert(`داده‌های ${country.name} با موفقیت دانلود شد`, "success");
}

// Show country list modal
function showCountryListModal() {
  // Create country list modal
  const modalContent = `
        <div class="modal fade" id="countryListModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">انتخاب کشور</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="mb-3">
                            <input type="text" class="form-control" id="countrySearchInput" placeholder="جستجوی کشور...">
                        </div>
                        <div class="country-list" id="countryList" style="max-height: 400px; overflow-y: auto;">
                            ${generateCountryList()}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

  // Remove existing modal if any
  const existingModal = document.getElementById("countryListModal");
  if (existingModal) {
    existingModal.remove();
  }

  // Add new modal
  document.body.insertAdjacentHTML("beforeend", modalContent);

  // Show modal
  const modal = new bootstrap.Modal(
    document.getElementById("countryListModal")
  );
  modal.show();

  // Add search functionality
  document
    .getElementById("countrySearchInput")
    .addEventListener("input", function () {
      const searchTerm = this.value.toLowerCase();
      const countryItems = document.querySelectorAll(".country-item");

      countryItems.forEach((item) => {
        const countryName = item
          .querySelector(".country-name")
          .textContent.toLowerCase();
        if (countryName.includes(searchTerm)) {
          item.style.display = "flex";
        } else {
          item.style.display = "none";
        }
      });
    });
}

// Generate country list HTML
function generateCountryList() {
  return allCountries
    .map(
      (country) => `
        <div class="country-item" onclick="selectCountry('${country.name}')">
            <div class="country-flag">${getCountryFlag(country.name)}</div>
            <div class="country-info">
                <div class="country-name">${country.name}</div>
                <div class="country-details">
                    <small>${country.capital || "نامشخص"} • ${getCountryRegion(
        country.name
      )} • ${country.incomeLevel || "نامشخص"}</small>
                </div>
            </div>
            <div class="country-gni">$${country.gniPerCapita || "نامشخص"}</div>
        </div>
    `
    )
    .join("");
}

// Select country from list
function selectCountry(countryName) {
  const country = allCountries.find((c) => c.name === countryName);
  if (country) {
    // Close country list modal
    const listModal = bootstrap.Modal.getInstance(
      document.getElementById("countryListModal")
    );
    listModal.hide();

    // Show country details modal
    showCountryDetailsModal(country);
  }
}

// Initialize timeline features
function initializeTimeline() {
  console.log("Initializing timeline features...");

  // Generate historical data
  generateHistoricalData();

  // Initialize timeline chart
  initializeTimelineChart();

  // Setup timeline controls
  setupTimelineControls();

  // Load historical events
  loadHistoricalEvents();

  console.log("Timeline features initialized");
}

// Generate historical data for timeline
function generateHistoricalData() {
  const years = [
    2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021,
    2022, 2023, 2024,
  ];

  years.forEach((year) => {
    historicalData[year] = {
      globalGNI: Math.round(Math.random() * 50000 + 20000),
      topCountries: generateTopCountries(year),
      economicEvents: generateEconomicEvents(year),
      growthRate: (Math.random() * 8 - 2).toFixed(1),
    };
  });
}

// Generate top countries for a specific year
function generateTopCountries(year) {
  const countries = [
    "United States",
    "China",
    "Japan",
    "Germany",
    "United Kingdom",
    "France",
    "India",
    "Italy",
    "Canada",
    "Brazil",
  ];
  return countries.slice(0, 5).map((country) => ({
    name: country,
    gni: Math.round(Math.random() * 80000 + 20000),
    growth: (Math.random() * 10 - 2).toFixed(1),
  }));
}

// Generate economic events for a specific year
function generateEconomicEvents(year) {
  const events = {
    2008: ["بحران مالی جهانی", "سقوط بازارهای مالی"],
    2010: ["بازیابی اقتصادی", "برنامه‌های محرک اقتصادی"],
    2015: ["کاهش قیمت نفت", "تغییرات نرخ ارز"],
    2020: ["بحران کووید-19", "رکود اقتصادی جهانی"],
    2022: ["تورم جهانی", "جنگ اوکراین"],
    2024: ["بازیابی اقتصادی", "فن‌آوری‌های نوظهور"],
  };

  return events[year] || [`رویداد اقتصادی ${year}`, `تغییرات بازار ${year}`];
}

// Initialize timeline chart
function initializeTimelineChart() {
  const ctx = document.getElementById("timelineChart");
  if (!ctx) return;

  const years = Object.keys(historicalData)
    .map(Number)
    .sort((a, b) => a - b);
  const gniData = years.map((year) => historicalData[year].globalGNI);

  timelineChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: years,
      datasets: [
        {
          label: "میانگین GNI جهانی",
          data: gniData,
          borderColor: "#3b82f6",
          backgroundColor: "rgba(59, 130, 246, 0.1)",
          borderWidth: 3,
          fill: true,
          tension: 0.4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          mode: "index",
          intersect: false,
          callbacks: {
            label: function (context) {
              return `GNI: $${context.parsed.y.toLocaleString()}`;
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: false,
          ticks: {
            callback: function (value) {
              return "$" + value.toLocaleString();
            },
          },
        },
      },
      interaction: {
        mode: "nearest",
        axis: "x",
        intersect: false,
      },
    },
  });
}

// Setup timeline controls
function setupTimelineControls() {
  const slider = document.getElementById("timelineSlider");
  const currentYearSpan = document.getElementById("currentYear");
  const playBtn = document.getElementById("playTimeline");
  const pauseBtn = document.getElementById("pauseTimeline");
  const resetBtn = document.getElementById("resetTimeline");

  if (slider) {
    slider.addEventListener("input", function () {
      currentTimelineYear = parseInt(this.value);
      currentYearSpan.textContent = currentTimelineYear;
      updateTimelineData(currentTimelineYear);
    });
  }

  if (playBtn) {
    playBtn.addEventListener("click", playTimeline);
  }

  if (pauseBtn) {
    pauseBtn.addEventListener("click", pauseTimeline);
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", resetTimeline);
  }
}

// Play timeline animation
function playTimeline() {
  if (isTimelinePlaying) return;

  isTimelinePlaying = true;
  document.getElementById("playTimeline").classList.add("active");

  timelineInterval = setInterval(() => {
    const slider = document.getElementById("timelineSlider");
    let currentValue = parseInt(slider.value);

    if (currentValue >= 2024) {
      currentValue = 2010;
    } else {
      currentValue++;
    }

    slider.value = currentValue;
    slider.dispatchEvent(new Event("input"));

    if (currentValue === 2024) {
      pauseTimeline();
    }
  }, 1000);
}

// Pause timeline animation
function pauseTimeline() {
  isTimelinePlaying = false;
  document.getElementById("playTimeline").classList.remove("active");

  if (timelineInterval) {
    clearInterval(timelineInterval);
    timelineInterval = null;
  }
}

// Reset timeline
function resetTimeline() {
  pauseTimeline();

  const slider = document.getElementById("timelineSlider");
  slider.value = 2024;
  slider.dispatchEvent(new Event("input"));
}

// Update timeline data for specific year
function updateTimelineData(year) {
  if (!historicalData[year]) return;

  const data = historicalData[year];

  // Update chart highlight
  if (timelineChart) {
    timelineChart.data.datasets[0].pointBackgroundColor =
      timelineChart.data.labels.map((label) =>
        label === year ? "#ef4444" : "#3b82f6"
      );
    timelineChart.update("none");
  }

  // Update map markers with historical data
  updateMapWithHistoricalData(year);
}

// Update map with historical data
function updateMapWithHistoricalData(year) {
  const data = historicalData[year];

  // Add historical markers or update existing ones
  allCountries.forEach((country) => {
    const historicalGNI = Math.round(
      parseFloat(country.gniPerCapita || "0") * (0.8 + Math.random() * 0.4)
    );

    // Update popup content with historical data
    const marker = markers.find((m) => m.countryName === country.name);
    if (marker) {
      // Update marker popup with historical data
      const popupContent = `
                <div class="country-popup">
                    <div class="popup-header">
                        <h6><strong>${country.name}</strong></h6>
                        <div class="country-flag">${getCountryFlag(
                          country.name
                        )}</div>
                    </div>
                    <div class="country-live-data">
                        <div class="live-data-grid">
                            <div class="live-data-item">
                                <div class="live-data-icon">💰</div>
                                <div class="live-data-content">
                                    <div class="live-data-value">$${historicalGNI.toLocaleString()}</div>
                                    <div class="live-data-label">GNI ${year}</div>
                                </div>
                            </div>
                            <div class="live-data-item">
                                <div class="live-data-icon">📊</div>
                                <div class="live-data-content">
                                    <div class="live-data-value">${
                                      data.growthRate
                                    }%</div>
                                    <div class="live-data-label">رشد ${year}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;

      if (marker.marker) {
        marker.marker.getPopup().setContent(popupContent);
      }
    }
  });
}

// Load historical events
function loadHistoricalEvents() {
  const eventsList = document.getElementById("eventsList");
  if (!eventsList) return;

  const majorEvents = [
    {
      year: 2008,
      content: "بحران مالی جهانی - سقوط بازارهای مالی و رکود اقتصادی",
    },
    {
      year: 2010,
      content: "بازیابی اقتصادی - برنامه‌های محرک اقتصادی در سراسر جهان",
    },
    { year: 2015, content: "کاهش شدید قیمت نفت - تأثیر بر اقتصادهای نفتی" },
    { year: 2020, content: "بحران کووید-19 - رکود اقتصادی بی‌سابقه" },
    { year: 2022, content: "تورم جهانی - جنگ اوکراین و اختلالات زنجیره تأمین" },
    { year: 2024, content: "بازیابی اقتصادی - رشد فن‌آوری‌های نوظهور" },
  ];

  eventsList.innerHTML = majorEvents
    .map(
      (event) => `
        <div class="event-item">
            <div class="event-year">${event.year}</div>
            <div class="event-content">${event.content}</div>
        </div>
    `
    )
    .join("");
}

// Initialize advanced analytics
function initializeAdvancedAnalytics() {
  console.log("Initializing advanced analytics...");

  // Generate analytics data
  generateAnalyticsData();

  // Initialize correlation analysis
  initializeCorrelationAnalysis();

  // Initialize clustering analysis
  initializeClusteringAnalysis();

  // Initialize prediction analysis
  initializePredictionAnalysis();

  // Initialize AI insights
  initializeAIInsights();

  // Setup analytics controls
  setupAnalyticsControls();

  console.log("Advanced analytics initialized");
}

// Generate analytics data
function generateAnalyticsData() {
  analyticsData = {
    correlations: calculateCorrelations(),
    clusters: performClustering(),
    predictions: generatePredictions(),
    insights: generateInsights(),
  };
}

// Calculate correlations between different metrics
function calculateCorrelations() {
  const correlations = [
    {
      metric1: "GNI",
      metric2: "GDP Growth",
      strength: 0.85,
      description: "همبستگی قوی مثبت",
    },
    {
      metric1: "Population",
      metric2: "Economic Growth",
      strength: -0.32,
      description: "همبستگی منفی متوسط",
    },
    {
      metric1: "Income Level",
      metric2: "Life Expectancy",
      strength: 0.78,
      description: "همبستگی قوی مثبت",
    },
    {
      metric1: "Education",
      metric2: "Innovation",
      strength: 0.91,
      description: "همبستگی بسیار قوی",
    },
    {
      metric1: "Infrastructure",
      metric2: "Foreign Investment",
      strength: 0.67,
      description: "همبستگی مثبت",
    },
  ];

  return correlations;
}

// Perform clustering analysis
function performClustering() {
  const clusters = [
    {
      id: 1,
      name: "کشورهای پیشرفته",
      countries: [
        "United States",
        "Germany",
        "Japan",
        "United Kingdom",
        "France",
      ],
      avgGNI: 45000,
      characteristics: "اقتصاد پیشرفته، فن‌آوری بالا",
    },
    {
      id: 2,
      name: "کشورهای نوظهور",
      countries: ["China", "India", "Brazil", "Russia", "South Africa"],
      avgGNI: 12000,
      characteristics: "رشد سریع، جمعیت بالا",
    },
    {
      id: 3,
      name: "کشورهای در حال توسعه",
      countries: [
        "Nigeria",
        "Pakistan",
        "Bangladesh",
        "Vietnam",
        "Philippines",
      ],
      avgGNI: 3500,
      characteristics: "پتانسیل رشد بالا",
    },
    {
      id: 4,
      name: "کشورهای کوچک ثروتمند",
      countries: ["Luxembourg", "Switzerland", "Norway", "Singapore", "Qatar"],
      avgGNI: 65000,
      characteristics: "اقتصاد کوچک اما ثروتمند",
    },
  ];

  return clusters;
}

// Generate predictions
function generatePredictions() {
  const predictions = {};

  allCountries.forEach((country) => {
    const currentGNI = parseFloat(
      country.gniPerCapita?.replace(/,/g, "") || "0"
    );
    const growthRate = (Math.random() * 8 - 2) / 100; // -2% to +6%

    predictions[country.name] = {
      current: currentGNI,
      predicted1Year: Math.round(currentGNI * (1 + growthRate)),
      predicted3Year: Math.round(currentGNI * Math.pow(1 + growthRate, 3)),
      predicted5Year: Math.round(currentGNI * Math.pow(1 + growthRate, 5)),
      confidence: Math.random() * 0.3 + 0.7, // 70-100% confidence
      factors: ["توسعه فن‌آوری", "سرمایه‌گذاری خارجی", "ثبات سیاسی"],
    };
  });

  return predictions;
}

// Generate AI insights
function generateInsights() {
  return {
    topCountries: [
      {
        name: "United States",
        score: 95,
        reason: "اقتصاد قوی و فن‌آوری پیشرفته",
      },
      { name: "China", score: 92, reason: "رشد سریع و جمعیت بالا" },
      { name: "Germany", score: 88, reason: "صنعت قوی و صادرات بالا" },
      { name: "Japan", score: 85, reason: "فن‌آوری پیشرفته و نوآوری" },
      { name: "United Kingdom", score: 82, reason: "خدمات مالی قوی" },
    ],
    emergingTrends: [
      "رشد فن‌آوری‌های سبز و انرژی‌های تجدیدپذیر",
      "افزایش تجارت الکترونیک و دیجیتال",
      "تمرکز بر اقتصاد دانش‌بنیان",
      "رشد اقتصادهای آسیایی",
      "توسعه فن‌آوری‌های هوشمند",
    ],
    recommendations: [
      "سرمایه‌گذاری در فن‌آوری‌های نوظهور",
      "توسعه زیرساخت‌های دیجیتال",
      "بهبود سیستم‌های آموزشی",
      "تقویت تجارت بین‌المللی",
      "تمرکز بر توسعه پایدار",
    ],
  };
}

// Initialize correlation analysis
function initializeCorrelationAnalysis() {
  const ctx = document.getElementById("correlationChart");
  if (!ctx) return;

  const correlations = analyticsData.correlations;
  const labels = correlations.map((c) => `${c.metric1} ↔ ${c.metric2}`);
  const data = correlations.map((c) => Math.abs(c.strength));
  const colors = correlations.map((c) =>
    c.strength > 0 ? "#10b981" : "#ef4444"
  );

  correlationChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        {
          label: "قدرت همبستگی",
          data: data,
          backgroundColor: colors,
          borderColor: colors,
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              const correlation = correlations[context.dataIndex];
              return `${correlation.description}: ${(
                correlation.strength * 100
              ).toFixed(1)}%`;
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 1,
          ticks: {
            callback: function (value) {
              return (value * 100).toFixed(0) + "%";
            },
          },
        },
      },
    },
  });

  // Update correlation results
  updateCorrelationResults();
}

// Update correlation results
function updateCorrelationResults() {
  const resultsContainer = document.getElementById("correlationResults");
  if (!resultsContainer) return;

  const correlations = analyticsData.correlations;

  resultsContainer.innerHTML = correlations
    .map(
      (correlation) => `
        <div class="correlation-result">
            <div>
                <strong>${correlation.metric1} ↔ ${correlation.metric2}</strong>
                <div class="small text-muted">${correlation.description}</div>
            </div>
            <div class="correlation-strength">
                ${(correlation.strength * 100).toFixed(1)}%
            </div>
        </div>
    `
    )
    .join("");
}

// Initialize clustering analysis
function initializeClusteringAnalysis() {
  const ctx = document.getElementById("clusteringChart");
  if (!ctx) return;

  const clusters = analyticsData.clusters;
  const labels = clusters.map((c) => c.name);
  const data = clusters.map((c) => c.countries.length);
  const colors = [
    "#3b82f6",
    "#10b981",
    "#f59e0b",
    "#ef4444",
    "#8b5cf6",
    "#06b6d4",
  ];

  clusteringChart = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: labels,
      datasets: [
        {
          data: data,
          backgroundColor: colors.slice(0, clusters.length),
          borderWidth: 2,
          borderColor: "#ffffff",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              const cluster = clusters[context.dataIndex];
              return `${cluster.name}: ${
                cluster.countries.length
              } کشور (میانگین GNI: $${cluster.avgGNI.toLocaleString()})`;
            },
          },
        },
      },
    },
  });

  // Update cluster info
  updateClusterInfo();
}

// Update cluster information
function updateClusterInfo() {
  const clusterInfo = document.getElementById("clusterInfo");
  if (!clusterInfo) return;

  const clusters = analyticsData.clusters;

  clusterInfo.innerHTML = clusters
    .map(
      (cluster) => `
        <div class="cluster-item">
            <div class="cluster-header">${cluster.name}</div>
            <div class="cluster-countries">
                ${cluster.countries.join(", ")}
            </div>
            <small class="text-muted">میانگین GNI: $${cluster.avgGNI.toLocaleString()}</small>
        </div>
    `
    )
    .join("");
}

// Initialize prediction analysis
function initializePredictionAnalysis() {
  const ctx = document.getElementById("predictionChart");
  if (!ctx) return;

  // Initialize with empty data
  predictionChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: ["2024", "2025", "2026", "2027", "2028", "2029"],
      datasets: [
        {
          label: "پیش‌بینی GNI",
          data: [],
          borderColor: "#8b5cf6",
          backgroundColor: "rgba(139, 92, 246, 0.1)",
          borderWidth: 3,
          fill: true,
          tension: 0.4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              return `GNI: $${context.parsed.y.toLocaleString()}`;
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: false,
          ticks: {
            callback: function (value) {
              return "$" + value.toLocaleString();
            },
          },
        },
      },
    },
  });

  // Populate country dropdown
  populatePredictionCountries();
}

// Populate prediction countries dropdown
function populatePredictionCountries() {
  const select = document.getElementById("predictionCountry");
  if (!select) return;

  const countries = allCountries.slice(0, 20); // Top 20 countries

  select.innerHTML =
    '<option value="">انتخاب کنید...</option>' +
    countries
      .map(
        (country) => `<option value="${country.name}">${country.name}</option>`
      )
      .join("");

  // Add event listener
  select.addEventListener("change", function () {
    if (this.value) {
      runPrediction(this.value);
    }
  });
}

// Run prediction for selected country
function runPrediction(countryName) {
  const prediction = analyticsData.predictions[countryName];
  if (!prediction) return;

  const period = parseInt(document.getElementById("predictionPeriod").value);
  const years = ["2024"];
  const data = [prediction.current];

  for (let i = 1; i <= period; i++) {
    years.push((2024 + i).toString());
    if (i === 1) data.push(prediction.predicted1Year);
    else if (i === 3) data.push(prediction.predicted3Year);
    else if (i === 5) data.push(prediction.predicted5Year);
    else
      data.push(
        Math.round(
          prediction.current * Math.pow(1 + (Math.random() * 0.06 - 0.02), i)
        )
      );
  }

  // Update chart
  predictionChart.data.labels = years;
  predictionChart.data.datasets[0].data = data;
  predictionChart.update();

  // Show prediction result
  showPredictionResult(countryName, prediction, period);
}

// Show prediction result
function showPredictionResult(countryName, prediction, period) {
  const controls = document.querySelector(".prediction-controls");
  const existingResult = controls.querySelector(".prediction-result");

  if (existingResult) {
    existingResult.remove();
  }

  const resultDiv = document.createElement("div");
  resultDiv.className = "prediction-result";

  const predictedValue =
    period === 1
      ? prediction.predicted1Year
      : period === 3
      ? prediction.predicted3Year
      : period === 5
      ? prediction.predicted5Year
      : prediction.predicted5Year;

  const growth = (
    ((predictedValue - prediction.current) / prediction.current) *
    100
  ).toFixed(1);
  const trendClass =
    growth > 0 ? "trend-up" : growth < 0 ? "trend-down" : "trend-stable";
  const trendText = growth > 0 ? "رشد" : growth < 0 ? "کاهش" : "ثابت";

  resultDiv.innerHTML = `
        <h6>پیش‌بینی ${countryName}</h6>
        <div class="prediction-value">$${predictedValue.toLocaleString()}</div>
        <div class="mt-2">
            <span class="trend-indicator ${trendClass}">${trendText} ${Math.abs(
    growth
  )}%</span>
            <small class="text-muted d-block mt-1">اعتماد: ${(
              prediction.confidence * 100
            ).toFixed(0)}%</small>
        </div>
        <div class="mt-2">
            <small><strong>عوامل کلیدی:</strong></small>
            <div class="small text-muted">${prediction.factors.join(", ")}</div>
        </div>
    `;

  controls.appendChild(resultDiv);
}

// Initialize AI insights
function initializeAIInsights() {
  updateTopCountries();
  updateEmergingTrends();
  updateAIRecommendations();
}

// Update top countries
function updateTopCountries() {
  const container = document.getElementById("topCountries");
  if (!container) return;

  const topCountries = analyticsData.insights.topCountries;

  container.innerHTML = topCountries
    .map(
      (country) => `
        <div class="d-flex justify-content-between align-items-center mb-2">
            <div>
                <strong>${country.name}</strong>
                <div class="small text-muted">${country.reason}</div>
            </div>
            <div class="badge bg-primary">${country.score}/100</div>
        </div>
    `
    )
    .join("");
}

// Update emerging trends
function updateEmergingTrends() {
  const container = document.getElementById("emergingTrends");
  if (!container) return;

  const trends = analyticsData.insights.emergingTrends;

  container.innerHTML = trends
    .map(
      (trend) => `
        <div class="d-flex align-items-start mb-2">
            <i class="bi bi-arrow-up-circle text-success me-2 mt-1"></i>
            <div class="small">${trend}</div>
        </div>
    `
    )
    .join("");
}

// Update AI recommendations
function updateAIRecommendations() {
  const container = document.getElementById("aiRecommendations");
  if (!container) return;

  const recommendations = analyticsData.insights.recommendations;

  container.innerHTML = recommendations
    .map(
      (rec) => `
        <div class="d-flex align-items-start mb-2">
            <i class="bi bi-lightbulb text-warning me-2 mt-1"></i>
            <div class="small">${rec}</div>
        </div>
    `
    )
    .join("");
}

// Setup analytics controls
function setupAnalyticsControls() {
  // Cluster count slider
  const clusterSlider = document.getElementById("clusterCount");
  const clusterValue = document.getElementById("clusterValue");

  if (clusterSlider && clusterValue) {
    clusterSlider.addEventListener("input", function () {
      clusterValue.textContent = this.value;
      // Re-run clustering with new count
      setTimeout(() => {
        analyticsData.clusters = performClustering();
        updateClusterInfo();
      }, 500);
    });
  }

  // Export analytics
  const exportBtn = document.getElementById("exportAnalytics");
  if (exportBtn) {
    exportBtn.addEventListener("click", exportAnalyticsData);
  }

  // Fullscreen analytics
  const fullscreenBtn = document.getElementById("fullscreenAnalytics");
  if (fullscreenBtn) {
    fullscreenBtn.addEventListener("click", toggleFullscreenAnalytics);
  }

  // Refresh analytics
  const refreshBtn = document.getElementById("refreshAnalytics");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", refreshAnalytics);
  }
}

// Export analytics data
function exportAnalyticsData() {
  const data = {
    correlations: analyticsData.correlations,
    clusters: analyticsData.clusters,
    predictions: analyticsData.predictions,
    insights: analyticsData.insights,
    exportDate: new Date().toISOString(),
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "analytics_data.json";
  a.click();
  URL.revokeObjectURL(url);

  showAlert("داده‌های تحلیل با موفقیت دانلود شد", "success");
}

// Toggle fullscreen analytics
function toggleFullscreenAnalytics() {
  const analyticsCard = document.querySelector(
    "#analyticsTabContent .tab-pane.active"
  );
  if (analyticsCard) {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      analyticsCard.requestFullscreen();
    }
  }
}

// Refresh analytics
function refreshAnalytics() {
  const container = document.getElementById("analyticsTabContent");
  if (container) {
    container.classList.add("analytics-processing");

    setTimeout(() => {
      generateAnalyticsData();
      updateCorrelationResults();
      updateClusterInfo();
      updateTopCountries();
      updateEmergingTrends();
      updateAIRecommendations();
      container.classList.remove("analytics-processing");

      showAlert("تحلیل‌ها بروزرسانی شدند", "success");
    }, 2000);
  }
}
