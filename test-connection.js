const mongoose = require('mongoose');
require('dotenv').config();

const connectionString = process.env.MONGODB_URI;

console.log('Testing MongoDB Connection...');
console.log('Connection String (masked):', connectionString.replace(/:[^:@]+@/, ':****@'));
console.log('');

async function testConnection() {
  try {
    console.log('Attempting to connect...');
    await mongoose.connect(connectionString, {
      serverSelectionTimeoutMS: 10000,
    });
    
    console.log('✅ SUCCESS! Connected to MongoDB Atlas');
    console.log('Database:', mongoose.connection.db.databaseName);
    console.log('Host:', mongoose.connection.host);
    
    // List collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('\nCollections found:', collections.map(c => c.name).join(', ') || 'None');
    
    await mongoose.connection.close();
    console.log('\n✅ Connection test completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ FAILED! Could not connect to MongoDB');
    console.error('Error:', error.message);
    console.error('\nPossible causes:');
    console.error('1. IP not whitelisted in MongoDB Atlas');
    console.error('2. Incorrect username/password');
    console.error('3. Network/firewall issues');
    console.error('4. Cluster is paused or deleted');
    console.error('\nFull error:', error);
    process.exit(1);
  }
}

testConnection();
