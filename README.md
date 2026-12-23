# Skin Mood lobby website

A phone website that clients of Skin Mood Kosmetologia open from a QR code while waiting.
Six-room journey game with a cartoon Sylwia, skin check-up, treatment cards and a calm moment.
Everything clients see is in Polish. No backend: progress stays in the browser.

## Run

    npm install
    npm run dev       # local server, also reachable from a phone on the same Wi-Fi
    npm test          # logic tests
    npm run check     # type check
    npm run build     # output in dist/

## Edit content

| File in `src/content/` | What it holds |
| --- | --- |
| `treatments.json` | treatments, times, intervals, prices (`null` shows "Zapytaj w recepcji") |
| `checkup.json` | check-up areas and questions |
| `myths.json` | Mit czy fakt cards |
| `memory.json` | memory pairs and their facts |
| `facts.json` | calm-moment facts |
| `config.json` | `sample` (shows the "example data" labels), `goatcounter` (site code, empty = off) |

## Before going live

1. Sylwia confirms treatments, times, prices, skincare facts and the cartoon. Then set `sample` to `false`.
2. Cloudflare Pages: connect this repository, build command `npm run build`, output directory `dist`.
3. Add the domain.
4. Create a GoatCounter site and put its code in `config.json`.
5. Make the QR code for printing: `npm run qr -- https://your-domain`.
