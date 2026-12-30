"use strict";

// Redirect top-level navigations to blocked sites
browser.webRequest.onBeforeRequest.addListener(
  async ({ url }) => {
    const redirectUrl = redirectFor(url, await browser.storage.local.get(DEFAULTS));
    return redirectUrl ? { redirectUrl } : {};
  },
  { urls: ["*://*/*"], types: ["main_frame"] },
  ["blocking"]
);

// Open the settings page on first install
browser.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === "install") browser.runtime.openOptionsPage();
});
