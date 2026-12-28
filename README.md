# GeoFS Airbus A350-1000

A custom **Airbus A350-1000** add-on for [GeoFS](https://www.geo-fs.com/), featuring a custom 3D exterior model, livery UV map, and full integration with the built-in A350 3D cockpit.

---

## Installation

> **Note:** Installing the Tampermonkey userscript is **all you need to fly**. You do **not** need to manually download the `.glb` or `aircraft.json` files—the script loads them automatically from this repository.

1. Install the **Tampermonkey** browser extension for [Chrome](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo), [Microsoft Edge](https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd), or [Firefox](https://addons.mozilla.org/en-US/firefox/addon/tampermonkey/).
2. Open [`geofs-a350-1000.user.js`](geofs-a350-1000.user.js) in this repository and click the **Raw** button (or copy the script contents into a new Tampermonkey script and press **Ctrl + S** to save).
3. Open or refresh [GeoFS](https://www.geo-fs.com/geofs.php).
4. Click **Aircraft** on the bottom toolbar and select **Airbus A350-1000** (located right below the built-in Airbus A350).

---

## Custom Liveries via UV Map & LiverySelector

The **UV map** for this Airbus A350-1000 model is included in this repository. If you want to fly with any other airline livery, follow these steps:

1. **Install LiverySelector:** Download and install the [GeoFS LiverySelector add-on](https://github.com/kolos26/GEOFS-LiverySelector) from GitHub (`https://github.com/kolos26/GEOFS-LiverySelector`).
2. **Download the UV Map:** Download the UV map image file included in this repository.
3. **Gather Reference Images:** Head over to Google and download clear side, top, bottom, and tail reference images of the **Airbus A350-1000** for the airline you want.
4. **Generate the Livery Texture:** Upload the UV map and your airline reference images to **Claude** and use this exact prompt:

   ```text
   This is the UV map of the A350-1000. i need you to apply the airline livery onto the UV map with exact dimensions and resolution, with pinpoint accuracyand every single minor detail.
   ```

5. **Load the Texture in GeoFS:** Open **LiverySelector** in GeoFS (`L` key or the LS icon) -> **Load External Liveries** -> **Load Image Texture**, and select your generated livery image.

---

## Troubleshooting (Reload & Fetch Errors)

After installing the A350-1000 model, the next time you reload or open GeoFS, it may display **"Aircraft file not found"**, **"Cannot fetch aircraft model"**, or a similar error message:

1. Open the **Aircraft** menu and select a **different built-in aircraft** (such as the Piper Cub or Airbus A350).
2. Wait for that aircraft to **completely finish loading** on the runway.
3. Open the **Aircraft** menu again and select **Airbus A350-1000**.
4. **Wait 1–2 minutes** if it does not appear immediately while the CDN finishes fetching the 3D model.

---

## Repository Files

* `geofs-a350-1000.user.js` — Auto-updating Tampermonkey userscript that adds **Airbus A350-1000** to the GeoFS Aircraft menu.
* `aircraft.json` — Aircraft flight dynamics, camera positions, lights, and model configuration.
* `a350_1000_myqatar_v10.glb` — Custom 3D Airbus A350-1000 exterior model.
