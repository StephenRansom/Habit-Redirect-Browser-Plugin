# Habit Redirect

A Firefox extension for breaking the habit of opening sites and doomscrolling, wasting time, etc. Navigate to a site on
your blocked list and you are instead sent to a random site from your target list.

Everything is stored locally, no data is collected.

## How to use

- Blocking `scroller.com` also blocks its subdomains, such as `old.scroller.com`.
- Click the toolbar icon to pause for 5, 15, or 60 minutes, or to turn redirecting off.
- Nothing is redirected until there is at least one target that isn't itself blocked.
- Tabs already open on a blocked site are left alone until their next page load.


## Development

### Testing in the browser

  1. Open `about:debugging#/runtime/this-firefox`
  2. Click `Load Temporary Add-on...` and pick `src/manifest.json`

### Automated tests
  Run the tests with `node --test`.
