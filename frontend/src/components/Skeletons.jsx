import React from 'react';

export const CardSkeleton = () => (
  <div className="glass-card p-6 animate-pulse-slow">
    <div className="h-4 bg-slate-200 dark:bg-[#223026] rounded w-1/3 mb-4"></div>
    <div className="h-8 bg-slate-350 dark:bg-forest/20 rounded w-2/3 mb-3"></div>
    <div className="h-3 bg-slate-200 dark:bg-[#223026] rounded w-1/2"></div>
  </div>
);

export const ChartSkeleton = () => (
  <div className="glass-card p-6 animate-pulse-slow flex flex-col justify-between h-[300px]">
    <div className="h-5 bg-slate-200 dark:bg-[#223026] rounded w-1/4 mb-6"></div>
    <div className="flex-1 flex items-end space-x-3">
      <div className="bg-slate-200 dark:bg-[#223026] rounded-t w-full h-[30%]"></div>
      <div className="bg-slate-200 dark:bg-[#223026] rounded-t w-full h-[60%]"></div>
      <div className="bg-slate-200 dark:bg-[#223026] rounded-t w-full h-[45%]"></div>
      <div className="bg-slate-200 dark:bg-[#223026] rounded-t w-full h-[80%]"></div>
      <div className="bg-slate-200 dark:bg-[#223026] rounded-t w-full h-[55%]"></div>
      <div className="bg-slate-200 dark:bg-[#223026] rounded-t w-full h-[70%]"></div>
    </div>
  </div>
);

export const TextSkeleton = () => (
  <div className="space-y-3 animate-pulse-slow">
    <div className="h-4 bg-slate-200 dark:bg-[#223026] rounded w-full"></div>
    <div className="h-4 bg-slate-200 dark:bg-[#223026] rounded w-5/6"></div>
    <div className="h-4 bg-slate-200 dark:bg-[#223026] rounded w-4/5"></div>
    <div className="h-4 bg-slate-200 dark:bg-[#223026] rounded w-2/3"></div>
  </div>
);

export const CoachSkeleton = () => (
  <div className="glass-card p-6 space-y-6 animate-pulse-slow">
    <div className="flex items-center space-x-3">
      <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-[#223026]"></div>
      <div className="space-y-2 flex-1">
        <div className="h-4 bg-slate-200 dark:bg-[#223026] rounded w-1/4"></div>
        <div className="h-3 bg-slate-200 dark:bg-[#223026] rounded w-1/3"></div>
      </div>
    </div>
    <div className="space-y-3">
      <div className="h-4 bg-slate-200 dark:bg-[#223026] rounded w-full"></div>
      <div className="h-4 bg-slate-200 dark:bg-[#223026] rounded w-11/12"></div>
      <div className="h-4 bg-slate-200 dark:bg-[#223026] rounded w-4/5"></div>
    </div>
  </div>
);
