# Class of 2028 Countdown

A [Quarto](https://quarto.org) website that counts down to graduation for the
United States Military Academy Class of 2028, with photos of West Point from Wikimedia Commons.
CY350 Lab 5.

## Layout

| Path | Purpose |
|------|---------|
| `_quarto.yml` | Site config: navbar, footer, theme, script include |
| `_variables.yml` | **All dates and photo credits live here** |
| `_brand.yml` | Color palette and fonts (Source Serif 4 / IBM Plex Mono) |
| `index.qmd` | Home page: photo hero, live countdown, switchable progress charts |
| `milestones.qmd` | Timeline from R-Day to graduation, led by the days left to each |
| `about.qmd` | About the site, photo credits, disclaimer |
| `assets/css/theme.scss` | Custom SCSS: hero, progress line, timeline |
| `assets/js/countdown.js` | Fills in every live number in the browser |
| `assets/js/progress-viz.js` | Progress views on the home page: line, pie, weeks, by year, plus a table |
| `assets/img/` | Resized photos (credits in `about.qmd`) and favicon |

## Working on the site

```bash
quarto preview            # live-reloading local preview
quarto render             # build into _site/ (git-ignored)
quarto publish gh-pages   # build and push to the gh-pages branch (GitHub Pages)
```

## Changing a date

Edit `_variables.yml` and re-render. Graduation is **Saturday, 20 May 2028**
and 500th Night is **23 January 2027**. The other milestone dates are estimates
until USMA publishes its calendar.

Any element can show a live number:

```html
<span data-countdown data-target="2028-05-20T10:00:00-04:00" data-unit="days"></span>
```

`data-unit` can be `days` (default), `weeks`, `saturdays` or `armynavy`.
Add `data-suffix=" days to go"` to append text, and `data-done="..."` for the
text to show once the date has passed.

## Progress views

The home page can show progress four ways: a line, a pie split by class year,
one square per week, or a bar per class year. The viewer's choice is remembered
in their browser, and `index.html#view-pie` (or `-line`, `-weeks`, `-years`)
links straight to one. Class-year start dates are in `_variables.yml` under
`years`.

## Photos

All photos come from Wikimedia Commons and are credited on the page where
they appear and on the About page. If you add a photo, add its credit to
`_variables.yml` and to the list in `about.qmd`.

*Unofficial student project. Not affiliated with USMA, the U.S. Army, or the DoD.*
