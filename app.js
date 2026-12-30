"use strict";

const elements = {
  selector: document.querySelector("#refrigerant"),
  wc: document.querySelector("#wc"),
  tw: document.querySelector("#tw"),
  gross: document.querySelector("#gross"),
  charge: document.querySelector("#charge"),
  alerts: document.querySelector("#alerts"),
  maxNet: document.querySelector("#max-net"),
  maxGross: document.querySelector("#max-gross"),
  remaining: document.querySelector("#remaining"),
  cylinderCount: document.querySelector("#cylinder-count"),
};

let refrigerants = [];

function selectedTemperature() {
  return Number(document.querySelector('input[name="reference-temp"]:checked').value);
}

function numericValue(input) {
  if (input.value.trim() === "") return null;
  const value = Number(input.value);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

function formatPounds(value) {
  return `${value.toLocaleString(undefined, { maximumFractionDigits: 2 })} <small>lb</small>`;
}

function addAlert(message, danger = false) {
  const alert = document.createElement("p");
  alert.className = danger ? "alert alert-danger" : "alert";
  alert.textContent = message;
  elements.alerts.append(alert);
}

function render() {
  const refrigerant = refrigerants.find(({ id }) => id === elements.selector.value);
  const wc = numericValue(elements.wc);
  const tw = numericValue(elements.tw);
  const gross = numericValue(elements.gross);
  const charge = numericValue(elements.charge);
  const temperature = selectedTemperature();

  elements.alerts.replaceChildren();
  elements.maxNet.innerHTML = `— <small>lb</small>`;
  elements.maxGross.innerHTML = `— <small>lb</small>`;
  elements.remaining.innerHTML = `Enter weights <small>lb</small>`;
  elements.cylinderCount.textContent = "—";

  if (!refrigerant) {
    addAlert("Refrigerant data is unavailable. Check data/refrigerants.json and reload.");
    return;
  }

  const sg = temperature === 77 ? refrigerant.sg77f : refrigerant.sg130f;
  const tempLabel = `${temperature}°F`;
  if (sg === null || !Number.isFinite(sg) || sg <= 0) {
    addAlert(`SG data at ${tempLabel} is missing or unverified. No fill limit is calculated; verify and update data/refrigerants.json before use.`, true);
  } else {
    if (sg < 1) {
      addAlert(`SG ${sg} is below 1.0 at ${tempLabel}; liquid density is lower than water. Verify the refrigerant's safety class and handling requirements—SG does not determine flammability.`, true);
    }

    if (wc !== null && wc > 0) {
      const maxNetFillLb = 0.80 * wc * sg;
      elements.maxNet.innerHTML = formatPounds(maxNetFillLb);

      if (tw !== null) {
        const maxGrossLb = maxNetFillLb + tw;
        elements.maxGross.innerHTML = formatPounds(maxGrossLb);
        if (gross !== null) {
          const remainingLb = Math.max(0, maxGrossLb - gross);
          elements.remaining.innerHTML = formatPounds(remainingLb);
          if (gross > maxGrossLb) addAlert("Current gross weight exceeds the calculated maximum gross weight. Stop and verify the cylinder and reading.", true);
        } else {
          elements.remaining.innerHTML = `Enter gross weight <small>lb</small>`;
        }
      } else {
        elements.remaining.innerHTML = `Enter tare weight <small>lb</small>`;
      }

      if (charge !== null && charge > 0) {
        elements.cylinderCount.textContent = String(Math.ceil(charge / maxNetFillLb));
      }
    } else if (charge !== null && charge > 0) {
      addAlert("Enter a valid tank WC to estimate cylinder count.");
    }
  }

  const pressure = refrigerant.minCylinderPsig;
  if (pressure !== null && Number.isFinite(pressure)) {
    if (pressure > 400) {
      addAlert(`Required minimum cylinder service pressure (${pressure} psig) exceeds a standard 400 psig cylinder. Do not use a 400 psig cylinder.`, true);
    }
  } else {
    addAlert("Minimum cylinder service pressure is not verified for this refrigerant. Check manufacturer and cylinder requirements.");
  }

  if (refrigerant.safetyClass.toLowerCase().includes("a2l")) {
    addAlert("A2L refrigerant: confirm cylinder, transport, ventilation, ignition-control, and local requirements.", true);
  }
}

async function loadRefrigerants() {
  try {
    const response = await fetch("./data/refrigerants.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data) || data.length === 0) throw new Error("Expected a non-empty refrigerant array");
    refrigerants = data;
    elements.selector.replaceChildren(...data.map((refrigerant) => {
      const option = document.createElement("option");
      option.value = refrigerant.id;
      option.textContent = `${refrigerant.name} · ${refrigerant.safetyClass}`;
      return option;
    }));
    render();
  } catch (error) {
    elements.selector.replaceChildren(new Option("Unable to load refrigerants", ""));
    elements.selector.disabled = true;
    elements.alerts.replaceChildren();
    addAlert(`Could not load refrigerant data (${error.message}). Open this app through a local web server, not directly as a file.`, true);
  }
}

document.querySelector("#calculator").addEventListener("input", render);
elements.charge.addEventListener("input", render);
elements.selector.addEventListener("change", render);
document.querySelectorAll('input[name="reference-temp"]').forEach((input) => input.addEventListener("change", render));

const aboutDialog = document.querySelector("#about-dialog");
document.querySelector("#about-button").addEventListener("click", () => aboutDialog.showModal());
document.querySelector("#footer-about").addEventListener("click", () => aboutDialog.showModal());
document.querySelector("#close-about").addEventListener("click", () => aboutDialog.close());
document.querySelector("#close-about-bottom").addEventListener("click", () => aboutDialog.close());
aboutDialog.addEventListener("click", (event) => {
  if (event.target === aboutDialog) aboutDialog.close();
});

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js", {
      scope: "./",
      updateViaCache: "none",
    }).then((registration) => {
      if (navigator.onLine) {
        registration.update().catch((error) => {
          console.warn("Service worker update check deferred; the cached app remains available.", error);
        });
      }
    }).catch((error) => {
      console.error("Service worker registration failed:", error);
    });
  });
}

loadRefrigerants();
