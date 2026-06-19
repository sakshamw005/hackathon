const axios = require('axios');
const logger = require('../../utils/logger');

// Generate the authorization header
const getAuthHeader = () => {
  const username = process.env.SF_USERNAME;
  const password = process.env.SF_PASSWORD;
  
  if (!username || !password) {
    throw new Error('SuccessFactors authentication credentials (SF_USERNAME, SF_PASSWORD) are missing in environment variables.');
  }
  
  return 'Basic ' + Buffer.from(`${username}:${password}`).toString('base64');
};

if (!process.env.SF_BASE_URL) {
  console.error('[ERROR] Configuration Missing: SF_BASE_URL environment variable is not defined.');
}

const sfClient = axios.create({
  baseURL: process.env.SF_BASE_URL,
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json'
  }
});

// Interceptor to add auth header dynamically
sfClient.interceptors.request.use((config) => {
  config.headers['Authorization'] = getAuthHeader();
  return config;
}, (error) => {
  return Promise.reject(error);
});

/**
 * Creates an employee in SAP SuccessFactors
 * @param {Object} employeeData 
 * @param {string} employeeData.employeeId - Unique identifier (e.g. emp_123456)
 * @param {string} employeeData.name - Full name
 * @param {string} employeeData.email - Employee Email
 * @param {string} employeeData.department - Department
 * @param {string} employeeData.designation - Title/Designation
 * @returns {Promise<Object>} Created user record
 */
async function createEmployee({ employeeId, name, email, department, designation }) {
  // Split name into first and last name
  const nameParts = name.trim().split(/\s+/);
  const firstName = nameParts[0] || 'Unknown';
  const lastName = nameParts.slice(1).join(' ') || 'Employee';

  const payload = {
    "__metadata": {
      "uri": "User",
      "type": "SFOData.User"
    },
    "userId": employeeId,
    "username": employeeId,
    "firstName": firstName,
    "lastName": lastName,
    "email": email,
    "status": "Active",
    "title": designation,
    "department": department
  };

  try {
    logger.info(`Sending create employee request to SuccessFactors. User ID: ${employeeId}`);
    const response = await sfClient.post('/User?$format=json', payload);
    
    if (response.status === 201 || response.status === 200) {
      const result = response.data?.d || response.data;
      logger.info(`Successfully created user in SuccessFactors. User ID: ${employeeId}`);
      return result;
    } else {
      throw new Error(`Unexpected response code from SuccessFactors: ${response.status}`);
    }
  } catch (error) {
    const errorDetails = error.response?.data?.error?.message?.value || error.message;
    logger.error(`Failed to create employee in SuccessFactors. User ID: ${employeeId}`, error);
    throw new Error(errorDetails);
  }
}

function generateSuccessFactorsLink(employeeId) {
  const platformUrl = process.env.SF_PLATFORM_URL;
  const companyId = process.env.SF_COMPANY_ID;
  if (!platformUrl || !companyId) {
    throw new Error('SuccessFactors configuration missing: SF_PLATFORM_URL or SF_COMPANY_ID is not defined in environment variables.');
  }
  return `${platformUrl}/sf/liveprofile?username=${employeeId}&company=${companyId}`;
}

module.exports = {
  createEmployee,
  generateSuccessFactorsLink,
  sfClient
};
