// ==UserScript==
// @name         GeoFS Custom A350-1000 Loader
// @namespace    http://tampermonkey.net
// @version      4.8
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
                }
            }
        } catch (e) {
            // Silently keep FALLBACK_SHA if offline or rate-limited
        }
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

        // Find the built-in Airbus A350 <li> (which does NOT have a nested <ul> inside it)
        const a350Item = Array.from(document.querySelectorAll('li[data-aircraft]')).find(
            li => !li.querySelector('ul') &&
                  li.getAttribute('data-aircraft') !== CUSTOM_ID &&
                  /airbus a350/i.test(li.textContent || '') &&
                  !/1000/i.test(li.textContent || '')
        );

        if (a350Item && a350Item.parentElement && !a350Item.parentElement.querySelector(`li[data-aircraft="${CUSTOM_ID}"]`)) {
            const li = a350Item.cloneNode(true);
            li.setAttribute('data-aircraft', CUSTOM_ID);
            li.style.cursor = 'pointer';

            // Remove LiverySelector logo/tooltip/controller elements if present
            li.querySelectorAll('img[src*="LiverySelector"], img[src*="liveryselector"], .mdl-tooltip, small').forEach(el => el.remove());

            // Replace the text node while keeping the aircraft thumbnail <img>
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
                geofs.aircraft.instance.load(CUSTOM_ID);
            });

            a350Item.parentElement.insertBefore(li, a350Item.nextSibling);
        }

        return true;
    }

    const initTimer = setInterval(() => {
        if (registerAndInjectMenu()) {
            const observer = new MutationObserver(() => registerAndInjectMenu());
            observer.observe(document.body, { childList: true, subtree: true });
            setInterval(registerAndInjectMenu, 2000);
            clearInterval(initTimer);
        }
    }, 500);

    resolveLatestRepoPath().then(() => {
        if (window.geofs && geofs.aircraftList && geofs.aircraftList[CUSTOM_ID]) {
            geofs.aircraftList[CUSTOM_ID].path = activeRepoPath;
        }
    });
})();
