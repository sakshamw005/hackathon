const OnboardingRequest = require('../models/onboardingRequest.model');
const sfService = require('./successFactors/sf.service');
const slackService = require('./slack/slack.service');
const logger = require('../utils/logger');

/**
 * Runs the onboarding workflow sequentially, checking the state at each step.
 * Supports partial workflow recovery and retry.
 * @param {string} requestId - The request ID of the onboarding process
 * @returns {Promise<Object>} The updated onboarding request document
 */
async function runOnboardingWorkflow(requestId) {
  let request = await OnboardingRequest.findOne({ requestId });
  if (!request) {
    throw new Error(`Onboarding request not found: ${requestId}`);
  }

  const meta = { requestId: request.requestId, employeeEmail: request.employeeEmail };
  logger.step('WORKFLOW', 'INITIATE', `Starting workflow processing. Current state: SF=${request.sfWriteStatus}, TeamSlack=${request.teamSlackStatus}, HRSlack=${request.hrSlackStatus}`, meta);

  // STEP 1: SuccessFactors Employee Creation
  if (request.sfWriteStatus !== 'success') {
    logger.step('SUCCESSFACTORS', 'PENDING', 'Beginning SuccessFactors write step.', meta);
    try {
      if (request.simulateSFFailure) {
        throw new Error('Simulated SuccessFactors failure (operator enabled)');
      }

      // Generate unique employee ID for SuccessFactors
      const employeeId = 'emp_' + Math.floor(100000 + Math.random() * 900000);
      
      await sfService.createEmployee({
        employeeId,
        name: request.employeeName,
        email: request.employeeEmail,
        department: request.department,
        designation: request.designation
      });

      request.sfEmployeeId = employeeId;
      request.sfWriteStatus = 'success';
      request.errorMessage = null; // Clear previous error
      await request.save();
      logger.step('SUCCESSFACTORS', 'SUCCESS', `SuccessFactors employee created with ID: ${employeeId}`, meta);
    } catch (err) {
      request.sfWriteStatus = 'failed';
      request.errorMessage = err.message;
      await request.save();
      logger.step('SUCCESSFACTORS', 'FAILED', `SuccessFactors failed: ${err.message}`, meta);
      return request; // Halt execution
    }
  } else {
    logger.step('SUCCESSFACTORS', 'SKIP', 'SuccessFactors step already completed. Skipping.', meta);
  }

  // STEP 2: Team Slack Notification
  if (request.teamSlackStatus !== 'success') {
    logger.step('TEAM_SLACK', 'PENDING', 'Beginning Team Slack Notification step.', meta);
    try {
      if (request.simulateTeamSlackFailure) {
        throw new Error('Simulated Team Slack failure (operator enabled)');
      }

      await slackService.sendTeamNotification(request.employeeName, request.department);

      request.teamSlackStatus = 'success';
      request.errorMessage = null; // Clear previous error
      await request.save();
      logger.step('TEAM_SLACK', 'SUCCESS', 'Team Slack Notification sent.', meta);
    } catch (err) {
      request.teamSlackStatus = 'failed';
      request.errorMessage = err.message;
      await request.save();
      logger.step('TEAM_SLACK', 'FAILED', `Team Slack failed: ${err.message}`, meta);
      return request; // Halt execution
    }
  } else {
    logger.step('TEAM_SLACK', 'SKIP', 'Team Slack step already completed. Skipping.', meta);
  }

  // STEP 3: HR Slack Notification
  if (request.hrSlackStatus !== 'success') {
    logger.step('HR_SLACK', 'PENDING', 'Beginning HR Slack Notification step.', meta);
    try {
      if (request.simulateHRSlackFailure) {
        throw new Error('Simulated HR Slack failure (operator enabled)');
      }

      const deepLink = sfService.generateSuccessFactorsLink(request.sfEmployeeId);
      await slackService.sendHRNotification(request.employeeName, deepLink);

      request.hrSlackStatus = 'success';
      request.errorMessage = null; // Clear previous error
      await request.save();
      logger.step('HR_SLACK', 'SUCCESS', 'HR Slack Notification sent.', meta);
    } catch (err) {
      request.hrSlackStatus = 'failed';
      request.errorMessage = err.message;
      await request.save();
      logger.step('HR_SLACK', 'FAILED', `HR Slack failed: ${err.message}`, meta);
      return request; // Halt execution
    }
  } else {
    logger.step('HR_SLACK', 'SKIP', 'HR Slack step already completed. Skipping.', meta);
  }

  logger.step('WORKFLOW', 'COMPLETE', 'Workflow completed successfully.', meta);
  return request;
}

module.exports = {
  runOnboardingWorkflow
};
