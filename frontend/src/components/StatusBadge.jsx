import React from 'react';

export default function StatusBadge({ status }) {
  const normalizedStatus = status ? status.toLowerCase() : 'pending';

  let bgClass = 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30';
  let label = 'Pending';
  let dotClass = 'bg-yellow-400';

  if (normalizedStatus === 'success') {
    bgClass = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    label = 'Success';
    dotClass = 'bg-emerald-400';
  } else if (normalizedStatus === 'failed') {
    bgClass = 'bg-rose-500/10 text-rose-400 border-rose-500/30';
    label = 'Failed';
    dotClass = 'bg-rose-400';
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full border ${bgClass}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
      {label}
    </span>
  );
}
