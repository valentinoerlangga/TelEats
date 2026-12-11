/* ============================================================================
 * KONFIGURASI TEL-EATS
 * - googleFormUrl : Isi dengan link Google Form jika ingin tombol "Lapor / Usulkan"
 *                   langsung membuka Google Form. Biarkan kosong ("") untuk memakai modal.
 * - Pada tiap warung di warungData:
 *     * prasmanan: true  -> menampilkan mini tag "Prasmanan" & masuk filter Prasmanan
 *     * ojolLinks: { GoFood: "https://...", GrabFood: "https://...", ShopeeFood: "https://..." }
 *       -> jika diisi, klik logo/tombol ojol di halaman detail langsung mengarah ke katalog ojol
 *     * Pada tiap item di menus: tambahkan `fav: true` agar muncul ikon jempol (Menu Favorit)
 *       Contoh: { name: "Nasi Ayam Katsu", price: 16000, category: "makanan", fav: true }
 * ============================================================================ */
const TELEATS_CONFIG = {
    googleFormUrl: ""
};

// Titik lokasi manual (fallback bila GPS tidak aktif / ditolak)
const MANUAL_ZONES = {
    telu: { id: "telu", label: "Gerbang Tel-U", lat: -6.9730, lng: 107.6303 },
    sukabirus: { id: "sukabirus", label: "Sukabirus", lat: -6.9778, lng: 107.6322 },
    sukapura: { id: "sukapura", label: "Sukapura", lat: -6.9688, lng: 107.6289 },
    pga: { id: "pga", label: "PGA / Bojongsoang", lat: -6.9785, lng: 107.6335 }
};

const warungData = [
    {
        id: "ayamnra",
        name: "Warung Ayam NRA",
        zona: "Sukabirus",
        address: "Sukabirus, Area Telkom University",
        desc: "Makan di tempat FREE REFILL NASI. Menyediakan olahan ayam bawang putih, ketumbar, ungkeb, chili padi, katsu, hingga nasi goreng. Free delivery wilayah Sukabirus (luar Sukabirus ongkir mulai Rp 2.000).",
        img: "assets/warung nra.jpg",
        menuImgs: ["assets/ayamnra.jpg"],
        lat: -6.9801947,
        lng: 107.6291459,
        mapsLink: "https://maps.app.goo.gl/wMzg4mESRiRkcrKM8?g_st=aw",
        openHour: 9,
        closeHour: 22,
        hoursText: "09.00 - 22.00 WIB",
        qris: true,
        delivery: true,
        deliveryNote: "Free delivery wilayah Sukabirus, luar Sukabirus ongkir mulai Rp 2.000",
        phone: "085797187296",
        ojol: [],
        refill: true,
        wifi: false,
        prasmanan: false,
        ojolLinks: {},
        categories: ["Ayam", "Nasi Goreng", "Mie & Warkop"],
        facilities: ["Free Refill Nasi", "Free Delivery Sukabirus", "Free Es Teh Manis (Jumat Paket Komplit)", "Free Air Es / Teh Tawar (Dine In)"],
        menus: [
            { name: "Ayam Bawang Putih Tanpa Nasi", price: 12000, category: "makanan" },
            { name: "Ayam Ketumbar Tanpa Nasi", price: 12000, category: "makanan" },
            { name: "Ayam Ungkeb Tanpa Nasi", price: 12000, category: "makanan" },
            { name: "Ayam Chili Padi Tanpa Nasi", price: 12000, category: "makanan" },
            { name: "Nasi Telur Dadar / Ceplok", price: 13000, category: "makanan" },
            { name: "Nasi Dadar Sosis / Bakso", price: 13000, category: "makanan" },
            { name: "Nasi Dadar Suwir Ayam", price: 13000, category: "makanan" },
            { name: "Nasi Telur Kornet", price: 13000, category: "makanan" },
            { name: "Nasi Goreng Suwir Ayam", price: 15000, category: "makanan" },
            { name: "Nasi Goreng Ati Ampela", price: 15000, category: "makanan" },
            { name: "Nasi Goreng Sosis / Bakso", price: 15000, category: "makanan" },
            { name: "Nasi Ayam Bawang Putih", price: 16000, category: "makanan" },
            { name: "Nasi Ayam Ketumbar", price: 16000, category: "makanan" },
            { name: "Nasi Ayam Ungkeb", price: 16000, category: "makanan" },
            { name: "Nasi Ayam Chili Padi", price: 16000, category: "makanan" },
            { name: "Nasi Ayam Katsu", price: 16000, category: "makanan" },
            { name: "Nasi Ayam Popcorn", price: 16000, category: "makanan" },
            { name: "Indomie Goreng + Ayam Katsu", price: 16000, category: "makanan" },
            { name: "Indomie Goreng + Ayam Popcorn", price: 16000, category: "makanan" },
            { name: "Ayam Bawang Putih Komplit", price: 20000, category: "makanan" },
            { name: "Ayam Ketumbar Komplit", price: 20000, category: "makanan" },
            { name: "Ayam Ungkeb Komplit", price: 20000, category: "makanan" },
            { name: "Ayam Chili Padi Komplit", price: 20000, category: "makanan" },
            { name: "Nasi Goreng Katsu", price: 20000, category: "makanan" },
            { name: "Sate Usus / Ati Ampela / Tahu / Tempe", price: 2000, category: "tambahan" },
            { name: "Sate Kulit", price: 3000, category: "tambahan" },
            { name: "Nasi Putih", price: 4000, category: "tambahan" },
            { name: "Telur Ceplok / Dadar / Tumis Kangkung / Jamur", price: 5000, category: "tambahan" },
            { name: "Sempol Ayam", price: 10000, category: "tambahan" },
            { name: "Es Teh Manis / Hangat", price: 3000, category: "minuman" },
            { name: "Nutrisari", price: 3000, category: "minuman" },
            { name: "Es Jeruk / Hangat", price: 5000, category: "minuman" },
            { name: "Teh Tarik", price: 5000, category: "minuman" },
            { name: "Good Day Freeze", price: 5000, category: "minuman" },
            { name: "Dancow Dingin / Hangat", price: 7000, category: "minuman" }
        ]
    },
    {
        id: "pakodang",
        name: "Soto Khas Betawi Pak Odang",
        zona: "Area Tel-U",
        address: "Area Telkom University, Bandung",
        desc: "Spesialis Sop, Soto, dan Gule Khas Betawi dengan pilihan isian daging, buntut, lidah, babat, kikil, iga, hingga campur pilihan. Makan di tempat bisa ambil nasi sepuasnya.",
        img: "assets/warung soto pak odang.jpg",
        menuImgs: ["assets/pakodang.jpg"],
        lat: -6.9747886,
        lng: 107.6328372,
        mapsLink: "https://maps.app.goo.gl/5UkY5PykgXGQX7mN6?g_st=aw",
        openHour: 10,
        closeHour: 21,
        hoursText: "10.00 - 21.00 WIB",
        qris: true,
        delivery: false,
        deliveryNote: "Khusus makan di tempat / bungkus langsung",
        phone: null,
        ojol: [],
        refill: true,
        wifi: false,
        prasmanan: false,
        ojolLinks: {},
        categories: ["Soto & Berkuah"],
        facilities: ["Ambil Nasi Sepuasnya"],
        menus: [
            { name: "Sop / Soto / Gule Daging", price: 25000, category: "makanan" },
            { name: "Sop / Soto / Gule Buntut", price: 25000, category: "makanan" },
            { name: "Sop / Soto / Gule Lidah", price: 25000, category: "makanan" },
            { name: "Sop / Soto / Gule Babat", price: 25000, category: "makanan" },
            { name: "Sop / Soto / Gule Kikil", price: 25000, category: "makanan" },
            { name: "Sop / Soto / Gule Limpa", price: 25000, category: "makanan" },
            { name: "Sop / Soto / Gule Paru", price: 25000, category: "makanan" },
            { name: "Sop / Soto / Gule Usus", price: 25000, category: "makanan" },
            { name: "Sop / Soto / Gule Kaki", price: 25000, category: "makanan" },
            { name: "Sop / Soto / Gule Iga", price: 25000, category: "makanan" },
            { name: "Sop / Soto / Gule Ati", price: 25000, category: "makanan" },
            { name: "Sop / Soto / Gule Campur Pilihan", price: 25000, category: "makanan" },
            { name: "Es Teh Manis", price: 3000, category: "minuman" },
            { name: "Es Jeruk", price: 5000, category: "minuman" },
            { name: "Cappucino", price: 5000, category: "minuman" },
            { name: "Milo", price: 5000, category: "minuman" },
            { name: "Susu Coklat / Putih", price: 5000, category: "minuman" },
            { name: "Nutrisari", price: 5000, category: "minuman" },
            { name: "Kopi Susu", price: 5000, category: "minuman" }
        ]
    },
    {
        id: "kandangwesi",
        name: "Warkop Kandang Wesi",
        zona: "Area Tel-U",
        address: "Area Telkom University, Bandung",
        desc: "Ayam Penyet, Pecel Lele & Warkop dengan fasilitas nasi unlimited dan free WiFi untuk makan di tempat. Tersedia layanan delivery dengan ongkir Rp 2.000 serta pemesanan via ojol.",
        img: "assets/kandangwesi.JPG",
        menuImgs: ["assets/kandangwesi.JPG"],
        lat: -6.9701632,
        lng: 107.6367341,
        mapsLink: "https://maps.app.goo.gl/5k8LcjgLmNXyhzvA7?g_st=iw",
        openHour: 10,
        closeHour: 23,
        hoursText: "10.00 - 23.00 WIB",
        qris: true,
        delivery: true,
        deliveryNote: "Ongkir delivery Rp 2.000",
        phone: "0895351022390",
        ojol: ["GoFood", "GrabFood", "ShopeeFood"],
        refill: true,
        wifi: true,
        prasmanan: false,
        ojolLinks: {},
        categories: ["Ayam", "Pecel Lele", "Nasi Goreng", "Mie & Warkop"],
        facilities: ["Nasi Unlimited", "Free WiFi", "Delivery Ongkir 2rb"],
        menus: [
            { name: "Indomie Rebus / Goreng Polos", price: 7000, category: "makanan" },
            { name: "Indomie Rebus / Goreng Telor", price: 10000, category: "makanan" },
            { name: "Mie Tek Tek", price: 12000, category: "makanan" },
            { name: "Omlet", price: 12000, category: "makanan" },
            { name: "Nasgor Telor", price: 13000, category: "makanan" },
            { name: "Nasgor Ati Ampela", price: 13000, category: "makanan" },
            { name: "Indomie Telor Kornet", price: 14000, category: "makanan" },
            { name: "Nasgor Mawut", price: 15000, category: "makanan" },
            { name: "Nasgor Telor Sosis", price: 15000, category: "makanan" },
            { name: "Nasgor Telor Ati Ampela", price: 16000, category: "makanan" },
            { name: "Nasgor Telor Kornet", price: 16000, category: "makanan" },
            { name: "Nasgor Telor Kulit", price: 16000, category: "makanan" },
            { name: "Nasi Lele Penyet", price: 18000, category: "makanan" },
            { name: "Nasi Pecel Lele", price: 18000, category: "makanan" },
            { name: "Nasi Pecel Ayam", price: 19000, category: "makanan" },
            { name: "Nasi Ayam Penyet", price: 20000, category: "makanan" },
            { name: "Nasi Ayam Penyet Kemangi", price: 20000, category: "makanan" },
            { name: "Nasi Ayam Geprek", price: 20000, category: "makanan" },
            { name: "Nasi Ayam Sambal Matah", price: 20000, category: "makanan" },
            { name: "Nasi Ayam Penyet Bakar", price: 21000, category: "makanan" },
            { name: "Tahu / Tempe / Nuget / Sosis", price: 2000, category: "tambahan" },
            { name: "Kol Goreng / Telor Dadar / Ceplok", price: 5000, category: "tambahan" },
            { name: "Cah Kangkung / Oseng Kangkung", price: 6000, category: "tambahan" },
            { name: "Es Teh Tawar", price: 2000, category: "minuman" },
            { name: "Teh Manis / Nutrisari / Aneka Kopi", price: 5000, category: "minuman" },
            { name: "Es Teh Susu / Chocolate / Cappucino / Es Kopi", price: 7000, category: "minuman" },
            { name: "Teh Tarik / Dancow / Milo / Josu", price: 8000, category: "minuman" }
        ]
    },

        {
        id: "ayambebekskb",
        name: "Ayam Bebek Goreng SKB",
        zona: "Sukabirus",
        address: "Gg. Demang 1, Citeureup, Kec. Dayeuhkolot, Bandung",
        desc: "Spesialis ayam dan bebek goreng gurih renyah dengan sambal korek bawang. Tersedia juga lele goreng, aneka sate-satean, serta tahu dan tempe dengan harga ramah mahasiswa.",
        img: "assets/SKB.jpg",
        menuImgs: ["assets/menuSKB.jpg"],
        lat: -6.9775629,
        lng: 107.6324770,
        mapsLink: "https://maps.app.goo.gl/Z9ZYcu1e3JsJ2orG9",
        openHour: 9,
        closeHour: 23,
        hoursText: "09.30 - 23.00 WIB",
        qris: true,
        delivery: true,
        deliveryNote: "Tersedia layanan pesan antar / delivery",
        phone: "082119460370",
        ojol: [],
        refill: false,
        wifi: false,
        prasmanan: false,
        ojolLinks: {},
        categories: ["Ayam", "Pecel Lele"],
        facilities: ["Sambal Korek Bawang", "Pembayaran QRIS", "Layanan Delivery"],
        menus: [
            { name: "Sayap Goreng", price: 5000, category: "makanan" },
            { name: "Lele Goreng", price: 7000, category: "makanan" },
            { name: "Ayam Goreng", price: 9000, category: "makanan" },
            { name: "Bebek Goreng (S)", price: 13000, category: "makanan" },
            { name: "Bebek Goreng (D)", price: 20000, category: "makanan" },
            { name: "Tahu / Tempe", price: 1000, category: "tambahan" },
            { name: "Kepala Kecil / Kulit / Ati / Usus / Bakso", price: 2000, category: "tambahan" },
            { name: "Kepala Besar", price: 4000, category: "tambahan" },
            { name: "Nasi 1 Porsi", price: 5000, category: "tambahan" },
            { name: "Es Teh Manis", price: 2000, category: "minuman" },
            { name: "Es Jeruk", price: 4000, category: "minuman" }
        ]
    },
    {
        id: "warkop99",
        name: "Warkop 99 Cabang 3",
        zona: "Sukabirus",
        address: "Jl. Sukabirus, Citeureup, Kec. Dayeuhkolot, Bandung",
        desc: "Warkop 24 jam andalan mahasiswa dengan pilihan aneka nasi, orak-arik, mie dokdok, magelangan, hingga minuman dingin dan panas. Tersedia layanan pesan antar.",
        img: "assets/warkop99.jpg",
        menuImgs: ["assets/menuwarkop99.jpg"],
        lat: -6.9774949,
        lng: 107.6324456,
        mapsLink: "https://maps.app.goo.gl/FqgBvjuyYBQRCRA58",
        openHour: 0,
        closeHour: 24,
        hoursText: "Buka 24 Jam",
        qris: true,
        delivery: true,
        deliveryNote: "Layanan pesan antar 24 jam",
        phone: "085156119766",
        ojol: ["GoFood"],
        refill: false,
        wifi: false,
        prasmanan: false,
        ojolLinks: {},
        categories: ["Ayam", "Nasi Goreng", "Mie & Warkop"],
        facilities: ["Buka 24 Jam", "Layanan Pesan Antar"],
        menus: [
            { name: "Mie Rebus / Goreng Tante", price: 6000, category: "makanan" },
            { name: "Nasi Telor", price: 8000, category: "makanan" },
            { name: "Nasi Sarden / Nasi Kornet", price: 9000, category: "makanan" },
            { name: "Nasi Telor Sosis", price: 9500, category: "makanan" },
            { name: "Nasi Orak-Arik / Nasi Omlet / Nasi Telor Nuget / Nasi Telor Balado", price: 10000, category: "makanan" },
            { name: "Mie Rebus / Goreng Telor", price: 10000, category: "makanan" },
            { name: "Mie Rebus / Goreng Double Tante", price: 11000, category: "makanan" },
            { name: "Nasi Orak-Arik Sosis", price: 11500, category: "makanan" },
            { name: "Nasi Ayam Bali / Kwetiau / Nasi Telor Sarden / Nasi Telor Kornet", price: 12000, category: "makanan" },
            { name: "Nasi Ayam Serundeng / Penyet / Gong So / Nasi Goreng / Nasi Gila", price: 13000, category: "makanan" },
            { name: "Nasi Orak-Arik Nuget / Mie Dokdok / Mie Tektek", price: 13000, category: "makanan" },
            { name: "Nasi Ayam Rica-Rica / Magelangan / Nasi Kornet Sarden", price: 14000, category: "makanan" },
            { name: "Nasi Orak-Arik Sarden / Nasi Omlet Sarden", price: 14000, category: "makanan" },
            { name: "Nasi Orak-Arik Kornet / Ayam / Nasi Omlet Kornet / Nasi Sarden Kornet Sosis", price: 15000, category: "makanan" },
            { name: "Mie Rebus / Goreng Telor Kornet", price: 15000, category: "makanan" },
            { name: "Mie Rebus / Goreng Double Telor", price: 15000, category: "makanan" },
            { name: "Nasi Komplit", price: 17000, category: "makanan" },
            { name: "Mie Rebus / Goreng Special", price: 18000, category: "makanan" },
            { name: "Es Teh Manis", price: 3000, category: "minuman" },
            { name: "Extra Jos / Kuku Bima (Dingin)", price: 3500, category: "minuman" },
            { name: "Lemon Tea / Nutrisari / Tora Creamy Latte / Good Day All Varian", price: 4000, category: "minuman" },
            { name: "Kopi Hitam / Indocafe Mix / Kopi ABC / Susu Kental Manis (Panas)", price: 4000, category: "minuman" },
            { name: "Teh Tarik / ABC Klepon / Good Day Freeze / Drink Beng-Beng / Chocolatos", price: 5000, category: "minuman" },
            { name: "Milo / Ovaltine / Tora Capucino / AMH Jahe Merah / STMJ / Energen / Teh Susu", price: 5000, category: "minuman" },
            { name: "Extra Jos Susu / Kuku Bima Susu", price: 6000, category: "minuman" },
            { name: "Dancow (Dingin / Panas)", price: 7000, category: "minuman" }
        ]
    },
    {
        id: "masjono",
        name: "Ayam Kremes Mas Jono",
        zona: "Sukabirus",
        address: "Jl. Sukabirus No. C45, Citeureup, Kec. Dayeuhkolot, Bandung",
        desc: "Warung ayam kremes, ayam gledek, ayam bakar madu, dan lele kremes di Sukabirus. Juga menyediakan nasi goreng, mie, bihun, kwetiau, hingga capcay dengan layanan delivery order.",
        img: "assets/warungMasJono.jpg",
        menuImgs: ["assets/MenuMasJono.jpg"],
        lat: -6.9781390,
        lng: 107.6314339,
        mapsLink: "https://maps.app.goo.gl/5FzKUqddJESmC2Kw7",
        openHour: 9,
        closeHour: 22,
        hoursText: "09.00 - 22.00 WIB",
        qris: true,
        delivery: true,
        deliveryNote: "Delivery order via WhatsApp",
        phone: "082218388989",
        ojol: ["GoFood", "GrabFood", "ShopeeFood"],
        refill: false,
        wifi: false,
        prasmanan: false,
        ojolLinks: {},
        categories: ["Ayam", "Pecel Lele", "Nasi Goreng", "Mie & Warkop"],
        facilities: ["Delivery Order", "Tersedia di GoFood, GrabFood & ShopeeFood"],
        menus: [
            { name: "Lele Kremes", price: 11000, category: "makanan" },
            { name: "Ayam Kremes / Ayam Gledek / Nasi Goreng Mlarat", price: 13000, category: "makanan" },
            { name: "Ayam Bakar Madu", price: 14000, category: "makanan" },
            { name: "Nasi Lele Kremes", price: 15000, category: "makanan" },
            { name: "Nasi Goreng Biasa / Mie / Bihun / Kwetiau / Capcay", price: 16000, category: "makanan" },
            { name: "Nasi Ayam Kremes / Nasi Ayam Gledek", price: 17000, category: "makanan" },
            { name: "Nasi Ayam Madu", price: 18000, category: "makanan" },
            { name: "Paket Lele Kremes / Nasi Goreng Spesial", price: 19000, category: "makanan" },
            { name: "Paket Ayam Kremes / Paket Ayam Gledek / Paket Komplit Lele Kremes", price: 20000, category: "makanan" },
            { name: "Paket Komplit Ayam Kremes / Gledek / Paket Ayam Madu", price: 21000, category: "makanan" },
            { name: "Paket Komplit Ayam Madu", price: 22000, category: "makanan" },
            { name: "Tempe", price: 1000, category: "tambahan" },
            { name: "Tahu / Kremesan / Sambel", price: 2000, category: "tambahan" },
            { name: "Nasi Putih / Telur Dadar", price: 5000, category: "tambahan" },
            { name: "Teh Panas / Dingin", price: 3000, category: "minuman" },
            { name: "Kopi Hitam / Nutrisari / Air Mineral", price: 4000, category: "minuman" },
            { name: "Cappucino / Milo", price: 5000, category: "minuman" },
            { name: "Jeruk Panas / Dingin", price: 6000, category: "minuman" }
        ]
    },
    {
        id: "nenekkevin",
        name: "Ayam Madu Nenek Kevin",
        zona: "Sukabirus",
        address: "Jl. Sukabirus No. C40 (Samping Kosan Gedung 4), Citeureup, Dayeuhkolot",
        desc: "Spesialis ayam madu, ayam geprek asam manis (level 1-5), dan ayam penyet lengkap dengan tahu tempe bacem serta aneka sate. Free lalaban dan menerima pesanan delivery.",
        img: "assets/warungNenekKevin.jpg",
        menuImgs: ["assets/menuNenekKevin.jpg"],
        lat: -6.9783150,
        lng: 107.6319705,
        mapsLink: "https://maps.app.goo.gl/LkMDw9iX8pmr1xQZ6",
        openHour: 9,
        closeHour: 21,
        hoursText: "09.00 - 21.00 WIB",
        qris: true,
        delivery: true,
        deliveryNote: "Menerima pesanan & delivery order",
        phone: "089502657772",
        ojol: ["GoFood"],
        refill: false,
        wifi: false,
        prasmanan: false,
        ojolLinks: {},
        categories: ["Ayam"],
        facilities: ["Free Lalaban", "Delivery Order", "Tersedia di GoFood"],
        menus: [
            { name: "Ayam Madu", price: 14000, category: "makanan" },
            { name: "Ayam Geprek Asam Manis (Level 1-5)", price: 14000, category: "makanan" },
            { name: "Ayam Penyet", price: 14000, category: "makanan" },
            { name: "Ayam Madu + Nasi + Tahu + Tempe", price: 19000, category: "makanan" },
            { name: "Ayam Geprek + Nasi + Tahu + Tempe", price: 19000, category: "makanan" },
            { name: "Ayam Penyet + Nasi + Tahu + Tempe", price: 19000, category: "makanan" },
            { name: "Tahu Bacem / Tempe Bacem / Tahu Kuning / Tempe Kuning", price: 1000, category: "tambahan" },
            { name: "Sate Usus / Sate Kulit / Bakwan Jagung", price: 2000, category: "tambahan" },
            { name: "Sate Ampela", price: 4000, category: "tambahan" },
            { name: "Nasi / Sate Telor Puyuh", price: 5000, category: "tambahan" },
            { name: "Es Teh Manis / Panas", price: 4000, category: "minuman" },
            { name: "Nutrisari", price: 4000, category: "minuman" },
            { name: "Pop Ice", price: 5000, category: "minuman" },
            { name: "Es Jeruk / Panas", price: 6000, category: "minuman" }
        ]
    },

        {
        id: "warkopbangzek",
        name: "Warkop Bang Zek",
        zona: "Sukabirus",
        address: "Jl. Sukabirus No. 35, Citeureup, Kec. Dayeuhkolot, Bandung",
        desc: "Warmindo buka 24 jam di Sukabirus dengan pilihan menu super lengkap: aneka Indomie, mie tek-tek, dok-dok, nasi goreng, magelangan, aneka nasi telor, omelet bakar, hingga cemilan roti dan pisang bakar.",
        img: "assets/warung bang zek.jpg",
        menuImgs: ["assets/menu bang zek.jpg"],
        lat: -6.9783292,
        lng: 107.6320973,
        mapsLink: "https://maps.app.goo.gl/TkxjVYq542adWP1v8",
        openHour: 0,
        closeHour: 24,
        hoursText: "Buka 24 Jam",
        qris: true,
        delivery: false,
        deliveryNote: "Khusus makan di tempat / bungkus langsung",
        phone: null,
        ojol: [],
        refill: false,
        wifi: false,
        prasmanan: false,
        ojolLinks: {},
        categories: ["Mie & Warkop", "Nasi Goreng"],
        facilities: ["Buka 24 Jam", "Parkir Motor Luas"],
        menus: [
            { name: "Indomie Tante (Goreng / Rendang / Ayam Bawang / Soto / Kari)", price: 8000, category: "makanan" },
            { name: "Nasi Telor", price: 9000, category: "makanan" },
            { name: "Indomie Telor Ceplok", price: 10000, category: "makanan" },
            { name: "Nasi Orak-Arik / Nasi Kornet / Nasi Sarden", price: 10000, category: "makanan" },
            { name: "Nasi Telor Negro / Nasi Telor Bakar / Nasi Omelet", price: 10000, category: "makanan" },
            { name: "Indomie Telor Dadar", price: 11000, category: "makanan" },
            { name: "Nasi Telor Sosis / Nasi Omelet Bakar / Nasi Ayam Bali", price: 11000, category: "makanan" },
            { name: "Nasi Goreng Biasa / Mie Tek-Tek Biasa / Mie Dok-Dok Biasa", price: 12000, category: "makanan" },
            { name: "Nasi Orak-Arik Sosis / Nasi Kornet Sosis / Nasi Sarden Sosis", price: 12000, category: "makanan" },
            { name: "Nasi Telor Negro Sosis / Nasi Telor Bakar Sosis / Nasi Omelet Sosis", price: 12000, category: "makanan" },
            { name: "Indomie Double Tante / Nasi Magelangan Biasa / Nasi Gila", price: 13000, category: "makanan" },
            { name: "Nasi Telor Sarden / Kornet / Nugget", price: 13000, category: "makanan" },
            { name: "Nasi Omelet Bakar Sosis / Nasi Ayam Bali Sosis / Nasi Teriyaki / Nasi Ayam Balap", price: 13000, category: "makanan" },
            { name: "Nasi Telor Ayam Bali / Nasi Orak-Arik Omlet / Sarden / Kornet / Nugget", price: 14000, category: "makanan" },
            { name: "Nasi Kornet Sarden / Nugget / Nasi Sarden Nugget", price: 14000, category: "makanan" },
            { name: "Nasi Telor Negro Sarden / Kornet / Nugget", price: 14000, category: "makanan" },
            { name: "Nasi Telor Bakar Sarden / Kornet / Nugget", price: 14000, category: "makanan" },
            { name: "Nasi Omelet Sarden / Kornet / Nugget", price: 14000, category: "makanan" },
            { name: "Indomie Kornet / Mie Tek-Tek Special / Nasi Goreng Special", price: 15000, category: "makanan" },
            { name: "Nasi Orak-Arik Ayam Bali / Nasi Kornet Ayam Bali / Nasi Ayam Bali Nugget", price: 15000, category: "makanan" },
            { name: "Nasi Telor Negro Ayam Bali / Nasi Telor Bakar Ayam Bali / Nasi Omelet Ayam Bali", price: 15000, category: "makanan" },
            { name: "Nasi Omelet Bakar Sarden / Kornet / Nugget / Chicken Katsu", price: 15000, category: "makanan" },
            { name: "Indomie Double Telor / Mie Dok-Dok Special / Nasi Magelangan Special / Nasi Omelet Bakar Ayam Bali", price: 16000, category: "makanan" },
            { name: "Nasi Goreng Gila", price: 17000, category: "makanan" },
            { name: "Roti Bakar / Pisang Bakar", price: 8000, category: "tambahan" },
            { name: "Pisang Krispi / Basreng", price: 10000, category: "tambahan" },
            { name: "Teh Manis", price: 3000, category: "minuman" },
            { name: "Susu / Kopi Hitam / Nescafe Classic / Indocafe / Luwak White Kopi / Kopi ABC / Toracafe", price: 4000, category: "minuman" },
            { name: "Good Day Biasa / Nutrisari / Lemon Tea / Extra Joss / Kukubima", price: 4000, category: "minuman" },
            { name: "Jeruk Manis / ABC Klepon / Good Day Cappucino / Freeze / Torabika Cappucino / Creamy / Latte", price: 5000, category: "minuman" },
            { name: "Milo / Ovaltine / Beng-Beng Drink / Chocolatos / Hilo / Teh Tarik / Energen / STMJ", price: 5000, category: "minuman" },
            { name: "Dancow", price: 6000, category: "minuman" },
            { name: "Jossu / Kubimsu / Nutrisari Susu", price: 7000, category: "minuman" },
            { name: "Milo + Susu / Teh Tarik Susu", price: 8000, category: "minuman" }
        ]
    },
    {
        id: "rmduaputra",
        name: "RM Dua Putra",
        zona: "Sukabirus",
        address: "Jl. Sukabirus No. 40, Citeureup, Kec. Dayeuhkolot, Bandung",
        desc: "Rumah Makan Masakan Asli Padang di Sukabirus dengan harga mahasiswa yang seragam dan terjangkau. Menyediakan nasi rendang, cincang, ayam balado, hingga aneka ikan goreng, bakar, dan balado.",
        img: "assets/warung RM dua putra.jpg",
        menuImgs: ["assets/menu RM dua putra.jpg"],
        lat: -6.9775414,
        lng: 107.6321932,
        mapsLink: "https://maps.app.goo.gl/CGefn9h1dtqHnTAo6",
        openHour: 9,
        closeHour: 21,
        hoursText: "09.00 - 21.00 WIB",
        qris: true,
        delivery: false,
        deliveryNote: "Khusus makan di tempat / bungkus langsung",
        phone: null,
        ojol: [],
        refill: false,
        wifi: false,
        prasmanan: false,
        ojolLinks: {},
        categories: ["Masakan Padang", "Ayam"],
        facilities: ["Masakan Asli Padang", "Harga Terjangkau"],
        menus: [
            { name: "Nasi Telor Dadar", price: 12000, category: "makanan" },
            { name: "Nasi Telor Bulat Balado", price: 12000, category: "makanan" },
            { name: "Nasi Telor Mata Sapi", price: 12000, category: "makanan" },
            { name: "Nasi Terong Balado", price: 12000, category: "makanan" },
            { name: "Nasi Perkedel Kentang", price: 12000, category: "makanan" },
            { name: "Nasi Rendang", price: 15000, category: "makanan" },
            { name: "Nasi Daging Sapi Cincang", price: 15000, category: "makanan" },
            { name: "Nasi Ayam Balado Merah / Balado Hijau", price: 15000, category: "makanan" },
            { name: "Nasi Ayam Serundeng / Rendang / Bakar / Goreng Tepung", price: 15000, category: "makanan" },
            { name: "Nasi Ikan Tongkol Sayur / Balado", price: 15000, category: "makanan" },
            { name: "Nasi Ikan Kembung Balado / Goreng / Bakar", price: 15000, category: "makanan" },
            { name: "Nasi Ikan Nila Balado / Goreng / Bakar", price: 15000, category: "makanan" },
            { name: "Nasi Ikan Lele Balado / Goreng", price: 15000, category: "makanan" },
            { name: "Nasi Ikan Patin Balado / Goreng", price: 15000, category: "makanan" },
            { name: "Nasi Ikan Bawal Balado / Goreng", price: 15000, category: "makanan" },
            { name: "Nasi Kikil", price: 15000, category: "makanan" },
            { name: "Nasi Dendeng Balado / Dendeng Paru", price: 15000, category: "makanan" }
        ]
    },
    {
        id: "ketoprakberkah2",
        name: "Ketoprak Khas Cirebon Berkah 2",
        zona: "Sukabirus",
        address: "Belokan Kost Raflesia Putri, Jl. Sukabirus, Citeureup, Dayeuhkolot",
        desc: "Ketoprak asli Cirebon (Mas Leo) di Sukabirus dengan pilihan topping telur rebus, dadar, ceplok, telur bebek asin, hingga porsi jumbo. Catatan: tidak melayani pesanan setengah porsi.",
        img: "assets/warung ketoprak khas cirebon.jpg",
        menuImgs: ["assets/menu ketoprak khas cirebon.jpg"],
        lat: -6.9776711,
        lng: 107.6324410,
        mapsLink: "https://maps.app.goo.gl/Pv1qyoYAFAWnSMGP7",
        openHour: 7,
        closeHour: 20,
        hoursText: "07.30 - 20.30 WIB",
        qris: true,
        delivery: false,
        deliveryNote: "Pesan antar tersedia via GoFood & ShopeeFood",
        phone: null,
        ojol: ["GoFood", "ShopeeFood"],
        refill: false,
        wifi: false,
        prasmanan: false,
        ojolLinks: {},
        categories: ["Ketoprak & Tradisional"],
        facilities: ["Pembayaran QRIS", "Tersedia di GoFood & ShopeeFood"],
        menus: [
            { name: "Ketoprak Biasa", price: 15000, category: "makanan" },
            { name: "Ketoprak Telur Rebus / Dadar / Ceplok", price: 18000, category: "makanan" },
            { name: "Ketoprak Telur Bebek Asin", price: 21000, category: "makanan" },
            { name: "Ketoprak Porsi Jumbo Biasa", price: 22000, category: "makanan" },
            { name: "Ketoprak Porsi Jumbo Telur", price: 26000, category: "makanan" },
            { name: "Kerupuk", price: 1000, category: "tambahan" },
            { name: "Lontong", price: 3000, category: "tambahan" },
            { name: "Telur Dadar / Ceplok / Rebus", price: 5000, category: "tambahan" },
            { name: "Telur Asin", price: 7000, category: "tambahan" }
        ]
    },
    {
        id: "pecellelebarokah",
        name: "Pecel Lele Barokah",
        zona: "Sukabirus",
        address: "Jl. Sukabirus Blok E2/E3, Citeureup, Kec. Dayeuhkolot, Bandung",
        desc: "Warung pecel lele, ayam penyet, ayam serundeng, dan nasi nugget sambel geprek di Sukabirus. Tersedia juga gorengan dadakan seperti tempe mendoan, tahu pedas, bakwan, dan otak-otak sambel geprek.",
        img: "assets/warung pecel lele barokah.jpg",
        menuImgs: ["assets/menu pecel lele barokah.jpg"],
        lat: -6.9779093,
        lng: 107.6324413,
        mapsLink: "https://maps.app.goo.gl/deqynSaCQ7QKDaFc7",
        openHour: 10,
        closeHour: 22,
        hoursText: "10.00 - 22.00 WIB",
        qris: true,
        delivery: false,
        deliveryNote: "Khusus makan di tempat / bungkus langsung",
        phone: null,
        ojol: [],
        refill: false,
        wifi: false,
        prasmanan: false,
        ojolLinks: {},
        categories: ["Ayam", "Pecel Lele"],
        facilities: ["Gorengan Dadakan", "Tahu Pedas & Tempe Mendoan"],
        menus: [
            { name: "Ayam Penyet Biasa", price: 9000, category: "makanan" },
            { name: "Pecel Lele", price: 9000, category: "makanan" },
            { name: "Nasi Nugget Sambel Geprek", price: 10000, category: "makanan" },
            { name: "Ayam Penyet", price: 12000, category: "makanan" },
            { name: "Nasi Telor Nugget Sambel Geprek", price: 12000, category: "makanan" },
            { name: "Nasi Ayam Penyet Biasa", price: 13000, category: "makanan" },
            { name: "Nasi Pecel Lele", price: 13000, category: "makanan" },
            { name: "Nasi Ayam Penyet", price: 16000, category: "makanan" }
        ]
    }


];

function isWarungOpen(warung) {
    const nowHour = new Date().getHours();
    if (warung.openHour < warung.closeHour) {
        return nowHour >= warung.openHour && nowHour < warung.closeHour;
    }
    return nowHour >= warung.openHour || nowHour < warung.closeHour;
}

function isWarung24Hours(warung) {
    return (warung.openHour === 0 && warung.closeHour === 24) ||
        (warung.hoursText && warung.hoursText.toLowerCase().includes("24 jam"));
}

function getMinFoodPrice(warung) {
    const foods = warung.menus.filter(m => m.category === "makanan");
    if (foods.length === 0) return 0;
    return Math.min(...foods.map(m => m.price));
}

function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function formatWhatsAppUrl(phone, warungName) {
    if (!phone) return null;
    let digits = String(phone).replace(/[^0-9]/g, "");
    if (!digits) return null;
    if (digits.startsWith("0")) {
        digits = "62" + digits.slice(1);
    } else if (!digits.startsWith("62")) {
        digits = "62" + digits;
    }
    const text = encodeURIComponent(`Halo ${warungName}, saya lihat katalognya di Tel-Eats. Mau pesan makanan untuk delivery ya.`);
    return `https://wa.me/${digits}?text=${text}`;
}

function getStoredLocation() {
    const lat = sessionStorage.getItem("userLat");
    const lng = sessionStorage.getItem("userLng");
    const mode = sessionStorage.getItem("locMode") || "gps";
    const label = sessionStorage.getItem("locLabel") || "Lokasi GPS";
    if (lat && lng) {
        return { lat: parseFloat(lat), lng: parseFloat(lng), mode, label };
    }
    return null;
}

function saveManualZone(zoneKey) {
    const zone = MANUAL_ZONES[zoneKey];
    if (!zone) return null;
    sessionStorage.setItem("userLat", zone.lat);
    sessionStorage.setItem("userLng", zone.lng);
    sessionStorage.setItem("locMode", "manual");
    sessionStorage.setItem("locLabel", zone.label);
    return { lat: zone.lat, lng: zone.lng, mode: "manual", label: zone.label };
}

function handleReportButtonClick() {
    if (TELEATS_CONFIG.googleFormUrl && TELEATS_CONFIG.googleFormUrl.trim().length > 0) {
        window.open(TELEATS_CONFIG.googleFormUrl.trim(), "_blank", "noopener,noreferrer");
        return;
    }
    const modalEl = document.getElementById("serviceDeskModal");
    if (modalEl) {
        bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }
}
