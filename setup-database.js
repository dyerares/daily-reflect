const mongoose = require('mongoose');
require('dotenv').config();

// Import models to ensure they are registered
const Todo = require('./models/Todo');
const Habit = require('./models/Habit');
const HabitLog = require('./models/HabitLog');
const DailyStats = require('./models/DailyStats');
const Reflection = require('./models/Reflection');

async function setupDatabase() {
  try {
    console.log('🔄 Mencoba koneksi ke MongoDB...');
    
    // Connect to MongoDB
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/daily-reflect');
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📊 Database: ${conn.connection.name}`);

    // Create indexes
    console.log('🔧 Creating indexes...');
    
    await Todo.createIndexes();
    console.log('✅ Todo indexes created');
    
    await Habit.createIndexes();
    console.log('✅ Habit indexes created');
    
    await HabitLog.createIndexes();
    console.log('✅ HabitLog indexes created');
    
    await DailyStats.createIndexes();
    console.log('✅ DailyStats indexes created');
    
    await Reflection.createIndexes();
    console.log('✅ Reflection indexes created');

    // Optionally insert sample data
    console.log('🌱 Creating sample data...');
    
    // Check if we have any habits
    const existingHabits = await Habit.countDocuments();
    if (existingHabits === 0) {
      const sampleHabits = [
        { name: 'Minum Air 8 Gelas', type: 'good', target_count: 8 },
        { name: 'Olahraga', type: 'good', target_count: 1 },
        { name: 'Baca Buku', type: 'good', target_count: 1 },
        { name: 'Begadang', type: 'bad', target_count: 1 },
        { name: 'Skip Sarapan', type: 'bad', target_count: 1 }
      ];
      
      await Habit.insertMany(sampleHabits);
      console.log('✅ Sample habits created');
    }

    // Check if we have any todos for today
    const today = new Date().toISOString().split('T')[0];
    const existingTodos = await Todo.countDocuments({ created_date: today });
    if (existingTodos === 0) {
      const sampleTodos = [
        { 
          title: 'Olahraga pagi 30 menit', 
          description: 'Jogging atau workout di rumah',
          created_date: today
        },
        { 
          title: 'Baca buku minimal 1 bab', 
          description: 'Lanjutkan buku yang sedang dibaca',
          created_date: today
        },
        { 
          title: 'Siapkan meal prep untuk besok', 
          description: 'Masak dan siapkan makanan sehat',
          created_date: today
        }
      ];
      
      await Todo.insertMany(sampleTodos);
      console.log('✅ Sample todos created for today');
    }

    console.log('🎉 Database setup completed successfully!');
    console.log('📱 You can now start the application with: npm start');
    console.log('🌐 Then visit: http://localhost:3010');

  } catch (error) {
    console.error('❌ Error setting up database:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Pastikan MongoDB Atlas cluster sudah running');
    console.log('2. Cek connection string di file .env');
    console.log('3. Pastikan IP address sudah di-whitelist di MongoDB Atlas');
    console.log('4. Cek username dan password MongoDB Atlas');
    console.log('5. Format connection string: mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority');
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
}

// Run setup
setupDatabase();
