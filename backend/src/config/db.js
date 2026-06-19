const mongoose = require('mongoose');
const logger = require('../utils/logger');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    logger.error('Database connection failed: MONGODB_URI is not defined in environment variables.', new Error('Missing MONGODB_URI'));
    process.exit(1);
  }
  try {
    logger.info(`Connecting to MongoDB at ${uri.replace(/:([^@]+)@/, ':****@')}...`); // obfuscate password if present
    await mongoose.connect(uri);
    logger.info('MongoDB Connected successfully.');
  } catch (error) {
    logger.error('MongoDB connection error', error);
    process.exit(1);
  }
};

module.exports = connectDB;
