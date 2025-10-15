// MongoDB initialization script for production

// Create application user
db = db.getSiblingDB('nerdhive');

db.createUser({
  user: process.env.MONGO_APP_USER || 'nerdhive_user',
  pwd: process.env.MONGO_APP_PASSWORD || 'change_this_password',
  roles: [
    {
      role: 'readWrite',
      db: 'nerdhive'
    }
  ]
});

print('MongoDB initialization completed');
