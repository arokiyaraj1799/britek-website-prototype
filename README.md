# Bri-Tek Technologies — website prototype

A working prototype built during a University of Birmingham micro-internship, delivered with
Gradcore for **Bri-Tek Technologies**, a Bolton-based manufacturer of LED lighting, solar PV,
battery storage, EV charging and far-infrared heating.

**Live demo → [bri-tek.netlify.app](https://bri-tek.netlify.app)**

The brief was not "build a website". It was a procurement decision: should the company rebuild,
on what platform, and with which partner. This prototype exists so the recommendation could be
demonstrated rather than described — and so any provider quoting for the work would be quoting
against something concrete instead of a blank brief.

---

## What it demonstrates

**Room visualiser** — pick a space type, fitting and colour temperature and see how the light
lands, with a live lux and connected-load readout. Everything it shows visually is also produced
as a sentence, so it works without sight.

**AI specifier** — describe a space, or paste a competitor product code, and get a matched
specification back with quantity and layout.

**Direct replacement table** — the most common trade enquiry, answered on the page: *"I have
someone else's spec, give me the equivalent."* Every parameter is compared, and anything the
source document doesn't state is flagged rather than assumed.

**Savings calculator** — floor area, mounting height, existing wattage and running hours in;
annual saving, payback, electricity saved and carbon avoided out. A typical 2,400 m² warehouse
replacing 400 W metal halide returns roughly £6,814 a year at an 11-month payback.

**Proposal generator** — turns the calculator inputs into a branded, printable draft proposal.

**Embeddable assistant** — a self-contained module that injects its own markup and styles and
has no dependency on the host page, so it can be dropped onto the existing site with a single
script tag while a rebuild is still in progress. `widget.html` demonstrates it running on a mock
of an older, unrelated theme.

---

## Accessibility

The site is built for the buyers most trade websites lock out, and the implementation is real
rather than described:

- Skip-to-content link, `<main>` landmark and labelled navigation on every page
- A persistent access-settings panel — high contrast, larger text, readable spacing, strong focus
  outlines — applied site-wide and remembered between visits
- Live regions that announce calculator and visualiser results to screen readers as they change
- A text equivalent of the room visualiser, generated from its actual state
- Captioned walkthrough with a synchronised transcript
- Unbroken heading order, every form control labelled, `prefers-reduced-motion` respected

Benchmarked against **WCAG 2.2 AA** and **EN 301 549**, the procurement standard that appears in
UK and European public-sector tenders.

---

## Running it

Static HTML, CSS and vanilla JavaScript — no build step, no dependencies, no framework.

```bash
git clone https://github.com/<user>/britek-website-prototype.git
cd britek-website-prototype
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

| File | Purpose |
|---|---|
| `index.html` | Home — visualiser, specifier, replacement table, calculator, proposal generator |
| `products.html` | Product ranges with semantic search (matches on meaning, and on an uploaded photo or datasheet) |
| `product-detail.html` | Single product view |
| `quote.html` | Enquiry journey, with the basket and calculator inputs carried through |
| `accessibility.html` | The accessibility commitment, with working demonstrations |
| `widget.html` | The assistant running on a mock of an older site, to show it is self-contained |
| `britek-assistant.js` | The embeddable assistant module |

---

## Scope and honesty

This is a prototype, not production code. The AI features are scripted demonstrations grounded in
a fixed product corpus — they show the interaction and the reasoning, not a live model. Figures in
the calculator follow a documented methodology but a real site survey confirms lux levels, spacing
and installed cost before anything is quoted firm.

Commercial material from the engagement — provider evaluation, costings and the client's
recommendation — is deliberately not published here.

---

Built by the University of Birmingham micro-internship team, July 2026.
