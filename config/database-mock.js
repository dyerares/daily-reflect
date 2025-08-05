// Mock database untuk testing deployment
const connectDB = async () => {
  console.log('Using mock database - no real MongoDB connection');
  // Simulasi koneksi berhasil tanpa database
  return Promise.resolve();
};

module.exports = connectDB;
