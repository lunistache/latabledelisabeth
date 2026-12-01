// Build statique sans dépendance : node build.mjs
// - assemble src/pages/*.html avec les partials (head, header, footer)
// - transforme <pic ...> en <picture> responsive (AVIF + WebP)
// - copie assets/ vers dist/
import { readFileSync, writeFileSync, mkdirSync, readdirSync, cpSync, rmSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const SRC = join(ROOT, "src");
const DIST = join(ROOT, "dist");

// Renseigner le domaine définitif (ex. "https://www.delizia-versailles.fr") pour activer
// les URL canoniques, Open Graph absolues et le sitemap.
const SITE_URL = "https://lunistache.github.io/latabledelisabeth";

const dims = JSON.parse(readFileSync(join(ROOT, "assets/img/dims.json"), "utf8"));
const partial = (name) => readFileSync(join(SRC, "partials", name + ".html"), "utf8");

function attrs(str) {
  const out = {};
  for (const m of str.matchAll(/([a-z-]+)(?:="([^"]*)")?/g)) out[m[1]] = m[2] ?? true;
  return out;
}

function picture(a) {
  const d = dims[a.src];
  if (!d) throw new Error(`Image inconnue : ${a.src}`);
  const sizes = a.sizes || "100vw";
  const set = (ext) => d.sizes.map((w) => `assets/img/${a.src}-${w}.${ext} ${w}w`).join(", ");
  const mid = d.sizes[Math.min(1, d.sizes.length - 1)];
  const w = mid, h = Math.round((d.h / d.w) * mid);
  const eager = a.eager === true;
  return `<picture${a.class ? ` class="${a.class}"` : ""}>` +
    `<source type="image/avif" srcset="${set("avif")}" sizes="${sizes}">` +
    `<img src="assets/img/${a.src}-${mid}.webp" srcset="${set("webp")}" sizes="${sizes}" width="${w}" height="${h}" alt="${a.alt ?? ""}"` +
    (eager ? ` fetchpriority="high" decoding="async"` : ` loading="lazy" decoding="async"`) +
    (a.style ? ` style="${a.style}"` : "") + `></picture>`;
}

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
cpSync(join(ROOT, "assets"), join(DIST, "assets"), { recursive: true, filter: (p) => !p.endsWith("dims.json") });
for (const f of ["favicon.svg", "robots.txt"]) if (existsSync(join(SRC, "static", f))) cpSync(join(SRC, "static", f), join(DIST, f));

const pages = readdirSync(join(SRC, "pages")).filter((f) => f.endsWith(".html"));
const urls = [];
for (const file of pages) {
  let html = readFileSync(join(SRC, "pages", file), "utf8");
  // Métadonnées en tête de fichier : <!-- title: ... | description: ... | nav: ... -->
  const meta = {};
  html = html.replace(/^<!--([\s\S]*?)-->\s*/, (_, m) => {
    for (const line of m.split("\n")) {
      const i = line.indexOf(":");
      if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
    return "";
  });
  const path = file === "index.html" ? "/" : "/" + file;
  const canonical = SITE_URL ? `<link rel="canonical" href="${SITE_URL}${path}">\n  <meta property="og:url" content="${SITE_URL}${path}">` : "";
  const ogImage = SITE_URL ? SITE_URL + "/assets/img/og-image.jpg" : "assets/img/og-image.jpg";
  let head = partial("head")
    .replaceAll("{{title}}", meta.title)
    .replaceAll("{{description}}", meta.description)
    .replaceAll("{{canonical}}", canonical)
    .replaceAll("{{ogImage}}", ogImage)
    .replaceAll("{{robots}}", meta.robots || "index, follow");
  let header = partial("header").replace(`data-nav="${meta.nav}"`, `data-nav="${meta.nav}" aria-current="page"`);
  html = html
    .replace("{{head}}", head)
    .replace("{{header}}", header)
    .replace("{{footer}}", partial("footer"))
    .replace(/<pic\s+([^>]*?)\/?>/g, (_, a) => picture(attrs(a)));
  writeFileSync(join(DIST, file), html);
  if (meta.robots !== "noindex") urls.push(path);
}

if (SITE_URL) {
  const sm = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${SITE_URL}${u}</loc></url>`).join("\n") + `\n</urlset>\n`;
  writeFileSync(join(DIST, "sitemap.xml"), sm);
  writeFileSync(join(DIST, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);
}
console.log(`✓ ${pages.length} pages générées dans dist/`);
