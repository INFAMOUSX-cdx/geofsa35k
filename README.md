# GeoFS Airbus A350-1000

Custom **Airbus A350-1000** aircraft add-on for [GeoFS](https://www.geo-fs.com/), featuring a custom exterior `.glb` model with a Qatar Airways livery and full integration with the built-in GeoFS Airbus A350 3D flight deck.

> **Note:** Installing the Tampermonkey userscript (`geofs-a350-1000.user.js`) is the **only** step required to fly this aircraft. You do **not** need to manually download the `.glb` or `aircraft.json` files.

---

## Installation

1. Install the **Tampermonkey** browser extension for Chrome, Edge, Firefox, Safari, or Opera.
2. Open [`geofs-a350-1000.user.js`](geofs-a350-1000.user.js) in this repository and click **Raw** (or create a new script in Tampermonkey and paste its contents).
3. Click **Install** (or press `Ctrl + S` to save the script in Tampermonkey).
4. Open or refresh [GeoFS](https://www.geo-fs.com/geofs.php), open the **Aircraft** menu at the bottom of the screen, and select **Airbus A350-1000** (located right underneath the built-in **Airbus A350** option).

---

## Custom Liveries via UV Map & LiverySelector

The UV map for this model is included in this repository so you can create and apply any airline livery:

1. Install the **GeoFS LiverySelector** add-on from GitHub: [kolos26/GEOFS-LiverySelector](https://github.com/kolos26/GEOFS-LiverySelector).
2. Download the UV map image file from this repository.
3. Search Google and download reference images of the **Airbus A350-1000** in the airline livery you want.
4. Upload both the **UV map** and your **reference images** to Claude, and use this exact prompt:
   > `This is the UV map of the A350-1000. i need you to apply the airline livery onto the UV map with exact dimensions and resolution, with pinpoint accuracyand every single minor detail.`
5. Save the generated livery texture image from Claude.
6. In GeoFS, open **LiverySelector** -> **Load External Liveries** -> **Load Image Texture** and select your new livery image.

---

## Troubleshooting

* **Aircraft File Not Found / Cannot Fetch Aircraft Model on Reload:**
  After installing the A350-1000 model, the next time you reload or open GeoFS, it may display `"Aircraft file not found"`, `"Cannot fetch aircraft model"`, or a similar error message. If this happens:
  1. Select a different built-in aircraft from the **Aircraft** menu.
  2. Wait until that aircraft **completely loads** onto the runway.
  3. Open the **Aircraft** menu again and select **Airbus A350-1000** (located right under the built-in **Airbus A350**).
  4. **Wait 1–2 minutes** if it does not load immediately while the CDN finishes fetching the model.

---

## Repository Contents

* `geofs-a350-1000.user.js` — Auto-updating Tampermonkey loader script (automatically fetches the latest repository commit).
* `aircraft.json` — Aircraft flight dynamics, cameras, and model configuration.
* `a350_1000_myqatar_v10.glb` — Custom Airbus A350-1000 3D exterior model.
* UV Map image — Base UV layout for creating custom airline textures.
