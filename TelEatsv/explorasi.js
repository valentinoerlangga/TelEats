let storedLoc = getStoredLocation();
let userLat = storedLoc ? storedLoc.lat : MANUAL_ZONES.telu.lat;
let userLng = storedLoc ? storedLoc.lng : MANUAL_ZONES.telu.lng;
let activeExploreFilter = "all";
let selectedWarungId = null;

const map = L.map("explore-map", {
    zoomControl: true
}).setView([-6.9776, 107.6322], 16);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

let markersLayer = L.layerGroup().addTo(map);
let userMarker = null;
let markerMap = {};

function renderUserMarker() {
    if (userMarker) {
        map.removeLayer(userMarker);
    }
    const userIcon = L.divIcon({
        className: "",
        html: `<div class="user-loc-pin" title="Posisi Kamu"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8]
    });
    userMarker = L.marker([userLat, userLng], { icon: userIcon, zIndexOffset: 500 })
        .addTo(map)
        .bindPopup(`<div class="small fw-bold">Titik Lokasi Kamu</div>`);
}

function getExploreList() {
    const q = (document.getElementById("exploreSearchInput").value || "").toLowerCase().trim();
    let list = warungData.filter(w => {
        const matchQ = !q ||
            w.name.toLowerCase().includes(q) ||
            w.zona.toLowerCase().includes(q) ||
            w.desc.toLowerCase().includes(q) ||
            w.categories.some(c => c.toLowerCase().includes(q)) ||
            w.menus.some(m => m.name.toLowerCase().includes(q));

        if (!matchQ) return false;
        if (activeExploreFilter === "open" && !isWarungOpen(w)) return false;
        if (activeExploreFilter === "under15k" && getMinFoodPrice(w) > 15000) return false;
        if (activeExploreFilter === "24jam" && !isWarung24Hours(w)) return false;
        if (activeExploreFilter === "refill" && !w.refill) return false;
        if (activeExploreFilter === "prasmanan" && !w.prasmanan) return false;
        if (activeExploreFilter === "qris" && !w.qris) return false;
        return true;
    });

    list.sort((a, b) =>
        calculateDistance(userLat, userLng, a.lat, a.lng) -
        calculateDistance(userLat, userLng, b.lat, b.lng)
    );
    return list;
}

function formatShortPrice(price) {
    if (price >= 1000) {
        return `Rp ${Math.round(price / 1000)}rb`;
    }
    return `Rp ${price}`;
}

function setActivePinVisual(warungId) {
    Object.keys(markerMap).forEach(id => {
        const m = markerMap[id].marker;
        const el = m.getElement();
        if (el) {
            const pin = el.querySelector(".teleats-name-pin");
            if (pin) pin.classList.toggle("is-active", id === warungId);
        }
        m.setZIndexOffset(id === warungId ? 900 : 100);
    });
}

function focusWarungOnMap(warungId) {
    selectedWarungId = warungId;
    document.querySelectorAll(".explore-item").forEach(el => {
        el.classList.toggle("active", el.getAttribute("data-id") === warungId);
    });

    const entry = markerMap[warungId];
    if (entry) {
        setActivePinVisual(warungId);
        map.flyTo([entry.warung.lat, entry.warung.lng], 18, { duration: 0.5 });
        entry.marker.openPopup();
    }
}

function renderExplore(fitToBounds = false) {
    const list = getExploreList();
    const listEl = document.getElementById("explore-list");
    const countEl = document.getElementById("explore-count");

    countEl.innerText = `${list.length} warung ditemukan di peta`;

    markersLayer.clearLayers();
    markerMap = {};

    if (list.length === 0) {
        listEl.innerHTML = `
            <div class="text-center py-5 px-3 text-muted">
                <i class="fa-solid fa-map-location-dot fs-2 mb-2 opacity-50"></i>
                <div class="small fw-semibold">Tidak ada warung cocok di peta.</div>
            </div>
        `;
        return;
    }

    listEl.innerHTML = list.map(w => {
        const openNow = isWarungOpen(w);
        const minPrice = getMinFoodPrice(w);
        const dist = calculateDistance(userLat, userLng, w.lat, w.lng).toFixed(2);
        const isActive = selectedWarungId === w.id ? "active" : "";

        return `
            <div class="explore-item ${isActive}" data-id="${w.id}" onclick="focusWarungOnMap('${w.id}')">
                <img src="${w.img}" alt="${w.name}" class="explore-item-thumb" loading="lazy">
                <div class="explore-item-info">
                    <div class="explore-item-title">${w.name}</div>
                    <div class="small text-muted mb-1">
                        <span class="status-dot ${openNow ? "open" : "closed"} me-1"></span>
                        ${openNow ? "Buka" : "Tutup"} &middot; ${dist} km &middot; ${w.zona}
                    </div>
                    <div class="d-flex justify-content-between align-items-center">
                        <span class="fw-bold small text-dark">Mulai Rp ${minPrice.toLocaleString("id-ID")}</span>
                        <a href="detail.html?id=${w.id}" class="small fw-bold text-danger text-decoration-none" onclick="event.stopPropagation()">Detail &rarr;</a>
                    </div>
                </div>
            </div>
        `;
    }).join("");

    const bounds = [];
    list.forEach(w => {
        const openNow = isWarungOpen(w);
        const minPrice = getMinFoodPrice(w);
        const dist = calculateDistance(userLat, userLng, w.lat, w.lng).toFixed(2);
        const activeCls = selectedWarungId === w.id ? "is-active" : "";

        const pinIcon = L.divIcon({
            className: "",
            html: `<div class="teleats-name-pin ${openNow ? "is-open" : "is-closed"} ${activeCls}">${w.name}</div>`,
            iconSize: null,
            iconAnchor: [0, 0]
        });

        const popupHtml = `
            <div class="map-popup-card">
                <img src="${w.img}" alt="${w.name}" class="map-popup-img">
                <div class="fw-bold text-dark mb-1" style="font-size:0.95rem;">${w.name}</div>
                <div class="small text-muted mb-2">
                    <span class="status-dot ${openNow ? "open" : "closed"} me-1"></span>
                    ${openNow ? "Buka" : "Tutup"} &bull; ${dist} km &bull; Mulai Rp ${minPrice.toLocaleString("id-ID")}
                </div>
                <div class="d-flex gap-2">
                    <a href="detail.html?id=${w.id}" class="btn btn-danger btn-sm flex-grow-1 fw-semibold text-white" style="border-radius:6px; font-size:0.78rem;">Lihat Menu</a>
                    <a href="${w.mapsLink}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-dark btn-sm fw-semibold" style="border-radius:6px; font-size:0.78rem;" title="Buka Google Maps"><i class="fa-solid fa-diamond-turn-right"></i></a>
                </div>
            </div>
        `;

        const marker = L.marker([w.lat, w.lng], { icon: pinIcon, zIndexOffset: selectedWarungId === w.id ? 900 : 100 })
            .addTo(markersLayer)
            .bindPopup(popupHtml);

        marker.on("click", () => {
            selectedWarungId = w.id;
            setActivePinVisual(w.id);
            document.querySelectorAll(".explore-item").forEach(el => {
                el.classList.toggle("active", el.getAttribute("data-id") === w.id);
                if (el.getAttribute("data-id") === w.id) {
                    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
                }
            });
        });

        markerMap[w.id] = { marker, warung: w };
        bounds.push([w.lat, w.lng]);
    });

    if (fitToBounds && bounds.length > 0) {
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 });
    }
}

document.getElementById("exploreSearchInput").addEventListener("input", () => renderExplore(false));

document.querySelectorAll("#explore-filters .filter-chip").forEach(chip => {
    chip.addEventListener("click", () => {
        document.querySelectorAll("#explore-filters .filter-chip").forEach(c => c.classList.remove("active"));
        chip.classList.add("active");
        activeExploreFilter = chip.getAttribute("data-ef");
        renderExplore(false);
    });
});

document.getElementById("exploreZoneSelect").addEventListener("change", (e) => {
    const val = e.target.value;
    if (val === "gps") {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    userLat = pos.coords.latitude;
                    userLng = pos.coords.longitude;
                    sessionStorage.setItem("userLat", userLat);
                    sessionStorage.setItem("userLng", userLng);
                    sessionStorage.setItem("locMode", "gps");
                    sessionStorage.setItem("locLabel", "Lokasi GPS");
                    renderUserMarker();
                    renderExplore(false);
                    map.flyTo([userLat, userLng], 16);
                },
                () => {
                    alert("Izin GPS belum aktif. Silakan pilih titik zona manual di dropdown.");
                }
            );
        }
    } else {
        const loc = saveManualZone(val);
        if (loc) {
            userLat = loc.lat;
            userLng = loc.lng;
            renderUserMarker();
            renderExplore(false);
            map.flyTo([userLat, userLng], 16);
        }
    }
});

document.getElementById("btnRecenterMap").addEventListener("click", () => {
    const coords = warungData.map(w => [w.lat, w.lng]);
    if (coords.length > 0) {
        map.fitBounds(coords, { padding: [40, 40], maxZoom: 16 });
    } else {
        map.flyTo([userLat, userLng], 16, { duration: 0.5 });
    }
});

document.getElementById("serviceDeskForm").addEventListener("submit", (e) => {
    e.preventDefault();
    alert("Terima kasih! Laporan / usulan warungmu sudah diterima tim Tel-Eats.");
    e.target.reset();
    bootstrap.Modal.getInstance(document.getElementById("serviceDeskModal")).hide();
});

if (storedLoc && storedLoc.mode === "manual") {
    const foundKey = Object.keys(MANUAL_ZONES).find(k => MANUAL_ZONES[k].label === storedLoc.label);
    if (foundKey) document.getElementById("exploreZoneSelect").value = foundKey;
} else if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition((pos) => {
        userLat = pos.coords.latitude;
        userLng = pos.coords.longitude;
        renderUserMarker();
        renderExplore(false);
    }, () => {});
}

renderUserMarker();
renderExplore(true);
