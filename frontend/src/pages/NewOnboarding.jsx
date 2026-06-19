import React, { useState } from 'react';
import * as api from '../services/api';

export default function NewOnboarding({ setPage, setSelectedRequestId, addToast }) {
  const [formData, setFormData] = useState({
    employeeName: '',
    employeeEmail: '',
    department: 'Engineering',
    designation: '',
    initiatedBy: ''
  });

  const [simulation, setSimulation] = useState({
    simulateSFFailure: false,
    simulateTeamSlackFailure: false,
    simulateHRSlackFailure: false
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSimToggle = (name) => {
    setSimulation(prev => ({ ...prev, [name]: !prev[name] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.employeeName || !formData.employeeEmail || !formData.designation || !formData.initiatedBy) {
      addToast('Please fill out all required fields.', 'error');
      return;
    }

    setLoading(true);
    addToast('Initiating onboarding workflow ledger...', 'info');

    try {
      const payload = {
        ...formData,
        ...simulation
      };

      const res = await api.createOnboarding(payload);
      
      setSelectedRequestId(res.data.requestId);
      
      if (res.isDuplicate) {
        addToast('Employee already exists! Redirecting to existing record.', 'info');
        setPage('details');
      } else if (res.success) {
        addToast('Onboarding completed successfully!', 'success');
        setPage('details');
      } else {
        addToast(`Onboarding halted: ${res.data.errorMessage}`, 'error');
        setPage('details');
      }
    } catch (err) {
      addToast(`Initiation failed: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 animate-fade-in w-full">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => setPage('dashboard')}
          className="flex items-center gap-1 text-slate-400 hover:text-white text-xs font-semibold mb-2.5 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back to Dashboard
        </button>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">New Onboarding Request</h1>
        <p className="text-slate-400 text-sm mt-1">Submit employee details to spin up automated SuccessFactors & Slack integrations.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Main Details Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h2 className="text-lg font-bold text-white border-b border-slate-800 pb-2">Employee Information</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Name */}
            <div>
              <label htmlFor="employeeName" className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Employee Name *</label>
              <input
                type="text"
                id="employeeName"
                name="employeeName"
                required
                value={formData.employeeName}
                onChange={handleChange}
                placeholder="John Doe"
                className="w-full bg-slate-950 border border-slate-800 focus:border-sky-500 rounded-xl px-4 py-2.5 text-sm text-slate-200 outline-none transition-colors placeholder:text-slate-600"
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="employeeEmail" className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Employee Email *</label>
              <input
                type="email"
                id="employeeEmail"
                name="employeeEmail"
                required
                value={formData.employeeEmail}
                onChange={handleChange}
                placeholder="johndoe@company.com"
                className="w-full bg-slate-950 border border-slate-800 focus:border-sky-500 rounded-xl px-4 py-2.5 text-sm text-slate-200 outline-none transition-colors placeholder:text-slate-600"
              />
            </div>

            {/* Department */}
            <div>
              <label htmlFor="department" className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Department *</label>
              <select
                id="department"
                name="department"
                value={formData.department}
                onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-800 focus:border-sky-500 rounded-xl px-4 py-2.5 text-sm text-slate-200 outline-none transition-colors"
              >
                <option value="Engineering">Engineering</option>
                <option value="Product Management">Product Management</option>
                <option value="Human Resources">Human Resources</option>
                <option value="Marketing">Marketing</option>
                <option value="Sales">Sales</option>
                <option value="Finance">Finance</option>
              </select>
            </div>

            {/* Designation */}
            <div>
              <label htmlFor="designation" className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Designation *</label>
              <input
                type="text"
                id="designation"
                name="designation"
                required
                value={formData.designation}
                onChange={handleChange}
                placeholder="Software Engineer"
                className="w-full bg-slate-950 border border-slate-800 focus:border-sky-500 rounded-xl px-4 py-2.5 text-sm text-slate-200 outline-none transition-colors placeholder:text-slate-600"
              />
            </div>
          </div>

          <div className="pt-2">
            {/* Initiated By */}
            <label htmlFor="initiatedBy" className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Operator (Your Name) *</label>
            <input
              type="text"
              id="initiatedBy"
              name="initiatedBy"
              required
              value={formData.initiatedBy}
              onChange={handleChange}
              placeholder="HR Admin"
              className="w-full bg-slate-950 border border-slate-800 focus:border-sky-500 rounded-xl px-4 py-2.5 text-sm text-slate-200 outline-none transition-colors placeholder:text-slate-600"
            />
          </div>
        </div>

        {/* Development Failure Simulation Block */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl border-dashed border-amber-500/20">
          <div className="flex items-center gap-2 mb-3">
            <span className="p-1 rounded-md bg-amber-500/10 text-amber-500 border border-amber-500/20">
              <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </span>
            <h2 className="text-lg font-bold text-amber-500">Hackathon Simulation Panel</h2>
          </div>
          <p className="text-slate-400 text-xs mb-4">Toggle simulated failures to demonstrate application reliability, state preservation, and partial workflow retry capabilities.</p>

          <div className="space-y-3.5">
            {/* SF Switch */}
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={simulation.simulateSFFailure}
                onChange={() => handleSimToggle('simulateSFFailure')}
                className="w-4 h-4 mt-0.5 rounded accent-amber-500 text-slate-950"
              />
              <div>
                <span className="text-sm font-semibold text-slate-200 group-hover:text-amber-400 transition-colors">Simulate SuccessFactors Write Failure</span>
                <span className="block text-xs text-slate-500">Halts workflow at step 1. Does not create user profile in SuccessFactors.</span>
              </div>
            </label>

            {/* Team Slack Switch */}
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={simulation.simulateTeamSlackFailure}
                onChange={() => handleSimToggle('simulateTeamSlackFailure')}
                className="w-4 h-4 mt-0.5 rounded accent-amber-500 text-slate-950"
              />
              <div>
                <span className="text-sm font-semibold text-slate-200 group-hover:text-amber-400 transition-colors">Simulate Team Slack Notification Failure</span>
                <span className="block text-xs text-slate-500">Halts workflow at step 2. SuccessFactors profile will be created, but Slack welcome notification fails.</span>
              </div>
            </label>

            {/* HR Slack Switch */}
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={simulation.simulateHRSlackFailure}
                onChange={() => handleSimToggle('simulateHRSlackFailure')}
                className="w-4 h-4 mt-0.5 rounded accent-amber-500 text-slate-950"
              />
              <div>
                <span className="text-sm font-semibold text-slate-200 group-hover:text-amber-400 transition-colors">Simulate HR Slack Notification Failure</span>
                <span className="block text-xs text-slate-500">Halts workflow at step 3. SuccessFactors profile and Team Slack notify succeed, but HR notify fails.</span>
              </div>
            </label>
          </div>
        </div>

        {/* Form Action */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className={`flex-1 py-3 text-sm font-bold text-white rounded-xl shadow-lg transition-all duration-200 flex items-center justify-center gap-2 ${
              loading
                ? 'bg-sky-500/40 cursor-not-allowed'
                : 'bg-gradient-to-r from-sky-500 to-indigo-600 shadow-sky-500/10 hover:scale-[1.01] active:scale-[0.99]'
            }`}
          >
            {loading ? (
              <>
                <svg className="w-5 h-5 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Processing Onboarding Workflow...
              </>
            ) : (
              'Initiate Onboarding Workflow'
            )}
          </button>
          <button
            type="button"
            onClick={() => setPage('dashboard')}
            className="px-6 py-3 border border-slate-800 text-sm font-semibold rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/40 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
