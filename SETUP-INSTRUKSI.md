# SETUP INSTRUKSI - Daily Reflect Application (MongoDB)

## ✅ STATUS SAAT INI:
- ✅ Proyek telah dibuat dengan lengkap
- ✅ Dependencies telah terinstall (MongoDB + Mongoose)
- ✅ Server berjalan di http://localhost:3010
- ⚠️ Database perlu konfigurasi MongoDB Atlas

## 🔧 LANGKAH SETUP DATABASE MONGODB:

### 1. **Setup MongoDB Atlas (Recommended)**
   - Buka: https://cloud.mongodb.com/
   - Login atau buat akun baru
   - Buat cluster baru (Free tier M0)
   - Setup Database User (username & password)
   - Whitelist IP Address (0.0.0.0/0 untuk semua IP)
   - Get Connection String

### 2. **Update Connection String**
   Edit file `.env` dan ganti `MONGODB_URI`:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/daily-reflect?retryWrites=true&w=majority
   ```
   
   **Ganti:**
   - `username` dengan MongoDB Atlas username Anda
   - `password` dengan MongoDB Atlas password Anda  
   - `cluster` dengan nama cluster Anda

### 3. **Setup Database Schema & Sample Data**
   Jalankan di terminal/PowerShell:
   ```powershell
   node setup-database.js
   ```

### 4. **Restart Server**
   ```powershell
   npm start
   ```

## 🚀 AKSES APLIKASI:
Buka browser: **http://localhost:3010**

## 📋 FITUR YANG SUDAH BISA DIGUNAKAN:

### Tanpa Database (Mode Demo):
- ✅ Interface lengkap dengan sample data
- ✅ Tabs navigation (To-Do, Habits, Reflection, Statistics)  
- ✅ Responsive design untuk mobile & desktop
- ✅ Animasi dan progress indicators

### Dengan MongoDB:
- ✅ CRUD To-Do List harian
- ✅ Tracking kebiasaan baik & buruk dengan counter
- ✅ Perhitungan persentase otomatis
- ✅ Refleksi harian dengan mood rating
- ✅ Statistik mingguan & bulanan dengan charts
- ✅ Semua data tersimpan di MongoDB Atlas (Cloud)

## 🛠️ TROUBLESHOOTING:

### Jika MongoDB Tidak Konek:
1. **Cek Connection String**
   - Pastikan format benar
   - Cek username/password
   - Pastikan cluster name benar

2. **Cek Network Access di MongoDB Atlas**
   - Buka MongoDB Atlas Dashboard
   - Network Access > Add IP Address
   - Tambah 0.0.0.0/0 (allow all)

3. **Cek Database User**
   - Database Access > Add New Database User
   - Pastikan user punya read/write access

4. **Test Connection**
   ```powershell
   node setup-database.js
   ```

### Alternative: MongoDB Local
Jika ingin pakai MongoDB local:
```env
MONGODB_URI=mongodb://localhost:27017/daily-reflect
```

### Jika Server Error:
1. **Restart Server**
   ```powershell
   npm start
   ```

2. **Check Dependencies**
   ```powershell
   npm install
   ```

## 🆕 PERUBAHAN DARI MYSQL KE MONGODB:

### Keuntungan MongoDB:
- ✅ **Cloud-based**: Data tersimpan di MongoDB Atlas
- ✅ **No SQL Server needed**: Tidak perlu install Laragon
- ✅ **Scalable**: Mudah scale up
- ✅ **JSON-like**: Data structure lebih fleksibel
- ✅ **Global Access**: Bisa akses dari mana saja

### Struktur Data:
- **Collections**: todos, habits, habit_logs, daily_stats, reflections
- **Indexes**: Otomatis dibuat untuk performa optimal
- **Relationships**: Menggunakan ObjectId references

## 📱 CARA PENGGUNAAN:

1. **Tambah Kebiasaan**
   - Buka tab "Kebiasaan"
   - Klik "Tambah Kebiasaan"
   - Pilih tipe: Baik atau Buruk
   - Set target untuk kebiasaan baik

2. **Daily Tracking**
   - Tambah To-Do list harian
   - Centang tugas yang selesai
   - Update counter kebiasaan dengan tombol +/-

3. **Monitor Progress**
   - Lihat persentase real-time di dashboard
   - Cek statistik mingguan/bulanan

4. **Refleksi Harian**
   - Tulis catatan singkat
   - Set mood rating 1-10

## 🎯 FITUR UNGGULAN:

- **Real-time Statistics**: Persentase terupdate otomatis
- **Cloud Storage**: Data aman di MongoDB Atlas
- **Visual Progress**: Progress bars dan circular indicators
- **Responsive Design**: Mobile-friendly interface
- **Advanced Analytics**: Aggregation pipeline untuk statistik
- **Automatic Indexing**: Performa query optimal

---

**🎉 Aplikasi Daily Reflect dengan MongoDB siap digunakan!**

Jika ada masalah, cek file README.md untuk dokumentasi lengkap.
