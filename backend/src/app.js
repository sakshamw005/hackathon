const express = require('express');
const cors = require('cors');
const logger = require('./utils/logger');
const onboardingRoutes = require('./routes/onboarding.routes');
const healthRoutes = require('./routes/health.routes');

const app = express();

app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

// API Routes
app.use('/api/onboarding', onboardingRoutes);
app.use('/api/health', healthRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  logger.error(`Unhandled internal server error: ${err.message}`, err);
  res.status(500).json({
    success: false,
    message: 'An internal server error occurred.',
    error: err.message
  });
});

module.exports = app;
