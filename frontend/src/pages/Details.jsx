import React, { useEffect, useState } from 'react';
import * as api from '../services/api';
import Timeline from '../components/Timeline';
import StatusBadge from '../components/StatusBadge';

export default function Details({ requestId, setPage, addToast }) {
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retrying, setRetrying] = useState(false);

  // For simulation override on retry
  const [simulation, setSimulation] = useState({
    simulateSFFailure: false,
    simulateTeamSlackFailure: false,
    simulateHRSlackFailure: false
  });

  const fetchDetails = async (showSilent = false) => {
    if (!showSilent) setLoading(true);
    try {
      const res = await api.getOnboarding(requestId);
      setRecord(res.data);
      // Pre-populate simulation controls with current DB values
      if (!showSilent) {
        setSimulation({
          simulateSFFailure: res.data.simulateSFFailure,
          simulateTeamSlackFailure: res.data.simulateTeamSlackFailure,
          simulateHRSlackFailure: res.data.simulateHRSlackFailure
        });
      }
      setError(null);
    } catch (err) {
      setError(err.message);
      addToast('Failed to load workflow details.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
    // Auto-poll to see progress if active
    const interval = setInterval(() => fetchDetails(true), 8000);
    return () => clearInterval(interval);
  }, [requestId]);

  const handleRetry = async () => {
    setRetrying(true);
    addToast('Executing partial workflow recovery...', 'info');

    try {
      const res = await api.retryOnboarding(requestId, simulation);
      setRecord(res.data);
      if (res.success) {
        addToast('Workflow successfully completed!', 'success');
      } else {
        addToast(`Workflow halted: ${res.data.errorMessage}`, 'error');
      }
    } catch (err) {
      addToast(`Workflow retry failed: ${err.message}`, 'error');
    } finally {
      setRetrying(false);
    }
  };

  const handleSimToggle = (name) => {
    setSimulation(prev => ({ ...prev, [name]: !prev[name] }));
  };

  if (loading && !record) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-3">
        <svg className="w-10 h-10 animate-spin text-sky-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        <span className="text-slate-400 text-sm">Loading onboarding workflow state...</span>
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center text-rose-400">
        <h2 className="text-xl font-bold mb-2">Error Loading Details</h2>
        <p className="text-sm text-slate-500 mb-4">{error || 'Record not found.'}</p>
        <button onClick={() => setPage('dashboard')} className="px-4 py-2 bg-slate-800 rounded-lg text-white">Back to Dashboard</button>
      </div>
    );
  }

  const isFailed = record.sfWriteStatus === 'failed' || record.teamSlackStatus === 'failed' || record.hrSlackStatus === 'failed';
  const isCompleted = record.sfWriteStatus === 'success' && record.teamSlackStatus === 'success' && record.hrSlackStatus === 'success';
  const overallStatus = isCompleted ? 'success' : (isFailed ? 'failed' : 'pending');

  return (
    <div className="max-w-5xl mx-auto p-6 animate-fade-in w-full space-y-6">
      {/* Breadcrumb Navigation */}
      <div>
        <button
          onClick={() => setPage('dashboard')}
          className="flex items-center gap-1 text-slate-400 hover:text-white text-xs font-semibold mb-2.5 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back to Dashboard
        </button>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
              Onboarding Audit
              <StatusBadge status={overallStatus} />
            </h1>
            <p className="text-slate-500 text-xs font-mono mt-1 select-all">Request ID: {record.requestId}</p>
          </div>
          
          <div className="text-slate-400 text-xs sm:text-right">
            <div>Operator: <span className="text-slate-200 font-semibold">{record.initiatedBy}</span></div>
            <div className="mt-0.5">Submitted: <span className="text-slate-200 font-semibold">{new Date(record.createdAt).toLocaleString()}</span></div>
          </div>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Info Column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Employee Details Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h2 className="text-lg font-bold text-white border-b border-slate-800 pb-2">Employee Identity</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">
              <div>
                <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name</span>
                <span className="text-sm font-semibold text-slate-200 mt-1 block">{record.employeeName}</span>
              </div>
              <div>
                <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address</span>
                <span className="text-sm font-semibold text-slate-200 mt-1 block font-mono">{record.employeeEmail}</span>
              </div>
              <div>
                <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Department</span>
                <span className="text-sm font-semibold text-slate-200 mt-1 block">{record.department}</span>
              </div>
              <div>
                <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Designation</span>
                <span className="text-sm font-semibold text-slate-200 mt-1 block">{record.designation}</span>
              </div>
            </div>
          </div>

          {/* SuccessFactors Central Records Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h2 className="text-lg font-bold text-white border-b border-slate-800 pb-2 flex items-center justify-between">
              SuccessFactors Profile
              {record.sfEmployeeId && (
                <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20">
                  Linked ID: {record.sfEmployeeId}
                </span>
              )}
            </h2>
            
            {record.sfEmployeeId ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-400">A central employee profile has been provisioned in SAP SuccessFactors Central Employee Registry.</p>
                <div className="flex">
                  <a
                    href={`${process.env.SF_PLATFORM_URL || 'https://performancemanager5.successfactors.eu'}/sf/liveprofile?username=${record.sfEmployeeId}&company=${process.env.SF_COMPANY_ID || 'SFCPART001143'}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-400 hover:text-sky-300 underline underline-offset-4"
                  >
                    View SuccessFactors Profile (Deep Link)
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">SuccessFactors Employee profile not created yet. Awaiting workflow step execution.</p>
            )}
          </div>

          {/* Retry Module (Only displays when halted or failed) */}
          {isFailed && (
            <div className="bg-slate-900 border border-rose-500/20 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">
                  <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89M9 11l3-3m0 0l3 3m-3-3v12" />
                  </svg>
                </span>
                <h2 className="text-lg font-bold text-rose-400">Workflow Fault Recovery</h2>
              </div>
              <p className="text-slate-400 text-xs">The workflow halted due to an external service exception. Use the recovery options below to adjust simulations and retry.</p>
              
              {/* Simulation flags override for retry */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Configure Retry Simulation Flags</h3>
                
                {record.sfWriteStatus !== 'success' && (
                  <label className="flex items-center gap-2.5 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={simulation.simulateSFFailure}
                      onChange={() => handleSimToggle('simulateSFFailure')}
                      className="rounded accent-amber-500 text-slate-950"
                    />
                    <span className="text-slate-300 font-medium">Keep Simulating SuccessFactors Failure</span>
                  </label>
                )}

                {record.teamSlackStatus !== 'success' && (
                  <label className="flex items-center gap-2.5 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={simulation.simulateTeamSlackFailure}
                      onChange={() => handleSimToggle('simulateTeamSlackFailure')}
                      className="rounded accent-amber-500 text-slate-950"
                    />
                    <span className="text-slate-300 font-medium">Keep Simulating Team Slack Failure</span>
                  </label>
                )}

                {record.hrSlackStatus !== 'success' && (
                  <label className="flex items-center gap-2.5 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={simulation.simulateHRSlackFailure}
                      onChange={() => handleSimToggle('simulateHRSlackFailure')}
                      className="rounded accent-amber-500 text-slate-950"
                    />
                    <span className="text-slate-300 font-medium">Keep Simulating HR Slack Failure</span>
                  </label>
                )}
              </div>

              <button
                onClick={handleRetry}
                disabled={retrying}
                className={`w-full py-2.5 rounded-xl font-bold text-sm text-white shadow-lg transition-all duration-200 flex items-center justify-center gap-2 ${
                  retrying
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/20 cursor-not-allowed'
                    : 'bg-rose-500 hover:bg-rose-600 shadow-rose-500/10 hover:scale-[1.01]'
                }`}
              >
                {retrying ? (
                  <>
                    <svg className="w-5 h-5 animate-spin text-rose-400" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Resuming Workflow execution...
                  </>
                ) : (
                  'Resume Workflow Execution'
                )}
              </button>
            </div>
          )}
        </div>

        {/* Timeline Column */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h2 className="text-lg font-bold text-white border-b border-slate-800 pb-2">Workflow Timeline</h2>
          <Timeline
            sfStatus={record.sfWriteStatus}
            teamSlackStatus={record.teamSlackStatus}
            hrSlackStatus={record.hrSlackStatus}
            error={record.errorMessage}
          />
        </div>
      </div>
    </div>
  );
}
