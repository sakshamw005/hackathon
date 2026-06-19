import React, { useEffect, useState } from 'react';
import * as api from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function Dashboard({ setPage, setSelectedRequestId, addToast }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryingId, setRetryingId] = useState(null);

  const fetchRequests = async (showSilent = false) => {
    if (!showSilent) setLoading(true);
    try {
      const data = await api.getOnboardings();
      setRequests(data.data || []);
      setError(null);
    } catch (err) {
      setError(err.message);
      addToast('Failed to load onboarding requests.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
    // Auto-refresh every 15 seconds to sync background updates
    const interval = setInterval(() => fetchRequests(true), 15000);
    return () => clearInterval(interval);
  }, []);

  const handleRetry = async (requestId, e) => {
    e.stopPropagation();
    setRetryingId(requestId);
    addToast('Retrying failed workflow steps...', 'info');
    try {
      const res = await api.retryOnboarding(requestId, {
        simulateSFFailure: false,
        simulateTeamSlackFailure: false,
        simulateHRSlackFailure: false
      });
      if (res.success) {
        addToast('Onboarding completed successfully!', 'success');
      } else {
        addToast(`Onboarding halted: ${res.data.errorMessage}`, 'error');
      }
      fetchRequests();
    } catch (err) {
      addToast(`Retry failed: ${err.message}`, 'error');
    } finally {
      setRetryingId(null);
    }
  };

  const navigateToDetails = (requestId) => {
    setSelectedRequestId(requestId);
    setPage('details');
  };

  // Helper stats
  const total = requests.length;
  const success = requests.filter(r => r.sfWriteStatus === 'success' && r.teamSlackStatus === 'success' && r.hrSlackStatus === 'success').length;
  const failed = requests.filter(r => r.sfWriteStatus === 'failed' || r.teamSlackStatus === 'failed' || r.hrSlackStatus === 'failed').length;
  const pending = total - success - failed;

  return (
    <div className="space-y-6 animate-fade-in p-6 max-w-7xl mx-auto w-full">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Onboarding Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">Monitor, audit, and recover employee onboarding lifecycles.</p>
        </div>
        <button
          onClick={() => setPage('new')}
          className="px-4.5 py-2.5 bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-bold rounded-xl shadow-lg shadow-sky-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
        >
          Add New Employee
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">Total Submissions</span>
            <span className="text-3xl font-bold text-white mt-1 block">{loading ? '...' : total}</span>
          </div>
          <div className="w-12 h-12 bg-slate-800/80 rounded-xl flex items-center justify-center border border-slate-700 text-sky-400">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
        </div>

        {/* Success Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">Completed</span>
            <span className="text-3xl font-bold text-emerald-400 mt-1 block">{loading ? '...' : success}</span>
          </div>
          <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center border border-emerald-500/20 text-emerald-400">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>

        {/* Failed Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">Failed (Halted)</span>
            <span className="text-3xl font-bold text-rose-400 mt-1 block">{loading ? '...' : failed}</span>
          </div>
          <div className="w-12 h-12 bg-rose-500/10 rounded-xl flex items-center justify-center border border-rose-500/20 text-rose-400">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
        </div>

        {/* Pending Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">In Progress</span>
            <span className="text-3xl font-bold text-yellow-400 mt-1 block">{loading ? '...' : pending}</span>
          </div>
          <div className="w-12 h-12 bg-yellow-500/10 rounded-xl flex items-center justify-center border border-yellow-500/20 text-yellow-400">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Main Table View */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        {loading && requests.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-72 space-y-3">
            <svg className="w-10 h-10 animate-spin text-sky-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <span className="text-slate-400 text-sm">Loading onboarding records...</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-72 text-rose-400 gap-2 p-6 text-center">
            <svg className="w-12 h-12 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span className="font-semibold">Failed to fetch data</span>
            <span className="text-xs text-slate-500">{error}</span>
            <button onClick={() => fetchRequests()} className="mt-2 text-xs px-4 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg hover:bg-slate-700">Try Again</button>
          </div>
        ) : requests.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-72 gap-3 text-slate-500">
            <svg className="w-14 h-14 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
            <span className="text-sm font-semibold">No onboarding records found</span>
            <p className="text-xs text-slate-600 max-w-xs text-center">Get started by creating your first employee onboarding request workflow.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                  <th className="px-6 py-4">Employee</th>
                  <th className="px-6 py-4">Request ID</th>
                  <th className="px-6 py-4">SF Status</th>
                  <th className="px-6 py-4">Team Slack</th>
                  <th className="px-6 py-4">HR Slack</th>
                  <th className="px-6 py-4">Created At</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300 text-sm">
                {requests.map((req) => {
                  // Determine if retry is available (one of the steps is 'failed')
                  const isFailed = req.sfWriteStatus === 'failed' || req.teamSlackStatus === 'failed' || req.hrSlackStatus === 'failed';
                  const isRetrying = retryingId === req.requestId;

                  return (
                    <tr
                      key={req.requestId}
                      onClick={() => navigateToDetails(req.requestId)}
                      className="hover:bg-slate-800/40 cursor-pointer transition-colors duration-150"
                    >
                      {/* Name & Email */}
                      <td className="px-6 py-4.5">
                        <div>
                          <div className="font-semibold text-slate-200">{req.employeeName}</div>
                          <div className="text-xs text-slate-500 font-mono mt-0.5">{req.employeeEmail}</div>
                        </div>
                      </td>
                      {/* Request ID */}
                      <td className="px-6 py-4.5 font-mono text-xs text-slate-500">
                        {req.requestId.slice(0, 8)}...
                      </td>
                      {/* SF Status */}
                      <td className="px-6 py-4.5">
                        <StatusBadge status={req.sfWriteStatus} />
                      </td>
                      {/* Team Slack */}
                      <td className="px-6 py-4.5">
                        <StatusBadge status={req.teamSlackStatus} />
                      </td>
                      {/* HR Slack */}
                      <td className="px-6 py-4.5">
                        <StatusBadge status={req.hrSlackStatus} />
                      </td>
                      {/* Created At */}
                      <td className="px-6 py-4.5 text-xs text-slate-400">
                        {new Date(req.createdAt).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      {/* Actions */}
                      <td className="px-6 py-4.5 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-2.5">
                          <button
                            onClick={() => navigateToDetails(req.requestId)}
                            className="px-3 py-1.5 bg-slate-800 border border-slate-700 text-xs font-semibold rounded-lg text-slate-300 hover:text-white hover:border-slate-500 transition-all"
                          >
                            Details
                          </button>
                          
                          {isFailed && (
                            <button
                              onClick={(e) => handleRetry(req.requestId, e)}
                              disabled={isRetrying}
                              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1 ${
                                isRetrying
                                  ? 'bg-rose-500/20 text-rose-400 cursor-not-allowed border border-rose-500/20'
                                  : 'bg-rose-500 text-white hover:bg-rose-600 shadow-md shadow-rose-500/10'
                              }`}
                            >
                              {isRetrying ? (
                                <>
                                  <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                  </svg>
                                  Retrying
                                </>
                              ) : (
                                <>
                                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89M9 11l3-3m0 0l3 3m-3-3v12" />
                                  </svg>
                                  Retry
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
