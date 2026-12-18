<!-- NOTE: All medicine entries and prices in data/medicines.json are SAMPLE data only and are NOT official DRAP prices. -->

# Medicine Alternative Finder (Pakistan)

> **Important:** All medicine entries and prices in `data/medicines.json` are **SAMPLE data only** and are **not official DRAP rates**. Always confirm with a licensed doctor or pharmacist before switching medicines.

A lightweight, mobile-first static web app built with plain HTML, CSS, and vanilla JavaScript. Patients and families can search any medicine brand or active salt to find same-salt, same-strength, same-form alternatives sorted by price per unit in PKR.

## Features

- **Fuzzy search** powered by [Fuse.js](https://www.fusejs.io/) (`7.0.0` via jsDelivr CDN) across brand name, active salt, company, strength, and form.
- **Exact matching** (`salt`, `strength`, and `form` must match identically).
- **Price-per-unit comparison** (`price / packSize`, rounded to 2 decimal places) with exact PKR and percentage savings.
- **Fast & offline-friendly weight**: under 300 KB total page weight using the system font stack and zero build steps.
- **Optional Light/Dark theme** (`localStorage` wrapped in `try/catch`; core features work without storage).

## Project Structure

```text
medicine-alternative-finder/
├── index.html          # Main page markup
├── styles.css          # Mobile-first styles and light/dark theme variables
├── app.js              # Data loading, Fuse.js search, matching & rendering
├── data/
│   └── medicines.json  # 97 sample medicine entries across 19 salts/combinations
└── README.md
```

## Run Locally

Because `data/medicines.json` is loaded via `fetch()`, serve the folder over HTTP rather than opening `index.html` with `file://`.

```bash
npx serve .
```

Then open the local URL printed in your terminal (for example `http://localhost:3000`).

## Deploy to Vercel

1. Push this folder to a Git repository (or deploy directly with `npx vercel`).
2. In Vercel, leave **Framework Preset** as `Other`, **Build Command** empty, and **Output Directory** as `.`.
3. Deploy — all static files and `data/medicines.json` will be served directly.

## dataNote

How to replace `data/medicines.json` with real DRAP (Drug Regulatory Authority of Pakistan) price-list data:

1. **Download the DRAP Maximum Retail Price (MRP) list** from the official DRAP website and export or convert the spreadsheet (`.xlsx` / `.pdf`) to a clean `.csv` file.
2. **Map and normalize columns** to match the exact schema required by `app.js`:
   - `id`: unique positive integer (`1`, `2`, `3`, ...)
   - `brand`: brand name string (e.g. `"Panadol"`)
   - `company`: manufacturer/importer string (e.g. `"GSK Pakistan"`)
   - `salt`: normalized **Title Case** active ingredient(s); join multi-ingredient combinations with `" + "` (e.g. `"Amoxicillin + Clavulanic Acid"`)
   - `strength`: consistent dosage string (e.g. `"500mg"`, `"120mg/5ml"`) so matching items use identical formatting
   - `form`: strictly one of `"Tablet"`, `"Capsule"`, `"Syrup"`, `"Injection"`, `"Drops"`, or `"Sachet"`
   - `packSize`: positive number of units in the pack (e.g. `20` for a 20-tablet strip, `1` for a syrup bottle)
   - `price`: positive number for the full pack MRP in PKR
3. **Convert CSV to JSON** using Node.js, Python (`csv` + `json` modules), or a local script, trimming extra whitespace so `salt`, `strength`, and `form` match cleanly across brands.
4. **Validate and replace**: verify the output is valid JSON matching the schema above, then save it to `data/medicines.json`.
