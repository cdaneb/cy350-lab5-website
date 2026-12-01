# Class of 2028 Countdown

A [Quarto](https://quarto.org) website that counts down to graduation for the
United States Military Academy Class of 2028, styled in West Point black, gray, and gold.
CY350 Lab 5.

## Layout

| Path | Purpose |
|------|---------|
| `_quarto.yml` | Site config: navbar, footer, theme, script include |
| `_variables.yml` | **All dates live here** (graduation + milestones) |
| `_brand.yml` | Color palette and fonts (Cinzel / Source Sans 3) |
| `index.qmd` | Home page with the live countdown |
| `milestones.qmd` | 500th Night, Ring Weekend, Branch Night, etc., each with a mini countdown |
| `about.qmd` | About the site and the dates |
| `assets/css/theme.scss` | Custom SCSS: hero, countdown, milestone cards |
| `assets/js/countdown.js` | Updates every `[data-countdown]` element in the browser |
| `assets/img/` | Favicon |

## Working on the site

```bash
quarto preview            # live-reloading local preview
quarto render             # build into _site/ (git-ignored)
quarto publish gh-pages   # build and push to the gh-pages branch (GitHub Pages)
```

## Changing a date

Edit `_variables.yml` and re-render. Graduation is set to **27 May 2028** (the
Saturday before Memorial Day). That date and the milestone dates are estimates
until USMA publishes its official calendar.

Any element can become a countdown:

```html
<div data-countdown data-target="2028-05-27T10:00:00-04:00" data-done="Graduated!"></div>
```

Add `data-mode="full"` to show hours, minutes, and seconds as well as days.

*Unofficial student project. Not affiliated with USMA, the U.S. Army, or the DoD.*
