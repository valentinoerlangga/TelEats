const params = new URLSearchParams(window.location.search);
const warungId = params.get("id");
const warung = warungData.find(w => w.id === warungId);
const container = document.getElementById("detail-content");

let selectedRating = 0;
let selectedReviewTags = [];
let activeMenuCategory = "all";
let menuSearchQuery = "";
let currentMenuImgIdx = 0;
let galleryImages = [];

const reviewTagOptions = [
    "Porsi Ngenyangin",
    "Ramah di Kantong",
    "Sambal Mantap",
    "Cocok Buat Nugas",
    "Pelayanan Cepat"
];

function escapeHtml(text) {
    const div = document.createElement("div");
    div.innerText = text;
    return div.innerHTML;
}

function updateDetailStatusBadge() {
    const badgeEl = document.getElementById("detail-status-badge");
    if (!badgeEl || !warung) return;
    const openNow = isWarungOpen(warung);
    badgeEl.innerHTML = openNow
        ? `<span class="detail-pill-badge bg-success text-white"><i class="fa-solid fa-circle" style="font-size:0.45rem;"></i>Buka Sekarang</span>`
        : `<span class="detail-pill-badge bg-secondary text-white">Sedang Tutup</span>`;
}

function updateDetailDistance(lat, lng) {
    const distEl = document.getElementById("detail-distance-badge");
    if (!distEl || !warung) return;
    const dist = calculateDistance(lat, lng, warung.lat, warung.lng);
    distEl.innerHTML = `<span class="detail-pill-badge bg-white text-danger border"><i class="fa-solid fa-route"></i>${dist.toFixed(2)} km dari lokasimu</span>`;
}

function renderGalleryView() {
    const imgEl = document.getElementById("gallery-main-img");
    const counterEl = document.getElementById("gallery-counter");
    if (!imgEl || galleryImages.length === 0) return;

    imgEl.src = galleryImages[currentMenuImgIdx];

    if (counterEl) {
        counterEl.innerText = `${currentMenuImgIdx + 1} / ${galleryImages.length}`;
    }

    document.querySelectorAll(".gallery-thumb").forEach((thumb, idx) => {
        thumb.classList.toggle("active", idx === currentMenuImgIdx);
    });
}

function stepGallery(delta) {
    if (galleryImages.length <= 1) return;
    currentMenuImgIdx = (currentMenuImgIdx + delta + galleryImages.length) % galleryImages.length;
    renderGalleryView();
}

function selectGalleryImage(idx) {
    currentMenuImgIdx = idx;
    renderGalleryView();
}

function buildOjolButtonsHtml(w) {
    if (!w.ojol || w.ojol.length === 0) {
        return `<div class="small text-muted mt-1">Belum terdata di aplikasi ojol</div>`;
    }

    const brandClass = (name) => {
        const lower = name.toLowerCase();
        if (lower.includes("go")) return "ojol-gofood";
        if (lower.includes("grab")) return "ojol-grabfood";
        if (lower.includes("shopee")) return "ojol-shopeefood";
        return "ojol-gofood";
    };

    return `<div class="mt-2 d-flex flex-wrap gap-2">` + w.ojol.map(o => {
        const url = w.ojolLinks && w.ojolLinks[o] ? w.ojolLinks[o].trim() : "";
        const cls = `ojol-link-btn ${brandClass(o)}`;
        if (url) {
            return `<a href="${url}" target="_blank" rel="noopener noreferrer" class="${cls}" title="Buka ${w.name} di ${o}">
                <i class="fa-solid fa-bag-shopping"></i>${o}
                <i class="fa-solid fa-arrow-up-right-from-square" style="font-size:0.65rem;"></i>
            </a>`;
        }
        return `<span class="${cls}" title="Tersedia di ${o} (link katalog menyusul)">
            <i class="fa-solid fa-bag-shopping"></i>${o}
        </span>`;
    }).join("") + `</div>`;
}

if (!warung) {
    container.innerHTML = `
        <div class="text-center py-5">
            <i class="fa-solid fa-triangle-exclamation display-3 text-danger mb-3"></i>
            <h3 class="fw-bold">Warung Tidak Ditemukan</h3>
            <p class="text-muted">Data warung yang kamu cari tidak tersedia.</p>
            <a href="index.html" class="btn btn-danger px-4" style="border-radius:8px;">Kembali ke Beranda</a>
        </div>
    `;
} else {
    document.title = `${warung.name} | Tel-Eats`;

    galleryImages = Array.isArray(warung.menuImgs) && warung.menuImgs.length > 0
        ? warung.menuImgs
        : [warung.menuImg || warung.img];

    const waUrl = warung.delivery && warung.phone ? formatWhatsAppUrl(warung.phone, warung.name) : null;
    const deliveryContactHtml = warung.delivery && warung.phone
        ? `<div class="mt-2 d-flex align-items-center gap-2 flex-wrap">
                ${waUrl ? `<a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn-wa-order"><i class="fa-brands fa-whatsapp"></i>Pesan via WhatsApp</a>` : ""}
                <button onclick="copyPhone('${warung.phone}')" class="btn btn-outline-secondary btn-sm py-1 px-2" style="font-size:0.75rem; border-radius:7px;">
                    <i class="fa-regular fa-copy me-1"></i>${warung.phone}
                </button>
           </div>`
        : "";

    const ojolHtml = buildOjolButtonsHtml(warung);

    const facilitiesList = [...(warung.facilities || [])];
    if (warung.prasmanan && !facilitiesList.some(f => f.toLowerCase().includes("prasmanan"))) {
        facilitiesList.unshift("Prasmanan");
    }

    const facilitiesHtml = facilitiesList.map(f =>
        `<span class="mini-tag bg-light text-dark border px-2 py-1"><i class="fa-solid fa-check text-success me-1"></i>${f}</span>`
    ).join("");

    const tagChipsHtml = reviewTagOptions.map(tag =>
        `<button type="button" class="review-tag-chip" data-tag="${tag}">${tag}</button>`
    ).join("");

    const availableCats = [
        { key: "all", label: "Semua" },
        { key: "makanan", label: "Makanan" },
        { key: "tambahan", label: "Tambahan" },
        { key: "minuman", label: "Minuman" }
    ].filter(c => c.key === "all" || warung.menus.some(m => m.category === c.key));

    const menuCatPillsHtml = availableCats.map(c =>
        `<button type="button" class="menu-cat-pill ${c.key === "all" ? "active" : ""}" data-cat="${c.key}">${c.label}</button>`
    ).join("");

    const hasMultipleImgs = galleryImages.length > 1;
    const galleryControlsHtml = hasMultipleImgs
        ? `
            <button type="button" class="gallery-nav-btn gallery-nav-prev" onclick="stepGallery(-1)" aria-label="Sebelumnya">
                <i class="fa-solid fa-chevron-left"></i>
            </button>
            <button type="button" class="gallery-nav-btn gallery-nav-next" onclick="stepGallery(1)" aria-label="Berikutnya">
                <i class="fa-solid fa-chevron-right"></i>
            </button>
            <span id="gallery-counter" class="gallery-counter">1 / ${galleryImages.length}</span>
          `
        : "";

    const galleryThumbsHtml = hasMultipleImgs
        ? `<div class="gallery-thumbs">
                ${galleryImages.map((src, idx) =>
                    `<img src="${src}" alt="Halaman ${idx + 1}" class="gallery-thumb ${idx === 0 ? "active" : ""}" onclick="selectGalleryImage(${idx})">`
                ).join("")}
           </div>`
        : "";

    container.innerHTML = `
        <div class="row g-4 mb-4 align-items-start">
            <div class="col-lg-5">
                <img src="${warung.img}" alt="${warung.name}" class="detail-cover-img">
            </div>

            <div class="col-lg-7">
                <div class="info-box">
                    <div class="d-flex flex-wrap gap-2 mb-3">
                        <span id="detail-status-badge"></span>
                        <span class="detail-pill-badge bg-danger bg-opacity-10 text-danger">
                            <i class="fa-solid fa-location-dot"></i>${warung.zona}
                        </span>
                        <a href="#ulasan-section" id="detail-rating-badge" class="text-decoration-none"></a>
                        <span id="detail-distance-badge"></span>
                    </div>

                    <h1 class="detail-warung-title mb-1">${warung.name}</h1>
                    <p class="text-muted small mb-3">${warung.address}</p>
                    <p class="text-secondary mb-4" style="line-height:1.6;">${warung.desc}</p>

                    <div class="row g-3 mb-4">
                        <div class="col-sm-6">
                            <div class="info-grid-item">
                                <div class="small text-muted mb-1"><i class="fa-regular fa-clock me-1 text-danger"></i>Jam Operasional</div>
                                <div class="fw-bold">${warung.hoursText}</div>
                            </div>
                        </div>
                        <div class="col-sm-6">
                            <div class="info-grid-item">
                                <div class="small text-muted mb-1"><i class="fa-solid fa-qrcode me-1 text-danger"></i>Pembayaran</div>
                                <div class="fw-bold">${warung.qris ? "Tunai & QRIS Tersedia" : "Tunai Saja"}</div>
                            </div>
                        </div>
                        <div class="col-sm-6">
                            <div class="info-grid-item">
                                <div class="small text-muted mb-1"><i class="fa-solid fa-motorcycle me-1 text-danger"></i>Layanan Delivery</div>
                                <div class="fw-bold">${warung.delivery ? "Tersedia" : "Tidak Tersedia"}</div>
                                <div class="small text-muted">${warung.deliveryNote}</div>
                                ${deliveryContactHtml}
                            </div>
                        </div>
                        <div class="col-sm-6">
                            <div class="info-grid-item">
                                <div class="small text-muted mb-1"><i class="fa-solid fa-bag-shopping me-1 text-danger"></i>Ketersediaan Ojol</div>
                                ${ojolHtml}
                            </div>
                        </div>
                    </div>

                    <div class="mb-4">
                        <div class="small fw-bold text-muted text-uppercase mb-2" style="letter-spacing:0.06em;">Fasilitas &amp; Keunggulan</div>
                        <div class="d-flex flex-wrap gap-2">${facilitiesHtml}</div>
                    </div>

                    <div class="d-flex flex-wrap gap-2">
                        <a href="${warung.mapsLink}" target="_blank" rel="noopener noreferrer" class="btn btn-danger px-4 fw-semibold hover-lift" style="border-radius:8px;">
                            <i class="fa-solid fa-map-location-dot me-2"></i>Buka di Google Maps
                        </a>
                        <button onclick="shareWarung()" class="btn btn-outline-dark px-3 fw-semibold hover-lift" style="border-radius:8px;">
                            <i class="fa-solid fa-share-nodes me-2"></i>Salin Link
                        </button>
                        <button onclick="reportThisWarung()" class="btn btn-outline-secondary px-3 fw-semibold" style="border-radius:8px;">
                            <i class="fa-solid fa-flag me-1 text-danger"></i>Lapor Harga/Jam
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <div class="row g-4 mb-4">
            <div class="col-lg-7">
                <div class="info-box menu-panel-box">
                    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                        <h4 class="fw-bold mb-0 section-title"><i class="fa-solid fa-list-ul me-2 text-danger"></i>Daftar Menu (Teks)</h4>
                        <input type="text" id="menuSearchInput" class="form-control form-control-sm" style="max-width: 220px; border-radius:8px;" placeholder="Cari di menu ini...">
                    </div>
                    <div id="menu-cat-pills" class="d-flex flex-wrap gap-2 mb-3">
                        ${menuCatPillsHtml}
                    </div>
                    <div id="text-menu-container" class="detail-menu-scroll"></div>
                </div>
            </div>

            <div class="col-lg-5">
                <div class="info-box menu-panel-box">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <h4 class="fw-bold mb-0 section-title"><i class="fa-regular fa-image me-2 text-danger"></i>Foto Menu Fisik</h4>
                        <button onclick="openLightbox()" class="btn btn-sm btn-outline-danger px-3 fw-semibold" style="border-radius:7px;">
                            <i class="fa-solid fa-magnifying-glass-plus me-1"></i>Perbesar
                        </button>
                    </div>
                    <div class="menu-gallery-stage">
                        <img id="gallery-main-img" src="${galleryImages[0]}" alt="Foto Menu ${warung.name}" class="menu-gallery-img" onclick="openLightbox()">
                        ${galleryControlsHtml}
                    </div>
                    ${galleryThumbsHtml}
                    <p class="small text-muted text-center mt-2 mb-0">
                        ${hasMultipleImgs ? "Geser panah atau pilih thumbnail &bull; Klik foto untuk perbesar." : "Klik foto untuk melihat ukuran penuh."}
                    </p>
                </div>
            </div>
        </div>

        <div id="ulasan-section" class="row g-4">
            <div class="col-lg-5">
                <div class="info-box">
                    <h4 class="fw-bold mb-1 section-title"><i class="fa-solid fa-star me-2 text-warning"></i>Beri Rating &amp; Ulasan</h4>
                    <p class="small text-muted mb-3">Bantu mahasiswa lain dengan pengalaman makanmu di sini.</p>

                    <form id="reviewForm">
                        <div class="mb-3">
                            <label class="form-label small fw-semibold d-block">Penilaian Kamu</label>
                            <div id="star-picker" class="star-picker">
                                <i class="fa-solid fa-star" data-value="1"></i>
                                <i class="fa-solid fa-star" data-value="2"></i>
                                <i class="fa-solid fa-star" data-value="3"></i>
                                <i class="fa-solid fa-star" data-value="4"></i>
                                <i class="fa-solid fa-star" data-value="5"></i>
                            </div>
                        </div>

                        <div class="mb-3">
                            <label class="form-label small fw-semibold">Kesan Cepat (Opsional)</label>
                            <div id="review-tags-picker" class="d-flex flex-wrap gap-2">
                                ${tagChipsHtml}
                            </div>
                        </div>

                        <div class="mb-3">
                            <label class="form-label small fw-semibold">Nama / Inisial</label>
                            <input type="text" id="reviewerName" class="form-control" placeholder="Kosongkan untuk tampil sebagai Mahasiswa Tel-U" maxlength="40">
                        </div>

                        <div class="mb-3">
                            <label class="form-label small fw-semibold">Ulasan Singkat</label>
                            <textarea id="reviewComment" class="form-control" rows="3" placeholder="Ceritakan soal porsi, rasa, atau antreannya..." maxlength="300" required></textarea>
                        </div>

                        <button type="submit" id="btnSubmitReview" class="btn btn-danger w-100 fw-semibold hover-lift" style="border-radius:8px;">
                            <i class="fa-solid fa-paper-plane me-2"></i>Kirim Ulasan
                        </button>
                    </form>
                </div>
            </div>

            <div class="col-lg-7">
                <div class="info-box">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <h4 class="fw-bold mb-0 section-title"><i class="fa-solid fa-comments me-2 text-danger"></i>Ulasan Mahasiswa</h4>
                        <span id="review-summary-text" class="small text-muted fw-semibold">Memuat ulasan...</span>
                    </div>
                    <div id="reviews-list" class="d-flex flex-column gap-3"></div>
                </div>
            </div>
        </div>
    `;

    updateDetailStatusBadge();
    setInterval(updateDetailStatusBadge, 60000);

    const saved = getStoredLocation();
    if (saved) {
        updateDetailDistance(saved.lat, saved.lng);
    }

    if (navigator.geolocation && (!saved || saved.mode !== "manual")) {
        navigator.geolocation.watchPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                sessionStorage.setItem("userLat", lat);
                sessionStorage.setItem("userLng", lng);
                updateDetailDistance(lat, lng);
            },
            () => {},
            { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
        );
    }

    renderDetailMenus();
    initReviewInteractions();
    listenReviews();

    document.getElementById("menuSearchInput").addEventListener("input", (e) => {
        menuSearchQuery = e.target.value;
        renderDetailMenus();
    });

    document.querySelectorAll("#menu-cat-pills .menu-cat-pill").forEach(pill => {
        pill.addEventListener("click", () => {
            document.querySelectorAll("#menu-cat-pills .menu-cat-pill").forEach(p => p.classList.remove("active"));
            pill.classList.add("active");
            activeMenuCategory = pill.getAttribute("data-cat");
            renderDetailMenus();
        });
    });
}

function reportThisWarung() {
    if (TELEATS_CONFIG.googleFormUrl && TELEATS_CONFIG.googleFormUrl.trim().length > 0) {
        window.open(TELEATS_CONFIG.googleFormUrl.trim(), "_blank", "noopener,noreferrer");
        return;
    }
    const typeEl = document.getElementById("reportTypeInput");
    const nameEl = document.getElementById("reportWarungInput");
    if (typeEl) typeEl.value = "Koreksi Harga / Menu";
    if (nameEl && warung) nameEl.value = `${warung.name} (${warung.zona})`;
    bootstrap.Modal.getOrCreateInstance(document.getElementById("serviceDeskModal")).show();
}

function initReviewInteractions() {
    const stars = document.querySelectorAll("#star-picker i");

    function paintStars(limit, className) {
        stars.forEach(s => {
            const val = parseInt(s.getAttribute("data-value"));
            s.classList.toggle(className, val <= limit);
        });
    }

    stars.forEach(star => {
        star.addEventListener("mouseenter", () => {
            paintStars(parseInt(star.getAttribute("data-value")), "hovered");
        });
        star.addEventListener("mouseleave", () => {
            paintStars(0, "hovered");
        });
        star.addEventListener("click", () => {
            selectedRating = parseInt(star.getAttribute("data-value"));
            paintStars(selectedRating, "active");
        });
    });

    document.querySelectorAll("#review-tags-picker .review-tag-chip").forEach(chip => {
        chip.addEventListener("click", () => {
            const tag = chip.getAttribute("data-tag");
            if (selectedReviewTags.includes(tag)) {
                selectedReviewTags = selectedReviewTags.filter(t => t !== tag);
                chip.classList.remove("active");
            } else {
                selectedReviewTags.push(tag);
                chip.classList.add("active");
            }
        });
    });

    document.getElementById("reviewForm").addEventListener("submit", async (e) => {
        e.preventDefault();

        if (selectedRating === 0) {
            alert("Pilih jumlah bintang dulu ya!");
            return;
        }

        const btn = document.getElementById("btnSubmitReview");
        const nameInput = document.getElementById("reviewerName").value.trim();
        const commentInput = document.getElementById("reviewComment").value.trim();

        btn.disabled = true;
        btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin me-2"></i>Mengirim...`;

        try {
            await db.collection("reviews").add({
                warungId: warung.id,
                name: nameInput || "Mahasiswa Tel-U",
                rating: selectedRating,
                tags: selectedReviewTags,
                comment: commentInput,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });

            document.getElementById("reviewForm").reset();
            selectedRating = 0;
            selectedReviewTags = [];
            paintStars(0, "active");
            document.querySelectorAll("#review-tags-picker .review-tag-chip").forEach(c => c.classList.remove("active"));
        } catch (err) {
            alert("Gagal mengirim ulasan. Pastikan Firestore sudah aktif dalam test mode.");
            console.error(err);
        } finally {
            btn.disabled = false;
            btn.innerHTML = `<i class="fa-solid fa-paper-plane me-2"></i>Kirim Ulasan`;
        }
    });
}

function listenReviews() {
    const listEl = document.getElementById("reviews-list");
    const summaryText = document.getElementById("review-summary-text");
    const headerBadge = document.getElementById("detail-rating-badge");

    db.collection("reviews")
        .where("warungId", "==", warung.id)
        .onSnapshot((snapshot) => {
            const reviews = [];
            snapshot.forEach(doc => reviews.push(doc.data()));

            reviews.sort((a, b) => {
                const tA = a.createdAt ? a.createdAt.toMillis() : Date.now();
                const tB = b.createdAt ? b.createdAt.toMillis() : Date.now();
                return tB - tA;
            });

            if (reviews.length === 0) {
                summaryText.innerText = "Belum ada ulasan";
                headerBadge.innerHTML = `<span class="detail-pill-badge bg-warning bg-opacity-10 text-dark border"><i class="fa-regular fa-star text-warning"></i>Belum ada rating</span>`;
                listEl.innerHTML = `
                    <div class="text-center py-4 text-muted bg-light rounded-3">
                        <i class="fa-regular fa-comment-dots fs-2 mb-2 opacity-50"></i>
                        <p class="small mb-0">Jadilah yang pertama memberikan ulasan untuk warung ini.</p>
                    </div>
                `;
                return;
            }

            const avg = (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);
            summaryText.innerHTML = `<i class="fa-solid fa-star text-warning me-1"></i>${avg} / 5 (${reviews.length} ulasan)`;
            headerBadge.innerHTML = `<span class="detail-pill-badge bg-warning text-dark"><i class="fa-solid fa-star"></i>${avg} (${reviews.length})</span>`;

            listEl.innerHTML = reviews.map(r => {
                const dateStr = r.createdAt
                    ? r.createdAt.toDate().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
                    : "Baru saja";

                const starsHtml = Array.from({ length: 5 }, (_, i) =>
                    `<i class="fa-solid fa-star ${i < r.rating ? "text-warning" : "text-black-50 opacity-25"}"></i>`
                ).join("");

                const tagsHtml = (r.tags && r.tags.length > 0)
                    ? `<div class="d-flex flex-wrap gap-1 mb-2">${r.tags.map(t => `<span class="mini-tag bg-white border text-secondary">${escapeHtml(t)}</span>`).join("")}</div>`
                    : "";

                return `
                    <div class="review-card">
                        <div class="d-flex justify-content-between align-items-start mb-1">
                            <div class="fw-bold text-dark">${escapeHtml(r.name)}</div>
                            <span class="small text-muted">${dateStr}</span>
                        </div>
                        <div class="small mb-2">${starsHtml}</div>
                        ${tagsHtml}
                        <p class="small text-secondary mb-0">${escapeHtml(r.comment)}</p>
                    </div>
                `;
            }).join("");
        }, (err) => {
            summaryText.innerText = "Gagal memuat ulasan";
            console.error(err);
        });
}

function renderDetailMenus() {
    const q = menuSearchQuery.toLowerCase().trim();
    const filtered = warung.menus.filter(m => {
        const matchSearch = m.name.toLowerCase().includes(q);
        const matchCat = activeMenuCategory === "all" || m.category === activeMenuCategory;
        return matchSearch && matchCat;
    });
    const target = document.getElementById("text-menu-container");

    if (filtered.length === 0) {
        target.innerHTML = `<p class="text-muted small py-3 mb-0">Menu yang dicari tidak ditemukan.</p>`;
        return;
    }

    const sections = [
        { key: "makanan", label: "Makanan" },
        { key: "tambahan", label: "Tambahan / Lauk Satuan" },
        { key: "minuman", label: "Minuman" }
    ];

    let html = "";
    sections.forEach(sec => {
        const items = filtered.filter(m => m.category === sec.key);
        if (items.length > 0) {
            html += `<h6 class="fw-bold text-danger mt-2 mb-2">${sec.label}</h6><ul class="list-unstyled mb-3">`;
            items.forEach(item => {
                const favBadge = item.fav
                    ? `<span class="menu-fav-badge" title="Menu Favorit"><i class="fa-solid fa-thumbs-up"></i>Favorit</span>`
                    : "";
                html += `
                    <li class="menu-list-item">
                        <span>${item.name}${favBadge}</span>
                        <span class="menu-price">Rp ${item.price.toLocaleString("id-ID")}</span>
                    </li>
                `;
            });
            html += `</ul>`;
        }
    });

    target.innerHTML = html;
}

function openLightbox() {
    const pageInfo = galleryImages.length > 1 ? ` (${currentMenuImgIdx + 1}/${galleryImages.length})` : "";
    document.getElementById("lightbox-title").innerText = `Foto Menu Fisik - ${warung.name}${pageInfo}`;
    document.getElementById("lightbox-img").src = galleryImages[currentMenuImgIdx];
    bootstrap.Modal.getOrCreateInstance(document.getElementById("menuLightboxModal")).show();
}

function copyPhone(phone) {
    navigator.clipboard.writeText(phone);
    alert(`Nomor ${phone} berhasil disalin!`);
}

function shareWarung() {
    navigator.clipboard.writeText(window.location.href);
    alert("Link halaman warung berhasil disalin!");
}

const reportForm = document.getElementById("serviceDeskForm");
if (reportForm) {
    reportForm.addEventListener("submit", (e) => {
        e.preventDefault();
        alert("Terima kasih! Laporan / usulan warungmu sudah diterima tim Tel-Eats.");
        e.target.reset();
        bootstrap.Modal.getInstance(document.getElementById("serviceDeskModal")).hide();
    });
}
