const mongoose = require('mongoose');

const OnboardingRequestSchema = new mongoose.Schema(
  {
    requestId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    employeeName: {
      type: String,
      required: true,
      trim: true
    },
    employeeEmail: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true
    },
    department: {
      type: String,
      required: true,
      trim: true
    },
    designation: {
      type: String,
      required: true,
      trim: true
    },
    sfEmployeeId: {
      type: String,
      default: null
    },
    sfWriteStatus: {
      type: String,
      enum: ['pending', 'success', 'failed'],
      default: 'pending'
    },
    teamSlackStatus: {
      type: String,
      enum: ['pending', 'success', 'failed'],
      default: 'pending'
    },
    hrSlackStatus: {
      type: String,
      enum: ['pending', 'success', 'failed'],
      default: 'pending'
    },
    initiatedBy: {
      type: String,
      required: true,
      trim: true
    },
    errorMessage: {
      type: String,
      default: null
    },
    simulateSFFailure: {
      type: Boolean,
      default: false
    },
    simulateTeamSlackFailure: {
      type: Boolean,
      default: false
    },
    simulateHRSlackFailure: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('OnboardingRequest', OnboardingRequestSchema);
