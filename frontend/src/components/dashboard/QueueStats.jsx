import React from 'react';
import { Users, Timer, CheckCircle, AlertTriangle } from 'lucide-react';

const QueueStats = ({ stats, lowStock = false }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4 duration-700 delay-100" style={{ animationFillMode: 'both' }}>
            {/* Waitlist Size */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow group">
                <div className="flex items-center space-x-5">
                    <div className="bg-primary-50 p-4 rounded-2xl text-primary-600 group-hover:bg-primary-600 group-hover:text-white transition-all duration-300">
                        <Users size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Waitlist Size</p>
                        <p className="text-3xl font-black text-slate-900 tracking-tighter">{stats.waitingCount}</p>
                    </div>
                </div>
            </div>

            {/* Avg Wait Time */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow group relative overflow-hidden">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-5">
                        <div className="bg-orange-50 p-4 rounded-2xl text-orange-600 group-hover:bg-orange-600 group-hover:text-white transition-all duration-300">
                            <Timer size={24} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Avg Wait Time</p>
                            <p className="text-3xl font-black text-slate-900 tracking-tighter">
                                {stats.avgWaitTime} <span className="text-sm font-bold text-slate-400 tracking-normal ml-1">mins</span>
                            </p>
                        </div>
                    </div>
                    {lowStock && (
                        <div className="absolute top-4 right-4 flex items-center space-x-1.5 text-red-500 bg-red-50 px-2.5 py-1 rounded-full animate-pulse border border-red-100 shadow-sm shadow-red-200/50">
                            <AlertTriangle size={12} />
                            <span className="text-[9px] font-black uppercase tracking-wider">Low Stock</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Completed Today */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow group">
                <div className="flex items-center space-x-5">
                    <div className="bg-green-50 p-4 rounded-2xl text-green-600 group-hover:bg-green-600 group-hover:text-white transition-all duration-300">
                        <CheckCircle size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Flow Rate</p>
                        <p className="text-3xl font-black text-slate-900 tracking-tighter">
                            {stats.completedToday} <span className="text-sm font-bold text-slate-400 tracking-normal ml-1">Done</span>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QueueStats;
