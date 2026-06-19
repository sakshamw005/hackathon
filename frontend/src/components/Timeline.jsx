import React from 'react';

export default function Timeline({ sfStatus, teamSlackStatus, hrSlackStatus, error }) {
  const steps = [
    {
      id: 'db',
      title: 'Request Created',
      description: 'Onboarding record persisted in MongoDB ledger.',
      status: 'success'
    },
    {
      id: 'sf',
      title: 'SuccessFactors Employee Created',
      description: 'Profile created in SAP SuccessFactors Central User Repository.',
      status: sfStatus
    },
    {
      id: 'team_slack',
      title: 'Team Slack Notification Sent',
      description: 'Welcome announcement published to team channels.',
      status: teamSlackStatus
    },
    {
      id: 'hr_slack',
      title: 'HR Slack Notification Sent',
      description: 'Detailed report with deep link submitted to HR channels.',
      status: hrSlackStatus
    }
  ];

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {steps.map((step, stepIdx) => {
          let iconBg = 'bg-slate-800 border-slate-700 text-slate-400';
          let icon = null;
          let lineBg = 'bg-slate-800';

          if (step.status === 'success') {
            iconBg = 'bg-emerald-500/10 border-emerald-500 text-emerald-400';
            lineBg = 'bg-emerald-500';
            icon = (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            );
          } else if (step.status === 'failed') {
            iconBg = 'bg-rose-500/10 border-rose-500 text-rose-400';
            lineBg = 'bg-rose-500';
            icon = (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            );
          } else {
            // Pending
            iconBg = 'bg-slate-800/80 border-slate-700 text-slate-500';
            lineBg = 'bg-slate-800';
            icon = (
              <svg className="w-5 h-5 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <circle cx="12" cy="12" r="10" strokeDasharray="4 4" />
              </svg>
            );
          }

          // If current is success, color line connecting to next
          const nextStep = steps[stepIdx + 1];
          const isNextActive = nextStep && (nextStep.status === 'success' || nextStep.status === 'failed');
          const connectingLineClass = isNextActive ? 'bg-emerald-500' : (nextStep && nextStep.status === 'failed' ? 'bg-rose-500' : 'bg-slate-800');

          return (
            <li key={step.id}>
              <div className="relative pb-8">
                {stepIdx !== steps.length - 1 ? (
                  <span className={`absolute top-4 left-4 -ml-px h-full w-0.5 ${connectingLineClass}`} aria-hidden="true" />
                ) : null}
                <div className="relative flex space-x-3">
                  <div>
                    <span className={`h-8.5 w-8.5 rounded-full flex items-center justify-center border-2 ${iconBg}`}>
                      {icon}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0 pt-1">
                    <div className="flex justify-between items-center">
                      <p className={`text-sm font-semibold ${step.status === 'success' ? 'text-slate-100' : step.status === 'failed' ? 'text-rose-400 font-bold' : 'text-slate-400'}`}>
                        {step.title}
                      </p>
                      {step.status === 'failed' && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
                          Halted here
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{step.description}</p>
                    
                    {step.status === 'failed' && error && (
                      <div className="mt-2 text-xs text-rose-300 bg-rose-950/40 p-2.5 rounded border border-rose-800/40 font-mono overflow-x-auto">
                        <strong>Error:</strong> {error}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
