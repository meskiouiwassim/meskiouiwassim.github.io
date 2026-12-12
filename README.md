# My Portfolio

My personal portfolio website, hand-built with plain HTML, CSS and JavaScript (no frameworks or libraries).

**Live site:** https://YOUR-USERNAME.github.io

## Features

- Big serif headline whose letters slide in, and hop when you hover them
- Stickers in the hero you can drag around (mouse or finger)
- Skills ticker that speeds up and leans when you scroll
- Project list with a colour wipe on hover and a preview card that follows the cursor
- Custom cursor that changes depending on what you're pointing at
- Text that slides up line by line as you scroll
- Live local-time clock in the footer
- Mobile: full-screen menu, project descriptions shown inline, tap feedback
- Respects the "reduce motion" accessibility setting

## Files

| File | What it does |
|------|--------------|
| `index.html` | Page content. Replace the `[brackets]` and the example projects with your own |
| `style.css` | All styling. Colours and fonts are variables at the top |
| `script.js` | Interactions, one small function per feature |

## Run it locally

Just open `index.html` in a browser. Or run a tiny local server:

```bash
python -m http.server 8000
```

then visit http://localhost:8000

## Deploy to GitHub Pages

1. Create a repo called `YOUR-USERNAME.github.io`
2. Push these files to the `main` branch
3. Go to **Settings → Pages**, set the source to `main` / root
4. Your site will be live at `https://YOUR-USERNAME.github.io` in a minute or two
