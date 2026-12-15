// ===== 1. Menu hamburger (semua halaman) =====
const hamburger = document.getElementById("hamburger");
const menu = document.getElementById("menu");

if (hamburger && menu) {
  hamburger.addEventListener("click", function () {
    menu.classList.toggle("tampil");
  });
}

// ===== 2. Tombol "Ke Atas" saat scroll > 300px =====
const btnKeAtas = document.getElementById("btnKeAtas") || document.getElementById("keAtas");

if (btnKeAtas) {
  window.addEventListener("scroll", function () {
    if (window.scrollY > 300) {
      btnKeAtas.style.display = "block";
    } else {
      btnKeAtas.style.display = "none";
    }
  });

  btnKeAtas.addEventListener("click", function () {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });
}

// ===== 3. Fungsi format Rupiah =====
function formatRupiah(angka) {
  return "Rp" + Number(angka).toLocaleString("id-ID");
}

// ===== 4. Hitung total & ongkir otomatis + validasi + WA (halaman pesan.html) =====
const formPesan = document.getElementById("formPesan");

if (formPesan) {
  const pilihProduk = document.getElementById("produk") || document.getElementById("kue");
  const jumlah = document.getElementById("jumlah");
  const total = document.getElementById("total");
  const rincian = document.getElementById("rincianBiaya") || document.getElementById("rincian");

  function hitungRincian() {
    const hargaSatuan = pilihProduk ? parseInt(pilihProduk.value, 10) || 0 : 0;
    const qty = jumlah ? parseInt(jumlah.value, 10) || 0 : 0;
    const subtotal = hargaSatuan * qty;
    const ongkir = subtotal > 0 && subtotal < 100000 ? 10000 : 0;
    const totalBayar = subtotal + ongkir;

    if (rincian) {
      rincian.innerHTML =
        "Subtotal: " + formatRupiah(subtotal) + "<br>" +
        "Ongkir: " + (subtotal >= 100000 ? "Gratis (Rp0)" : formatRupiah(ongkir));
    }

    if (total) {
      total.textContent = formatRupiah(totalBayar);
    }

    return {
      hargaSatuan,
      qty,
      subtotal,
      ongkir,
      totalBayar
    };
  }

  if (pilihProduk) {
    pilihProduk.addEventListener("change", hitungRincian);
  }
  if (jumlah) {
    jumlah.addEventListener("input", hitungRincian);
  }

  hitungRincian();

  formPesan.addEventListener("submit", function (event) {
    event.preventDefault();

    const nama = document.getElementById("nama").value.trim();
    const emailEl = document.getElementById("email");
    const email = emailEl ? emailEl.value.trim() : "-";
    const wa = document.getElementById("wa").value.trim();
    const alamatEl = document.getElementById("alamat");
    const alamat = alamatEl ? alamatEl.value.trim() : "-";
    const tanggalVal = document.getElementById("tanggal").value;
    const catatanEl = document.getElementById("catatan");
    const catatan = catatanEl ? catatanEl.value.trim() || "-" : "-";
    const pembayaranEl = document.querySelector('input[name="pembayaran"]:checked');
    const pembayaran = pembayaranEl ? pembayaranEl.value : "-";
    const error = document.getElementById("pesanError");

    if (nama.length < 3) {
      error.textContent = "Nama minimal 3 huruf.";
      return;
    }

    if (!/^08[0-9]{8,11}$/.test(wa)) {
      error.textContent = "Nomor WhatsApp harus diawali 08 dan berisi 10-13 angka.";
      return;
    }

    if (!tanggalVal) {
      error.textContent = "Silakan pilih tanggal antar.";
      return;
    }

    const hariIni = new Date();
    hariIni.setHours(0, 0, 0, 0);

    const besok = new Date(hariIni);
    besok.setDate(hariIni.getDate() + 1);

    const tanggalDipilih = new Date(tanggalVal + "T00:00:00");

    if (tanggalDipilih < besok) {
      error.textContent = "Tanggal antar minimal besok.";
      return;
    }

    error.textContent = "";

    const infoBiaya = hitungRincian();
    const namaMenu = pilihProduk
      ? (pilihProduk.options[pilihProduk.selectedIndex].dataset.nama ||
         pilihProduk.options[pilihProduk.selectedIndex].text.split("-")[0].trim())
      : "Pesanan";

    const nomorWA = "6285822939497";
    const teksWA =
      "Halo *Kedai Soto Banjar Acil Imah*, saya ingin memesan:\n\n" +
      "*Data Pemesan*\n" +
      "- Nama: " + nama + "\n" +
      "- No. WA: " + wa + "\n" +
      "- Email: " + email + "\n" +
      "- Alamat: " + alamat + "\n\n" +
      "*Detail Pesanan*\n" +
      "- Menu: " + namaMenu + " (" + formatRupiah(infoBiaya.hargaSatuan) + ")\n" +
      "- Jumlah: " + infoBiaya.qty + "\n" +
      "- Subtotal: " + formatRupiah(infoBiaya.subtotal) + "\n" +
      "- Ongkir: " + (infoBiaya.ongkir === 0 ? "Gratis (Rp0)" : formatRupiah(infoBiaya.ongkir)) + "\n" +
      "- Total Bayar: *" + formatRupiah(infoBiaya.totalBayar) + "*\n" +
      "- Tanggal Antar: " + tanggalVal + "\n" +
      "- Pembayaran: " + pembayaran + "\n" +
      "- Catatan: " + catatan;

    const urlWA = "https://wa.me/" + nomorWA + "?text=" + encodeURIComponent(teksWA);
    const ringkasan = document.getElementById("ringkasan");

    if (ringkasan) {
      ringkasan.innerHTML =
        "<h3>Terima kasih, " + nama + "!</h3>" +
        "<p>Pesanan: " + infoBiaya.qty + " x " + namaMenu + "</p>" +
        "<p>Tanggal Antar: " + tanggalVal + "</p>" +
        "<p>Total bayar: <strong>" + formatRupiah(infoBiaya.totalBayar) + "</strong></p>" +
        "<p>Konfirmasi akan dikirim ke WhatsApp " + wa + ".</p>" +
        '<a href="' + urlWA + '" target="_blank" rel="noopener noreferrer" class="tombol-kirim" style="display: inline-block; margin-top: 10px; text-decoration: none;">Kirim ke WhatsApp</a>';
      ringkasan.style.display = "block";
    }
  });

  formPesan.addEventListener("reset", function () {
    setTimeout(function () {
      const error = document.getElementById("pesanError");
      const ringkasan = document.getElementById("ringkasan");
      if (error) error.textContent = "";
      if (ringkasan) ringkasan.style.display = "none";
      hitungRincian();
    }, 10);
  });
}

// ===== 5. Fitur tambahan: Pencarian menu di tabel (produk.html) =====
const inputCariMenu = document.getElementById("cariMenu");
const tabelProduk = document.querySelector(".tabel-produk tbody");

if (inputCariMenu && tabelProduk) {
  inputCariMenu.addEventListener("input", function () {
    const kataKunci = inputCariMenu.value.toLowerCase().trim();
    const barisMenu = tabelProduk.querySelectorAll("tr");

    barisMenu.forEach(function (baris) {
      const teksBaris = baris.textContent.toLowerCase();
      baris.style.display = teksBaris.includes(kataKunci) ? "" : "none";
    });
  });
}

// ===== 6. Fitur tambahan: Konfirmasi kritik & saran ke WhatsApp (kontak.html) =====
const formKritikSaran = document.getElementById("formKritikSaran");

if (formKritikSaran) {
  const kotakKonfirmasi = document.getElementById("kotakKonfirmasi");
  const judulKonfirmasi = document.getElementById("judulKonfirmasi");
  const detailKonfirmasi = document.getElementById("detailKonfirmasi");
  const linkWA = document.getElementById("linkWA");

  formKritikSaran.addEventListener("submit", function (event) {
    event.preventDefault();

    const nomorWA = "6285822939497";
    const nama = document.getElementById("nama").value.trim();
    const email = document.getElementById("email").value.trim();
    const kategori = document.getElementById("kategori").value;
    const penilaianEl = document.querySelector('input[name="penilaian"]:checked');
    const penilaian = penilaianEl ? penilaianEl.value : "-";
    const saran = document.getElementById("saran").value.trim();

    if (judulKonfirmasi) {
      judulKonfirmasi.textContent = "Terima kasih, " + nama.toUpperCase() + "!";
    }
    if (detailKonfirmasi) {
      detailKonfirmasi.textContent =
        "Kritik dan saranmu sudah kami catat (kategori: " +
        kategori +
        ", penilaian " +
        penilaian +
        "/5). Klik tombol di bawah untuk mengirimkannya ke WhatsApp kedai.";
    }

    const pesan =
      "Halo *Kedai Soto Banjar Acil Imah*, saya ingin menyampaikan kritik & saran:\n\n" +
      "- Nama: " + nama + "\n" +
      "- Email: " + email + "\n" +
      "- Kategori: " + kategori + "\n" +
      "- Penilaian: " + penilaian + "/5\n" +
      "- Saran: " + saran;

    if (linkWA) {
      linkWA.href = "https://wa.me/" + nomorWA + "?text=" + encodeURIComponent(pesan);
    }
    if (kotakKonfirmasi) {
      kotakKonfirmasi.style.display = "block";
    }
  });

  formKritikSaran.addEventListener("reset", function () {
    if (kotakKonfirmasi) {
      kotakKonfirmasi.style.display = "none";
    }
  });
}