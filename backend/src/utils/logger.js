const fs = require('fs');
const path = require('path');

const logDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}
const logFile = path.join(logDir, 'onboarding.log');

function log({ requestId, employeeEmail, step, status, message, error }) {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    requestId: requestId || 'N/A',
    employeeEmail: employeeEmail || 'N/A',
    step: step || 'SYSTEM',
    status: status || 'INFO',
    message: message || '',
    error: error ? (error.stack || error.message || String(error)) : undefined
  };

  const logString = JSON.stringify(logEntry);
  
  // Console logging
  if (status === 'FAILED' || error) {
    console.error(`[${timestamp}] [${step}] [${status}] [Req: ${requestId}] ${message}`, error || '');
  } else {
    console.log(`[${timestamp}] [${step}] [${status}] [Req: ${requestId}] ${message}`);
  }

  // File logging
  fs.appendFile(logFile, logString + '\n', (err) => {
    if (err) console.error('Failed to write to log file:', err.message);
  });
}

module.exports = {
  info: (msg, meta = {}) => log({ status: 'SUCCESS', message: msg, ...meta }),
  error: (msg, err, meta = {}) => log({ status: 'FAILED', message: msg, error: err, ...meta }),
  step: (step, status, msg, meta = {}) => log({ step, status, message: msg, ...meta }),
  log
};
