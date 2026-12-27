# Japanese Learning — versi terpisah

## Cara menjalankan
1. Ekstrak folder ini.
2. Buka `index.html` melalui Live Server atau hosting statis.
3. Pastikan koneksi internet tersedia karena Supabase JS dimuat dari CDN.
4. File `ikan.css` di paket ini adalah CSS fallback karena file CSS asli tidak ada di unggahan sumber. Jika masih punya `ikan.css` asli, ganti file fallback ini dengan CSS asli agar tampilan persis seperti sebelumnya.

## Pembagian file
- `index.html`: struktur halaman.
- `ikan.css`: stylesheet fallback.
- `js/01-core.js`: konfigurasi Supabase, state, autentikasi, pemuatan data, navigasi.
- `js/02-pages.js`: seluruh template halaman.
- `js/03-events.js`: event handler.
- `js/04-database-actions.js`: operasi database, progress, streak, review, favorit, kuis.
- `js/05-forms-import.js`: formulir admin, flashcard, dan CSV import.
- `js/06-startup.js`: pemulihan sesi dan listener autentikasi.

## Catatan penting
- File JavaScript sengaja menggunakan classic scripts yang dimuat berurutan, bukan ES modules, agar state dan fungsi global lama tetap kompatibel tanpa mengubah alur aplikasi.
- Nama tabel/kolom Supabase dan logika aplikasi dipertahankan dari sumber.
- Gunakan Supabase publishable/anon key di frontend; jangan pernah memasukkan service-role key ke kode browser.


PEMISAHAN FITUR FLASHCARD
- js/07-flashcards-pages.js: halaman folder, daftar kartu, Review Flash, dan filter kartu review.
- js/08-flashcards-actions.js: penilaian Ingat/Ulangi, penyimpanan riwayat, dan perubahan jadwal.
- js/09-flashcards-forms.js: form folder/kartu dan import CSV.
- js/10-flashcards-events.js: event tombol Flashcard dan Review Flash.
- js/11-flashcards-settings.js: target review harian dan penghitung lokal.
File inti tetap menyediakan state bersama dan pemuatan data untuk modul Flashcard.
