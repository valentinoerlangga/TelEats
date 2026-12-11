AOS.init({ duration: 500, once: true });

let storedLoc = getStoredLocation();
let userLat = storedLoc ? storedLoc.lat : null;
let userLng = storedLoc ? storedLoc.lng : null;
let locMode = storedLoc ? storedLoc.mode : null;
let locLabel = storedLoc ? storedLoc.label : null;

let ratingsMap = {};
let activeQuickFilter = "all";
let currentGachaMode = "warung";
let isGachaRunning = false;

let detailFilters = {
    sort: "default",
    zonas: [],
    categories: [],
    priceRange: "all",
    open: false,
    is24Hours: false,
    refill: false,
    prasmanan: false,
    qris: false,
    delivery: false,
    wifi: false
};

function isFilterOrSearchActive() {
    const query = (document.getElementById("searchInput").value || "").trim();
    if (query.length > 0) return true;
    if (activeQuickFilter !== "all") return true;
    if (detailFilters.sort !== "default") return true;
    if (detailFilters.zonas.length > 0) return true;
    if (detailFilters.categories.length > 0) return true;
    if (detailFilters.priceRange !== "all") return true;
    if (detailFilters.open || detailFilters.is24Hours || detailFilters.refill ||
        detailFilters.prasmanan || detailFilters.qris || detailFilters.delivery || detailFilters.wifi) return true;
    return false;
}

function buildMiniTags(w) {
    const tags = [];
    if (isWarung24Hours(w)) tags.push(`<span class="mini-tag tag-24h"><i class="fa-solid fa-moon me-1"></i>24 Jam</span>`);
    if (w.refill) tags.push(`<span class="mini-tag tag-refill"><i class="fa-solid fa-bowl-rice me-1"></i>Nasi Unlimited</span>`);
    if (w.prasmanan) tags.push(`<span class="mini-tag tag-prasmanan"><i class="fa-solid fa-plate-wheat me-1"></i>Prasmanan</span>`);
    if (w.wifi) tags.push(`<span class="mini-tag tag-wifi"><i class="fa-solid fa-wifi me-1"></i>Free WiFi</span>`);
    if (w.qris) tags.push(`<span class="mini-tag tag-qris"><i class="fa-solid fa-qrcode me-1"></i>QRIS</span>`);
    if (w.delivery) tags.push(`<span class="mini-tag tag-delivery"><i class="fa-solid fa-motorcycle me-1"></i>Delivery</span>`);
    return tags;
}

function buildRatingCircle(warungId, small = false) {
    const info = ratingsMap[warungId];
    const sizeCls = small ? " rating-circle-sm" : "";
    if (info) {
        return `<span class="rating-circle-badge${sizeCls}" title="Rating ${info.avg} dari ${info.count} ulasan">${info.avg}</span>`;
    }
    return `<span class="rating-circle-badge is-new${sizeCls}" title="Belum ada ulasan">Baru</span>`;
}

function updateHeroStats() {
    const totalWarung = warungData.length;
    const totalMenu = warungData.reduce((sum, w) => sum + w.menus.length, 0);
    const statW = document.getElementById("stat-warung");
    const statM = document.getElementById("stat-menu");
    if (statW) statW.innerText = totalWarung;
    if (statM) statM.innerText = `${totalMenu}+`;
}

function updateLocationStatusUI() {
    const statusEl = document.getElementById("status-lokasi");
    if (!statusEl) return;
    if (userLat !== null && userLng !== null) {
        if (locMode === "manual") {
            statusEl.innerHTML = `<span class="gps-dot" style="background:#2563EB"></span>Titik: ${locLabel}`;
            statusEl.style.color = "#1D4ED8";
        } else {
            statusEl.innerHTML = `<span class="gps-dot"></span>GPS aktif`;
            statusEl.style.color = "#047857";
        }
    } else {
        statusEl.innerHTML = `<span class="gps-dot" style="background:#F59E0B"></span>Izin lokasi belum aktif`;
        statusEl.style.color = "#6B7280";
    }
}

function listenAllRatings() {
    if (typeof db === "undefined") return;
    db.collection("reviews").onSnapshot((snapshot) => {
        const temp = {};
        snapshot.forEach(doc => {
            const data = doc.data();
            if (!data.warungId || !data.rating) return;
            if (!temp[data.warungId]) {
                temp[data.warungId] = { sum: 0, count: 0 };
            }
            temp[data.warungId].sum += data.rating;
            temp[data.warungId].count += 1;
        });

        ratingsMap = {};
        Object.keys(temp).forEach(id => {
            ratingsMap[id] = {
                avg: (temp[id].sum / temp[id].count).toFixed(1),
                count: temp[id].count
            };
        });
        renderWarungs();
    }, (err) => {
        console.error("Gagal memuat rating:", err);
    });
}

function renderEditorialSpotlight() {
    const mainEl = document.getElementById("spotlight-main");
    const sideEl = document.getElementById("spotlight-side");
    if (!mainEl || !sideEl) return;

    const lead = warungData.find(w => w.id === "ayambebekskb") || warungData[0];

    const sideConfigs = [
        { id: "ayamnra", kicker: "NASI UNLIMITED · FREE DELIVERY" },
        { id: "warkop99", kicker: "BUKA 24 JAM NONSTOP" },
        { id: "kandangwesi", kicker: "FREE WIFI & REFILL NASI" }
    ];

    const leadOpen = isWarungOpen(lead);
    const leadPrice = getMinFoodPrice(lead);
    const leadDist = (userLat !== null && userLng !== null)
        ? `<span class="jarak-badge-overlay"><i class="fa-solid fa-location-dot me-1"></i>${calculateDistance(userLat, userLng, lead.lat, lead.lng).toFixed(2)} km</span>`
        : "";

    mainEl.innerHTML = `
        <a href="detail.html?id=${lead.id}" class="spotlight-lead-card">
            <div class="spotlight-lead-img-wrap">
                <img src="${lead.img}" alt="${lead.name}" class="spotlight-lead-img">
                <div class="warung-img-scrim"></div>
                <span class="status-badge-overlay">
                    <span class="status-dot ${leadOpen ? "open" : "closed"}"></span>
                    ${leadOpen ? "Buka" : "Tutup"}
                </span>
                ${buildRatingCircle(lead.id)}
                ${leadDist}
            </div>
            <div class="editorial-card-meta">
                <span class="meta-zona">${lead.zona}</span> &middot; ${lead.hoursText}
            </div>
            <h3 class="spotlight-lead-title">${lead.name}</h3>
            <p class="spotlight-lead-desc">${lead.desc}</p>
            <div class="d-flex flex-wrap gap-1 mb-3">
                ${buildMiniTags(lead).slice(0, 4).join("")}
            </div>
            <div class="warung-footer">
                <div class="price-editorial">
                    <span>Mulai</span>Rp ${leadPrice.toLocaleString("id-ID")}
                </div>
                <span class="detail-hint">Baca Menu &amp; Ulasan &rarr;</span>
            </div>
        </a>
    `;

    sideEl.innerHTML = `<div class="spotlight-side-list">` + sideConfigs.map(cfg => {
        const w = warungData.find(item => item.id === cfg.id);
        if (!w) return "";
        const openNow = isWarungOpen(w);
        const minPrice = getMinFoodPrice(w);
        const distText = (userLat !== null && userLng !== null)
            ? ` &bull; ${calculateDistance(userLat, userLng, w.lat, w.lng).toFixed(2)} km`
            : "";

        return `
            <a href="detail.html?id=${w.id}" class="editorial-side-card">
                <div class="side-thumb-wrap">
                    <img src="${w.img}" alt="${w.name}" class="side-thumb-img" loading="lazy">
                    ${buildRatingCircle(w.id, true)}
                </div>
                <div class="side-card-body">
                    <div class="side-card-kicker">${cfg.kicker}</div>
                    <div class="side-card-title">${w.name}</div>
                    <p class="side-card-sub">${w.desc}</p>
                    <div class="side-card-meta">
                        <span>Mulai Rp ${minPrice.toLocaleString("id-ID")}</span>
                        <span class="text-muted fw-normal">
                            <span class="status-dot ${openNow ? "open" : "closed"} me-1"></span>${openNow ? "Buka" : "Tutup"}${distText}
                        </span>
                    </div>
                </div>
            </a>
        `;
    }).join("") + `</div>`;
}

function getFilteredWarungs() {
    const query = (document.getElementById("searchInput").value || "").toLowerCase().trim();

    let list = warungData.filter(w => {
        const matchSearch = !query ||
            w.name.toLowerCase().includes(query) ||
            w.zona.toLowerCase().includes(query) ||
            w.address.toLowerCase().includes(query) ||
            w.desc.toLowerCase().includes(query) ||
            (w.hoursText && w.hoursText.toLowerCase().includes(query)) ||
            (w.prasmanan && "prasmanan".includes(query)) ||
            w.categories.some(c => c.toLowerCase().includes(query)) ||
            w.facilities.some(f => f.toLowerCase().includes(query)) ||
            w.menus.some(m => m.name.toLowerCase().includes(query));

        if (!matchSearch) return false;

        if (activeQuickFilter === "open" && !isWarungOpen(w)) return false;
        if (activeQuickFilter === "24jam" && !isWarung24Hours(w)) return false;
        if (activeQuickFilter === "refill" && !w.refill) return false;
        if (activeQuickFilter === "prasmanan" && !w.prasmanan) return false;
        if (activeQuickFilter === "qris" && !w.qris) return false;
        if (activeQuickFilter === "delivery" && !w.delivery) return false;
        if (activeQuickFilter === "under15k" && getMinFoodPrice(w) > 15000) return false;

        if (detailFilters.zonas.length > 0 && !detailFilters.zonas.includes(w.zona)) return false;
        if (detailFilters.categories.length > 0 && !w.categories.some(c => detailFilters.categories.includes(c))) return false;

        const minPrice = getMinFoodPrice(w);
        if (detailFilters.priceRange === "under12" && minPrice >= 12000) return false;
        if (detailFilters.priceRange === "12to18" && (minPrice < 12000 || minPrice > 18000)) return false;
        if (detailFilters.priceRange === "above18" && minPrice <= 18000) return false;

        if (detailFilters.open && !isWarungOpen(w)) return false;
        if (detailFilters.is24Hours && !isWarung24Hours(w)) return false;
        if (detailFilters.refill && !w.refill) return false;
        if (detailFilters.prasmanan && !w.prasmanan) return false;
        if (detailFilters.qris && !w.qris) return false;
        if (detailFilters.delivery && !w.delivery) return false;
        if (detailFilters.wifi && !w.wifi) return false;

        return true;
    });

    if (detailFilters.sort === "distance" && userLat !== null && userLng !== null) {
        list.sort((a, b) => calculateDistance(userLat, userLng, a.lat, a.lng) - calculateDistance(userLat, userLng, b.lat, b.lng));
    } else if (detailFilters.sort === "cheapest") {
        list.sort((a, b) => getMinFoodPrice(a) - getMinFoodPrice(b));
    } else if (detailFilters.sort === "az") {
        list.sort((a, b) => a.name.localeCompare(b.name));
    }

    return list;
}

function renderWarungs() {
    const container = document.getElementById("warung-container");
    const emptyState = document.getElementById("empty-state");
    const resultCount = document.getElementById("result-count");
    const spotlightSection = document.getElementById("editorial-spotlight");
    const catalogEyebrow = document.getElementById("catalog-eyebrow");
    const catalogHeading = document.getElementById("catalog-heading");

    const filtering = isFilterOrSearchActive();
    const list = getFilteredWarungs();

    resultCount.innerText = `Menampilkan ${list.length} dari ${warungData.length} warung`;

    if (spotlightSection) spotlightSection.classList.toggle("d-none", filtering);

    if (catalogEyebrow && catalogHeading) {
        if (filtering) {
            if (detailFilters.sort === "distance" && userLat !== null && userLng !== null) {
                catalogEyebrow.innerText = `DIURUTKAN DARI TERDEKAT (${locLabel || "GPS"})`;
                catalogHeading.innerText = `Warung Terdekat dari Posisimu`;
            } else {
                catalogEyebrow.innerText = "HASIL PENYARINGAN";
                catalogHeading.innerText = `Menampilkan ${list.length} Warung Sesuai Pilihanmu`;
            }
        } else {
            catalogEyebrow.innerText = "KATALOG LENGKAP";
            catalogHeading.innerText = "Semua Warung Hasil Survei";
            renderEditorialSpotlight();
        }
    }

    if (list.length === 0) {
        container.innerHTML = "";
        emptyState.classList.remove("d-none");
        return;
    }

    emptyState.classList.add("d-none");

    container.innerHTML = list.map(w => {
        const openNow = isWarungOpen(w);
        const minPrice = getMinFoodPrice(w);
        const distKm = (userLat !== null && userLng !== null)
            ? calculateDistance(userLat, userLng, w.lat, w.lng).toFixed(2)
            : null;

        const distHtml = distKm
            ? `<span class="jarak-badge-overlay"><i class="fa-solid fa-location-dot me-1"></i>${distKm} km</span>`
            : "";

        const tags = buildMiniTags(w);

        return `
            <div class="col-md-6 col-lg-4">
                <a href="detail.html?id=${w.id}" class="warung-card">
                    <div class="warung-img-wrapper">
                        <img src="${w.img}" alt="${w.name}" class="warung-img" loading="lazy">
                        <div class="warung-img-scrim"></div>
                        <span class="status-badge-overlay">
                            <span class="status-dot ${openNow ? "open" : "closed"}"></span>
                            ${openNow ? "Buka" : "Tutup"}
                        </span>
                        ${buildRatingCircle(w.id)}
                        ${distHtml}
                    </div>
                    <div class="warung-body">
                        <div class="editorial-card-meta">
                            <span class="meta-zona">${w.zona}</span> &middot; ${w.hoursText}
                        </div>
                        <h5 class="warung-title">${w.name}</h5>
                        <p class="desc-clamp">${w.desc}</p>
                        <div class="d-flex flex-wrap gap-1 mb-3">
                            ${tags.slice(0, 4).join("")}
                        </div>
                        <div class="warung-footer">
                            <div class="price-editorial">
                                <span>Mulai</span>Rp ${minPrice.toLocaleString("id-ID")}
                            </div>
                            <span class="detail-hint">Lihat Menu &rarr;</span>
                        </div>
                    </div>
                </a>
            </div>
        `;
    }).join("");
}

function updateActiveFilterBadge() {
    let count = 0;
    if (detailFilters.sort !== "default") count++;
    count += detailFilters.zonas.length;
    count += detailFilters.categories.length;
    if (detailFilters.priceRange !== "all") count++;
    if (detailFilters.open) count++;
    if (detailFilters.is24Hours) count++;
    if (detailFilters.refill) count++;
    if (detailFilters.prasmanan) count++;
    if (detailFilters.qris) count++;
    if (detailFilters.delivery) count++;
    if (detailFilters.wifi) count++;

    const badge = document.getElementById("active-filter-badge");
    if (count > 0) {
        badge.innerText = count;
        badge.classList.remove("d-none");
    } else {
        badge.classList.add("d-none");
    }

    const btnLokasi = document.getElementById("btn-lokasi");
    if (btnLokasi) {
        const isDist = detailFilters.sort === "distance";
        btnLokasi.classList.toggle("active", isDist);
        btnLokasi.innerHTML = isDist
            ? `<i class="fa-solid fa-check me-1"></i>Terdekat Aktif`
            : `<i class="fa-solid fa-location-crosshairs me-1 text-danger"></i>Urutkan: Terdekat`;
    }
}

function applyDetailFilters() {
    detailFilters.sort = document.getElementById("filter-sort").value;
    detailFilters.zonas = Array.from(document.querySelectorAll(".filter-zona:checked")).map(el => el.value);
    detailFilters.categories = Array.from(document.querySelectorAll(".filter-cat:checked")).map(el => el.value);
    detailFilters.priceRange = document.getElementById("filter-price").value;
    detailFilters.open = document.getElementById("df-open").checked;
    detailFilters.is24Hours = document.getElementById("df-24jam").checked;
    detailFilters.refill = document.getElementById("df-refill").checked;
    detailFilters.prasmanan = document.getElementById("df-prasmanan").checked;
    detailFilters.qris = document.getElementById("df-qris").checked;
    detailFilters.delivery = document.getElementById("df-delivery").checked;
    detailFilters.wifi = document.getElementById("df-wifi").checked;

    if (detailFilters.sort === "distance" && (userLat === null || userLng === null)) {
        activateNearestSort();
        return;
    }

    updateActiveFilterBadge();
    renderWarungs();
}

function resetAllFilters() {
    document.getElementById("searchInput").value = "";
    activeQuickFilter = "all";
    document.querySelectorAll("#quick-filters .filter-chip").forEach(btn => {
        btn.classList.toggle("active", btn.getAttribute("data-quick") === "all");
    });

    document.getElementById("filter-sort").value = "default";
    document.querySelectorAll(".filter-zona, .filter-cat").forEach(el => el.checked = false);
    document.getElementById("filter-price").value = "all";
    ["df-open", "df-24jam", "df-refill", "df-prasmanan", "df-qris", "df-delivery", "df-wifi"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.checked = false;
    });

    detailFilters = {
        sort: "default",
        zonas: [],
        categories: [],
        priceRange: "all",
        open: false,
        is24Hours: false,
        refill: false,
        prasmanan: false,
        qris: false,
        delivery: false,
        wifi: false
    };

    updateActiveFilterBadge();
    renderWarungs();
}

function chooseManualZone(zoneKey) {
    const loc = saveManualZone(zoneKey);
    if (!loc) return;
    userLat = loc.lat;
    userLng = loc.lng;
    locMode = loc.mode;
    locLabel = loc.label;
    updateLocationStatusUI();

    detailFilters.sort = "distance";
    document.getElementById("filter-sort").value = "distance";
    updateActiveFilterBadge();
    renderWarungs();

    const modalEl = document.getElementById("manualZoneModal");
    if (modalEl) {
        const inst = bootstrap.Modal.getInstance(modalEl);
        if (inst) inst.hide();
    }
}

function requestLiveGps(sortAfter = false) {
    const btnLokasi = document.getElementById("btn-lokasi");
    const modalEl = document.getElementById("manualZoneModal");
    if (modalEl) {
        const inst = bootstrap.Modal.getInstance(modalEl);
        if (inst) inst.hide();
    }

    if (!navigator.geolocation) {
        updateLocationStatusUI();
        if (sortAfter) {
            bootstrap.Modal.getOrCreateInstance(document.getElementById("manualZoneModal")).show();
        }
        return;
    }

    if (sortAfter && btnLokasi) {
        btnLokasi.disabled = true;
        btnLokasi.innerHTML = `<i class="fa-solid fa-spinner fa-spin me-1"></i>Mencari GPS...`;
    }

    navigator.geolocation.getCurrentPosition(
        (pos) => {
            userLat = pos.coords.latitude;
            userLng = pos.coords.longitude;
            locMode = "gps";
            locLabel = "Lokasi GPS";
            sessionStorage.setItem("userLat", userLat);
            sessionStorage.setItem("userLng", userLng);
            sessionStorage.setItem("locMode", "gps");
            sessionStorage.setItem("locLabel", "Lokasi GPS");

            if (btnLokasi) btnLokasi.disabled = false;
            updateLocationStatusUI();

            if (sortAfter) {
                detailFilters.sort = "distance";
                document.getElementById("filter-sort").value = "distance";
            }
            updateActiveFilterBadge();
            renderWarungs();
        },
        () => {
            if (btnLokasi) btnLokasi.disabled = false;
            updateLocationStatusUI();
            updateActiveFilterBadge();
            if (sortAfter) {
                // Fallback automatically to manual zone selector when GPS fails or is denied
                bootstrap.Modal.getOrCreateInstance(document.getElementById("manualZoneModal")).show();
            }
        },
        { enableHighAccuracy: true, maximumAge: 10000, timeout: 10000 }
    );
}

function activateNearestSort() {
    if (detailFilters.sort === "distance") {
        detailFilters.sort = "default";
        document.getElementById("filter-sort").value = "default";
        updateActiveFilterBadge();
        renderWarungs();
        return;
    }

    if (userLat !== null && userLng !== null) {
        detailFilters.sort = "distance";
        document.getElementById("filter-sort").value = "distance";
        updateActiveFilterBadge();
        renderWarungs();
    } else {
        requestLiveGps(true);
    }
}

function initLocationTracking() {
    updateLocationStatusUI();
    if (!navigator.geolocation) return;

    // Only auto-watch GPS if user hasn't explicitly chosen a manual zone
    if (locMode === "manual") return;

    navigator.geolocation.watchPosition(
        (pos) => {
            if (locMode === "manual") return;
            userLat = pos.coords.latitude;
            userLng = pos.coords.longitude;
            locMode = "gps";
            locLabel = "Lokasi GPS";
            sessionStorage.setItem("userLat", userLat);
            sessionStorage.setItem("userLng", userLng);
            sessionStorage.setItem("locMode", "gps");
            sessionStorage.setItem("locLabel", "Lokasi GPS");
            updateLocationStatusUI();
            renderWarungs();
        },
        () => {
            updateLocationStatusUI();
        },
        { enableHighAccuracy: true, maximumAge: 15000, timeout: 15000 }
    );
}

function setGachaMode(mode) {
    currentGachaMode = mode;
    document.getElementById("mode-warung").classList.toggle("active", mode === "warung");
    document.getElementById("mode-menu").classList.toggle("active", mode === "menu");
}

function startGacha() {
    if (isGachaRunning) return;

    const maxBudgetVal = parseInt(document.getElementById("gachaBudgetInput").value);
    const onlyOpen = document.getElementById("gachaOnlyOpen").checked;
    const slotBox = document.getElementById("slot-box");
    const btn = document.getElementById("btn-start-gacha");

    let candidates = [];

    if (currentGachaMode === "warung") {
        candidates = warungData.filter(w => {
            if (onlyOpen && !isWarungOpen(w)) return false;
            if (!isNaN(maxBudgetVal) && maxBudgetVal > 0 && getMinFoodPrice(w) > maxBudgetVal) return false;
            return true;
        });
    } else {
        warungData.forEach(w => {
            if (onlyOpen && !isWarungOpen(w)) return;
            w.menus.filter(m => m.category === "makanan").forEach(m => {
                if (!isNaN(maxBudgetVal) && maxBudgetVal > 0 && m.price > maxBudgetVal) return;
                candidates.push({ warung: w, menu: m });
            });
        });
    }

    if (candidates.length === 0) {
        slotBox.className = "slot-machine-box mb-3 flex-grow-1";
        slotBox.innerHTML = `
            <i class="fa-solid fa-circle-exclamation fs-2 mb-2 text-danger"></i>
            <div class="fw-bold text-dark">Tidak Ada Pilihan Cocok</div>
            <p class="small text-muted mb-0">Coba naikkan batas budget atau matikan filter "Hanya yang buka".</p>
        `;
        return;
    }

    isGachaRunning = true;
    btn.disabled = true;
    slotBox.className = "slot-machine-box rolling mb-3 flex-grow-1";

    let ticks = 0;
    const maxTicks = 18;
    const interval = setInterval(() => {
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        if (currentGachaMode === "warung") {
            slotBox.innerHTML = `
                <div class="small text-danger fw-semibold mb-1">Mengacak Warung...</div>
                <div class="fw-bold fs-4 text-dark">${pick.name}</div>
                <div class="small text-muted">${pick.zona}</div>
            `;
        } else {
            slotBox.innerHTML = `
                <div class="small text-danger fw-semibold mb-1">Mengacak Menu...</div>
                <div class="fw-bold fs-5 text-dark">${pick.menu.name}</div>
                <div class="small text-muted">${pick.warung.name} &bull; Rp ${pick.menu.price.toLocaleString("id-ID")}</div>
            `;
        }

        ticks++;
        if (ticks >= maxTicks) {
            clearInterval(interval);
            const winner = candidates[Math.floor(Math.random() * candidates.length)];
            slotBox.className = "slot-machine-box winner mb-3 flex-grow-1";

            if (currentGachaMode === "warung") {
                slotBox.innerHTML = `
                    <span class="badge bg-success px-3 py-1 mb-2" style="border-radius: 6px;">Rekomendasi Terpilih</span>
                    <div class="fw-bold fs-4 text-dark mb-1">${winner.name}</div>
                    <div class="small text-muted mb-3">${winner.zona} &bull; Mulai Rp ${getMinFoodPrice(winner).toLocaleString("id-ID")}</div>
                    <a href="detail.html?id=${winner.id}" class="btn btn-danger btn-sm px-4 fw-semibold" style="border-radius: 7px;">Lihat Detail Warung</a>
                `;
            } else {
                slotBox.innerHTML = `
                    <span class="badge bg-success px-3 py-1 mb-2" style="border-radius: 6px;">Menu Terpilih</span>
                    <div class="fw-bold fs-4 text-dark mb-1">${winner.menu.name}</div>
                    <div class="small text-muted mb-3">${winner.warung.name} &bull; Rp ${winner.menu.price.toLocaleString("id-ID")}</div>
                    <a href="detail.html?id=${winner.warung.id}" class="btn btn-danger btn-sm px-4 fw-semibold" style="border-radius: 7px;">Buka Warungnya</a>
                `;
            }

            if (typeof confetti === "function") {
                confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
            }

            isGachaRunning = false;
            btn.disabled = false;
        }
    }, 75);
}

function cekBudget() {
    const budget = parseInt(document.getElementById("budgetInput").value);
    const target = document.getElementById("hasilBudget");

    if (isNaN(budget) || budget < 1000) {
        target.innerHTML = `<div class="alert alert-warning small rounded-3 mb-0">Masukkan nominal budget yang valid (minimal Rp 1.000).</div>`;
        return;
    }

    const matches = [];
    warungData.forEach(w => {
        w.menus.filter(m => m.category === "makanan" && m.price <= budget).forEach(m => {
            matches.push({ warungId: w.id, warungName: w.name, menuName: m.name, price: m.price, fav: !!m.fav });
        });
    });

    matches.sort((a, b) => b.price - a.price);

    if (matches.length === 0) {
        target.innerHTML = `<div class="alert alert-light border small text-center rounded-3 mb-0">Belum ada makanan utama di bawah Rp ${budget.toLocaleString("id-ID")}.</div>`;
        return;
    }

    target.innerHTML = `
        <div class="small fw-semibold text-success mb-2">Ditemukan ${matches.length} pilihan makanan sesuai budgetmu:</div>
        <div class="menu-scroll-box">
            <ul class="list-unstyled mb-0">
                ${matches.map(item => `
                    <li class="menu-list-item">
                        <div>
                            <a href="detail.html?id=${item.warungId}" class="fw-semibold text-dark text-decoration-none">
                                ${item.menuName}
                                ${item.fav ? `<span class="menu-fav-badge"><i class="fa-solid fa-thumbs-up"></i></span>` : ""}
                            </a>
                            <div class="small text-muted">${item.warungName}</div>
                        </div>
                        <span class="menu-price">Rp ${item.price.toLocaleString("id-ID")}</span>
                    </li>
                `).join("")}
            </ul>
        </div>
    `;
}

document.getElementById("searchInput").addEventListener("input", renderWarungs);

document.getElementById("btn-search").addEventListener("click", () => {
    renderWarungs();
    document.getElementById("katalog").scrollIntoView({ behavior: "smooth" });
});

document.querySelectorAll("#quick-filters .filter-chip").forEach(chip => {
    chip.addEventListener("click", () => {
        document.querySelectorAll("#quick-filters .filter-chip").forEach(c => c.classList.remove("active"));
        chip.classList.add("active");
        activeQuickFilter = chip.getAttribute("data-quick");
        renderWarungs();
    });
});

document.getElementById("btn-lokasi").addEventListener("click", activateNearestSort);

document.getElementById("serviceDeskForm").addEventListener("submit", (e) => {
    e.preventDefault();
    alert("Terima kasih! Laporan / usulan warungmu sudah diterima tim Tel-Eats.");
    e.target.reset();
    bootstrap.Modal.getInstance(document.getElementById("serviceDeskModal")).hide();
});

updateHeroStats();
renderWarungs();
listenAllRatings();
initLocationTracking();
setInterval(renderWarungs, 60000);
