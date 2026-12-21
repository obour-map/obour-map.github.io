const RASTER_IMAGE_URL = "new-obour-numbered-map.png";
const RASTER_BOUNDS = [
  [30.1564788, 31.4346556],
  [30.3663899, 31.7854116],
];

const map = L.map("map", {
  zoomControl: true,
  preferCanvas: true,
});

const streetMap = L.tileLayer(
  "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  {
    maxZoom: 20,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  },
);

const satelliteImagery = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  {
    maxZoom: 20,
    attribution:
      "Tiles &copy; Esri, Maxar, Earthstar Geographics, and the GIS User Community",
  },
);

const satelliteLabels = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
  {
    maxZoom: 20,
    attribution: "Labels &copy; Esri",
  },
);

const hybridSatelliteMap = L.layerGroup([satelliteImagery, satelliteLabels]);

streetMap.addTo(map);
map.setView([30.2614, 31.61], 11);
L.control.scale({ imperial: false }).addTo(map);

const loading = document.querySelector("#loading");
const errorMessage = document.querySelector("#error");
const errorDetail = document.querySelector("#error-detail");
const opacityInput = document.querySelector("#opacity");
const opacityValue = document.querySelector("#opacity-value");
const coordinates = document.querySelector("#coordinates");

let locationMarker;
let locationAccuracy;

const rasterLayer = L.imageOverlay(RASTER_IMAGE_URL, RASTER_BOUNDS, {
  opacity: Number(opacityInput.value) / 100,
  alt: "New Obour numbered map",
});

map.on("mousemove", ({ latlng }) => {
  coordinates.textContent = `${latlng.lat.toFixed(5)}° N, ${latlng.lng.toFixed(5)}° E`;
});

map.on("contextmenu", ({ latlng }) => {
  const coordinateText = `${latlng.lat.toFixed(6)}, ${latlng.lng.toFixed(6)}`;
  const menu = document.createElement("div");
  const value = document.createElement("code");
  const copyButton = document.createElement("button");
  const status = document.createElement("span");

  menu.className = "coordinate-menu";
  value.className = "coordinate-menu-value";
  value.textContent = coordinateText;
  copyButton.className = "coordinate-copy-button";
  copyButton.type = "button";
  copyButton.textContent = "Copy coordinates";
  status.className = "coordinate-copy-status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");

  copyButton.addEventListener("click", async () => {
    try {
      await copyText(coordinateText);
      copyButton.textContent = "Copied!";
      status.textContent = `${coordinateText} copied to clipboard`;
    } catch (error) {
      copyButton.textContent = "Copy failed";
      status.textContent = "Select the coordinates above and copy them manually";
      console.error("Could not copy coordinates:", error);
    }
  });

  menu.append(value, copyButton, status);
  L.popup({ closeButton: true, className: "coordinate-popup" })
    .setLatLng(latlng)
    .setContent(menu)
    .openOn(map);
});

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.setAttribute("readonly", "");
  textArea.style.position = "fixed";
  textArea.style.opacity = "0";
  document.body.appendChild(textArea);
  textArea.select();
  const copied = document.execCommand("copy");
  textArea.remove();

  if (!copied) {
    throw new Error("Clipboard copy was rejected");
  }
}

opacityInput.addEventListener("input", () => {
  const opacity = Number(opacityInput.value) / 100;
  opacityValue.value = `${opacityInput.value}%`;

  rasterLayer.setOpacity(opacity);
});

function showRasterError() {
  loading.hidden = true;
  errorDetail.textContent = "Reload the page or check that the map image is available.";
  errorMessage.hidden = false;
}

rasterLayer.once("load", () => {
  loading.hidden = true;
});

rasterLayer.once("error", showRasterError);
rasterLayer.addTo(map);
map.fitBounds(RASTER_BOUNDS, { padding: [18, 18] });

L.control
  .layers(
    {
      Streets: streetMap,
      "Hybrid satellite": hybridSatelliteMap,
    },
    {
      "New Obour map": rasterLayer,
    },
    { collapsed: window.matchMedia("(max-width: 640px)").matches },
  )
  .addTo(map);

const MapToolsControl = L.Control.extend({
  options: { position: "topleft" },

  onAdd() {
    const container = L.DomUtil.create("div", "map-tools leaflet-control");
    const locationButton = createMapToolButton(
      container,
      "◎",
      "Go to my current location",
    );

    L.DomEvent.disableClickPropagation(container);
    L.DomEvent.disableScrollPropagation(container);

    locationButton.addEventListener("click", () => {
      locationButton.classList.add("locating");
      locationButton.setAttribute("aria-busy", "true");
      map.locate({
        setView: true,
        maxZoom: 16,
        enableHighAccuracy: true,
        timeout: 12000,
      });
    });

    map.on("locationfound", ({ latlng, accuracy }) => {
      locationButton.classList.remove("locating");
      locationButton.removeAttribute("aria-busy");

      if (locationMarker) {
        locationMarker.setLatLng(latlng);
        locationAccuracy.setLatLng(latlng).setRadius(accuracy);
      } else {
        locationAccuracy = L.circle(latlng, {
          radius: accuracy,
          color: "#246746",
          weight: 1,
          fillColor: "#6db489",
          fillOpacity: 0.18,
        }).addTo(map);
        locationMarker = L.circleMarker(latlng, {
          radius: 8,
          color: "#fff",
          weight: 3,
          fillColor: "#246746",
          fillOpacity: 1,
        })
          .addTo(map)
          .bindPopup(`Your location<br>Accuracy: about ${Math.round(accuracy)} m`);
      }

      locationMarker.openPopup();
    });

    map.on("locationerror", ({ message }) => {
      locationButton.classList.remove("locating");
      locationButton.removeAttribute("aria-busy");
      L.popup()
        .setLatLng(map.getCenter())
        .setContent(`Location unavailable: ${message}`)
        .openOn(map);
    });

    return container;
  },
});

function createMapToolButton(container, text, label) {
  const button = L.DomUtil.create("button", "map-tool-button", container);
  button.type = "button";
  button.textContent = text;
  button.title = label;
  button.setAttribute("aria-label", label);
  return button;
}

new MapToolsControl().addTo(map);

map.addControl(
  new L.Control.LinearMeasurement({
    unitSystem: "metric",
    color: "#FF0080",
    type: "line",
  }),
);

const rasterElement = rasterLayer.getElement();

if (rasterElement) {
  rasterElement.addEventListener("error", showRasterError, { once: true });

  if (rasterElement.complete && rasterElement.naturalWidth > 0) {
    loading.hidden = true;
  }
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js").catch((error) => {
      console.error("Service worker registration failed:", error);
    });
  });
}

