"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const lib = require("../src/lib.js");

const settings = (over) => ({ ...lib.DEFAULTS, blocked: ["reddit.com"], targets: ["https://a.org/", "https://b.org/"], ...over });

test("parses blocked sites down to a hostname", () => {
  for (const s of ["reddit.com", "www.reddit.com", "https://www.Reddit.com/r/all", "reddit.com."]) {
    assert.equal(lib.parseBlocked(s), "reddit.com");
  }
  assert.equal(lib.parseBlocked("not a site"), null);
});

test("parses targets into http(s) URLs", () => {
  assert.equal(lib.parseTarget("a.org/page?x=1"), "https://a.org/page?x=1");
  assert.equal(lib.parseTarget("http://a.org"), "http://a.org/");
  assert.equal(lib.parseTarget("file:///etc/passwd"), null);
  assert.equal(lib.parseTarget("javascript:alert(1)"), null);
});

test("parses lists, dropping blanks and duplicates and reporting bad lines", () => {
  assert.deepEqual(lib.parseList("reddit.com\n\n www.reddit.com \nbad site", lib.parseBlocked), {
    values: ["reddit.com"],
    invalid: ["bad site"],
  });
});

test("matches the site and subdomains only", () => {
  assert.ok(lib.isBlocked("https://reddit.com/", ["reddit.com"]));
  assert.ok(lib.isBlocked("https://old.reddit.com/r/all", ["reddit.com"]));
  assert.ok(!lib.isBlocked("https://notreddit.com/", ["reddit.com"]));
  assert.ok(!lib.isBlocked("https://a.org/?u=reddit.com", ["reddit.com"]));
});

test("redirects blocked sites to a chosen target", () => {
  assert.equal(lib.redirectFor("https://reddit.com/", settings(), 0, () => 0), "https://a.org/");
  assert.equal(lib.redirectFor("https://reddit.com/", settings(), 0, () => 0.99), "https://b.org/");
  assert.equal(lib.redirectFor("https://c.org/", settings()), null);
});

test("never picks a blocked target", () => {
  const url = "https://reddit.com/";
  assert.equal(lib.redirectFor(url, settings({ targets: ["https://old.reddit.com/", "https://a.org/"] }), 0, () => 0), "https://a.org/");
  assert.equal(lib.redirectFor(url, settings({ targets: ["https://reddit.com/"] })), null);
  assert.equal(lib.redirectFor(url, settings({ targets: [] })), null);
});

test("respects off and pause, and resumes when the pause ends", () => {
  const url = "https://reddit.com/";
  assert.equal(lib.redirectFor(url, settings({ enabled: false })), null);
  assert.equal(lib.redirectFor(url, settings({ pausedUntil: 1000 }), 999), null);
  assert.ok(lib.redirectFor(url, settings({ pausedUntil: 1000 }), 1000));
});
