import React, { useState, useMemo } from "react";

// ---------- Mock Data ----------
// "let" bukan "const" karena daftar petani ini akan bisa bertambah waktu ada petani baru daftar lewat wizard "Jual Sayur"
let VENDORS = [
  { id: "v1", name: "Kelompok Tani Subur Makmur", desa: "Baturiti, Tabanan", rating: 4.8, noWa: "081234567801" },
  { id: "v2", name: "Kebun Pak Wayan", desa: "Pancasari, Buleleng", rating: 4.6, noWa: "081234567802" },
  { id: "v3", name: "Tani Muda Bali", desa: "Bedugul, Tabanan", rating: 4.9, noWa: "081234567803" },
];

// Cari petani berdasarkan no WA; kalau belum ada, daftarkan otomatis sebagai petani baru
const cariAtauDaftarPetani = (nama, noWaMentah) => {
  const noWa = normalizePhone(noWaMentah);
  const ada = VENDORS.find((v) => v.noWa === noWa);
  if (ada) return ada;
  const baru = { id: "v" + (VENDORS.length + 1) + "-" + noWa.slice(-4), name: nama, desa: "-", rating: 5.0, noWa };
  VENDORS.push(baru);
  return baru;
};

const CATEGORIES = ["Semua", "Sayur Daun", "Umbi", "Buah Sayur", "Bumbu Dapur"];

// Ikon besar per kategori — dipakai di kartu & di wizard "Jual Sayur" (tap ikon, bukan ketik)
const CATEGORY_ICON = { "Sayur Daun": "🥬", "Umbi": "🥔", "Buah Sayur": "🍅", "Bumbu Dapur": "🧅" };

// Nama sayur umum per kategori — jadi chip yang tinggal di-tap, biar petani nggak perlu ngetik
const PRESET_NAMA = {
  "Sayur Daun": ["Bayam Hijau", "Kangkung", "Sawi Hijau", "Selada"],
  "Umbi": ["Wortel", "Kentang", "Singkong", "Ubi Jalar"],
  "Buah Sayur": ["Tomat Merah", "Terong Ungu", "Timun", "Labu Siam"],
  "Bumbu Dapur": ["Cabai Rawit", "Bawang Merah", "Bawang Putih", "Jahe"],
};

const uid = () => Math.random().toString(36).slice(2, 9);

// Bantu bikin tanggal panen relatif ke hari ini (biar demo selalu terasa "hidup")
const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
};

// foto: pakai foto asli (bukan ilustrasi/AI) dari layanan foto stok gratis, sebagai PENGGANTI SEMENTARA.
// Di produk sungguhan, ini harus diganti foto asli hasil upload petani sendiri (lihat bagian "Tambah Produk").
const PRODUCTS_SEED = [
  { id: "p1", name: "Bayam Hijau", foto: "https://picsum.photos/seed/bayam-hijau/500/400", category: "Sayur Daun", price: 8000, unit: "ikat", vendorId: "v1", stok: 42, tanggalPanen: daysAgo(0) },
  { id: "p2", name: "Kangkung", foto: "https://picsum.photos/seed/kangkung/500/400", category: "Sayur Daun", price: 6000, unit: "ikat", vendorId: "v2", stok: 30, tanggalPanen: daysAgo(1) },
  { id: "p3", name: "Wortel", foto: "https://picsum.photos/seed/wortel/500/400", category: "Umbi", price: 12000, unit: "kg", vendorId: "v3", stok: 60, tanggalPanen: daysAgo(2) },
  { id: "p4", name: "Kentang Dieng", foto: "https://picsum.photos/seed/kentang-dieng/500/400", category: "Umbi", price: 15000, unit: "kg", vendorId: "v3", stok: 55, tanggalPanen: daysAgo(3) },
  { id: "p5", name: "Tomat Merah", foto: "https://picsum.photos/seed/tomat-merah/500/400", category: "Buah Sayur", price: 10000, unit: "kg", vendorId: "v1", stok: 38, tanggalPanen: daysAgo(1) },
  { id: "p6", name: "Cabai Rawit", foto: "https://picsum.photos/seed/cabai-rawit/500/400", category: "Bumbu Dapur", price: 45000, unit: "kg", vendorId: "v2", stok: 20, tanggalPanen: daysAgo(0) },
  { id: "p7", name: "Bawang Merah", foto: "https://picsum.photos/seed/bawang-merah/500/400", category: "Bumbu Dapur", price: 32000, unit: "kg", vendorId: "v2", stok: 25, tanggalPanen: daysAgo(5) },
  { id: "p8", name: "Terong Ungu", foto: "https://picsum.photos/seed/terong-ungu/500/400", category: "Buah Sayur", price: 9000, unit: "kg", vendorId: "v3", stok: 33, tanggalPanen: daysAgo(2) },
  { id: "p9", name: "Sawi Hijau", foto: "https://picsum.photos/seed/sawi-hijau/500/400", category: "Sayur Daun", price: 7000, unit: "ikat", vendorId: "v1", stok: 27, tanggalPanen: daysAgo(6) },
];

// Hitung status kesegaran dari tanggal panen — dipakai di kartu produk & halaman detail
const kesegaran = (tanggalPanen) => {
  const hari = Math.max(0, Math.round((Date.now() - new Date(tanggalPanen)) / 86400000));
  if (hari === 0) return { label: "Dipanen hari ini", warna: "#2F4A2E", bg: "#DCEBD8", hari };
  if (hari <= 2) return { label: `Dipanen ${hari} hari lalu`, warna: "#8A5A00", bg: "#FCE9BE", hari };
  return { label: `Data ${hari} hari lalu — cek stok dulu`, warna: "#8A2E2E", bg: "#F6DADA", hari };
};

const rupiah = (n) => "Rp " + n.toLocaleString("id-ID");

// Ubah nomor HP apa pun (08xxx / +62xxx / 62xxx) jadi format 62xxx yang dipakai wa.me
const normalizePhone = (raw) => {
  let d = (raw || "").replace(/[^\d]/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  if (!d.startsWith("62") && d.length > 0) d = "62" + d;
  return d;
};

// Susun teks pesan WhatsApp lengkap untuk satu petani, dari 1 kelompok belanja
const buildPesanWA = ({ vendor, items, subtotal, buyer, alamat, catatan }) => {
  const lines = [
    `Halo ${vendor.name}, saya mau pesan sayur lewat LapakTani:`,
    "",
    ...items.map(
      (it) => `• ${it.product.name} — ${it.qty} ${it.product.unit} x ${rupiah(it.product.price)} = ${rupiah(it.qty * it.product.price)}`
    ),
    "",
    `Subtotal: ${rupiah(subtotal)}`,
    "",
    `Nama: ${buyer?.name || "-"}`,
    `No. HP: ${buyer?.phone || "-"}`,
    `Alamat: ${alamat || "-"}`,
    catatan ? `Catatan: ${catatan}` : null,
    "",
    "Mohon dikonfirmasi ketersediaan & waktu kirim/ambilnya ya. Terima kasih 🙏",
  ].filter(Boolean);
  return lines.join("\n");
};

const waLink = (noWa, text) => `https://wa.me/${normalizePhone(noWa)}?text=${encodeURIComponent(text)}`;

// ---------- App ----------
export default function App() {
  const [page, setPage] = useState("home"); // home | product | cart | checkout | orders | login | jual
  const [products, setProducts] = useState(PRODUCTS_SEED);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [category, setCategory] = useState("Semua");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState([]); // {productId, qty}
  const [orders, setOrders] = useState([]);
  const [user, setUser] = useState(null); // {name, phone}
  const [loginForm, setLoginForm] = useState({ name: "", phone: "" });
  const [checkoutForm, setCheckoutForm] = useState({ alamat: "", catatan: "" });
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1800);
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = category === "Semua" || p.category === category;
      const matchQuery = p.name.toLowerCase().includes(query.toLowerCase());
      return matchCat && matchQuery;
    });
  }, [products, category, query]);

  const cartDetailed = useMemo(
    () =>
      cart.map((c) => ({
        ...c,
        product: products.find((p) => p.id === c.productId),
      })),
    [cart, products]
  );

  const cartByVendor = useMemo(() => {
    const groups = {};
    cartDetailed.forEach((item) => {
      const vId = item.product.vendorId;
      if (!groups[vId]) groups[vId] = [];
      groups[vId].push(item);
    });
    return groups;
  }, [cartDetailed]);

  const cartTotal = useMemo(() => cartDetailed.reduce((sum, i) => sum + i.qty * i.product.price, 0), [cartDetailed]);
  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.qty, 0), [cart]);

  const addToCart = (productId, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.productId === productId);
      if (existing) {
        return prev.map((c) => (c.productId === productId ? { ...c, qty: c.qty + qty } : c));
      }
      return [...prev, { productId, qty }];
    });
    showToast("Ditambahkan ke keranjang");
  };

  const updateQty = (productId, qty) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((c) => c.productId !== productId));
    } else {
      setCart((prev) => prev.map((c) => (c.productId === productId ? { ...c, qty } : c)));
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (!loginForm.name.trim() || !loginForm.phone.trim()) return;
    setUser({ name: loginForm.name.trim(), phone: loginForm.phone.trim() });
    showToast(`Selamat datang, ${loginForm.name.trim()}`);
    setPage("home");
  };

  const handleCheckout = () => {
    if (!user) {
      setPage("login");
      showToast("Masuk dulu untuk checkout");
      return;
    }
    if (!checkoutForm.alamat.trim()) {
      showToast("Isi alamat dulu ya");
      return;
    }

    // Susun 1 "kelompok pesanan" per petani, lengkap dengan pesan WA siap kirim
    const groups = Object.entries(cartByVendor).map(([vId, items]) => {
      const vendor = VENDORS.find((v) => v.id === vId);
      const subtotal = items.reduce((s, i) => s + i.qty * i.product.price, 0);
      const pesan = buildPesanWA({ vendor, items, subtotal, buyer: user, alamat: checkoutForm.alamat, catatan: checkoutForm.catatan });
      return { vendorId: vId, vendorName: vendor.name, items, subtotal, noWa: vendor.noWa, pesan };
    });

    const newOrder = {
      id: "ORD-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
      date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }),
      groups,
      total: cartTotal,
      alamat: checkoutForm.alamat,
      catatan: checkoutForm.catatan,
      status: "Menunggu Konfirmasi Petani",
    };

    setOrders((prev) => [newOrder, ...prev]);

    // Buka tab WhatsApp untuk tiap petani (satu tab per petani, isinya sudah lengkap)
    groups.forEach((g) => window.open(waLink(g.noWa, g.pesan), "_blank"));

    setCart([]);
    setCheckoutForm({ alamat: "", catatan: "" });
    setPage("orders");
    showToast("Pesanan dibuat & WhatsApp dibuka!");
  };

  // Dipanggil dari wizard "Jual Sayur" setelah semua langkah selesai diisi
  const terbitkanProduk = (data) => {
    const vendor = cariAtauDaftarPetani(data.namaPetani, data.noWaPetani);
    const produkBaru = {
      id: "p-" + uid(),
      name: data.nama,
      category: data.category,
      foto: data.fotoPreview,
      price: Number(data.harga),
      unit: data.unit,
      stok: Number(data.stok),
      vendorId: vendor.id,
      tanggalPanen: daysAgo(0),
    };
    setProducts((prev) => [produkBaru, ...prev]);
    setPage("home");
    showToast("Sayurmu sudah tayang, bisa dilihat pembeli sekarang 🎉");
  };

  return (
    <div style={styles.app}>
      <style>{globalCSS}</style>
      <Nav page={page} setPage={setPage} cartCount={cartCount} user={user} />

      {toast && <div style={styles.toast}>{toast}</div>}

      <main style={styles.main}>
        {page === "home" && (
          <Home
            category={category}
            setCategory={setCategory}
            query={query}
            setQuery={setQuery}
            products={filteredProducts}
            totalCount={products.length}
            onSelect={(p) => {
              setSelectedProduct(p);
              setPage("product");
            }}
          />
        )}

        {page === "product" && selectedProduct && (
          <ProductDetail
            product={selectedProduct}
            onAdd={addToCart}
            onBack={() => setPage("home")}
          />
        )}

        {page === "cart" && (
          <Cart
            cartByVendor={cartByVendor}
            updateQty={updateQty}
            total={cartTotal}
            onCheckout={() => setPage("checkout")}
            onBrowse={() => setPage("home")}
          />
        )}

        {page === "checkout" && (
          <Checkout
            cartByVendor={cartByVendor}
            total={cartTotal}
            user={user}
            form={checkoutForm}
            setForm={setCheckoutForm}
            onConfirm={handleCheckout}
            onBack={() => setPage("cart")}
          />
        )}

        {page === "orders" && <Orders orders={orders} onBrowse={() => setPage("home")} />}

        {page === "jual" && <JualSayur onSubmit={terbitkanProduk} onBack={() => setPage("home")} />}

        {page === "login" && (
          <Login
            form={loginForm}
            setForm={setLoginForm}
            onSubmit={handleLogin}
            user={user}
            onLogout={() => {
              setUser(null);
              showToast("Berhasil keluar");
            }}
          />
        )}
      </main>
    </div>
  );
}

// ---------- Components ----------

function Nav({ page, setPage, cartCount, user }) {
  const NavBtn = ({ id, label }) => (
    <button
      onClick={() => setPage(id)}
      style={{
        ...styles.navBtn,
        color: page === id ? "#F4E9C1" : "#C9D6C4",
        borderBottom: page === id ? "2px solid #E0A72E" : "2px solid transparent",
      }}
    >
      {label}
    </button>
  );
  return (
    <header style={styles.header}>
      <div style={styles.headerInner}>
        <div style={styles.logo} onClick={() => setPage("home")}>
          <span style={{ fontSize: 22 }}>🌿</span> Lapak<span style={{ color: "#E0A72E" }}>Tani</span>
        </div>
        <nav style={{ display: "flex", gap: 20, alignItems: "center" }}>
          <NavBtn id="home" label="Katalog" />
          <NavBtn id="orders" label="Pesanan Saya" />
          <button onClick={() => setPage("jual")} style={styles.jualBtn}>🌱 Jual Sayur</button>
          <button onClick={() => setPage("cart")} style={styles.cartBtn}>
            🛒 Keranjang {cartCount > 0 && <span style={styles.cartBadge}>{cartCount}</span>}
          </button>
          <button onClick={() => setPage("login")} style={styles.loginBtn}>
            {user ? user.name.split(" ")[0] : "Masuk"}
          </button>
        </nav>
      </div>
    </header>
  );
}

function Home({ category, setCategory, query, setQuery, products, totalCount, onSelect }) {
  return (
    <div>
      <section style={styles.hero}>
        <div>
          <div style={styles.heroEyebrow}>Langsung dari kebun ke dapur Anda</div>
          <h1 style={styles.heroTitle}>Sayur Segar, Petani Sejahtera</h1>
          <p style={styles.heroSub}>
            Beli langsung dari kelompok tani di seputar Bali. Tanpa tengkulak, harga lebih adil untuk semua.
          </p>
        </div>
        <div style={styles.heroStats}>
          <div><div style={styles.heroStatNum}>{VENDORS.length}</div><div style={styles.heroStatLabel}>Mitra Petani</div></div>
          <div><div style={styles.heroStatNum}>{totalCount}</div><div style={styles.heroStatLabel}>Jenis Sayur</div></div>
        </div>
      </section>

      <div style={styles.searchRow}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari sayur, misal: bayam..."
          style={styles.searchInput}
        />
      </div>

      <div style={styles.catRow}>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            style={{
              ...styles.catBtn,
              background: category === c ? "#3D5A3D" : "transparent",
              color: category === c ? "#F4E9C1" : "#3D5A3D",
              borderColor: "#3D5A3D",
            }}
          >
            {c}
          </button>
        ))}
      </div>

      <div style={styles.grid}>
        {products.map((p) => {
          const vendor = VENDORS.find((v) => v.id === p.vendorId);
          const segar = kesegaran(p.tanggalPanen);
          return (
            <div key={p.id} style={styles.card} onClick={() => onSelect(p)}>
              <div style={styles.cardPhotoWrap}>
                <img src={p.foto} alt={p.name} style={styles.cardPhoto} loading="lazy" />
                <span style={{ ...styles.freshBadge, color: segar.warna, background: segar.bg }}>{segar.label}</span>
              </div>
              <div style={styles.cardBody}>
                <div style={styles.cardName}>{p.name}</div>
                <div style={styles.cardVendor}>{vendor.name}</div>
                <div style={styles.cardPrice}>{rupiah(p.price)} <span style={styles.cardUnit}>/{p.unit}</span></div>
              </div>
            </div>
          );
        })}
        {products.length === 0 && (
          <div style={styles.emptyState}>Tidak ada sayur yang cocok. Coba kata kunci lain.</div>
        )}
      </div>
    </div>
  );
}

function ProductDetail({ product, onAdd, onBack }) {
  const [qty, setQty] = useState(1);
  const vendor = VENDORS.find((v) => v.id === product.vendorId);
  const segar = kesegaran(product.tanggalPanen);
  return (
    <div style={styles.detailWrap}>
      <button onClick={onBack} style={styles.backBtn}>← Kembali ke katalog</button>
      <div style={styles.detailCard}>
        <div style={styles.detailPhotoWrap}>
          <img src={product.foto} alt={product.name} style={styles.detailPhoto} />
        </div>
        <div style={{ flex: 1, minWidth: 220 }}>
          <span style={{ ...styles.freshBadge, color: segar.warna, background: segar.bg, position: "static", display: "inline-block", marginBottom: 8 }}>
            {segar.label}
          </span>
          <h2 style={styles.detailTitle}>{product.name}</h2>
          <div style={styles.detailVendor}>
            Dijual oleh <strong>{vendor.name}</strong> · {vendor.desa} · ⭐ {vendor.rating}
          </div>
          <div style={styles.detailPrice}>{rupiah(product.price)} <span style={styles.cardUnit}>/{product.unit}</span></div>
          <div style={styles.detailStok}>Stok tersedia: {product.stok} {product.unit}</div>

          {segar.hari >= 3 && (
            <div style={styles.staleNotice}>
              ⚠️ Data stok terakhir diperbarui {segar.hari} hari lalu. Konfirmasi ketersediaan ke petani lewat WhatsApp sebelum pesan dalam jumlah besar.
            </div>
          )}

          <div style={styles.qtyRow}>
            <button style={styles.qtyBtn} onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
            <span style={styles.qtyNum}>{qty}</span>
            <button style={styles.qtyBtn} onClick={() => setQty((q) => Math.min(product.stok, q + 1))}>+</button>
          </div>

          <button style={styles.addBtn} onClick={() => onAdd(product.id, qty)}>
            Tambah ke Keranjang · {rupiah(qty * product.price)}
          </button>
        </div>
      </div>
    </div>
  );
}

function Cart({ cartByVendor, updateQty, total, onCheckout, onBrowse }) {
  const vendorIds = Object.keys(cartByVendor);
  if (vendorIds.length === 0) {
    return (
      <div style={styles.emptyBig}>
        <div style={{ fontSize: 48 }}>🧺</div>
        <p>Keranjang Anda masih kosong.</p>
        <button style={styles.addBtn} onClick={onBrowse}>Lihat Katalog</button>
      </div>
    );
  }
  return (
    <div style={styles.pageNarrow}>
      <h2 style={styles.sectionTitle}>Keranjang Belanja</h2>
      {vendorIds.map((vId) => {
        const vendor = VENDORS.find((v) => v.id === vId);
        const items = cartByVendor[vId];
        const subtotal = items.reduce((s, i) => s + i.qty * i.product.price, 0);
        return (
          <div key={vId} style={styles.vendorGroup}>
            <div style={styles.vendorGroupTitle}>{vendor.name} <span style={styles.vendorGroupDesa}>· {vendor.desa}</span></div>
            {items.map((item) => (
              <div key={item.productId} style={styles.cartLine}>
                <img src={item.product.foto} alt={item.product.name} style={styles.miniPhoto} />
                <div style={{ flex: 1 }}>
                  <div style={styles.cartLineName}>{item.product.name}</div>
                  <div style={styles.cartLineUnit}>{rupiah(item.product.price)} /{item.product.unit}</div>
                </div>
                <div style={styles.qtyRow}>
                  <button style={styles.qtyBtnSm} onClick={() => updateQty(item.productId, item.qty - 1)}>−</button>
                  <span style={styles.qtyNumSm}>{item.qty}</span>
                  <button style={styles.qtyBtnSm} onClick={() => updateQty(item.productId, item.qty + 1)}>+</button>
                </div>
                <div style={styles.cartLineTotal}>{rupiah(item.qty * item.product.price)}</div>
              </div>
            ))}
            <div style={styles.vendorSubtotal}>Subtotal: {rupiah(subtotal)}</div>
          </div>
        );
      })}
      <div style={styles.cartFooter}>
        <div style={styles.cartFooterTotal}>Total: <strong>{rupiah(total)}</strong></div>
        <button style={styles.addBtn} onClick={onCheckout}>Lanjut ke Checkout</button>
      </div>
    </div>
  );
}

function Checkout({ cartByVendor, total, user, form, setForm, onConfirm, onBack }) {
  const vendorIds = Object.keys(cartByVendor);
  return (
    <div style={styles.pageNarrow}>
      <button onClick={onBack} style={styles.backBtn}>← Kembali ke keranjang</button>
      <h2 style={styles.sectionTitle}>Konfirmasi Pesanan</h2>

      <div style={styles.checkoutBox}>
        <div style={styles.checkoutLabel}>Dikirim untuk</div>
        <div style={styles.checkoutValue}>{user ? `${user.name} · ${user.phone}` : "Belum masuk"}</div>

        <div style={{ height: 12 }} />
        <label style={styles.formLabel}>Alamat pengiriman / ambil</label>
        <input
          style={styles.formInput}
          value={form.alamat}
          onChange={(e) => setForm({ ...form, alamat: e.target.value })}
          placeholder="Nama jalan, patokan"
        />
        <label style={styles.formLabel}>Catatan untuk petani (opsional)</label>
        <input
          style={styles.formInput}
          value={form.catatan}
          onChange={(e) => setForm({ ...form, catatan: e.target.value })}
          placeholder="Contoh: antar sore hari"
        />
        <p style={{ fontSize: 12, color: "#7A8574", margin: "6px 0 0" }}>
          Setelah "Buat Pesanan", WhatsApp akan terbuka otomatis per petani berisi rincian pesanan ini. Percakapan selanjutnya (konfirmasi & ongkir) dilanjutkan langsung di WhatsApp.
        </p>
      </div>

      {vendorIds.map((vId) => {
        const vendor = VENDORS.find((v) => v.id === vId);
        const items = cartByVendor[vId];
        const subtotal = items.reduce((s, i) => s + i.qty * i.product.price, 0);
        return (
          <div key={vId} style={styles.vendorGroup}>
            <div style={styles.vendorGroupTitle}>{vendor.name}</div>
            {items.map((item) => (
              <div key={item.productId} style={styles.checkoutLine}>
                <span>{item.product.name} × {item.qty}</span>
                <span>{rupiah(item.qty * item.product.price)}</span>
              </div>
            ))}
            <div style={styles.vendorSubtotal}>Subtotal: {rupiah(subtotal)}</div>
          </div>
        );
      })}

      <div style={styles.cartFooter}>
        <div style={styles.cartFooterTotal}>Total Pembayaran: <strong>{rupiah(total)}</strong></div>
        <button style={styles.addBtn} onClick={onConfirm}>Buat Pesanan & Kirim ke WhatsApp</button>
      </div>
    </div>
  );
}

function Orders({ orders, onBrowse }) {
  if (orders.length === 0) {
    return (
      <div style={styles.emptyBig}>
        <div style={{ fontSize: 48 }}>📦</div>
        <p>Belum ada pesanan.</p>
        <button style={styles.addBtn} onClick={onBrowse}>Mulai Belanja</button>
      </div>
    );
  }
  return (
    <div style={styles.pageNarrow}>
      <h2 style={styles.sectionTitle}>Pesanan Saya</h2>
      {orders.map((o) => (
        <div key={o.id} style={styles.orderCard}>
          <div style={styles.orderHeader}>
            <div>
              <div style={styles.orderId}>{o.id}</div>
              <div style={styles.orderDate}>{o.date}</div>
            </div>
            <div style={styles.orderStatus}>{o.status}</div>
          </div>

          {o.groups.map((g) => (
            <div key={g.vendorId} style={{ ...styles.vendorGroup, background: "#F9F6EA" }}>
              <div style={styles.vendorGroupTitle}>{g.vendorName}</div>
              {g.items.map((item) => (
                <div key={item.productId} style={styles.checkoutLine}>
                  <span>{item.product.name} × {item.qty}</span>
                  <span>{rupiah(item.qty * item.product.price)}</span>
                </div>
              ))}
              <div style={styles.vendorSubtotal}>Subtotal: {rupiah(g.subtotal)}</div>
              <a
                href={waLink(g.noWa, g.pesan)}
                target="_blank"
                rel="noreferrer"
                style={{ ...styles.addBtn, display: "block", textAlign: "center", textDecoration: "none", marginTop: 10 }}
              >
                💬 Chat {g.vendorName} via WhatsApp
              </a>
            </div>
          ))}

          <div style={styles.vendorSubtotal}>Total: {rupiah(o.total)}</div>
        </div>
      ))}
    </div>
  );
}

// ---------- Wizard "Jual Sayur" (ramah petani gaptek: 1 layar 1 tugas, tap ikon) ----------

const LANGKAH = ["Siapa Kamu", "Kategori", "Nama Sayur", "Foto", "Harga", "Stok", "Terbitkan"];

function JualSayur({ onSubmit, onBack }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    namaPetani: "",
    noWaPetani: "",
    category: "",
    nama: "",
    fotoPreview: "",
    harga: "",
    unit: "kg",
    stok: "",
  });

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const next = () => setStep((s) => Math.min(LANGKAH.length - 1, s + 1));
  const back = () => (step === 0 ? onBack() : setStep((s) => s - 1));

  const bisaLanjut = [
    form.namaPetani.trim() && form.noWaPetani.replace(/\D/g, "").length >= 9,
    !!form.category,
    !!form.nama.trim(),
    !!form.fotoPreview,
    Number(form.harga) > 0,
    Number(form.stok) > 0,
    true,
  ][step];

  return (
    <div style={styles.pageNarrow}>
      <button onClick={back} style={styles.backBtn}>← {step === 0 ? "Batal" : "Kembali"}</button>

      <div style={styles.progressRow}>
        {LANGKAH.map((_, i) => (
          <div key={i} style={{ ...styles.progressDot, background: i <= step ? "#2F4A2E" : "#E8E1C8" }} />
        ))}
      </div>

      <div style={styles.wizardCard}>
        {step === 0 && (
          <>
            <h2 style={styles.wizardQuestion}>Siapa kamu?</h2>
            <p style={styles.wizardSub}>Diisi sekali saja untuk jadi label sayurmu di aplikasi.</p>
            <label style={styles.formLabel}>Nama kamu / kelompok tani</label>
            <input style={styles.formInputBig} placeholder="Contoh: Pak Wayan" value={form.namaPetani} onChange={(e) => set({ namaPetani: e.target.value })} />
            <label style={styles.formLabel}>Nomor WhatsApp</label>
            <input style={styles.formInputBig} placeholder="08xxxxxxxxxx" value={form.noWaPetani} onChange={(e) => set({ noWaPetani: e.target.value })} />
          </>
        )}

        {step === 1 && (
          <>
            <h2 style={styles.wizardQuestion}>Sayurmu jenis apa?</h2>
            <p style={styles.wizardSub}>Tap salah satu gambar di bawah.</p>
            <div style={styles.bigIconGrid}>
              {Object.entries(CATEGORY_ICON).map(([cat, icon]) => (
                <button
                  key={cat}
                  onClick={() => set({ category: cat, nama: "" })}
                  style={{ ...styles.bigIconBtn, borderColor: form.category === cat ? "#2F4A2E" : "#E8E1C8", background: form.category === cat ? "#EAF1E4" : "#fff" }}
                >
                  <div style={{ fontSize: 40 }}>{icon}</div>
                  <div style={styles.bigIconLabel}>{cat}</div>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2 style={styles.wizardQuestion}>Nama sayurnya apa?</h2>
            <p style={styles.wizardSub}>Tap kalau ada di daftar, atau ketik sendiri di bawah.</p>
            <div style={styles.chipRow}>
              {(PRESET_NAMA[form.category] || []).map((n) => (
                <button
                  key={n}
                  onClick={() => set({ nama: n })}
                  style={{ ...styles.chip, borderColor: form.nama === n ? "#2F4A2E" : "#E8E1C8", background: form.nama === n ? "#EAF1E4" : "#fff" }}
                >
                  {n}
                </button>
              ))}
            </div>
            <label style={styles.formLabel}>Atau ketik nama lain</label>
            <input style={styles.formInputBig} placeholder="Nama sayur" value={form.nama} onChange={(e) => set({ nama: e.target.value })} />
          </>
        )}

        {step === 3 && (
          <>
            <h2 style={styles.wizardQuestion}>Foto sayurnya</h2>
            <p style={styles.wizardSub}>Ambil foto asli sayurmu — pembeli lebih percaya lihat foto asli.</p>
            <label style={styles.photoUploadBox}>
              {form.fotoPreview ? (
                <img src={form.fotoPreview} alt="pratinjau" style={styles.photoPreview} />
              ) : (
                <div style={{ textAlign: "center", color: "#7A8574" }}>
                  <div style={{ fontSize: 40 }}>📷</div>
                  <div style={{ fontSize: 13, fontWeight: 700, marginTop: 6 }}>Tap untuk ambil / pilih foto</div>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                style={{ display: "none" }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) set({ fotoPreview: URL.createObjectURL(file) });
                }}
              />
            </label>
          </>
        )}

        {step === 4 && (
          <>
            <h2 style={styles.wizardQuestion}>Berapa harganya?</h2>
            <p style={styles.wizardSub}>Per satuan apa sayur ini dijual?</p>
            <input
              style={styles.priceInputBig}
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="0"
              value={form.harga}
              onChange={(e) => set({ harga: e.target.value })}
            />
            <div style={styles.chipRow}>
              {["kg", "ikat", "buah"].map((u) => (
                <button
                  key={u}
                  onClick={() => set({ unit: u })}
                  style={{ ...styles.chip, borderColor: form.unit === u ? "#2F4A2E" : "#E8E1C8", background: form.unit === u ? "#EAF1E4" : "#fff" }}
                >
                  per {u}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 5 && (
          <>
            <h2 style={styles.wizardQuestion}>Ada berapa stoknya?</h2>
            <p style={styles.wizardSub}>Tekan tombol + / − buat mengatur.</p>
            <div style={styles.stepperBig}>
              <button style={styles.qtyBtnXl} onClick={() => set({ stok: Math.max(0, Number(form.stok || 0) - 1) })}>−</button>
              <span style={styles.qtyNumXl}>{form.stok || 0}</span>
              <button style={styles.qtyBtnXl} onClick={() => set({ stok: Number(form.stok || 0) + 1 })}>+</button>
            </div>
            <div style={{ textAlign: "center", color: "#7A8574", fontSize: 13 }}>{form.unit}</div>
          </>
        )}

        {step === 6 && (
          <>
            <h2 style={styles.wizardQuestion}>Cek dulu, sudah benar?</h2>
            <div style={styles.reviewCard}>
              <img src={form.fotoPreview} alt={form.nama} style={styles.reviewPhoto} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: 16 }}>{form.nama}</div>
                <div style={{ fontSize: 13, color: "#7A8574", marginBottom: 6 }}>{form.category}</div>
                <div style={{ fontWeight: 800, color: "#2F4A2E" }}>{rupiah(Number(form.harga))} /{form.unit}</div>
                <div style={{ fontSize: 13, color: "#7A8574" }}>Stok: {form.stok} {form.unit}</div>
              </div>
            </div>
            <p style={styles.wizardSub}>Kalau sudah pas, tekan tombol di bawah — sayurmu langsung tayang.</p>
          </>
        )}
      </div>

      {step < LANGKAH.length - 1 ? (
        <button disabled={!bisaLanjut} onClick={next} style={{ ...styles.addBtn, opacity: bisaLanjut ? 1 : 0.4 }}>
          Lanjut →
        </button>
      ) : (
        <button style={styles.addBtn} onClick={() => onSubmit(form)}>
          🎉 Terbitkan Sayur
        </button>
      )}
    </div>
  );
}

function Login({ form, setForm, onSubmit, user, onLogout }) {
  if (user) {
    return (
      <div style={styles.pageNarrow}>
        <h2 style={styles.sectionTitle}>Akun Saya</h2>
        <div style={styles.checkoutBox}>
          <div style={styles.checkoutLabel}>Nama</div>
          <div style={styles.checkoutValue}>{user.name}</div>
          <div style={{ height: 10 }} />
          <div style={styles.checkoutLabel}>No. HP</div>
          <div style={styles.checkoutValue}>{user.phone}</div>
        </div>
        <button style={styles.logoutBtn} onClick={onLogout}>Keluar</button>
      </div>
    );
  }
  return (
    <div style={styles.pageNarrow}>
      <h2 style={styles.sectionTitle}>Masuk sebagai Pembeli</h2>
      <p style={styles.loginSub}>Login sederhana untuk prototipe — belum terhubung ke sistem sungguhan.</p>
      <form onSubmit={onSubmit} style={styles.loginForm}>
        <label style={styles.formLabel}>Nama Lengkap</label>
        <input
          style={styles.formInput}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Contoh: Kedo Mariana"
        />
        <label style={styles.formLabel}>Nomor HP</label>
        <input
          style={styles.formInput}
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          placeholder="08xxxxxxxxxx"
        />
        <button type="submit" style={styles.addBtn}>Masuk</button>
      </form>
    </div>
  );
}

// ---------- Styles ----------
const globalCSS = `
  * { box-sizing: border-box; }
  body { margin: 0; }
  input:focus, button:focus { outline: 2px solid #E0A72E; outline-offset: 2px; }
  button { cursor: pointer; font-family: inherit; }
`;

const styles = {
  app: {
    fontFamily: "'Segoe UI', system-ui, sans-serif",
    background: "#F5F1E4",
    minHeight: "100vh",
    color: "#2B3527",
  },
  header: {
    background: "#233522",
    position: "sticky",
    top: 0,
    zIndex: 10,
  },
  headerInner: {
    maxWidth: 1080,
    margin: "0 auto",
    padding: "14px 20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
  },
  logo: {
    fontSize: 20,
    fontWeight: 800,
    color: "#F4E9C1",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: 6,
  },
  navBtn: {
    background: "none",
    border: "none",
    fontSize: 14,
    fontWeight: 600,
    padding: "6px 2px",
  },
  jualBtn: {
    background: "#E0A72E",
    border: "none",
    color: "#233522",
    padding: "8px 14px",
    borderRadius: 20,
    fontSize: 14,
    fontWeight: 700,
  },
  cartBtn: {
    background: "#2F4A2E",
    border: "none",
    color: "#F4E9C1",
    padding: "8px 14px",
    borderRadius: 20,
    fontSize: 14,
    fontWeight: 600,
    position: "relative",
  },
  cartBadge: {
    background: "#E0A72E",
    color: "#233522",
    borderRadius: 10,
    fontSize: 11,
    padding: "1px 6px",
    marginLeft: 6,
    fontWeight: 800,
  },
  loginBtn: {
    background: "#E0A72E",
    border: "none",
    color: "#233522",
    padding: "8px 16px",
    borderRadius: 20,
    fontSize: 14,
    fontWeight: 700,
  },
  main: { maxWidth: 1080, margin: "0 auto", padding: "24px 20px 60px" },
  hero: {
    background: "linear-gradient(135deg, #2F4A2E, #233522)",
    borderRadius: 18,
    padding: "36px 28px",
    color: "#F4E9C1",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 20,
    marginBottom: 24,
  },
  heroEyebrow: { fontSize: 13, letterSpacing: 1, opacity: 0.8, marginBottom: 6, textTransform: "uppercase" },
  heroTitle: { fontSize: 30, margin: "0 0 10px", fontWeight: 800 },
  heroSub: { fontSize: 14, opacity: 0.9, maxWidth: 420, margin: 0, lineHeight: 1.5 },
  heroStats: { display: "flex", gap: 28 },
  heroStatNum: { fontSize: 28, fontWeight: 800, color: "#E0A72E" },
  heroStatLabel: { fontSize: 12, opacity: 0.85 },
  searchRow: { marginBottom: 14 },
  searchInput: {
    width: "100%",
    padding: "12px 16px",
    borderRadius: 12,
    border: "1px solid #D8CFA9",
    fontSize: 14,
    background: "#fff",
  },
  catRow: { display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 22 },
  catBtn: {
    padding: "7px 14px",
    borderRadius: 20,
    border: "1px solid",
    fontSize: 13,
    fontWeight: 600,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
    gap: 16,
  },
  card: {
    background: "#fff",
    borderRadius: 14,
    overflow: "hidden",
    border: "1px solid #E8E1C8",
    cursor: "pointer",
    transition: "transform 0.15s",
  },
  cardPhotoWrap: { position: "relative", width: "100%", aspectRatio: "5 / 4", background: "#EDE7D3" },
  cardPhoto: { width: "100%", height: "100%", objectFit: "cover", display: "block" },
  freshBadge: {
    position: "absolute",
    bottom: 8,
    left: 8,
    fontSize: 10.5,
    fontWeight: 700,
    padding: "3px 8px",
    borderRadius: 20,
  },
  cardBody: { padding: "12px 14px 14px" },
  cardName: { fontWeight: 700, fontSize: 15, marginBottom: 4 },
  cardVendor: { fontSize: 12, color: "#7A8574", marginBottom: 8 },
  cardPrice: { fontWeight: 800, color: "#2F4A2E", fontSize: 15 },
  cardUnit: { fontWeight: 400, fontSize: 12, color: "#7A8574" },
  miniPhoto: { width: 40, height: 40, borderRadius: 10, objectFit: "cover", flexShrink: 0 },
  emptyState: { gridColumn: "1/-1", textAlign: "center", padding: 40, color: "#7A8574" },
  emptyBig: {
    textAlign: "center",
    padding: "60px 20px",
    color: "#7A8574",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 12,
  },
  pageNarrow: { maxWidth: 640, margin: "0 auto" },
  sectionTitle: { fontSize: 22, fontWeight: 800, marginBottom: 16, color: "#233522" },
  detailWrap: {},
  backBtn: {
    background: "none",
    border: "none",
    color: "#2F4A2E",
    fontWeight: 700,
    fontSize: 14,
    marginBottom: 16,
    padding: 0,
  },
  detailCard: {
    background: "#fff",
    borderRadius: 16,
    padding: 24,
    display: "flex",
    gap: 24,
    flexWrap: "wrap",
    border: "1px solid #E8E1C8",
  },
  detailPhotoWrap: { width: 220, height: 220, borderRadius: 14, overflow: "hidden", flexShrink: 0, background: "#EDE7D3" },
  detailPhoto: { width: "100%", height: "100%", objectFit: "cover", display: "block" },
  staleNotice: {
    fontSize: 12.5,
    lineHeight: 1.5,
    color: "#8A2E2E",
    background: "#F6DADA",
    padding: "10px 12px",
    borderRadius: 10,
    marginBottom: 16,
  },
  detailTitle: { fontSize: 24, fontWeight: 800, margin: "0 0 6px" },
  detailVendor: { fontSize: 13, color: "#7A8574", marginBottom: 14 },
  detailPrice: { fontSize: 22, fontWeight: 800, color: "#2F4A2E" },
  detailStok: { fontSize: 13, color: "#7A8574", margin: "6px 0 16px" },
  qtyRow: { display: "flex", alignItems: "center", gap: 14, marginBottom: 18 },
  qtyBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    border: "1px solid #D8CFA9",
    background: "#fff",
    fontSize: 18,
    fontWeight: 700,
  },
  qtyNum: { fontSize: 16, fontWeight: 700, minWidth: 20, textAlign: "center" },
  qtyBtnSm: {
    width: 26,
    height: 26,
    borderRadius: 8,
    border: "1px solid #D8CFA9",
    background: "#fff",
    fontSize: 14,
    fontWeight: 700,
  },
  qtyNumSm: { fontSize: 14, fontWeight: 700, minWidth: 16, textAlign: "center" },
  addBtn: {
    background: "#2F4A2E",
    color: "#F4E9C1",
    border: "none",
    padding: "13px 20px",
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 700,
    width: "100%",
  },
  vendorGroup: {
    background: "#fff",
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,
    border: "1px solid #E8E1C8",
  },
  vendorGroupTitle: { fontWeight: 700, marginBottom: 10, fontSize: 14 },
  vendorGroupDesa: { fontWeight: 400, color: "#7A8574" },
  cartLine: { display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: "1px solid #F0EBD4" },
  cartLineName: { fontWeight: 600, fontSize: 14 },
  cartLineUnit: { fontSize: 12, color: "#7A8574" },
  cartLineTotal: { fontWeight: 700, fontSize: 14, minWidth: 90, textAlign: "right" },
  vendorSubtotal: { textAlign: "right", fontSize: 13, fontWeight: 700, marginTop: 10, color: "#2F4A2E" },
  cartFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    marginTop: 10,
    flexWrap: "wrap",
  },
  cartFooterTotal: { fontSize: 18 },
  checkoutBox: {
    background: "#fff",
    borderRadius: 14,
    padding: 18,
    marginBottom: 16,
    border: "1px solid #E8E1C8",
  },
  checkoutLabel: { fontSize: 12, color: "#7A8574", marginBottom: 4 },
  checkoutValue: { fontSize: 15, fontWeight: 700 },
  checkoutLine: { display: "flex", justifyContent: "space-between", fontSize: 14, padding: "6px 0" },
  orderCard: {
    background: "#fff",
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,
    border: "1px solid #E8E1C8",
  },
  orderHeader: { display: "flex", justifyContent: "space-between", marginBottom: 10 },
  orderId: { fontWeight: 800, fontSize: 15 },
  orderDate: { fontSize: 12, color: "#7A8574" },
  orderStatus: {
    fontSize: 12,
    fontWeight: 700,
    color: "#8A5A00",
    background: "#FCE9BE",
    padding: "5px 10px",
    borderRadius: 20,
    height: "fit-content",
  },
  loginSub: { fontSize: 13, color: "#7A8574", marginBottom: 18 },
  loginForm: { display: "flex", flexDirection: "column", gap: 6 },
  formLabel: { fontSize: 12, fontWeight: 700, color: "#556052", marginTop: 8 },
  formInput: {
    padding: "12px 14px",
    borderRadius: 10,
    border: "1px solid #D8CFA9",
    fontSize: 14,
    marginBottom: 4,
  },
  logoutBtn: {
    background: "#fff",
    border: "1px solid #D8CFA9",
    color: "#8A2E2E",
    padding: "10px 16px",
    borderRadius: 10,
    fontWeight: 700,
    marginTop: 12,
  },
  progressRow: { display: "flex", gap: 6, marginBottom: 18 },
  progressDot: { flex: 1, height: 5, borderRadius: 3 },
  wizardCard: {
    background: "#fff",
    borderRadius: 18,
    padding: 24,
    border: "1px solid #E8E1C8",
    marginBottom: 16,
    minHeight: 260,
  },
  wizardQuestion: { fontSize: 22, fontWeight: 800, margin: "0 0 6px", color: "#233522" },
  wizardSub: { fontSize: 13.5, color: "#7A8574", marginBottom: 20 },
  bigIconGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
  bigIconBtn: {
    border: "2px solid",
    borderRadius: 16,
    padding: "20px 10px",
    background: "#fff",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 6,
  },
  bigIconLabel: { fontSize: 13, fontWeight: 700, color: "#233522" },
  chipRow: { display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 18 },
  chip: {
    border: "2px solid",
    borderRadius: 24,
    padding: "10px 18px",
    background: "#fff",
    fontSize: 14,
    fontWeight: 700,
    color: "#233522",
  },
  formInputBig: {
    width: "100%",
    padding: "16px 16px",
    borderRadius: 12,
    border: "1px solid #D8CFA9",
    fontSize: 17,
    marginBottom: 16,
  },
  priceInputBig: {
    width: "100%",
    padding: "18px 16px",
    borderRadius: 12,
    border: "1px solid #D8CFA9",
    fontSize: 28,
    fontWeight: 800,
    textAlign: "center",
    marginBottom: 18,
    color: "#2F4A2E",
  },
  photoUploadBox: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: 220,
    borderRadius: 14,
    border: "2px dashed #D8CFA9",
    cursor: "pointer",
    overflow: "hidden",
    background: "#FBF8F0",
  },
  photoPreview: { width: "100%", height: "100%", objectFit: "cover" },
  stepperBig: { display: "flex", alignItems: "center", justifyContent: "center", gap: 24, marginBottom: 8 },
  qtyBtnXl: {
    width: 56,
    height: 56,
    borderRadius: 16,
    border: "1px solid #D8CFA9",
    background: "#fff",
    fontSize: 26,
    fontWeight: 800,
    color: "#2F4A2E",
  },
  qtyNumXl: { fontSize: 32, fontWeight: 800, minWidth: 50, textAlign: "center" },
  reviewCard: {
    display: "flex",
    gap: 16,
    alignItems: "center",
    padding: 14,
    background: "#FBF8F0",
    borderRadius: 14,
    marginBottom: 14,
  },
  reviewPhoto: { width: 84, height: 84, borderRadius: 12, objectFit: "cover", flexShrink: 0 },
  toast: {
    position: "fixed",
    top: 16,
    left: "50%",
    transform: "translateX(-50%)",
    background: "#233522",
    color: "#F4E9C1",
    padding: "10px 20px",
    borderRadius: 30,
    fontSize: 13,
    fontWeight: 600,
    zIndex: 100,
    boxShadow: "0 6px 20px rgba(0,0,0,0.25)",
  },
};
