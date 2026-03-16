// Script to clear and reseed facilities and doctors
const mongoose = require('mongoose');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/hqms';

async function clearAndReseed() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('MongoDB Connected');

        // Clear old data
        console.log('🗑️  Clearing old facilities...');
        await mongoose.connection.db.collection('facilities').deleteMany({});
        console.log('✅ Facilities cleared');

        console.log('🗑️  Clearing old doctors...');
        await mongoose.connection.db.collection('doctors').deleteMany({});
        console.log('✅ Doctors cleared');

        console.log('\n✅ Database cleared successfully!');
        console.log('👉 Now restart the backend server to reseed with new data.');
        console.log('   Run: npm run dev');

        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

clearAndReseed();
