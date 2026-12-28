// ==UserScript==
// @name         GeoFS Custom A350-1000 Loader
// @namespace    http://tampermonkey.net
// @version      4.4
// @description  Auto-updating Airbus A350-1000 loader for GeoFS with menu thumbnail and placement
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
                    if (window.geofs && geofs.aircraftList && geofs.aircraftList[CUSTOM_ID]) {
                        geofs.aircraftList[CUSTOM_ID].path = activeRepoPath;
                    }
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

    function registerAndInjectMenu() {
        if (!window.geofs || !geofs.aircraftList || !geofs.aircraft?.instance) return false;

        geofs.aircraftList[CUSTOM_ID] = {
            id: CUSTOM_ID,
            name: CUSTOM_NAME,
            path: activeRepoPath,
            local: true
        };

        installCockpitHooks();

        // Find the <li> containing "Airbus A350" anywhere in the DOM
        const allItems = Array.from(document.querySelectorAll('li'));
        const a350Item = allItems.find(
            li => /airbus a350/i.test(li.textContent || '') && !/1000/i.test(li.textContent || '')
        );

        const menuList = a350Item ? a350Item.parentElement : document.querySelector('.geofs-aircraft-list');
        if (!menuList) return false;

        if (!menuList.querySelector(`[data-aircraft="${CUSTOM_ID}"]`)) {
            let li;
            if (a350Item) {
                li = a350Item.cloneNode(true);
                li.setAttribute('data-aircraft', CUSTOM_ID);
                // Remove LiverySelector's cloned LS button if present
                li.querySelectorAll('.livery-selector-btn, [class*="livery"]').forEach(el => el.remove());
                // Replace text node while preserving the <img> thumbnail
                let replacedText = false;
                li.childNodes.forEach(node => {
                    if (node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0) {
                        node.textContent = ' ' + CUSTOM_NAME;
                        replacedText = true;
                    }
                });
                if (!replacedText) {
                    const span = li.querySelector('span');
                    if (span) span.textContent = CUSTOM_NAME;
                    else li.appendChild(document.createTextNode(' ' + CUSTOM_NAME));
                }
            } else {
                li = document.createElement('li');
                li.setAttribute('data-aircraft', CUSTOM_ID);
                const img = document.createElement('img');
                img.src = '/images/aircraft/a350.png';
                li.appendChild(img);
                li.appendChild(document.createTextNode(' ' + CUSTOM_NAME));
            }

            li.style.cursor = 'pointer';
            li.addEventListener('click', (e) => {
                e.stopPropagation();
                installCockpitHooks();
                geofs.aircraft.instance.load(CUSTOM_ID);
            });

            if (a350Item && a350Item.parentNode) {
                a350Item.parentNode.insertBefore(li, a350Item.nextSibling);
            } else {
                menuList.appendChild(li);
            }
        }

        return true;
    }

    const initTimer = setInterval(() => {
        if (registerAndInjectMenu()) {
            setInterval(registerAndInjectMenu, 1500);
            clearInterval(initTimer);
        }
    }, 1000);

    resolveLatestRepoPath();
})();
