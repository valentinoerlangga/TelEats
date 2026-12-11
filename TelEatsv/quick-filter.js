let storedLoc = getStoredLocation();
let userLat = storedLoc ? storedLoc.lat : null;
let userLng = storedLoc ? storedLoc.lng : null;
let ratingsMap = {};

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

function buildDistanceOverlay(w) {
    if (userLat === null || userLng === null) return "";
    const distKm = calculateDistance(userLat, userLng, w.lat, w.lng).toFixed(2);
    return `<span class="jarak-badge-overlay"><i class="fa-solid fa-location-dot me-1"></i>${distKm} km</span>`;
}

function getKickerText(w) {
    const parts = [];
    if (isWarung24Hours(w)) parts.push("BUKA 24 JAM");
    if (w.refill) parts.push("NASI UNLIMITED");
    if (w.prasmanan) parts.push("PRASMANAN");
    if (w.wifi) parts.push("FREE WIFI");
    if (w.delivery) parts.push("DELIVERY");
    if (parts.length === 0) parts.push(w.zona.toUpperCase());
    return parts.slice(0, 2).join(" · ");
}

// Build dynamic editorial sections directly from warungData
function buildDynamicSections() {
    const sections = [];

    // 1. 24 Jam & Nasi Unlimited (always first if any exist)
    const jam24Refill = warungData.filter(w => isWarung24Hours(w) || w.refill);
    if (jam24Refill.length > 0) {
        sections.push({
            id: "sec-24jam-refill",
            jumpLabel: "24 Jam & Refill",
            eyebrow: "ANDALAN BEGADANG & PORSI KENYANG",
            title: "Buka 24 Jam & Nasi Unlimited",
            note: `${jam24Refill.length} warung siap 24 jam atau bebas tambah nasi`,
            layout: "asymmetric",
            items: jam24Refill
        });
    }

    // 2. Prasmanan (auto-appears as soon as any warung has prasmanan: true)
    const prasmananList = warungData.filter(w => w.prasmanan);
    if (prasmananList.length > 0) {
        sections.push({
            id: "sec-prasmanan",
            jumpLabel: "Prasmanan",
            eyebrow: "AMBIL LAUK SESUAI SELERA",
            title: "Warung Prasmanan",
            note: `${prasmananList.length} warung prasmanan sekitar kampus`,
            layout: "grid2",
            items: prasmananList
        });
    }

    // 3. Spesialis Ayam, Bebek & Pecel Lele
    const ayamLele = warungData.filter(w =>
        w.categories.includes("Ayam") || w.categories.includes("Pecel Lele")
    );
    if (ayamLele.length > 0) {
        sections.push({
            id: "sec-ayam-lele",
            jumpLabel: "Ayam & Pecel Lele",
            eyebrow: "LAUK GORENG & SAMBAL FAVORIT KAMPUS",
            title: "Spesialis Ayam, Bebek & Pecel Lele",
            note: `${ayamLele.length} warung ayam, bebek & pecel lele`,
            layout: "grid2",
            items: ayamLele
        });
    }

    // 4. Soto, Masakan Padang & Tradisional
    const tradList = warungData.filter(w =>
        w.categories.includes("Soto & Berkuah") ||
        w.categories.includes("Masakan Padang") ||
        w.categories.includes("Ketoprak & Tradisional")
    );
    if (tradList.length > 0) {
        sections.push({
            id: "sec-tradisional",
            jumpLabel: "Soto, Padang & Tradisional",
            eyebrow: "BERKUAH, RENDANG & BUMBU KACANG",
            title: "Soto, Masakan Padang & Tradisional",
            note: `${tradList.length} warung alternatif saat bosan menu ayam`,
            layout: "list",
            items: tradList
        });
    }

    // 5. Mie, Warkop & Nasi Goreng
    const warkopList = warungData.filter(w =>
        w.categories.includes("Mie & Warkop") || w.categories.includes("Nasi Goreng")
    );
    if (warkopList.length > 0) {
        sections.push({
            id: "sec-warkop-nasgor",
            jumpLabel: "Mie, Warkop & Nasgor",
            eyebrow: "HANGAT, CEPAT & RAMAH DI KANTONG",
            title: "Mie, Warkop & Nasi Goreng",
            note: `${warkopList.length} warung mie, warkop & nasi goreng`,
            layout: "grid2",
            items: warkopList
        });
    }

    // 6. Auto-detect any NEW categories added to data.js in the future!
    const handledCategories = new Set([
        "Ayam", "Pecel Lele", "Soto & Berkuah", "Masakan Padang",
        "Ketoprak & Tradisional", "Mie & Warkop", "Nasi Goreng"
    ]);
    const extraCategories = new Set();
    warungData.forEach(w => {
        (w.categories || []).forEach(c => {
            if (!handledCategories.has(c)) extraCategories.add(c);
        });
    });

    let layoutIdx = 0;
    const cycleLayouts = ["list", "grid2", "asymmetric"];
    extraCategories.forEach(cat => {
        const items = warungData.filter(w => (w.categories || []).includes(cat));
        if (items.length > 0) {
            const slug = cat.toLowerCase().replace(/[^a-z0-9]+/g, "-");
            sections.push({
                id: `sec-cat-${slug}`,
                jumpLabel: cat,
                eyebrow: "KATEGORI PILIHAN",
                title: cat,
                note: `${items.length} warung dalam kategori ${cat}`,
                layout: cycleLayouts[layoutIdx % cycleLayouts.length],
                items
            });
            layoutIdx++;
        }
    });

    return sections;
}

function renderAsymmetricBlock(items) {
    const lead = items[0];
    const sideItems = items.slice(1, 4);
    const remaining = items.slice(4);

    const leadOpen = isWarungOpen(lead);
    const leadPrice = getMinFoodPrice(lead);

    const leadHtml = `
        <a href="detail.html?id=${lead.id}" class="spotlight-lead-card">
            <div class="spotlight-lead-img-wrap">
                <img src="${lead.img}" alt="${lead.name}" class="spotlight-lead-img">
                <div class="warung-img-scrim"></div>
                <span class="status-badge-overlay">
                    <span class="status-dot ${leadOpen ? "open" : "closed"}"></span>
                    ${leadOpen ? "Buka" : "Tutup"}
                </span>
                ${buildRatingCircle(lead.id)}
                ${buildDistanceOverlay(lead)}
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

    const sideHtml = sideItems.length > 0
        ? `<div class="spotlight-side-list">` + sideItems.map(w => {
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
                        <div class="side-card-kicker">${getKickerText(w)}</div>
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
        }).join("") + `</div>`
        : "";

    const extraHtml = remaining.length > 0
        ? `<div class="mt-4 pt-3 border-top">${renderDirectoryListBlock(remaining)}</div>`
        : "";

    return `
        <div class="row g-4 align-items-stretch">
            <div class="${sideItems.length > 0 ? "col-lg-7" : "col-12"}">${leadHtml}</div>
            ${sideItems.length > 0 ? `<div class="col-lg-5 d-flex flex-column justify-content-between">${sideHtml}</div>` : ""}
        </div>
        ${extraHtml}
    `;
}

function renderGrid2Block(items) {
    return `<div class="row g-4 g-lg-5">` + items.map(w => {
        const openNow = isWarungOpen(w);
        const minPrice = getMinFoodPrice(w);
        return `
            <div class="col-md-6">
                <a href="detail.html?id=${w.id}" class="warung-card-large">
                    <div class="warung-img-wrapper-lg">
                        <img src="${w.img}" alt="${w.name}" class="warung-img" loading="lazy">
                        <div class="warung-img-scrim"></div>
                        <span class="status-badge-overlay">
                            <span class="status-dot ${openNow ? "open" : "closed"}"></span>
                            ${openNow ? "Buka" : "Tutup"}
                        </span>
                        ${buildRatingCircle(w.id)}
                        ${buildDistanceOverlay(w)}
                    </div>
                    <div class="warung-body">
                        <div class="editorial-card-meta">
                            <span class="meta-zona">${w.zona}</span> &middot; ${w.hoursText}
                        </div>
                        <h3 class="warung-title-lg">${w.name}</h3>
                        <p class="desc-clamp">${w.desc}</p>
                        <div class="d-flex flex-wrap gap-1 mb-3">
                            ${buildMiniTags(w).slice(0, 4).join("")}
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
    }).join("") + `</div>`;
}

function renderDirectoryListBlock(items) {
    return `<div class="editorial-directory-list">` + items.map(w => {
        const openNow = isWarungOpen(w);
        const minPrice = getMinFoodPrice(w);
        return `
            <a href="detail.html?id=${w.id}" class="directory-row-card">
                <div class="directory-thumb-wrap">
                    <img src="${w.img}" alt="${w.name}" class="directory-thumb-img" loading="lazy">
                    <div class="warung-img-scrim"></div>
                    <span class="status-badge-overlay">
                        <span class="status-dot ${openNow ? "open" : "closed"}"></span>
                        ${openNow ? "Buka" : "Tutup"}
                    </span>
                    ${buildRatingCircle(w.id)}
                    ${buildDistanceOverlay(w)}
                </div>
                <div class="directory-body">
                    <div class="editorial-card-meta">
                        <span class="meta-zona">${w.zona}</span> &middot; ${w.hoursText}
                    </div>
                    <h3 class="directory-title">${w.name}</h3>
                    <p class="directory-desc">${w.desc}</p>
                    <div class="d-flex flex-wrap gap-1 mb-2">
                        ${buildMiniTags(w).slice(0, 5).join("")}
                    </div>
                    <div class="directory-footer">
                        <div class="price-editorial">
                            <span>Mulai</span>Rp ${minPrice.toLocaleString("id-ID")}
                        </div>
                        <span class="detail-hint">Lihat Menu &amp; Ulasan &rarr;</span>
                    </div>
                </div>
            </a>
        `;
    }).join("") + `</div>`;
}

function renderQuickFilterPage() {
    const sections = buildDynamicSections();
    const pillsEl = document.getElementById("qf-jump-pills");
    const containerEl = document.getElementById("qf-dynamic-sections");

    if (pillsEl) {
        pillsEl.innerHTML = sections.map((s, idx) =>
            `<a href="#${s.id}" class="filter-chip ${idx === 0 ? "active" : ""}">${s.jumpLabel} <span class="opacity-75">(${s.items.length})</span></a>`
        ).join("");
    }

    if (containerEl) {
        containerEl.innerHTML = sections.map(s => {
            let bodyHtml = "";
            if (s.layout === "asymmetric") bodyHtml = renderAsymmetricBlock(s.items);
            else if (s.layout === "grid2") bodyHtml = renderGrid2Block(s.items);
            else bodyHtml = renderDirectoryListBlock(s.items);

            return `
                <div id="${s.id}" class="editorial-section mb-5">
                    <div class="editorial-section-head">
                        <div>
                            <div class="editorial-eyebrow">${s.eyebrow}</div>
                            <h2 class="editorial-heading mb-0">${s.title}</h2>
                        </div>
                        <span class="editorial-head-note d-none d-md-inline">${s.note}</span>
                    </div>
                    ${bodyHtml}
                </div>
            `;
        }).join("");
    }
}

function listenAllRatings() {
    if (typeof db === "undefined") return;
    db.collection("reviews").onSnapshot((snapshot) => {
        const temp = {};
        snapshot.forEach(doc => {
            const data = doc.data();
            if (!data.warungId || !data.rating) return;
            if (!temp[data.warungId]) temp[data.warungId] = { sum: 0, count: 0 };
            temp[data.warungId].sum += data.rating;
            temp[data.warungId].count += 1;
        });
        ratingsMap = {};
        Object.keys(temp).forEach(id => {
            ratingsMap[id] = { avg: (temp[id].sum / temp[id].count).toFixed(1), count: temp[id].count };
        });
        renderQuickFilterPage();
    });
}

document.getElementById("serviceDeskForm").addEventListener("submit", (e) => {
    e.preventDefault();
    alert("Terima kasih! Laporan / usulan warungmu sudah diterima tim Tel-Eats.");
    e.target.reset();
    bootstrap.Modal.getInstance(document.getElementById("serviceDeskModal")).hide();
});

renderQuickFilterPage();
listenAllRatings();
