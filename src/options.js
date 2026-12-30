"use strict";

// Shorthand for getElementById.
const $ = (id) => document.getElementById(id);

// Fills the form with the saved lists.
async function load() {
  const { blocked, targets } = await browser.storage.local.get(DEFAULTS);
  $("blocked").value = blocked.join("\n");
  $("targets").value = targets.join("\n");
}

// Validates and saves both lists, then reports the result.
$("form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const blocked = parseList($("blocked").value, parseBlocked);
  const targets = parseList($("targets").value, parseTarget);

  const invalid = [...blocked.invalid, ...targets.invalid];
  if (invalid.length) {
    $("message").textContent = `Not saved. These aren't valid websites:\n${invalid.join("\n")}`;
    return;
  }

  const lists = { blocked: blocked.values, targets: targets.values };
  await browser.storage.local.set(lists);
  await load();

  const usable = usableTargets(lists);
  const messages = ["Saved."];
  if (!usable.length) {
    messages.push("Nothing will be redirected until you add a target that isn't blocked.");
  } else if (usable.length < lists.targets.length) {
    messages.push("Targets on blocked sites will be skipped.");
  }
  $("message").textContent = messages.join("\n");
});

// Clears the old message once the user starts editing.
$("form").addEventListener("input", () => { $("message").textContent = ""; });
load();
