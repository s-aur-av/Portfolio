# Saurav Thakuria — Cartoon Portfolio

Static site: **HTML5 + CSS3 + vanilla JavaScript only.** No framework, no build step, no runtime libraries.
Deploy the folder as-is to Vercel, Netlify, GitHub Pages or any static host.

## Files
- `index.html` — content, SEO metadata, JSON-LD, inline SVG icon sprite
- `styles.css` — all styling (tokens at the top; dark theme via `[data-theme="dark"]`)
- `script.js` — nav, theme, scroll-spy, hero parallax, reveal, contact form (mailto)
- `assets/` — artwork (hero / about / contact), `og-image.jpg`, self-hosted fonts (Permanent Marker, DM Sans; OFL licensed)
- `favicon.svg`, `robots.txt`, `sitemap.xml`

## Editing content
- Skills: each pill is a plain `<li>` in the Skills panel — move an item between groups to change how it is presented.
- Projects: each card is one `<article class="project">`; add `data-reveal style="--i:N"` for the staggered entrance.
- Resume button points to `https://sauravthakuriaportfolio.in/Resume.pdf`. If you add `Resume.pdf` to this folder, change it to `Resume.pdf`.
- The contact form opens the visitor's email app (`mailto:`). For server-side delivery, point it at a form service and replace the submit handler in `script.js`.
