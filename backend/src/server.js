require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 5000;

async function startServer() {
  // Connect to Database
  await connectDB();
  
  // Start express server
  app.listen(PORT, () => {
    logger.info(`Integrtr API Server successfully running on port ${PORT}`);
  });
}

startServer();
