// 1. Fungsi ini jalan pertama kali pas link web app dibuka oleh pelanggan
function doGet() {
  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setTitle('Pesan Makan - Warung Nasi Goreng')
    // Baris wajib biar tampilan di HP nggak kekecilan (responsif)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// 2. Fungsi pembantu buat nyelipin file CSS (style.html) ke dalam index.html
function include(namaFile) {
  return HtmlService.createHtmlOutputFromFile(namaFile).getContent();
}

// 3. Fungsi utama buat ngecek ulang data & nyimpen pesanan ke Google Sheets
function simpanPesanan(data) {
  // --- PENGECEKAN ULANG (VALIDASI SERVER) ---
  // Cek nama pemesan nggak boleh kosong
  if (!data.nama || data.nama.trim() === '') {
    throw new Error('Nama pemesan wajib diisi ya!');
  }

  // Cek tanggal pesan nggak boleh kosong & nggak boleh tanggal kemarin (lampau)
  if (!data.tanggal) {
    throw new Error('Tanggal pesan wajib dipilih!');
  }
  const hariIni = new Date();
  hariIni.setHours(0, 0, 0, 0); // Reset jam jadi 00:00 biar adil pas dibandingin
  const tanggalInput = new Date(data.tanggal + 'T00:00:00');
  if (tanggalInput < hariIni) {
    throw new Error('Tanggal pesan tidak boleh tanggal yang sudah lewat!');
  }

  // Cek pilihan Takeaway/Dine In & Waktu Ambil
  if (!data.tipe || !data.waktuAmbil) {
    throw new Error('Tipe pesanan dan waktu ambil wajib dipilih!');
  }

  // Cek minimal pemesanan harus 1 porsi
  if (!data.totalPorsi || Number(data.totalPorsi) < 1) {
    throw new Error('Minimal pesan 1 porsi makanan atau minuman ya!');
  }

  // --- SIMPAN KE GOOGLE SHEETS ---
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('Pesanan');
  
  if (!sheet) {
    throw new Error('Tab bernama "Pesanan" tidak ditemukan di Google Sheets!');
  }

  // Masukin data ke baris paling bawah sesuai urutan kolom A sampai H
  sheet.appendRow([
    new Date(),           // Kolom A: Waktu otomatis saat klik pesan
    data.nama,            // Kolom B: Nama Pemesan
    data.tanggal,         // Kolom C: Tanggal Pesan
    data.tipe,            // Kolom D: Takeaway / Dine In
    data.waktuAmbil,      // Kolom E: Waktu Ambil
    data.detailPesanan,   // Kolom F: Daftar menu yang dipesan
    data.totalHarga,      // Kolom G: Total bayar
    data.catatan || '-'   // Kolom H: Catatan (kalau kosong diisi tanda -)
  ]);

  return 'Mantap! Pesananmu berhasil dicatat.';
}
