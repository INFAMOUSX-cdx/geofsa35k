# GeoFS Airbus A350-1000 (Qatar Airways)

Custom **Airbus A350-1000** addon for the [GeoFS](https://www.geo-fs.com) flight simulator, featuring a custom exterior 3D model and livery paired with the Airbus A350 3D cockpit.

---

## Features
- Custom **Airbus A350-1000** exterior `.glb` model with Qatar Airways livery
- Full **3D Airbus cockpit** with working flight instruments and panel lighting
- Adds **Airbus A350-1000** directly into the in-game **Aircraft** menu with thumbnail icon
- Auto-updates automatically whenever new model or config changes are pushed to this repository
- **No manual `.glb` or `.json` downloads required** — installing the userscript is all you need to fly

---

## Installation Instructions

1. **Install Tampermonkey** in your browser (Chrome, Edge, Brave, Opera, or Firefox).
2. Open [`geofs-a350-1000.user.js`](geofs-a350-1000.user.js) in this repository and click **Raw** (or copy the script contents into a new Tampermonkey script and press `Ctrl + S` to save).
3. Open or refresh [GeoFS](https://www.geo-fs.com/geofs.php).
4. Open the **Aircraft** menu at the bottom of the screen and select **Airbus A350-1000** (listed right below the built-in Airbus A350).

### Additional Liveries
If you want additional liveries, install the **LiverySelector** addon from GitHub ([kolos26/GEOFS-LiverySelector](https://github.com/kolos26/GEOFS-LiverySelector)).

---

## Troubleshooting & Important Notes

> **Reloading / Startup Error Notice:**  
> After installing the A350-1000 model, the next time you reload or open GeoFS, it may say **"Aircraft file not found"** or **"Cannot fetch aircraft model"** (or display a similar error message).  
> If this happens:
> 1. Select another built-in aircraft from the **Aircraft** menu (such as the Airbus A350 or Piper Cub).
> 2. Wait for that aircraft to **completely load**.
> 3. Re-open the **Aircraft** menu and select **Airbus A350-1000** again.
> 4. **Wait 1–2 minutes** if it does not appear immediately while the CDN finishes downloading the 3D model.

---

## Repository Contents
- `a350_1000_myqatar_v10.glb` — Custom Airbus A350-1000 3D exterior model and textures
- `aircraft.json` — Aircraft flight physics, cameras, and part configurations
- `geofs-a350-1000.user.js` — Tampermonkey userscript loader
