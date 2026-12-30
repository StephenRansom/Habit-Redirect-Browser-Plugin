"use strict";

browser.webRequest.onBeforeRequest.addListener(
  async ({ url }) => {
    const redirectUrl = redirectFor(url, await browser.storage.local.get(DEFAULTS));
    return redirectUrl ? { redirectUrl } : {};
  },
  { urls: ["*://*/*"], types: ["main_frame"] },
  ["blocking"]
);

browser.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === "install") browser.runtime.openOptionsPage();
});
