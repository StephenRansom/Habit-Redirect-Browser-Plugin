"use strict";

const $ = (id) => document.getElementById(id);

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

async function render() {
  const settings = await browser.storage.local.get(DEFAULTS);
  const active = isActive(settings);
  $("status").textContent = statusText(settings);
  $("active-controls").hidden = !active;
  $("resume").hidden = active;
}

for (const button of document.querySelectorAll("[data-pause]")) {
  button.addEventListener("click", () =>
    browser.storage.local.set({ pausedUntil: Date.now() + Number(button.dataset.pause) * 60_000 })
  );
}
$("off").addEventListener("click", () => browser.storage.local.set({ enabled: false }));
$("resume").addEventListener("click", () => browser.storage.local.set({ enabled: true, pausedUntil: 0 }));
$("settings").addEventListener("click", async () => {
  await browser.runtime.openOptionsPage();
  window.close();
});

browser.storage.onChanged.addListener(render);
render();
