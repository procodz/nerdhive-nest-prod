import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/nerdhive',
  options: {
    // Connection pool settings
    maxPoolSize: 10,
    minPoolSize: 2,

    // Timeout settings - Increased for slower connections
    serverSelectionTimeoutMS: 30000, // 30 seconds (was 5 seconds)
    socketTimeoutMS: 45000,
    connectTimeoutMS: 30000, // Add connection timeout

    // Retry settings
    retryWrites: true,
    retryReads: true,

    // Application name for monitoring
    appName: 'NerdHive',

    // Additional options for Atlas
    useNewUrlParser: true,
    useUnifiedTopology: true,
  },
}));
