const axios = require('axios');
const logger = require('../../utils/logger');

const HEADER = '[Team Cyberonites]';

/**
 * Validates if a webhook URL is a valid URL and not a mockup placeholder
 * @param {string} url 
 * @returns {boolean}
 */
const isValidWebhook = (url) => {
  if (!url) return false;
  if (url.includes('/services/mock/')) return false;
  return url.startsWith('http://') || url.startsWith('https://');
};

/**
 * Sends a message to a Slack webhook
 * @param {string} webhookUrl 
 * @param {string} text 
 * @returns {Promise<boolean>}
 */
async function sendSlackMessage(webhookUrl, text) {
  if (!isValidWebhook(webhookUrl)) {
    logger.info(`[MOCKED SLACK] Webhook URL is empty or mock. Message logged below:`);
    console.log(`\n================= MOCK SLACK MESSAGE =================\n${text}\n======================================================\n`);
    return true;
  }

  try {
    const res = await axios.post(webhookUrl, { text });
    return res.status === 200 || res.status === 201;
  } catch (error) {
    logger.error('Slack webhook sending failed', error);
    throw new Error(`Slack post failed: ${error.response?.data || error.message}`);
  }
}

/**
 * Send Team Welcome Slack Message
 */
async function sendTeamNotification(employeeName, department) {
  const text = `${HEADER}\nWelcome ${employeeName} to the ${department} Team.`;
  logger.info(`Sending Team Slack notification for ${employeeName}`);
  return sendSlackMessage(process.env.TEAM_SLACK_WEBHOOK_URL, text);
}

/**
 * Send HR Success Slack Message
 */
async function sendHRNotification(employeeName, deepLink) {
  const text = `${HEADER}\nEmployee onboarded successfully.\n\nName: ${employeeName}\n\nSuccessFactors Record:\n${deepLink}`;
  logger.info(`Sending HR Slack notification for ${employeeName}`);
  return sendSlackMessage(process.env.HR_SLACK_WEBHOOK_URL, text);
}

module.exports = {
  sendTeamNotification,
  sendHRNotification
};
