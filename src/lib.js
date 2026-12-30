"use strict";

const DEFAULTS = {
  blocked: [], // hostnames, e.g. "reddit.com"
  targets: [], // full URLs
  enabled: true,
  pausedUntil: 0, // epoch ms
};

// Parses text as an http(s) URL, assuming https if no scheme is given; null if invalid
function parseUrl(text) {
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : `https://${text}`);
    return /^https?:$/.test(url.protocol) ? url : null;
  } catch {
    return null;
  }
}

// Removes the optional trailing dot from a hostname
function cleanHost(hostname) {
  return hostname.replace(/\.$/, "");
}

// "https://www.Reddit.com/r/all" -> "reddit.com"; null if invalid.
function parseBlocked(text) {
  const url = parseUrl(text);
  return url && cleanHost(url.hostname).replace(/^www\./, "");
}

// "example.com" -> "https://example.com/"; null if invalid.
function parseTarget(text) {
  const url = parseUrl(text);
  return url && url.href;
}

// Parses one entry per line into unique values plus the lines that were invalid.
function parseList(text, parse) {
  const values = new Set();
  const invalid = [];
  for (const line of text.split("\n").map((l) => l.trim()).filter(Boolean)) {
    const value = parse(line);
    if (value) values.add(value);
    else invalid.push(line);
  }
  return { values: [...values], invalid };
}

// True if the URL is on a blocked site or one of its subdomains.
function isBlocked(url, blocked) {
  const host = cleanHost(new URL(url).hostname);
  return blocked.some((b) => host === b || host.endsWith(`.${b}`));
}

// Returns the targets that aren't themselves blocked.
function usableTargets({ targets, blocked }) {
  return targets.filter((t) => !isBlocked(t, blocked));
}

// True if redirecting is turned on and not paused.
function isActive({ enabled, pausedUntil }, now = Date.now()) {
  return enabled && now >= pausedUntil;
}

// Returns the URL to redirect to, or null to let the navigation through.
function redirectFor(url, settings, now = Date.now(), random = Math.random) {
  if (!isActive(settings, now) || !isBlocked(url, settings.blocked)) return null;
  const targets = usableTargets(settings);
  return targets.length ? targets[Math.floor(random() * targets.length)] : null;
}

if (typeof module !== "undefined") {
  module.exports = { DEFAULTS, parseBlocked, parseTarget, parseList, isBlocked, usableTargets, isActive, redirectFor };
}
