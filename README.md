# Daily Reflect - Habit Tracking Application

Daily Reflect adalah aplikasi web untuk tracking kebiasaan harian, manajemen to-do list, dan refleksi pribadi. Aplikasi ini membantu Anda membangun kebiasaan baik, menghindari kebiasaan buruk, dan melacak progress harian Anda.

## Fitur Utama

### 1. 📝 To-Do List Harian
- Tambahkan daftar kegiatan harian
- Tandai tugas yang sudah selesai
- Tracking progress harian dengan persentase completion

### 2. 📊 Tracking Kebiasaan Baik & Buruk
- **Kebiasaan Baik**: Olahraga, baca buku, minum air 8 gelas, dll.
- **Kebiasaan Buruk**: Begadang, skip sarapan, terlalu lama scroll HP, dll.
- Set target untuk kebiasaan baik
- Counter untuk tracking frekuensi

### 3. 📈 Persentase Harian
- Otomatis menghitung persentase keberhasilan:
  - ✅ Persentase habit baik yang berhasil dilakukan
  - ❌ Persentase habit kurang baik yang dilakukan
- Rating harian: *"Hari ini 75% sehat, 25% kebiasaan kurang baik"*

### 4. 📊 Statistik Mingguan & Bulanan
- Grafik batang/lingkaran untuk melihat trend
- Analisis progress: *"Minggu ini kebiasaan baik meningkat 10%"*
- Identifikasi hari tersibuk: *"Selasa"*
- Notifikasi motivasi: *"Keren! 3 hari berturut-turut tanpa begadang"*

### 5. 📖 Refleksi Harian Singkat (Opsional)
- Tulis catatan singkat 1-2 kalimat tentang perasaan atau insight hari itu
- Review untuk self-improvement

## Teknologi

- **Backend**: Node.js dengan Express framework
- **Database**: MongoDB dengan Mongoose ODM
- **Frontend**: HTML, CSS, JavaScript (Vanilla)
- **Charts**: Chart.js untuk visualisasi data
- **Cloud**: MongoDB Atlas untuk database hosting

## Setup dan Instalasi

### Prerequisites
- Node.js (v14 atau lebih baru)
- MongoDB Atlas account (atau MongoDB local)
- Git

### Instalasi

1. **Clone repository**
   ```bash
   git clone <repository-url>
   cd daily-reflect
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Konfigurasi Database**
   - Buat MongoDB Atlas cluster (gratis)
   - Dapatkan connection string
   - Update file `.env` dengan connection string Anda

4. **Setup Database**
   ```bash
   node setup-database.js
   ```

5. **Jalankan Aplikasi**
   ```bash
   npm start
   ```
   
   Atau untuk development dengan auto-reload:
   ```bash
   npm run dev
   ```

6. **Akses Aplikasi**
   Buka browser dan kunjungi: `http://localhost:3010`

## Konfigurasi

File `.env` berisi konfigurasi aplikasi:

```env
# MongoDB Configuration
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/daily-reflect?retryWrites=true&w=majority

# Server Configuration
PORT=3010
NODE_ENV=development
```

## Struktur Database

### Tabel `todos`
- Menyimpan daftar tugas harian
- Tracking completion status

### Tabel `habits`
- Master data kebiasaan (baik/buruk)
- Target count untuk kebiasaan baik

### Tabel `habit_logs`
- Log harian untuk setiap kebiasaan
- Counter dan notes

### Tabel `daily_stats`
- Statistik harian otomatis
- Persentase dan skor keseluruhan

### Tabel `reflections`
- Catatan refleksi harian
- Mood rating (1-10)

## API Endpoints

### Todos
- `GET /api/todos` - Get todos hari ini
- `POST /api/todos` - Tambah todo baru
- `PUT /api/todos/:id` - Update status todo
- `DELETE /api/todos/:id` - Hapus todo

### Habits
- `GET /api/habits` - Get semua habits
- `GET /api/habits/today` - Get habits dengan data hari ini
- `POST /api/habits` - Tambah habit baru
- `POST /api/habits/:id/log` - Log habit untuk hari ini
- `DELETE /api/habits/:id` - Hapus habit

### Reflections
- `GET /api/reflections/today` - Get refleksi hari ini
- `POST /api/reflections` - Simpan/update refleksi
- `GET /api/reflections` - Get semua refleksi

### Statistics
- `GET /api/statistics/today` - Statistik hari ini
- `GET /api/statistics/weekly` - Statistik mingguan
- `GET /api/statistics/monthly` - Statistik bulanan

## Penggunaan

1. **Tambah Kebiasaan**: Buat daftar kebiasaan baik dan buruk yang ingin di-track
2. **Daily Tracking**: Setiap hari, log kebiasaan dan tambah to-do list
3. **Monitor Progress**: Lihat persentase harian dan statistik trend
4. **Refleksi**: Tulis catatan singkat tentang hari Anda
5. **Analisis**: Review statistik mingguan/bulanan untuk improvement

## Scripts

- `npm start` - Jalankan aplikasi di production mode
- `npm run dev` - Jalankan aplikasi di development mode dengan nodemon
- `node setup-database.js` - Setup database dan tabel

## Contributing

1. Fork repository
2. Buat feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push ke branch (`git push origin feature/AmazingFeature`)
5. Buat Pull Request

## License

Distributed under the ISC License.

## Support

Jika ada pertanyaan atau masalah, silakan buat issue di repository ini.
