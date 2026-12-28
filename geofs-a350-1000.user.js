// ==UserScript==
// @name         GeoFS Custom A350-1000 Loader
// @namespace    http://tampermonkey.net
// @version      4.1
// @description  Auto-updating Airbus A350-1000 loader for GeoFS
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

        const menuList = document.querySelector('.geofs-aircraft-list');
        if (menuList && !menuList.querySelector(`[data-aircraft="${CUSTOM_ID}"]`)) {
            const a350Item = Array.from(menuList.querySelectorAll('li')).find(
                li => /a350/i.test(li.textContent || '')
            );

            const li = document.createElement('li');
            li.setAttribute('data-aircraft', CUSTOM_ID);
            li.textContent = CUSTOM_NAME;
            li.style.cursor = 'pointer';
            li.addEventListener('click', () => {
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

    resolveLatestRepoPath().finally(() => {
        const initTimer = setInterval(() => {
            if (registerAndInjectMenu()) {
                setInterval(registerAndInjectMenu, 3000);
                clearInterval(initTimer);
            }
        }, 1000);
    });
})();
