const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Fetch all onboarding requests
 */
export async function getOnboardings() {
  const res = await fetch(`${API_BASE_URL}/onboarding`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to fetch onboardings');
  return data;
}

/**
 * Fetch a single onboarding request by requestId
 */
export async function getOnboarding(requestId) {
  const res = await fetch(`${API_BASE_URL}/onboarding/${requestId}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to fetch onboarding request');
  return data;
}

/**
 * Create a new onboarding request (triggers workflow)
 */
export async function createOnboarding(payload) {
  const res = await fetch(`${API_BASE_URL}/onboarding`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to initiate onboarding');
  return data;
}

/**
 * Retry an onboarding request
 */
export async function retryOnboarding(requestId, simulationFlags = {}) {
  const res = await fetch(`${API_BASE_URL}/onboarding/retry/${requestId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(simulationFlags)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to retry onboarding');
  return data;
}

/**
 * Check backend api health
 */
export async function getHealth() {
  const res = await fetch(`${API_BASE_URL}/health`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed health check');
  return data;
}
