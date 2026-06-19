const { v4: uuidv4 } = require('uuid');
const OnboardingRequest = require('../models/onboardingRequest.model');
const workflowService = require('../services/workflow.service');
const logger = require('../utils/logger');

/**
 * Initiate a new onboarding workflow
 */
async function createOnboarding(req, res) {
  const {
    employeeName,
    employeeEmail,
    department,
    designation,
    initiatedBy,
    simulateSFFailure,
    simulateTeamSlackFailure,
    simulateHRSlackFailure
  } = req.body;

  // Simple Validation
  if (!employeeName || !employeeEmail || !department || !designation || !initiatedBy) {
    return res.status(400).json({
      success: false,
      message: 'All fields (employeeName, employeeEmail, department, designation, initiatedBy) are required.'
    });
  }

  try {
    // 1. Idempotency Check: Check if employeeEmail already exists
    const existingRecord = await OnboardingRequest.findOne({ employeeEmail: employeeEmail.toLowerCase() });
    
    if (existingRecord) {
      logger.info(`Idempotency hit for email: ${employeeEmail}. Returning existing request: ${existingRecord.requestId}`);
      return res.status(200).json({
        success: true,
        message: 'Employee email already exists. Returning existing onboarding record.',
        isDuplicate: true,
        data: existingRecord
      });
    }

    // 2. Generate unique requestId
    const requestId = uuidv4();

    // 3. Create onboarding record in MongoDB
    const newRequest = new OnboardingRequest({
      requestId,
      employeeName,
      employeeEmail: employeeEmail.toLowerCase(),
      department,
      designation,
      initiatedBy,
      simulateSFFailure: !!simulateSFFailure,
      simulateTeamSlackFailure: !!simulateTeamSlackFailure,
      simulateHRSlackFailure: !!simulateHRSlackFailure,
      sfWriteStatus: 'pending',
      teamSlackStatus: 'pending',
      hrSlackStatus: 'pending'
    });

    await newRequest.save();
    logger.info(`Onboarding ledger record created. RequestId: ${requestId}`);

    // 4. Run the workflow asynchronously/synchronously to return final state
    const result = await workflowService.runOnboardingWorkflow(requestId);

    // Determine HTTP response based on final workflow state
    const isCompleted = result.sfWriteStatus === 'success' && 
                        result.teamSlackStatus === 'success' && 
                        result.hrSlackStatus === 'success';

    return res.status(201).json({
      success: isCompleted,
      message: isCompleted ? 'Onboarding workflow completed successfully.' : `Onboarding workflow halted: ${result.errorMessage}`,
      data: result
    });

  } catch (error) {
    logger.error('Error in createOnboarding controller', error);
    return res.status(500).json({
      success: false,
      message: 'An unexpected error occurred while initiating onboarding.',
      error: error.message
    });
  }
}

/**
 * Get all onboarding requests
 */
async function getOnboardings(req, res) {
  try {
    const records = await OnboardingRequest.find().sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: records.length,
      data: records
    });
  } catch (error) {
    logger.error('Error fetching onboarding records', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch onboarding records.',
      error: error.message
    });
  }
}

/**
 * Get onboarding record by requestId
 */
async function getOnboardingById(req, res) {
  const { requestId } = req.params;

  try {
    const record = await OnboardingRequest.findOne({ requestId });
    if (!record) {
      return res.status(404).json({
        success: false,
        message: `Onboarding request not found with ID: ${requestId}`
      });
    }

    return res.status(200).json({
      success: true,
      data: record
    });
  } catch (error) {
    logger.error(`Error fetching record for ID: ${requestId}`, error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch onboarding record.',
      error: error.message
    });
  }
}

/**
 * Retry onboarding workflow from failed step
 */
async function retryOnboarding(req, res) {
  const { requestId } = req.params;

  try {
    const record = await OnboardingRequest.findOne({ requestId });
    if (!record) {
      return res.status(404).json({
        success: false,
        message: `Onboarding request not found with ID: ${requestId}`
      });
    }

    // Check if already fully successful
    if (record.sfWriteStatus === 'success' && 
        record.teamSlackStatus === 'success' && 
        record.hrSlackStatus === 'success') {
      return res.status(200).json({
        success: true,
        message: 'Onboarding workflow has already completed successfully. No retry needed.',
        data: record
      });
    }

    // Reset error message
    record.errorMessage = null;

    // Reset simulation flags based on request body, or default to false so retry runs for real
    record.simulateSFFailure = req.body.simulateSFFailure ?? false;
    record.simulateTeamSlackFailure = req.body.simulateTeamSlackFailure ?? false;
    record.simulateHRSlackFailure = req.body.simulateHRSlackFailure ?? false;

    await record.save();
    logger.info(`Retrying onboarding workflow for RequestId: ${requestId}`);

    // Re-run workflow from last failed step
    const result = await workflowService.runOnboardingWorkflow(requestId);

    const isCompleted = result.sfWriteStatus === 'success' && 
                        result.teamSlackStatus === 'success' && 
                        result.hrSlackStatus === 'success';

    return res.status(200).json({
      success: isCompleted,
      message: isCompleted ? 'Workflow retried and completed successfully.' : `Workflow retried but halted: ${result.errorMessage}`,
      data: result
    });

  } catch (error) {
    logger.error(`Error in retryOnboarding controller for ID: ${requestId}`, error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retry onboarding workflow.',
      error: error.message
    });
  }
}

module.exports = {
  createOnboarding,
  getOnboardings,
  getOnboardingById,
  retryOnboarding
};
