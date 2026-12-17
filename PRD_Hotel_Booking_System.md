# Product Requirements Document (PRD)
## Website Booking Kamar Hotel

| | |
|---|---|
| **Nama Produk** | Hotel Booking System |
| **Versi Dokumen** | 1.0 |
| **Tanggal** | 19 Oktober 2026 |
| **Status** | Draft untuk Persetujuan |
| **Teknologi rencana awal** | Next.js (Full-stack), Prisma ORM, PostgreSQL, Tailwind CSS, NextAuth.js |

---

## 1. Latar Belakang & Masalah (Problem Statement)

Calon tamu hotel mengalami **kesulitan besar** dalam tiga hal berikut sebelum dan saat melakukan booking:

1. **Kesusahan melihat kamar yang masih tersedia.** Ketika ingin membooking hotel, calon tamu tidak bisa dengan mudah mengetahui kamar mana yang masih kosong pada tanggal yang mereka inginkan. Informasi ketersediaan kamar tidak transparan dan sering kali harus ditanyakan langsung ke petugas hotel.

2. **Tidak mengetahui menu/lauk apa saja yang disajikan pada saat jam makan.** Calon tamu tidak mendapat informasi mengenai jadwal jam makan (pagi, siang, malam) dan lauk/menu apa saja yang disediakan pada setiap waktu makan, sehingga mereka sulit memperkirakan layanan makanan yang akan mereka terima.

3. **Kesusahan mencari tahu fasilitas apa saja yang disediakan hotel.** Tanpa kehadiran atau tanpa menemukan petugas hotel, calon tamu sulit mengetahui fasilitas yang tersedia (kolam renang, gym, restoran, spa, dll.).

**Dampak dari masalah ini:**
- Calon tamu berpotensi memilih hotel kompetitor yang lebih transparan.
- Beban kerja petugas front office meningkat karena harus menjawab pertanyaan yang sama berulang-ulang.
- Proses booking menjadi lambat dan berisiko terjadi *double booking* karena informasi stok kamar tidak akurat.

---

## 2. Tujuan Produk (Goals)

| Kode | Tujuan | Indikator Keberhasilan |
|---|---|---|
| G1 | Tamu dapat melihat ketersediaan kamar secara **real-time** berdasarkan tanggal check-in/check-out | Tamu tidak perlu bertanya ke petugas untuk mengetahui kamar kosong |
| G2 | Tamu dapat melihat **jadwal jam makan dan menu/lauk** yang disajikan | Informasi makanan tersedia tanpa harus bertanya |
| G3 | Tamu dapat melihat seluruh **fasilitas hotel** beserta deskripsi | Informasi fasilitas dapat diakses mandiri kapan saja |
| G4 | Tamu dapat **membooking kamar** secara mandiri dan mendapatkan kode booking | Proses booking selesai < 3 menit tanpa interaksi petugas |
| G5 | Admin hotel dapat **mengelola seluruh data** (kamar, fasilitas, jadwal makan, booking) | Admin tidak perlu mengubah data melalui database langsung |

**Non-Goals (di luar cakupan versi ini):**
- Integrasi channel manager (OTA seperti Traveloka, Booking.com)
- Aplikasi mobile native
- Program loyalitas tamu

---

## 3. Pengguna & Persona

### 3.1 Pengguna Utama
| Peran | Deskripsi |
|---|---|
| **Tamu (Guest)** | Calon penyewa kamar hotel yang ingin melihat ketersediaan kamar, fasilitas, jadwal makan, dan melakukan booking secara mandiri |
| **Admin Hotel** | Petugas/staff hotel yang bertugas mengelola data kamar, fasilitas, jadwal & menu makan, serta memproses booking |

### 3.2 Persona — Tamu
> **Budi, 32 tahun** — pebisnis yang sering bepergian. Sebelum booking hotel, Budi ingin langsung melihat kamar mana yang kosong di tanggal meeting-nya, apakah hotel punya gym, dan menu sarapan apa yang tersedia. Budi tidak punya waktu menelepon front office dan sering booking di luar jam kerja petugas.

### 3.3 Persona — Admin
> **Sari, 28 tahun** — staff front office. Sari kelelahan menjawab pertanyaan yang sama berulang kali: "Kamar masih ada nggak?", "Sarapannya apa aja?", "Ada kolam renang nggak?". Sari butuh satu tempat untuk meng-update data kamar, menu makan harian, dan daftar fasilitas.

---

## 4. User Stories & Fitur (MVP)

### 4.1 MVP Tamu (Guest)

| ID | User Story | Prioritas | Kriteria Penerimaan (Acceptance Criteria) |
|---|---|---|---|
| US-01 | Sebagai tamu, saya ingin memilih tanggal check-in dan check-out agar sistem menampilkan kamar yang masih kosong pada rentang tanggal tersebut | Must Have | - Sistem menampilkan daftar tipe kamar beserta **jumlah kamar kosong** per tipe <br>- Hanya kamar yang benar-benar tersedia yang ditampilkan <br>- Kamar yang sedang dipesan orang lain pada rentang tanggal yang sama **tidak dihitung sebagai kosong** |
| US-02 | Sebagai tamu, saya ingin melihat detail kamar (foto, harga, kapasitas, fasilitas kamar) | Must Have | - Setiap tipe kamar menampilkan harga per malam, kapasitas tamu, dan fasilitas di dalam kamar |
| US-03 | Sebagai tamu, saya ingin melihat daftar fasilitas hotel beserta deskripsi dan foto | Must Have | - Halaman fasilitas menampilkan seluruh fasilitas yang dikelola admin <br>- Setiap fasilitas punya nama, kategori, deskripsi, dan gambar |
| US-04 | Sebagai tamu, saya ingin melihat jam makan (pagi/siang/malam) dan lauk/menu apa saja yang disajikan pada tiap waktu makan | Must Have | - Sistem menampilkan jadwal waktu makan (jam mulai–selesai) <br>- Sistem menampilkan menu/lauk per waktu makan berdasarkan tanggal yang dipilih <br>- Menu dapat berbeda setiap hari |
| US-05 | Sebagai tamu, saya ingin mengisi identitas, membayar, lalu menerima kode booking | Must Have | - Nama, email, nomor KTP, dan foto KTP wajib divalidasi <br>- Sistem memvalidasi ketersediaan ulang dan membuat transaksi Midtrans <br>- Booking belum terkonfirmasi sebelum notifikasi pembayaran tervalidasi <br>- Total harga dihitung otomatis: harga per malam × jumlah malam |
| US-06 | Sebagai tamu, saya ingin mengecek status booking saya menggunakan kode booking | Must Have | - Tamu dapat mencari booking berdasarkan kode booking <br>- Status pembayaran dan booking ditampilkan tanpa membocorkan data KTP |
| US-13 | Sebagai tamu, saya ingin membatalkan booking sebelum batas kebijakan | Must Have | - Pembatalan tersedia sampai 2 jam sebelum check-in <br>- Sistem menangani pembatalan/refund sesuai status pembayaran Midtrans <br>- Booking yang melewati batas tidak dapat dibatalkan dari website |

### 4.2 MVP Admin

| ID | User Story | Prioritas | Kriteria Penerimaan |
|---|---|---|---|
| US-07 | Sebagai admin, saya ingin login agar hanya pihak berwenang yang bisa mengelola data | Must Have | - Login dengan email + password <br>- Password di-hash (bcrypt) <br>- Halaman admin terproteksi middleware |
| US-08 | Sebagai admin, saya ingin CRUD tipe kamar dan kamar | Must Have | - Admin dapat tambah/ubah/hapus tipe kamar (nama, harga, kapasitas, deskripsi, foto) <br>- Admin dapat tambah/ubah status kamar individual (tersedia / terisi / maintenance) |
| US-09 | Sebagai admin, saya ingin CRUD fasilitas hotel | Must Have | - Admin dapat kelola daftar fasilitas lengkap dengan kategori, deskripsi, dan foto |
| US-10 | Sebagai admin, saya ingin CRUD jadwal makan dan menu/lauk per tanggal | Must Have | - Admin dapat atur jam makan (breakfast, lunch, dinner) <br>- Admin dapat input menu/lauk per jadwal dan per tanggal |
| US-11 | Sebagai admin, saya ingin mengelola booking (konfirmasi, batalkan, selesaikan) | Must Have | - Admin dapat mengubah status booking <br>- Pembatalan booking **mengembalikan ketersediaan kamar** secara otomatis |
| US-12 | Sebagai admin, saya ingin melihat ringkasan okupansi kamar | Should Have | - Dashboard menampilkan jumlah kamar terisi, kosong, dan booking hari ini |

### 4.3 Backlog (Pasca-MVP)

| Fitur | Prioritas |
|---|---|
| Notifikasi email/WhatsApp otomatis | Should Have |
| Ulasan & rating tamu | Could Have |
| Promo/diskon musiman | Could Have |
| Multi-bahasa (ID/EN) | Could Have |

---

## 5. Alur Pengguna (User Flow)

### 5.1 Flowchart Booking Kamar

```mermaid
flowchart TD
    A([Tamu membuka website]) --> B[Pilih tanggal check-in & check-out]
    B --> C[Sistem menampilkan tipe kamar beserta jumlah yang masih kosong]
    C --> D{Ada kamar kosong?}
    D -- Tidak --> E[Tampilkan info penuh + saran ubah tanggal/tipe] --> B
    D -- Ya --> F[Tamu pilih tipe kamar]
    F --> G[Tamu isi data tamu, nomor dan foto KTP]
    G --> H{Data valid & kamar masih tersedia?}
    H -- Tidak --> I[Tampilkan pesan error] --> G
    H -- Ya --> J[Sistem membuat booking menunggu pembayaran]
    J --> K[Midtrans memproses pembayaran]
    K --> L{Notifikasi pembayaran valid dan lunas?}
    L -- Tidak --> N[Booking tetap menunggu atau kedaluwarsa]
    L -- Ya --> O[Booking dikonfirmasi dan kode booking diterbitkan]
    O --> P[Tamu dapat membatalkan sampai 2 jam sebelum check-in]
    P --> M([Selesai])
```

### 5.2 Mekanisme Ketersediaan Kamar (Kunci Sistem)

Ketersediaan kamar **dihitung dinamis**, bukan berupa angka stok statis:

```
Kamar Kosong (tipe X, rentang tanggal A–B) =
      total kamar tipe X
    − jumlah booking tipe X berstatus pending/confirmed
      yang tanggalnya tumpang-tindih (overlap) dengan A–B

Kondisi overlap: booking.check_in < B  AND  booking.check_out > A
```

**Mengapa ini penting:** masalah utama yang diselesaikan produk ini adalah informasi kamar tersedia yang tidak akurat. Perhitungan dinamis memastikan tamu tidak pernah melihat kamar "kosong" padahal sudah dipesan orang lain.

---

## 6. Use Case Diagram

```mermaid
flowchart LR
    subgraph Fitur_Tamu
        UC1((UC-01 Lihat Ketersediaan Kamar))
        UC2((UC-02 Lihat Detail Kamar))
        UC3((UC-03 Lihat Fasilitas Hotel))
        UC4((UC-04 Lihat Jadwal & Menu Makan))
        UC5((UC-05 Booking Kamar))
        UC6((UC-06 Cek Status Booking))
    end
    subgraph Fitur_Admin
        UC7((UC-07 Login))
        UC8((UC-08 Kelola Kamar))
        UC9((UC-09 Kelola Fasilitas))
        UC10((UC-10 Kelola Jadwal & Menu Makan))
        UC11((UC-11 Kelola Booking))
        UC12((UC-12 Lihat Dashboard))
    end
    G([Tamu]) --> UC1 & UC2 & UC3 & UC4 & UC5 & UC6
    AD([Admin Hotel]) --> UC7
    UC7 --> UC8 & UC9 & UC10 & UC11 & UC12
```

**Skenario utama UC-05 (Booking Kamar):**

| # | Aktor (Tamu) | Sistem |
|---|---|---|
| 1 | Membuka halaman ketersediaan, memilih tanggal | Menampilkan kamar kosong per tipe |
| 3 | Memilih tipe kamar, mengisi nama/email/jumlah tamu | Memvalidasi data dan ketersediaan ulang |
| 5 | Mengonfirmasi booking | Menyimpan booking, menghitung total harga, menampilkan kode booking |

**Skenario alternatif:** kamar penuh → sistem menolak dan menyarankan tipe/tanggal lain; data tidak valid → sistem meminta perbaikan.

---

## 7. Arsitektur Sistem

### 7.1 Stack Teknologi

Tabel berikut mencatat implementasi yang sedang berjalan, bukan rancangan awal pada bagian 7.2 dan seterusnya. Sebagian endpoint dan struktur dalam dokumen ini masih berupa target dan belum tersedia di aplikasi.

| Lapisan | Teknologi | Kegunaan |
|---|---|---|
| Frontend | Next.js App Router + React + CSS global | Halaman publik dan panel admin |
| Backend | Next.js Route Handlers | API terpadu dalam satu codebase |
| Pola arsitektur | Route handlers + modul `src/lib` | Aturan bisnis dan akses data berada dalam handler dan helper |
| Database | SQLite melalui `node:sqlite` | Penyimpanan lokal pada satu host; Prisma belum dipakai runtime |
| Autentikasi | Cookie sesi bertanda tangan + bcrypt | Area admin terpisah; checkout tamu tanpa akun |
| Validasi | Zod | Validasi input API |
| State management | React Hooks | State UI |
| Deployment | Satu host Node dengan disk persisten | SQLite lokal tidak sesuai untuk deployment multi-instance/serverless |

### 7.2 Struktur Folder MVC

```
hotel-booking/
├── prisma/
│   └── schema.prisma              # MODEL (definisi data)
├── src/
│   ├── app/
│   │   ├── (guest)/               # VIEW — sisi tamu
│   │   │   ├── page.tsx                   # Beranda
│   │   │   ├── rooms/page.tsx             # Ketersediaan & detail kamar
│   │   │   ├── facilities/page.tsx        # Fasilitas hotel
│   │   │   ├── meals/page.tsx             # Jadwal & menu makan
│   │   │   └── booking/page.tsx           # Form booking
│   │   ├── (admin)/               # VIEW — panel admin
│   │   │   └── admin/
│   │   │       ├── rooms/…                # Kelola kamar
│   │   │       ├── facilities/…           # Kelola fasilitas
│   │   │       ├── meals/…                # Kelola jadwal & menu
│   │   │       └── bookings/…             # Kelola booking
│   │   └── api/                   # CONTROLLER (Route Handlers)
│   │       ├── availability/route.ts      # GET kamar kosong
│   │       ├── bookings/route.ts          # POST/GET booking
│   │       ├── facilities/route.ts        # GET fasilitas
│   │       ├── meals/route.ts             # GET jadwal + menu makan
│   │       └── admin/…                    # Endpoint khusus admin
│   ├── controllers/               # CONTROLLER layer
│   ├── services/                  # Business logic
│   │   ├── booking.service.ts
│   │   ├── availability.service.ts
│   │   └── meal.service.ts
│   ├── models/                    # Akses data (wrapper Prisma)
│   │   ├── booking.model.ts
│   │   ├── room.model.ts
│   │   └── meal.model.ts
│   ├── lib/
│   │   ├── prisma.ts
│   │   └── auth.ts
│   └── components/                # Komponen UI (View)
│       ├── RoomCard.tsx
│       ├── MealCard.tsx
│       └── BookingForm.tsx
└── middleware.ts                  # Proteksi route admin
```

**Alur request MVC:**
```
Browser → View (page.tsx) → API Route (Controller)
        → Service → Model (Prisma) → Database
        → Response JSON → Render ulang View
```

### 7.3 API Endpoint

| Method | Endpoint | Aktor | Fungsi |
|---|---|---|---|
| GET | `/api/availability?checkIn=&checkOut=` | Tamu | Kamar kosong per tipe (fitur inti) |
| GET | `/api/room-types/:id` | Tamu | Detail satu tipe kamar |
| GET | `/api/facilities` | Tamu | Daftar fasilitas hotel |
| GET | `/api/meals?date=` | Tamu | Jadwal makan + lauk per tanggal |
| POST | `/api/bookings` | Tamu | Buat booking baru |
| GET | `/api/bookings/:code` | Tamu | Cek status booking |
| POST | `/api/admin/room-types` | Admin | Tambah/ubah tipe kamar |
| PUT | `/api/admin/rooms/:id` | Admin | Ubah status kamar |
| POST/PUT/DELETE | `/api/admin/facilities` | Admin | Kelola fasilitas |
| POST/PUT/DELETE | `/api/admin/meals` | Admin | Kelola jadwal & menu |
| PUT | `/api/admin/bookings/:id` | Admin | Ubah status booking |

---

## 8. Class Diagram

```mermaid
classDiagram
    class User {
        +int id
        +string name
        +string email
        +string password
        +enum role  (guest|admin)
        +login()
        +logout()
    }
    class RoomType {
        +int id
        +string name
        +string description
        +decimal pricePerNight
        +int capacity
        +string imageUrl
    }
    class Room {
        +int id
        +int roomTypeId
        +string roomNumber
        +enum status  (available|occupied|maintenance)
        +isAvailable(start, end) boolean
    }
    class Facility {
        +int id
        +string name
        +string description
        +string category
        +string imageUrl
    }
    class MealSchedule {
        +int id
        +enum mealType  (breakfast|lunch|dinner)
        +time startTime
        +time endTime
    }
    class MealMenu {
        +int id
        +int mealScheduleId
        +date menuDate
        +string dishName
        +string category  (main|side|dessert|drink)
    }
    class Booking {
        +int id
        +string bookingCode
        +int roomTypeId
        +int userId
        +date checkIn
        +date checkOut
        +int totalGuests
        +decimal totalPrice
        +enum status  (pending|confirmed|cancelled|completed)
        +create()
        +cancel()
        +confirm()
    }

    User "1" --> "0..*" Booking : membuat
    RoomType "1" --> "0..*" Room : memiliki
    RoomType "1" --> "0..*" Booking : dipesan sebagai
    MealSchedule "1" --> "0..*" MealMenu : memiliki
```

---

## 9. Desain Database

### 9.1 ERD

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : "membuat"
    ROOM_TYPES ||--o{ ROOMS : "memiliki"
    ROOM_TYPES ||--o{ BOOKINGS : "dipesan"
    MEAL_SCHEDULES ||--o{ MEAL_MENUS : "punya menu"

    USERS {
        int id PK
        varchar name
        varchar email
        varchar password
        enum role "guest|admin"
    }
    ROOM_TYPES {
        int id PK
        varchar name
        text description
        decimal price_per_night
        int capacity
        varchar image_url
    }
    ROOMS {
        int id PK
        int room_type_id FK
        varchar room_number
        enum status "available|occupied|maintenance"
    }
    FACILITIES {
        int id PK
        varchar name
        text description
        varchar category
        varchar image_url
    }
    MEAL_SCHEDULES {
        int id PK
        enum meal_type "breakfast|lunch|dinner"
        time start_time
        time end_time
    }
    MEAL_MENUS {
        int id PK
        int meal_schedule_id FK
        date menu_date
        varchar dish_name
        varchar category "main|side|dessert|drink"
    }
    BOOKINGS {
        int id PK
        varchar booking_code
        int user_id FK
        int room_type_id FK
        date check_in
        date check_out
        int total_guests
        decimal total_price
        enum status "pending|confirmed|cancelled|completed"
        timestamp created_at
    }
```

### 9.2 Skema Prisma (Model)

```prisma
model User {
  id        Int       @id @default(autoincrement())
  name      String
  email     String    @unique
  password  String
  role      Role      @default(GUEST)
  bookings  Booking[]
}

enum Role { GUEST ADMIN }

model RoomType {
  id            Int       @id @default(autoincrement())
  name          String
  description   String?
  pricePerNight Decimal
  capacity      Int
  imageUrl      String?
  rooms         Room[]
  bookings      Booking[]
}

model Room {
  id         Int         @id @default(autoincrement())
  roomTypeId Int
  roomNumber String      @unique
  status     RoomStatus  @default(AVAILABLE)
  roomType   RoomType    @relation(fields: [roomTypeId], references: [id])
}

enum RoomStatus { AVAILABLE OCCUPIED MAINTENANCE }

model Facility {
  id          Int     @id @default(autoincrement())
  name        String
  description String?
  category    String
  imageUrl    String?
}

model MealSchedule {
  id        Int         @id @default(autoincrement())
  mealType  MealType
  startTime DateTime    @db.Time
  endTime   DateTime    @db.Time
  menus     MealMenu[]
}

enum MealType { BREAKFAST LUNCH DINNER }

model MealMenu {
  id             Int          @id @default(autoincrement())
  mealScheduleId Int
  menuDate       DateTime     @db.Date
  dishName       String
  category       String
  mealSchedule   MealSchedule @relation(fields: [mealScheduleId], references: [id])
}

model Booking {
  id          Int           @id @default(autoincrement())
  bookingCode String        @unique
  userId      Int
  roomTypeId  Int
  checkIn     DateTime      @db.Date
  checkOut    DateTime      @db.Date
  totalGuests Int
  totalPrice  Decimal
  status      BookingStatus @default(PENDING)
  createdAt   DateTime      @default(now())
  user        User          @relation(fields: [userId], references: [id])
  roomType    RoomType      @relation(fields: [roomTypeId], references: [id])

  @@index([roomTypeId, checkIn, checkOut])
}

enum BookingStatus { PENDING CONFIRMED CANCELLED COMPLETED }
```

---

## 10. Kebutuhan Non-Fungsional

### Privasi identitas tamu

- Sebelum mengirim booking, tamu diberi tahu bahwa nomor dan foto KTP dipakai untuk verifikasi identitas dan administrasi reservasi.
- Nomor dan foto KTP dienkripsi saat disimpan, tidak dikirim pada API cek booking atau daftar booking admin, dan hanya dapat dibuka melalui endpoint berautentikasi oleh admin untuk verifikasi yang diperlukan.
- Data KTP dijadwalkan dihapus 30 hari setelah check-out atau pembatalan. Sistem menghapusnya saat proses aplikasi berikutnya berjalan; deployment produksi harus menyediakan proses terjadwal agar penghapusan berlangsung tepat waktu.
- Akses dan masa simpan harus dijelaskan kepada tamu, dan penanganan data mengikuti kebijakan privasi hotel serta ketentuan pelindungan data yang berlaku.

Pembatalan tamu dapat diajukan sampai dua jam sebelum waktu check-in pukul 14.00 WITA. Refund mengikuti status transaksi dan metode pembayaran Midtrans; metode yang tidak mendukung refund otomatis perlu diselesaikan petugas hotel.

| Aspek | Kebutuhan |
|---|---|
| **Performa** | Halaman ketersediaan kamar termuat < 2 detik; query ketersediaan < 500 ms |
| **Ketersediaan** | Uptime 99,5%; informasi ketersediaan selalu konsisten dengan data booking |
| **Keamanan** | Password di-hash bcrypt; route admin terproteksi; validasi input dengan Zod; foto/nomor KTP dienkripsi; Midtrans diverifikasi melalui notifikasi bertanda tangan |
| **Kompatibilitas** | Responsif di mobile, tablet, dan desktop |
| **Skalabilitas** | Struktur modular (service layer) agar mudah menambah fitur pasca-MVP |
| **Bahasa** | Bahasa Indonesia (opsi multi-bahasa di backlog) |

---

## 11. Metrik Keberhasilan (Success Metrics)

| Metrik | Target 3 bulan pasca-launch |
|---|---|
| % booking selesai tanpa kontak petugas | > 70% |
| Pengurangan pertanyaan berulang ke front office | > 50% |
| Rasio pengunjung → booking (konversi) | > 5% |
| Waktu rata-rata menyelesaikan booking | < 3 menit |
| Tingkat kesalahan ketersediaan (kamar terlihat kosong padahal penuh) | 0% |

---

## 12. Risiko & Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Dua tamu booking kamar terakhir bersamaan | Double booking | Validasi ulang ketersediaan di transaction database saat simpan booking |
| Admin lupa update menu makan | Informasi makanan menyesatkan | Dashboard admin diberi pengingat; tampilkan tanggal update terakhir di halaman tamu |
| Data kamar tidak sinkron dengan kenyataan | Tamu kecewa | Admin wajib update status kamar harian; dashboard okupansi |
| Kenaikan trafik saat musim libur | Website lambat | Index database pada kolom booking (sudah ada di schema), caching halaman publik |

---

## 13. Roadmap Rilis

| Fase | Lingkup | Estimasi |
|---|---|---|
| **Fase 1 — MVP** | US-01 s.d. US-13 (ketersediaan kamar, fasilitas, jadwal makan, booking berbayar, pembatalan, panel admin dasar) | 6–8 minggu |
| **Fase 2** | Dashboard okupansi (US-12), notifikasi email/WhatsApp | 4 minggu |
| **Fase 3** | Ulasan tamu, promo, multi-bahasa, aplikasi mobile (PWA) | 4+ minggu |

---

## 14. Lampiran: Definisi Istilah

| Istilah | Definisi |
|---|---|
| **Ketersediaan kamar** | Jumlah kamar yang benar-benar dapat dipesan pada rentang tanggal tertentu, dihitung dinamis dari data booking |
| **Overlap tanggal** | Dua rentang tanggal saling tumpang-tindih; kondisi `check_in < tanggal_akhir AND check_out > tanggal_awal` |
| **Kode booking** | Kode unik yang dihasilkan sistem untuk identifikasi booking tamu |
| **MVP** | Minimum Viable Product — fitur paling inti agar produk layak diluncurkan |
| **MVC** | Model–View–Controller — pola pemisahan data, tampilan, dan logika permintaan |

---

## 15. Adendum — Kondisi Implementasi Terkini

**Tanggal pembaruan:** 17 Desember 2026  
**Versi dokumen:** 1.1  
**Status:** Revisi berdasarkan implementasi aplikasi pada repositori. Adendum ini menjadi acuan untuk bagian yang berbeda dari rancangan awal di atas. Fitur yang disebut tersedia di sini adalah fitur yang tampak pada kode saat pembaruan; konten hotel bawaan masih berupa data contoh.

### 15.1 Ringkasan Produk Saat Ini

Aplikasi KamarKu menyediakan satu situs publik dengan panel beranda, kamar, fasilitas, jam makan, dan tentang. Tamu dapat mencari ketersediaan berdasarkan tanggal dan jumlah tamu, membuat booking, memilih metode pembayaran QRIS atau transfer bank pada halaman pembayaran, melihat status booking, mengajukan pembatalan, dan meminta checkout lebih awal. Admin masuk melalui area terpisah dan mengelola data serta status booking.

### 15.2 Perubahan Alur Booking dan Pembayaran

1. Tamu memilih kamar, tanggal check-in/check-out, jumlah tamu, lalu memasukkan nama, nomor telepon, dan email.
2. Server memvalidasi tanggal, kapasitas kamar, serta ketersediaan ulang di dalam transaksi SQLite. Jumlah malam dikalikan harga kamar per malam untuk memperoleh total.
3. Booking dibuat dengan status booking `pending` dan status pembayaran `pending`, lalu tamu diarahkan ke halaman pembayaran.
4. Tamu memilih QRIS atau transfer bank. Halaman menampilkan detail pembayaran contoh dan batas pembayaran 30 menit.
5. Tombol “Saya sudah bayar” mengirim konfirmasi ke aplikasi dan mengubah status pembayaran. Mekanisme ini masih simulasi: tidak ada gateway yang terhubung, bukti transfer tidak diverifikasi oleh penyedia, dan tidak ada dana nyata yang diproses.
6. Booking kedaluwarsa jika belum dibayar sampai batas waktu. Booking yang sudah dibayar tetap menunggu konfirmasi admin sebelum status booking menjadi terkonfirmasi.
7. Kode booking dipakai untuk melihat status dan ringkasan reservasi. Endpoint publik tidak menyertakan data identitas sensitif.

**Kriteria penerimaan yang diperbarui:** pembayaran sungguhan dan konfirmasi otomatis dari penyedia pembayaran belum tersedia. Integrasi gateway dan verifikasi notifikasi server-side menjadi prasyarat sebelum menerima pembayaran nyata.

### 15.3 Perubahan Pembatalan dan Checkout Lebih Awal

- Tamu dapat mengajukan pembatalan melalui halaman hasil/status booking sesuai batas kebijakan yang ditampilkan kepada tamu. Pembatalan/refund perlu dibedakan berdasarkan status pembayaran; implementasi pembayaran sekarang belum memproses refund melalui penyedia.
- Tamu dapat meminta checkout lebih awal untuk booking yang memenuhi ketentuan sistem. Permintaan memiliki status dan dapat disetujui atau ditolak admin.
- Saat checkout lebih awal disetujui, sistem menyimpan tanggal checkout yang diperbarui serta nilai refund dan biaya yang dihitung untuk permintaan tersebut. Penyelesaian refund tetap merupakan tindak lanjut operasional; tidak ada gateway pembayaran yang mengirim dana secara otomatis.
- Admin dapat memproses keputusan checkout lebih awal, mengonfirmasi booking yang sudah dibayar, membatalkan booking, dan menyelesaikan booking yang telah melewati tanggal checkout.

### 15.4 Pencarian dan Ketersediaan Kamar

- Pencarian kamar menggunakan tanggal check-in/check-out dan jumlah tamu. Hasil menampilkan tipe kamar yang sesuai dan jumlah unit tersedia.
- Ketersediaan dihitung dari stok tipe kamar dikurangi booking berstatus `pending` atau `confirmed` yang bertumpang-tindih dengan rentang tanggal. Booking menunggu pembayaran ikut menahan stok sampai dibayar atau kedaluwarsa.
- Pembuatan booking memeriksa ulang ketersediaan dalam transaksi database untuk mengurangi risiko dua booking mengambil unit terakhir.
- Pencarian nama kamar tersedia pada antarmuka kamar. Detail harga, kapasitas, deskripsi, gambar, dan fasilitas kamar berasal dari data kamar.

### 15.5 Kemampuan Admin yang Tersedia

- Login admin memakai email dan hash password bcrypt dari environment serta cookie sesi HttpOnly bertanda tangan.
- Panel admin dapat melihat dan memproses booking, termasuk status pembayaran, pembatalan, konfirmasi, penyelesaian, dan permintaan checkout lebih awal.
- Admin dapat menambah dan mengelola tipe kamar beserta harga, kapasitas, stok, deskripsi, gambar, dan fasilitasnya.
- Admin dapat menambah serta mengubah fasilitas hotel, mengelola jam makan, dan mengelola menu per tanggal.
- Ringkasan okupansi yang direncanakan pada US-12 belum dinyatakan tersedia sebagai dashboard analitik tersendiri.

### 15.6 Data Identitas dan Privasi

Implementasi saat ini menyimpan nama, nomor telepon, dan email tamu untuk booking. Nomor dan foto KTP tidak menjadi bagian dari formulir booking aktif. Karena itu, persyaratan KTP, persetujuan pemrosesan KTP, enkripsi KTP, endpoint pembukaan KTP, dan penghapusan KTP pada rancangan awal belum merupakan alur yang dapat digunakan tamu. Persyaratan tersebut perlu dianggap sebagai rancangan lama sampai fitur itu dibangun dan ditinjau kembali.

### 15.7 Arsitektur dan Batasan Implementasi

- Runtime menggunakan Next.js App Router, Route Handlers, React, dan CSS aplikasi.
- Data aplikasi dibaca dan ditulis memakai SQLite melalui modul `node:sqlite`; transaksi dipakai saat booking dibuat. File database harus berada pada penyimpanan persisten dan aplikasi dijalankan pada satu host/proses Node.
- `prisma/schema.prisma` masih berupa rancangan skema dan tidak dipakai oleh route aplikasi sebagai database runtime.
- Validasi payload API menggunakan Zod. Autentikasi admin memakai helper sesi khusus; NextAuth.js dan middleware admin dari rancangan awal tidak digunakan.
- Tampilan publik, profil hotel, serta beberapa fasilitas/menu awal menggunakan konten contoh. Data operasional perlu diverifikasi dan diganti sebelum situs dipakai hotel sungguhan.
- Sistem saat ini tidak sesuai untuk deployment serverless atau multi-instance dengan file SQLite lokal. Migrasi ke database terkelola dan strategi migrasi skema diperlukan sebelum pola deployment tersebut.

### 15.8 Peta API yang Terimplementasi

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/availability?checkIn=&checkOut=` | Daftar kamar dan ketersediaan pada rentang tanggal |
| GET | `/api/facilities` | Daftar fasilitas |
| GET | `/api/meals?date=` | Jadwal dan menu untuk tanggal tertentu |
| POST | `/api/bookings` | Membuat booking menunggu pembayaran |
| GET | `/api/bookings/:code` | Ringkasan/status booking publik |
| POST | `/api/bookings/:code/pay` | Simulasi konfirmasi pembayaran |
| POST | `/api/bookings/:code/cancel` | Permintaan pembatalan booking |
| POST | `/api/bookings/:code/early-checkout` | Permintaan checkout lebih awal |
| GET/POST | `/api/admin/rooms` | Melihat dan menambah tipe kamar (admin) |
| GET/POST | `/api/admin/facilities` | Melihat dan mengelola fasilitas (admin) |
| GET/POST | `/api/admin/meals` | Melihat dan mengelola jadwal/menu (admin) |
| GET/PATCH | `/api/admin/bookings` | Melihat booking dan memperbarui status (admin) |
| POST | `/api/admin/bookings/:code/early-checkout` | Menyetujui atau menolak permintaan checkout awal |

Endpoint Midtrans dan endpoint detail tipe kamar pada tabel rancangan awal belum tersedia sebagai kemampuan aktif.

### 15.9 Backlog dan Prasyarat Peluncuran

1. Integrasikan gateway pembayaran sungguhan dan verifikasi callback/notifikasi di server.
2. Tentukan serta terapkan proses refund nyata untuk pembatalan dan checkout lebih awal.
3. Pastikan kebijakan pembatalan, batas pembayaran, jam check-in/check-out, dan aturan checkout lebih awal sesuai kebijakan hotel.
4. Putuskan apakah verifikasi KTP memang diperlukan; jika ya, implementasikan persetujuan, enkripsi, akses terbatas, retensi, dan penghapusan sesuai kebijakan privasi.
5. Siapkan database terkelola bila akan menggunakan deployment multi-instance/serverless; sediakan proses terjadwal untuk pekerjaan pemeliharaan yang memerlukan ketepatan waktu.
6. Ganti informasi hotel, alamat, kontak, foto, harga, menu, dan rekening/QRIS contoh dengan data resmi yang telah diverifikasi.
7. Tambahkan rate limiting, pencatatan operasional, dan pipeline CI sebelum peluncuran publik.

