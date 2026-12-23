# Nontuy

Jalankan dari D:\Nontuy dengan Node 22. Setelah npm ci, isi .env.local dan gunakan npm run dev. Produksi lokal memakai npm run build kemudian npm run start -- -H 127.0.0.1 -p 3010.

## Akun

Gunakan DATABASE_URL dari pooler PostgreSQL Supabase. Encode karakter khusus pada bagian password. Jangan pakai prefix NEXT_PUBLIC untuk URL database. Sertifikat supabase-ca.crt digunakan untuk verifikasi TLS. Tabel sudah disiapkan pada proyek Nontuy. Untuk proyek kosong gunakan supabase.sql sekali.

Registrasi dan login menggunakan tabel public."user" tanpa Supabase Auth. Username dan email disimpan dalam huruf kecil. Email tidak diverifikasi. Password disimpan sebagai hash Argon2id. Sesi memakai cookie HttpOnly tujuh hari dan hash token di nontuy_session. Koleksi tamu terpisah. Saat deploy gunakan HTTPS, COOKIE_SECURE=true, dan pembatasan percobaan login bersama jika memakai banyak instance. NONTUY_TEST=memory hanya untuk pengujian sementara lewat node work/test.mjs setelah build.

## Film

INDOCAST_API_KEY digunakan server untuk trending, details dan play. Halaman /film/[id] mengikuti katalog trending yang di-cache lima menit. Penyedia dapat mengembalikan metadata dan episode kosong. Video membutuhkan URL HTTPS yang dapat diputar browser. Jika katalog gagal, aplikasi menampilkan contoh Blender Studio.
