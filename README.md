# Amara Rebecca Eze · Academic Website

A static academic website (HTML, CSS, and vanilla JavaScript) for GitHub Pages.
All of the content lives in plain text files in `content/`: YAML for lists and
Markdown for longer writing. You can edit it directly on GitHub without touching
any code, and every change is published automatically.

- **Public address (planned):** https://beckyvicks2.github.io
- **No server, database, or paid service.** GitHub builds and hosts the site for free.

---

## Contents

1. [How the site works](#1-how-the-site-works)
2. [Preview the site on your computer](#2-preview-the-site-on-your-computer)
3. [Publish on GitHub Pages](#3-publish-on-github-pages)
4. [Connect a custom domain](#4-connect-a-custom-domain)
5. [Editing basics: YAML, Markdown, and drafts](#5-editing-basics)
6. [Update your biography](#6-update-your-biography)
7. [Add publications](#7-add-publications)
8. [Add research projects](#8-add-research-projects)
9. [Add awards](#9-add-awards)
10. [Add conferences and talks](#10-add-conferences-and-talks)
11. [Upload photographs](#11-upload-photographs)
12. [Publish blog posts](#12-publish-blog-posts)
13. [Update your CV](#13-update-your-cv)
14. [Add a Math Lab app](#14-add-a-math-lab-app)
15. [Other updates: news, timeline, teaching, service, and skills](#15-other-updates)
16. [Folder structure](#16-folder-structure)
17. [Dependencies and external network requirements](#17-dependencies-and-external-network-requirements)
18. [Accessibility, privacy, and SEO](#18-accessibility-privacy-and-seo)
19. [Troubleshooting](#19-troubleshooting)

---

## 1. How the site works

```
content/   (your words and data)  ─┐
src/       (design and scripts)    ├─►  scripts/build.mjs  ─►  _site/  (the finished website)
lab/       (Math Lab apps)         │
static/    (photos, PDFs, icons)  ─┘
```

When you push a change to GitHub, a GitHub Action (`.github/workflows/deploy.yml`) runs the
build, generates your CV and résumé PDFs, and publishes `_site/` to GitHub Pages. This
takes about one minute.

**Drafts stay private.** Anything marked `review: pending` is hidden from the public site.
It is visible only in the local preview (`npm run dev`), where a yellow **Draft** banner marks it.
Placeholder notes (lines that start with `TODO:`) are also hidden on the public site.

---

## 2. Preview the site on your computer

You only need this if you want to see changes before publishing. Editing on GitHub works without it.

1. Install **Node.js 20 or newer** from https://nodejs.org (choose the LTS version).
2. Open a terminal in this folder and run:
   ```bash
   npm install        # first time only
   npm run dev        # preview WITH drafts and placeholders
   ```
3. Open **http://localhost:8080**. The site rebuilds every time you save a file; refresh the page to see the change.

| Command | What it does |
|---|---|
| `npm run dev` | Preview with drafts visible (yellow banners) |
| `npm start` | Preview exactly as the public will see it |
| `npm run build` | Build the public site into `_site/` |
| `npm run pdf` | Create the CV and résumé PDFs from the CV pages (needs Google Chrome) |
| `npm run build:offline` | Make `_offline/`, a copy you can open by double-clicking `index.html` (no server needed) |

---

## 3. Publish on GitHub Pages

One-time setup (about 10 minutes):

1. Sign in to GitHub as **Beckyvicks2**.
2. Create a new repository named exactly **`Beckyvicks2.github.io`** and set it to **Public**.
   GitHub Pages is free for public repositories. With this name, the site is served at
   `https://beckyvicks2.github.io`.
3. Upload this whole folder to the repository. The easiest way is
   [GitHub Desktop](https://desktop.github.com): *File → Add local repository*, then *Publish*.
   Make sure the hidden `.github` folder is included, because it holds the publishing workflow.
   If you use the command line instead:
   ```bash
   git init && git add . && git commit -m "Initial website"
   git branch -M main
   git remote add origin https://github.com/Beckyvicks2/Beckyvicks2.github.io.git
   git push -u origin main
   ```
4. In the repository, open **Settings → Pages**, and under *Build and deployment → Source* choose **GitHub Actions**.
5. Open the **Actions** tab and wait for the green check mark. Your site is live.

**If you use a different repository name** (for example `website`), the address becomes
`https://beckyvicks2.github.io/website`. Update `url:` in `content/site.yml` to match. Every
link in the site is relative, so nothing else needs to change.

### Editing directly on GitHub (no installation needed)

Open any file under `content/` on github.com, click the **pencil icon**, make your change,
and click **Commit changes**. The site updates about a minute later. If the build fails, the
**Actions** tab shows a readable message that names the file and line to fix.

---

## 4. Connect a custom domain

1. Buy a domain, such as `amaraeze.com`, from a registrar.
2. In `content/site.yml`, set:
   ```yaml
   url: "https://www.amaraeze.com"
   custom_domain: "www.amaraeze.com"
   ```
3. At your registrar, add a **CNAME** record for `www` pointing to `beckyvicks2.github.io`.
   For the bare domain (`amaraeze.com`), add **A** records pointing to GitHub's IP addresses
   (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153).
4. In **Settings → Pages**, enter the domain and tick **Enforce HTTPS** once it is available.

Official guide: https://docs.github.com/pages/configuring-a-custom-domain-for-your-github-pages-site

---

## 5. Editing basics

### YAML (`.yml` files)
- Indentation matters. Use **spaces, never tabs**, and keep items in a list aligned.
- Put text that contains a colon `:` or starts with a special character inside `"quotes"`.
- Lines starting with `#` are comments and are ignored.
- To add an item, copy an existing one, paste it, and change the values.

### Markdown (`.md` files)
- `## Heading`, `**bold**`, `*italic*`, `[link text](https://...)`, `- bullet`
- Math: `$x^2$` inline, or `$$ ... $$` on its own lines for display equations (rendered by KaTeX).
- Code: fenced with three backticks and a language name, e.g. ```` ```python ````.
- Charts: a fenced block with the language `chart` containing a Chart.js configuration in JSON:
  ````
  ```chart
  {"type":"bar","data":{"labels":["Model A","Model B"],"datasets":[{"label":"Accuracy","data":[0.91,0.94]}]}}
  ```
  ````
- Placeholders: start a paragraph with `TODO:`. It shows as a dashed box in the preview and is removed from the public site.

### Drafts and review
Long text that I drafted for you is marked `review: pending` at the top of the file. Read it in
the preview, edit as you like, then change it to `review: approved` to publish it. Currently pending:

| File | Page |
|---|---|
| `content/pages/about.md` | About Me |
| `content/pages/dissertation.md` | Dissertation research |
| `content/pages/lessons.md` | Lessons from My Ph.D. Journey |
| `content/pages/teaching-philosophy.md` | Teaching philosophy |
| `content/pages/speaker-kit.md` | Speaker kit (bios) |
| `content/projects/*.md` (7 files) | Project pages (results and datasets still to add) |
| `content/blog/2026-12-11-what-is-a-variational-inequality.md` | Sample blog post |
| `content/data/mentorship.yml` (`review:`) | "Who did what" section |
| `content/data/service.yml` (`why_review:`) | Short "why this role matters" sentences |

---

## 6. Update your biography

- **Name, position, short intro, links, emails, tagline:** `content/site.yml`
- **Full story:** `content/pages/about.md`
- **Headshot:** put the photo in `static/img/` and set `photo:` in `site.yml`
  (for example `photo: "img/new-headshot.jpg"`). Square photos at least 800 × 800 pixels look best.
- **Research interests on the homepage:** `interests:` in `site.yml`
- **Research area cards** (with the three explanation levels): `content/data/research.yml`

---

## 7. Add publications

Edit `content/data/publications.yml`. Copy an existing entry to the top and change it:

```yaml
- id: eze-2027-short-title-in-lowercase      # becomes the page address: publications/<id>/
  title: "Full Title of the Article"
  authors:
    - { name: "Amara R. Eze", me: true }     # me: true shows your name in bold
    - { name: "Olaniyi S. Iyiola" }
  venue: "Journal Name"
  volume: "12"
  issue: "3"
  article: "1234"          # or pages: "100–120"
  year: 2027
  date: "2027-05-14"
  status: published        # published | accepted | preprint | submitted | in-preparation
  type: journal            # journal | conference | preprint | other
  doi: "10.xxxx/xxxxx"
  url: "https://publisher-link"
  pdf: "files/papers/my-paper.pdf"   # only if you are allowed to share it (file in static/files/papers/)
  code: "https://github.com/Beckyvicks2/repo"
  abstract: "Paste the official abstract here."
  summary: "Optional plain-language summary."
  keywords: ["keyword one", "keyword two"]
  areas: [variational-inequalities, machine-learning]   # ids from research.yml
```

- **Submitted and in-preparation** manuscripts stay hidden unless you add `public: true`.
- **BibTeX** and the **copy-citation** text are generated automatically. To use your own, add `bibtex: |` followed by the entry, indented.
- The publications page, each paper's own page, the CV, the search index, and the homepage counter all update automatically.
- **Abstracts:** the `abstract:` fields are empty for now. Paste each official abstract when convenient; until then a short summary written for the site is shown, labelled as such.

---

## 8. Add research projects

Create a new file in `content/projects/`, for example `content/projects/asthma-risk-model.md`.
The file name becomes the address (`projects/asthma-risk-model/`). Start from an existing project file:

```markdown
---
title: "Asthma Risk Prediction"
category: "Healthcare analytics"      # used for the filter buttons
summary: "One-sentence description for the project card."
status: in-progress                   # in-progress | completed | live
areas: [environmental-health, machine-learning]
publications: []                      # publication ids
talks: [nsea-2026]                    # talk ids
github: "https://github.com/Beckyvicks2/asthma-risk"
demo: ""                              # e.g. lab/optimization-visualizer/
image: "img/projects/asthma.png"      # optional card image in static/img/projects/
review: approved
---

## Research problem
...
## Results
| Model | Accuracy |
|---|---|
| Baseline | 0.85 |
```

Recommended sections: Overview, Research problem, Motivation, Mathematical formulation, Dataset,
Methodology, Algorithms and computational tools, Numerical experiments, Results and visualizations,
Limitations, Contributions, and Related publications (listed automatically). Sections that contain
only `TODO:` placeholders are removed from the public page.

---

## 9. Add awards

Edit `content/data/awards.yml`:

```yaml
- id: siam-2027-poster
  title: "Best Poster Award"
  organization: "SIAM Annual Meeting"
  date: "2027-07"
  category: poster        # presentation | poster | academic | scholarship | travel
  description: "One or two sentences."
  talk: some-talk-id      # optional: links to the talk on the talks page
  image: "img/awards/siam-2027.jpg"   # optional certificate or photo
```

Travel grants use the one-line format at the bottom of the file. Dollar amounts are intentionally not shown.

---

## 10. Add conferences and talks

Edit `content/data/talks.yml`:

```yaml
- id: jmm-2027
  date: "2027-01"
  title: "Title of Your Talk"          # leave "" for attendance only
  event: "Joint Mathematics Meetings 2027"
  organizer: "AMS and MAA"
  city: "Seattle, Washington"
  country: "USA"
  lat: 47.6062                         # map position (right-click a place in Google Maps to copy it)
  lng: -122.3321
  type: oral                           # oral | poster | three-minute-thesis | seminar | workshop | attendance | invited
  abstract: "..."
  slides: "files/talks/jmm-2027-slides.pdf"   # optional (static/files/talks/)
  poster: ""
  website: "https://..."
  areas: [image-reconstruction]
```

A few entries still have `type: presentation` because neither the CV nor Prof. Iyiola's website
says whether they were oral or poster presentations. Change each one to `oral` or `poster` when you can.

**Upcoming vs. past is automatic.** A talk dated after today appears under "Upcoming" on the Talks
page and in "What's next" on the homepage, then moves into its year once the date passes. The site
rebuilds itself every Monday so this stays current without you doing anything. News items work the same way.

**Photos for a talk or award:** give a gallery album `talk: <talk id>` (see section 11). Its photos
then appear as small clickable pictures right on that talk, and on every award whose `talk:` is the
same id, plus a "See in gallery" button. For an award with no talk (a travel grant, say), add
`album: <album id>` to the award in `awards.yml` instead.

---

## 11. Upload photographs

1. Resize photos before uploading, to about **1600 px** on the long side (and optionally a
   **600 px** thumbnail). The free web tool https://squoosh.app does this in the browser.
   Phone photos straight from the camera are often 3–5 MB; resized ones are about 200 KB.
2. Put them in `static/img/gallery/<album-name>/`.
3. List them in `content/data/gallery.yml` with a caption, date, location, and **alt text**
   (a short description for screen-reader users). The format is at the top of the file.

The Gallery page and menu link appear automatically once the first album exists. Only publish
photos you are authorized to share, and get permission from anyone identifiable, especially students.

Milestone photos for the Ph.D. journey go in `timeline.yml` (`photos:` on each milestone).

---

## 12. Publish blog posts

Create `content/blog/YYYY-MM-DD-short-title.md`:

```markdown
---
title: "Post Title"
date: "2027-02-01"
category: "Research insights"   # e.g. Mathematical explanations, Tutorials, Ph.D. reflections
tags: [optimization, python]
summary: "One-sentence teaser."
review: approved
---

Your text, with $math$, code blocks, tables, images, and charts.
```

Reading time, search, categories, and related articles are generated automatically. The Blog link
appears in the menu once at least one post is approved.

---

## 13. Update your CV

The **CV page** (`/cv/`), the **résumé page** (`/resume/`), and both **PDFs** are generated from the
same data as the rest of the site, so they stay up to date automatically. They never include
your home address, phone numbers, references' contact details, or mentees' names.

- Education, appointments, and the résumé summary: `content/data/cv.yml`
- "Last updated" date: `cv.last_updated` in `site.yml`
- **To use your own designed PDF instead**, put it at `static/files/cv/Amara_Eze_CV.pdf`
  (or `Amara_Eze_Resume.pdf`). The automatic version is then skipped.

---

## 14. Add a Math Lab app

Each app is a folder in `lab/`:

```
lab/my-new-app/
  app.html    the controls and canvas (an HTML fragment, without <html> or <body>)
  app.js      the code (vanilla JavaScript; may use the shared helpers in src/js/lab-common.js)
  notes.md    optional "mathematical background" text shown under the app (Markdown + LaTeX)
```

Then add an entry to `content/data/lab.yml`:

```yaml
- id: my-new-app            # must match the folder name
  title: "Fractional Dynamical Systems Visualizer"
  status: live              # live | coming-soon
  chart: true               # only if the app uses Chart.js
  illustration: fractional  # card image if no preview is given
  preview: "img/lab/my-new-app.png"   # optional screenshot in static/img/lab/
  description: "What the app does."
  background: "Short mathematical background; $LaTeX$ allowed."
  related: [fractional-systems]
  source: "https://github.com/Beckyvicks2/my-new-app"
```

The app gets its own page at `lab/my-new-app/` with the site header, footer, and theme.
Helpers available in `app.js` through `window.Lab`:
`setupCanvas(canvas, w, h)`, `contours(ctx, f, domain, w, h)`, `colors()` (theme-aware palette),
`onTheme(fn)`, `reduce` (true if the visitor prefers reduced motion), and `rng(seed)` / `randn(r)`.
Look at `lab/optimization-visualizer/` for a complete, short example.

---

## 15. Other updates

| To change… | Edit |
|---|---|
| News (the four newest appear on the homepage) | `content/data/news.yml` |
| Ph.D. timeline milestones | `content/data/timeline.yml` |
| Courses, teaching materials | `content/data/teaching.yml` (`resources:` for files in `static/files/teaching/`) |
| Mentorship cohorts and projects | `content/data/mentorship.yml` |
| Reviewing, judging, leadership, memberships | `content/data/service.yml` |
| Skills, tools, certifications | `content/data/skills.yml` (mark certifications `completed` or `in-progress`) |
| Research funding | `content/data/grants.yml` (add pending proposals only once awarded) |
| Homepage statistics | `highlights:` in `site.yml` (counted automatically from your data) |
| "Research in pictures" strip at the top of the homepage | `content/data/figures.yml` (images in `static/img/figures/`) |
| "What's next" on the homepage | Future-dated talks in `talks.yml` plus `upcoming:` in `mentorship.yml` |

---

## 16. Folder structure

```
content/
  site.yml                 settings, profile, links, homepage text
  data/*.yml               publications, talks, awards, timeline, teaching, …
  pages/*.md               about, dissertation, lessons, teaching philosophy, speaker kit
  projects/*.md            one file per project page
  blog/*.md                one file per post
src/
  css/main.css             all styles (colors and fonts are at the top)
  js/                      site behaviour, hero animation, map, filters, gallery
lab/<app>/                 Math Lab applications
static/                    copied as-is: img/, files/cv/, files/papers/, favicon, …
scripts/
  build.mjs                the site generator
  lib/                     page layout, Markdown/LaTeX rendering, illustrations
  pdf.mjs                  CV/résumé PDF generation
  serve.mjs                local preview server
.github/workflows/deploy.yml   automatic publishing to GitHub Pages
```

**Changing the design:** colors are CSS variables at the top of `src/css/main.css`.
The current palette is plum, rose pink, orchid violet and blush. The variable names are kept
from the first design: `--navy` is plum, `--gold` is rose, `--teal` is violet, `--ivory` is blush,
and `--grad` is the plum-to-magenta gradient used for buttons and the name. The dark-mode set is
under `[data-theme="dark"]`. To try a different color, change the hex code (for example `#d6589a`)
and save.

---

## 17. Dependencies and external network requirements

All libraries are **pinned to exact versions** in `package.json` and are copied into the site at
build time. Visitors' browsers never load code from a CDN.

| Library | Version | Used for |
|---|---|---|
| KaTeX | 0.19.1 | Math, rendered at build time (only the CSS and fonts are served) |
| marked | 18.4.1 | Markdown to HTML (build time only) |
| js-yaml | 5.6.0 | Reading YAML (build time only) |
| Chart.js | 4.6.3 | Charts in the Math Lab and in Markdown `chart` blocks |
| Leaflet | 1.9.4 | Conference map |
| Cormorant Garamond, Inter | Fontsource 5.3.1 | Self-hosted fonts (SIL Open Font License) |

**External requests made by visitors' browsers:** only the conference map's background tiles,
from CARTO's basemap service (`*.basemaps.cartocdn.com`, OpenStreetMap data, free for this use).
If the tiles can't load, the markers and the full list of events still work. There are no
analytics, cookies, or trackers.

**Build-time requirements:** Node.js 20+, plus Google Chrome or Chromium for the PDFs (already
available on GitHub's build machines).

---

## 18. Accessibility, privacy, and SEO

- Built to **WCAG 2.2 AA**: semantic HTML, skip link, keyboard-operable menus, tabs, search
  (Ctrl+K or `/`), and gallery; visible focus outlines; checked color contrast in light and dark
  modes; descriptive alt text; and `prefers-reduced-motion` support (animations stop and the hero
  shows a still frame). Every page was checked with axe-core in both themes.
- **Privacy:** no residential address, phone numbers, immigration information, student names,
  grades, or evaluations appear anywhere. Uploaded images in the Image Recovery demo never leave
  the visitor's browser. There is no contact form; visitors reach you by email and profile links.
- **SEO:** unique titles and descriptions, canonical URLs, Open Graph and Twitter cards with a
  sharing image, `sitemap.xml`, `robots.txt`, and structured data (Person, ScholarlyArticle,
  BlogPosting). Every publication, project, and post has its own shareable address.

---

## 19. Troubleshooting

| Problem | Fix |
|---|---|
| The Actions build is red | Open the failed run; the message names the YAML file and line. Usually a missing quote or wrong indentation. |
| A page is missing on the live site | Check for `review: pending` in that file. |
| A LaTeX formula shows as red code | The formula has a typo; the build log prints a warning with the formula. |
| Photos are slow to load | Resize them first (see section 11). |
| The map is blank but markers show | The map tile service is temporarily unreachable; the list below the map still works. |
| Changes aren't visible | Wait a minute for the Action to finish, then refresh with Ctrl+Shift+R. |
