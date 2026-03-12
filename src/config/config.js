require('dotenv').config();

const config = {
  env: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 3000,

  // MongoDB configuration
  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/your-database-name'
  },

  // CORS configuration
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true
  },

  // API configuration
  api: {
    prefix: '/api',
    version: 'v1'
  },

  // Base URL for sitemap generation
  baseUrl: process.env.BASE_URL || 'http://localhost:3000'
};

module.exports = config;
