import React from 'react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, Cell, PieChart, Pie
} from 'recharts';
import { TrendingUp, Users, Clock, AlertTriangle, Activity, Zap } from 'lucide-react';

const AnalyticsDashboard = ({ data = {}, peakHours = [], forecast = [] }) => {

    const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

    return (
        <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 space-y-12">
            {/* Top Row: Quick Insights */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-100/40">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center">
                        <Zap size={14} className="text-primary-500 mr-2" />
                        Efficiency Index
                    </p>
                    <div className="flex items-end justify-between">
                        <h4 className="text-4xl font-black text-slate-900">92<span className="text-xl text-primary-500">%</span></h4>
                        <div className="text-green-500 text-[10px] font-black flex items-center bg-green-50 px-2 py-1 rounded-lg">
                            <TrendingUp size={12} className="mr-1" />
                            +4.2%
                        </div>
                    </div>
                </div>

                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-100/40">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center">
                        <Users size={14} className="text-emerald-500 mr-2" />
                        Patient Turnover
                    </p>
                    <div className="flex items-end justify-between">
                        <h4 className="text-4xl font-black text-slate-900">{data?.totalPatientsToday || 0}</h4>
                        <p className="text-[10px] text-slate-400 font-bold mb-1">Total Visits</p>
                    </div>
                </div>

                {data?.lowStock?.length > 0 && (
                    <div className="bg-rose-50 p-8 rounded-[2.5rem] border border-rose-100 shadow-xl shadow-rose-100/20 col-span-1 md:col-span-2">
                        <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest mb-4 flex items-center">
                            <AlertTriangle size={14} className="mr-2" />
                            Critical Resource Alert
                        </p>
                        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                            {data.lowStock.map((item, i) => (
                                <div key={i} className="bg-white/80 px-4 py-3 rounded-2xl border border-rose-200 shrink-0">
                                    <p className="text-[11px] font-black text-slate-900 uppercase tracking-tighter">{item.name}</p>
                                    <p className="text-[9px] text-rose-500 font-black">{item.stock} left</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-2xl shadow-slate-100/50">
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h3 className="text-xl font-black text-slate-900 tracking-tight">Hourly Patient Density</h3>
                            <p className="text-xs text-slate-400 font-medium">Real-time occupancy flow per hour</p>
                        </div>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={peakHours}>
                                <defs>
                                    <linearGradient id="colorPv" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="_id" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '1.5rem', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontWeight: 800, fontSize: '10px' }}
                                />
                                <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorPv)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-2xl shadow-slate-100/50">
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h3 className="text-xl font-black text-slate-900 tracking-tight">Predictive Patient Inflow</h3>
                            <p className="text-xs text-slate-400 font-medium">AI-driven 7-day volume forecast</p>
                        </div>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={forecast}>
                                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                                <Tooltip
                                    cursor={{ fill: '#f8fafc' }}
                                    contentStyle={{ borderRadius: '1.5rem', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontWeight: 800, fontSize: '10px' }}
                                />
                                <Bar dataKey="predictedCount" radius={[8, 8, 8, 8]} barSize={32}>
                                    {forecast.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsDashboard;
