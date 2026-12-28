// ==UserScript==
// @name         GeoFS Custom A350-1000 Loader
// @namespace    http://tampermonkey.net
// @version      5.0
// @description  Auto-updating Airbus A350-1000 loader for GeoFS with menu thumbnail right below official Airbus A350
// @include      *geo-fs*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    const REPO_OWNER   = 'INFAMOUSX-cdx';
    const REPO_NAME    = 'geofsa35k';
    const FALLBACK_SHA = '1761aaa';
    const CUSTOM_ID    = '9999';
    const CUSTOM_NAME  = 'Airbus A350-1000';

    const CDN_HOST     = 'https://' + 'cdn.' + 'jsdelivr.net' + '/gh/';
    const API_URL      = 'https://' + 'api.' + 'github.com' + '/repos/' + REPO_OWNER + '/' + REPO_NAME + '/commits/main';

    let activeRepoPath = CDN_HOST + REPO_OWNER + '/' + REPO_NAME + '@' + FALLBACK_SHA + '/';

    async function resolveLatestRepoPath() {
        try {
            const res = await fetch(API_URL);
            if (res.ok) {
                const data = await res.json();
                if (data && data.sha) {
                    const latestSha = data.sha.slice(0, 7);
                    activeRepoPath = CDN_HOST + REPO_OWNER + '/' + REPO_NAME + '@' + latestSha + '/';
                }
            }
        } catch (e) {}
    }

    function installCockpitHooks() {
        const inst = geofs?.aircraft?.instance;
        if (!inst) return false;

        const a350Entry = Object.entries(geofs.aircraftList || {}).find(
            ([id, a]) => id !== CUSTOM_ID && /a350/i.test(a.name || '')
        );
        const officialId = a350Entry ? a350Entry[0] : '2401';

        if (!inst._origLoadCockpit) {
            inst._origLoadCockpit = inst.loadCockpit;
            inst.loadCockpit = function () {
                if (this.aircraftRecord && this.aircraftRecord.id === CUSTOM_ID) {
                    const savedId = this.aircraftRecord.id;
                    const savedRecPath = this.aircraftRecord.fullPath;
                    const savedInstPath = this.fullPath;
                    this.aircraftRecord.id = officialId;
                    this.aircraftRecord.fullPath = '/models/aircraft/premium/a350/';
                    this.fullPath = '/models/aircraft/premium/a350/';
                    return this._origLoadCockpit.call(this).finally(() => {
                        this.aircraftRecord.id = savedId;
                        this.aircraftRecord.fullPath = savedRecPath;
                        this.fullPath = savedInstPath;
                    });
                }
                return this._origLoadCockpit.call(this);
            };
        }

        if (!inst._origUpdateEmission) {
            inst._origUpdateEmission = inst.updateEmission;
            inst.updateEmission = function (isNight) {
                if (this.aircraftRecord && this.aircraftRecord.id === CUSTOM_ID) {
                    const savedRecPath = this.aircraftRecord.fullPath;
                    const savedInstPath = this.fullPath;
                    this.aircraftRecord.fullPath = '/models/aircraft/premium/a350/';
                    this.fullPath = '/models/aircraft/premium/a350/';
                    const res = this._origUpdateEmission.call(this, isNight);
                    this.aircraftRecord.fullPath = savedRecPath;
                    this.fullPath = savedInstPath;
                    return res;
                }
                return this._origUpdateEmission.call(this, isNight);
            };
        }

        return true;
    }

    function findOfficialA350Item() {
        // Check all leaf <li> elements with a thumbnail <img> (built-in aircraft always have a thumbnail <img>)
        const allItems = Array.from(document.querySelectorAll('li[data-aircraft], ul.geofs-aircraft-list li, .geofs-ui-left li'));
        return allItems.find(li => {
            if (li.getAttribute('data-aircraft') === CUSTOM_ID) return false;
            if (li.querySelector('ul')) return false;
            const text = (li.textContent || '').trim();
            // Match exact built-in "Airbus A350" (never community variants like "Airbus A350-900 (by ...)")
            return /^Airbus A350$/i.test(text) || (/Airbus A350/i.test(text) && !/\(by /i.test(text) && !/1000/i.test(text) && !/900/i.test(text));
        });
    }

    function registerAndInjectMenu() {
        if (!window.geofs || !geofs.aircraftList || !geofs.aircraft?.instance) return false;

        geofs.aircraftList[CUSTOM_ID] = {
            id: CUSTOM_ID,
            name: CUSTOM_NAME,
            path: activeRepoPath,
            local: true
        };

        installCockpitHooks();

        const officialItem = findOfficialA350Item();
        if (!officialItem || !officialItem.parentNode) return false;

        // Remove any misplaced copy if it ended up elsewhere
        document.querySelectorAll(`[data-aircraft="${CUSTOM_ID}"]`).forEach(el => {
            if (el.previousElementSibling !== officialItem) el.remove();
        });

        if (!officialItem.parentNode.querySelector(`[data-aircraft="${CUSTOM_ID}"]`)) {
            const li = officialItem.cloneNode(true);
            li.setAttribute('data-aircraft', CUSTOM_ID);
            li.style.cursor = 'pointer';

            // Remove LiverySelector logo and tooltip elements from the cloned row
            li.querySelectorAll('img[src*="liveryselector"], .mdl-tooltip, small').forEach(el => el.remove());

            // Replace the text node while keeping the official Airbus A350 thumbnail <img>
            let replaced = false;
            li.childNodes.forEach(node => {
                if (node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0) {
                    node.textContent = ' ' + CUSTOM_NAME;
                    replaced = true;
                }
            });
            if (!replaced) {
                li.appendChild(document.createTextNode(' ' + CUSTOM_NAME));
            }

            li.addEventListener('click', (e) => {
                e.stopPropagation();
                installCockpitHooks();
                geofs.aircraftList[CUSTOM_ID].path = activeRepoPath;
                geofs.aircraft.instance.load(CUSTOM_ID);
            });

            officialItem.parentNode.insertBefore(li, officialItem.nextSibling);
        }

        return true;
    }

    const observer = new MutationObserver(() => registerAndInjectMenu());
    observer.observe(document.documentElement, { childList: true, subtree: true });

    const initTimer = setInterval(() => {
        if (registerAndInjectMenu()) {
            clearInterval(initTimer);
        }
    }, 500);

    resolveLatestRepoPath().then(() => {
        if (window.geofs && geofs.aircraftList && geofs.aircraftList[CUSTOM_ID]) {
            geofs.aircraftList[CUSTOM_ID].path = activeRepoPath;
        }
    });
})();
