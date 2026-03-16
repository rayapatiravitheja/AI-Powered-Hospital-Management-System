import React from 'react';

export const StatsSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
        {[1, 2, 3].map(i => (
            <div key={i} className="bg-slate-50 p-6 rounded-3xl h-24" />
        ))}
    </div>
);

export const TableSkeleton = () => (
    <div className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden animate-pulse mt-8">
        <div className="h-20 bg-slate-50 border-b border-slate-100" />
        <div className="p-8 space-y-6">
            {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="flex justify-between items-center">
                    <div className="h-4 bg-slate-50 rounded w-1/6" />
                    <div className="h-4 bg-slate-50 rounded w-1/4" />
                    <div className="h-4 bg-slate-50 rounded w-1/6" />
                    <div className="h-4 bg-slate-50 rounded w-1/12" />
                </div>
            ))}
        </div>
    </div>
);

export const ChartSkeleton = () => (
    <div className="bg-white p-8 rounded-3xl border border-slate-100 animate-pulse h-80">
        <div className="h-6 bg-slate-50 rounded w-1/4 mb-8" />
        <div className="h-48 bg-slate-50 rounded italic flex items-center justify-center text-slate-200">
            Generating real-time analytics...
        </div>
    </div>
);
