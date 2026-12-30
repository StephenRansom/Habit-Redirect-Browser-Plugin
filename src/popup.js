"use strict";

// Shortcut for getElementById
const $ = (id) => document.getElementById(id);

// Describes the current state for display in the popup
function statusText(settings) {
  if (!settings.enabled) return "Off until you resume.";
  if (!isActive(settings)) {
    const time = new Date(settings.pausedUntil).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    return `Paused until ${time}.`;
  }
  if (!settings.blocked.length) return "No blocked sites yet. Add some to get started.";
  if (!usableTargets(settings).length) return "No usable targets, so nothing is redirected. Add one to get started.";
  return "Redirecting is on. Pause for:";
}

// Update the status text and shows the buttons that apply
async function render() {
  const settings = await browser.storage.local.get(DEFAULTS);
  const active = isActive(settings);
  $("status").textContent = statusText(settings);
  $("active-controls").hidden = !active;
  $("resume").hidden = active;
}

// Pause for the number of minutes on the clicked button
for (const button of document.querySelectorAll("[data-pause]")) {
  button.addEventListener("click", () =>
    browser.storage.local.set({ pausedUntil: Date.now() + Number(button.dataset.pause) * 60_000 })
  );
}
// Turn redirecting off until resumed
$("off").addEventListener("click", () => browser.storage.local.set({ enabled: false }));
// Turn redirecting on and clears any pause
$("resume").addEventListener("click", () => browser.storage.local.set({ enabled: true, pausedUntil: 0 }));
// Open the settings page and closes the popup
$("settings").addEventListener("click", async () => {
  await browser.runtime.openOptionsPage();
  window.close();
});

browser.storage.onChanged.addListener(render);
render();
