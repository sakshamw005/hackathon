const express = require('express');
const router = express.Router();
const controller = require('../controllers/onboarding.controller');

// GET all onboarding requests
router.get('/', controller.getOnboardings);

// POST create onboarding request
router.post('/', controller.createOnboarding);

// GET onboarding request by requestId
router.get('/:requestId', controller.getOnboardingById);

// POST retry onboarding request by requestId
router.post('/retry/:requestId', controller.retryOnboarding);

module.exports = router;
