import React from 'react';

export const PageSkeleton: React.FC = () => (
  <div className="mx-auto max-w-[1536px] px-6 py-12 animate-pulse">
    <div className="mx-auto h-12 w-80 rounded-2xl bg-mint-pill/60" />
    <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-[340px] rounded-[22px] bg-paper-card border border-paper-border" />
      ))}
    </div>
  </div>
);
