AOS.init({ duration: 700, once: true });

let currentWarungList = [...warungData];
let ratingsMap = {};
let searchQuery = "";
let activeQuickFilter = "all";
let gachaMode = "warung";
let isRolling = false;
let locationWatchId = null;
let lastTrackedCoords = null;
let hasActiveLocation = false;

const detailFilters = {
    sort: "default",
    zonas: [],
    categories: [],
    priceRange: "all",
    open: false,
    refill: false,
    qris: false,
    delivery: false,
    wifi: false
};

function initStats() {
    document.getElementById("stat-warung").innerText = warungData.length;
    const totalMenu = warungData.reduce((acc, w) => acc + w.menus.length, 0);
    document.getElementById("stat-menu").innerText = totalMenu + "+";
}

function listenAllRatings() {
    if (typeof db === "undefined") return;
    db.collection("reviews").onSnapshot((snapshot) => {
        const temp = {};
        snapshot.forEach(doc => {
            const d = doc.data();
            if (!d.warungId || !d.rating) return;
            if (!temp[d.warungId]) temp[d.warungId] = { sum: 0, count: 0 };
            temp[d.warungId].sum += d.rating;
            temp[d.warungId].count += 1;
        });

        ratingsMap = {};
        Object.keys(temp).forEach(id => {
            ratingsMap[id] = {
                avg: (temp[id].sum / temp[id].count).toFixed(1),
                count: temp[id].count
            };
        });

        renderKatalog();
    }, (err) => console.error(err));
}

function getFilteredWarungs() {
    let list = [...currentWarungList];

    const q = searchQuery.toLowerCase().trim();
    if (q !== "") {
        list = list.filter(w =>
            w.name.toLowerCase().includes(q) ||
            w.desc.toLowerCase().includes(q) ||
            w.zona.toLowerCase().includes(q) ||
            w.menus.some(m => m.name.toLowerCase().includes(q))
        );
    }

    if (activeQuickFilter === "open") list = list.filter(w => isWarungOpen(w));
    if (activeQuickFilter === "refill") list = list.filter(w => w.refill);
    if (activeQuickFilter === "qris") list = list.filter(w => w.qris);
    if (activeQuickFilter === "delivery") list = list.filter(w => w.delivery);
    if (activeQuickFilter === "under15k") {
        list = list.filter(w => w.menus.some(m => m.category === "makanan" && m.price <= 15000));
    }

    if (detailFilters.zonas.length > 0) {
        list = list.filter(w => detailFilters.zonas.includes(w.zona));
    }

    if (detailFilters.categories.length > 0) {
        list = list.filter(w => detailFilters.categories.some(cat => w.categories.includes(cat)));
    }

    if (detailFilters.priceRange === "under12") {
        list = list.filter(w => w.menus.some(m => m.category === "makanan" && m.price < 12000));
    } else if (detailFilters.priceRange === "12to18") {
        list = list.filter(w => w.menus.some(m => m.category === "makanan" && m.price >= 12000 && m.price <= 18000));
    } else if (detailFilters.priceRange === "above18") {
        list = list.filter(w => w.menus.some(m => m.category === "makanan" && m.price > 18000));
    }

    if (detailFilters.open) list = list.filter(w => isWarungOpen(w));
    if (detailFilters.refill) list = list.filter(w => w.refill);
    if (detailFilters.qris) list = list.filter(w => w.qris);
    if (detailFilters.delivery) list = list.filter(w => w.delivery);
    if (detailFilters.wifi) list = list.filter(w => w.wifi);

    if (detailFilters.sort === "distance") {
        list.sort((a, b) => (a.distance ?? 9999) - (b.distance ?? 9999));
    } else if (detailFilters.sort === "cheapest") {
        list.sort((a, b) => getMinFoodPrice(a) - getMinFoodPrice(b));
    } else if (detailFilters.sort === "az") {
        list.sort((a, b) => a.name.localeCompare(b.name));
    }

    return list;
}

function renderKatalog() {
    const container = document.getElementById("warung-container");
    const emptyState = document.getElementById("empty-state");
    const countLabel = document.getElementById("result-count");

    const filtered = getFilteredWarungs();
    container.innerHTML = "";
    countLabel.innerText = `Menampilkan ${filtered.length} dari ${warungData.length} warung`;

    if (filtered.length === 0) {
        emptyState.classList.remove("d-none");
        return;
    }
    emptyState.classList.add("d-none");

    filtered.forEach(w => {
        const openNow = isWarungOpen(w);
        const statusBadge = openNow
            ? `<span class="status-badge-overlay status-open"><i class="fa-solid fa-circle me-1" style="font-size: 0.55rem;"></i>Buka</span>`
            : `<span class="status-badge-overlay status-closed">Tutup</span>`;

        const distanceBadge = w.distance !== undefined
            ? `<div class="jarak-badge-overlay"><i class="fa-solid fa-route me-1"></i>${w.distance.toFixed(2)} km</div>`
            : "";

        const minPrice = getMinFoodPrice(w);
        const ratingInfo = ratingsMap[w.id];
        const ratingBadge = ratingInfo
            ? `<span class="rating-badge-card"><i class="fa-solid fa-star text-warning"></i>${ratingInfo.avg} (${ratingInfo.count})</span>`
            : `<span class="mini-tag"><i class="fa-regular fa-star me-1 text-warning"></i>Baru</span>`;

        const tags = [];
        if (w.qris) tags.push(`<span class="mini-tag"><i class="fa-solid fa-qrcode me-1 text-danger"></i>QRIS</span>`);
        if (w.refill) tags.push(`<span class="mini-tag"><i class="fa-solid fa-bowl-rice me-1 text-success"></i>Nasi Unlimited</span>`);
        if (w.delivery) tags.push(`<span class="mini-tag"><i class="fa-solid fa-motorcycle me-1 text-primary"></i>Delivery</span>`);

        const card = `
        <div class="col-12 col-md-6 col-lg-4">
            <a href="detail.html?id=${w.id}" class="warung-card">
                <div class="warung-img-wrapper">
                    <img src="${w.img}" class="warung-img" alt="${w.name}">
                    ${statusBadge}
                    ${distanceBadge}
                </div>
                <div class="warung-body">
                    <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
                        <h5 class="warung-title mb-0">${w.name}</h5>
                        ${ratingBadge}
                    </div>
                    <p class="desc-clamp">${w.desc}</p>
                    <div class="d-flex flex-wrap gap-1 mb-3">
                        ${tags.join("")}
                    </div>
                    <div class="warung-footer">
                        <span class="price-start">Mulai Rp ${minPrice.toLocaleString("id-ID")}</span>
                        <span class="detail-hint">Buka Detail <i class="fa-solid fa-arrow-right ms-1"></i></span>
                    </div>
                </div>
            </a>
        </div>
        `;
        container.innerHTML += card;
    });
}

function updateDetailFilterBadge() {
    let count = 0;
    if (detailFilters.sort !== "default") count++;
    count += detailFilters.zonas.length;
    count += detailFilters.categories.length;
    if (detailFilters.priceRange !== "all") count++;
    if (detailFilters.open) count++;
    if (detailFilters.refill) count++;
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
}

function applyDetailFilters() {
    detailFilters.sort = document.getElementById("filter-sort").value;
    detailFilters.zonas = Array.from(document.querySelectorAll(".filter-zona:checked")).map(el => el.value);
    detailFilters.categories = Array.from(document.querySelectorAll(".filter-cat:checked")).map(el => el.value);
    detailFilters.priceRange = document.getElementById("filter-price").value;
    detailFilters.open = document.getElementById("df-open").checked;
    detailFilters.refill = document.getElementById("df-refill").checked;
    detailFilters.qris = document.getElementById("df-qris").checked;
    detailFilters.delivery = document.getElementById("df-delivery").checked;
    detailFilters.wifi = document.getElementById("df-wifi").checked;

    updateDetailFilterBadge();
    renderKatalog();
}

function resetAllFilters() {
    searchQuery = "";
    activeQuickFilter = "all";
    document.getElementById("searchInput").value = "";

    document.querySelectorAll("#quick-filters .filter-chip").forEach(b => b.classList.remove("active"));
    document.querySelector('#quick-filters .filter-chip[data-quick="all"]').classList.add("active");

    document.getElementById("filter-sort").value = "default";
    document.getElementById("filter-price").value = "all";
    document.querySelectorAll(".filter-zona, .filter-cat").forEach(el => el.checked = false);
    ["df-open", "df-refill", "df-qris", "df-delivery", "df-wifi"].forEach(id => {
        document.getElementById(id).checked = false;
    });

    applyDetailFilters();
}

function startLiveLocation(autoSort = true) {
    const statusText = document.getElementById("status-lokasi");

    if (!navigator.geolocation) {
        statusText.innerText = "Browser kamu tidak mendukung fitur lokasi.";
        return;
    }

    if (locationWatchId !== null) {
        navigator.geolocation.clearWatch(locationWatchId);
    }

    statusText.innerText = "Mendeteksi lokasi secara real-time...";
    statusText.className = "mt-3 text-warning fw-semibold small mb-0";

    locationWatchId = navigator.geolocation.watchPosition(
        (position) => {
            const userLat = position.coords.latitude;
            const userLng = position.coords.longitude;

            sessionStorage.setItem("userLat", userLat);
            sessionStorage.setItem("userLng", userLng);

            const movedEnough = !lastTrackedCoords ||
                calculateDistance(lastTrackedCoords.lat, lastTrackedCoords.lng, userLat, userLng) >= 0.015;

            if (!hasActiveLocation || movedEnough) {
                lastTrackedCoords = { lat: userLat, lng: userLng };
                currentWarungList.forEach(w => {
                    w.distance = calculateDistance(userLat, userLng, w.lat, w.lng);
                });

                if (!hasActiveLocation && autoSort) {
                    detailFilters.sort = "distance";
                    document.getElementById("filter-sort").value = "distance";
                    updateDetailFilterBadge();
                }

                hasActiveLocation = true;
                statusText.innerHTML = `<i class="fa-solid fa-satellite-dish me-1"></i>Lokasi real-time aktif • Jarak otomatis diperbarui`;
                statusText.className = "mt-3 text-white fw-semibold small mb-0";
                renderKatalog();
            }
        },
        () => {
            statusText.innerText = "Izin lokasi belum aktif. Klik 'Urutkan Terdekat' untuk mengizinkan GPS.";
            statusText.className = "mt-3 text-white small bg-dark bg-opacity-50 px-3 py-1 rounded-pill d-inline-block mb-0";
        },
        {
            enableHighAccuracy: true,
            maximumAge: 10000,
            timeout: 15000
        }
    );
}

document.getElementById("searchInput").addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderKatalog();
});

document.querySelectorAll("#quick-filters .filter-chip").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll("#quick-filters .filter-chip").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        activeQuickFilter = btn.getAttribute("data-quick");
        renderKatalog();
    });
});

document.getElementById("btn-lokasi").addEventListener("click", () => {
    if (hasActiveLocation) {
        detailFilters.sort = "distance";
        document.getElementById("filter-sort").value = "distance";
        updateDetailFilterBadge();
        renderKatalog();
        document.getElementById("katalog").scrollIntoView({ behavior: "smooth" });
    } else {
        startLiveLocation(true);
    }
});

function setGachaMode(mode) {
    gachaMode = mode;
    document.getElementById("mode-warung").classList.toggle("active", mode === "warung");
    document.getElementById("mode-menu").classList.toggle("active", mode === "menu");
}

function startGacha() {
    if (isRolling) return;

    const maxBudget = parseInt(document.getElementById("gachaBudgetInput").value);
    const onlyOpen = document.getElementById("gachaOnlyOpen").checked;
    const slotBox = document.getElementById("slot-box");
    const btn = document.getElementById("btn-start-gacha");

    let pool = [];

    if (gachaMode === "warung") {
        pool = currentWarungList.filter(w => {
            if (onlyOpen && !isWarungOpen(w)) return false;
            if (maxBudget && getMinFoodPrice(w) > maxBudget) return false;
            return true;
        });
    } else {
        currentWarungList.forEach(w => {
            if (onlyOpen && !isWarungOpen(w)) return;
            w.menus.forEach(m => {
                if (m.category === "makanan") {
                    if (!maxBudget || m.price <= maxBudget) {
                        pool.push({ warung: w, menu: m });
                    }
                }
            });
        });
    }

    if (pool.length === 0) {
        slotBox.className = "slot-machine-box mb-3 flex-grow-1";
        slotBox.innerHTML = `
            <i class="fa-solid fa-circle-exclamation fs-2 text-warning mb-2"></i>
            <div class="fw-bold">Tidak Ada Kandidat Cocok</div>
            <p class="small text-white-50 mb-0">Coba naikkan batas budget atau matikan opsi "Hanya yang buka".</p>
        `;
        return;
    }

    isRolling = true;
    btn.disabled = true;
    slotBox.className = "slot-machine-box rolling mb-3 flex-grow-1";

    let step = 0;
    const totalSteps = 18;

    function rollStep() {
        const temp = pool[Math.floor(Math.random() * pool.length)];
        const tempTitle = gachaMode === "warung" ? temp.name : temp.menu.name;
        const tempSub = gachaMode === "warung" ? `Mulai Rp ${getMinFoodPrice(temp).toLocaleString("id-ID")}` : temp.warung.name;

        slotBox.innerHTML = `
            <div class="small text-warning text-uppercase fw-semibold mb-1"><i class="fa-solid fa-spinner fa-spin me-1"></i>Mengacak...</div>
            <div class="fw-bold fs-4">${tempTitle}</div>
            <div class="small text-white-50">${tempSub}</div>
        `;

        step++;
        if (step < totalSteps) {
            const delay = 55 + step * 12;
            setTimeout(rollStep, delay);
        } else {
            const winner = pool[Math.floor(Math.random() * pool.length)];
            showGachaWinner(winner);
            isRolling = false;
            btn.disabled = false;
        }
    }

    rollStep();
}

function showGachaWinner(winner) {
    const slotBox = document.getElementById("slot-box");
    slotBox.className = "slot-machine-box winner mb-3 flex-grow-1";

    if (typeof confetti === "function") {
        confetti({ particleCount: 75, spread: 65, origin: { y: 0.65 } });
    }

    if (gachaMode === "warung") {
        slotBox.innerHTML = `
            <span class="badge bg-danger rounded-pill px-3 py-1 mb-2">Warung Terpilih!</span>
            <h4 class="fw-bold text-dark mb-1">${winner.name}</h4>
            <p class="small text-muted mb-3">Mulai Rp ${getMinFoodPrice(winner).toLocaleString("id-ID")} • ${winner.hoursText}</p>
            <div class="d-flex flex-wrap justify-content-center gap-2">
                <a href="detail.html?id=${winner.id}" class="btn btn-dark btn-sm rounded-pill px-3">Buka Detail Warung</a>
                <a href="${winner.mapsLink}" target="_blank" class="btn btn-outline-danger btn-sm rounded-pill px-3">
                    <i class="fa-solid fa-map-location-dot me-1"></i>Maps
                </a>
            </div>
        `;
    } else {
        slotBox.innerHTML = `
            <span class="badge bg-danger rounded-pill px-3 py-1 mb-2">Menu Terpilih!</span>
            <h4 class="fw-bold text-dark mb-1">${winner.menu.name}</h4>
            <p class="small text-muted mb-3">${winner.warung.name} • <strong class="text-danger">Rp ${winner.menu.price.toLocaleString("id-ID")}</strong></p>
            <div class="d-flex flex-wrap justify-content-center gap-2">
                <a href="detail.html?id=${winner.warung.id}" class="btn btn-dark btn-sm rounded-pill px-3">Buka Detail Warung</a>
                <a href="${winner.warung.mapsLink}" target="_blank" class="btn btn-outline-danger btn-sm rounded-pill px-3">
                    <i class="fa-solid fa-map-location-dot me-1"></i>Maps
                </a>
            </div>
        `;
    }
}

function cekBudget() {
    const budget = parseInt(document.getElementById("budgetInput").value);
    const resultDiv = document.getElementById("hasilBudget");

    if (!budget || budget <= 0) {
        alert("Masukkan nominal budget dulu ya!");
        return;
    }

    let htmlOutput = `
        <div class="border rounded-4 p-3 bg-light">
            <h6 class="fw-bold mb-3 text-success">
                <i class="fa-solid fa-check-circle me-2"></i>Menu Terjangkau (Budget Rp ${budget.toLocaleString("id-ID")})
            </h6>
            <div class="menu-scroll-box">
    `;

    let hasMenu = false;

    currentWarungList.forEach(w => {
        const affordable = w.menus.filter(m => m.price <= budget);
        if (affordable.length > 0) {
            hasMenu = true;
            htmlOutput += `
                <div class="mb-3">
                    <div class="d-flex justify-content-between align-items-center border-bottom pb-2 sticky-top bg-light pt-1">
                        <span class="fw-bold text-danger small"><i class="fa-solid fa-store me-1"></i>${w.name}</span>
                        <a href="detail.html?id=${w.id}" class="btn btn-sm btn-outline-danger rounded-pill py-0 px-2" style="font-size: 0.75rem;">Detail</a>
                    </div>
                    <ul class="list-unstyled mb-0">
            `;
            affordable.forEach(item => {
                htmlOutput += `
                    <li class="menu-list-item">
                        <span>${item.name}</span>
                        <span class="menu-price">Rp ${item.price.toLocaleString("id-ID")}</span>
                    </li>
                `;
            });
            htmlOutput += `</ul></div>`;
        }
    });

    htmlOutput += `</div></div>`;

    if (!hasMenu) {
        resultDiv.innerHTML = `
            <div class="alert alert-warning border-0 rounded-4 mb-0">
                <h6 class="fw-bold"><i class="fa-solid fa-triangle-exclamation me-2"></i>Budget Terbatas</h6>
                <p class="mb-0 small">Belum ada menu yang cocok dengan nominal tersebut. Coba tambah sedikit budgetnya ya!</p>
            </div>
        `;
    } else {
        resultDiv.innerHTML = htmlOutput;
    }
}

document.getElementById("budgetInput").addEventListener("keypress", (e) => {
    if (e.key === "Enter") cekBudget();
});

document.getElementById("serviceDeskForm").addEventListener("submit", (e) => {
    e.preventDefault();
    alert("Terima kasih! Laporan kamu sudah dicatat untuk verifikasi tim Tel-Eats.");
    e.target.reset();
    bootstrap.Modal.getInstance(document.getElementById("serviceDeskModal")).hide();
});

const savedLat = sessionStorage.getItem("userLat");
const savedLng = sessionStorage.getItem("userLng");
if (savedLat && savedLng) {
    currentWarungList.forEach(w => {
        w.distance = calculateDistance(parseFloat(savedLat), parseFloat(savedLng), w.lat, w.lng);
    });
}

initStats();
renderKatalog();
listenAllRatings();
startLiveLocation(true);

setInterval(() => {
    renderKatalog();
}, 60000);
