const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

router.get('/', (req, res) => {
  const dbStatus = mongoose.connection.readyState;
  let dbState = 'UNKNOWN';

  switch (dbStatus) {
    case 0:
      dbState = 'DISCONNECTED';
      break;
    case 1:
      dbState = 'CONNECTED';
      break;
    case 2:
      dbState = 'CONNECTING';
      break;
    case 3:
      dbState = 'DISCONNECTING';
      break;
  }

  res.status(200).json({
    status: 'UP',
    timestamp: new Date().toISOString(),
    database: {
      status: dbState,
      readyState: dbStatus
    },
    uptime: process.uptime()
  });
});

module.exports = router;
