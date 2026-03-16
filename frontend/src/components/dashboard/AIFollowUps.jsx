import React from 'react';
import {
    ChevronRight, CheckCircle, BrainCircuit, Clock, Trash2, User, ShieldPlus, Stethoscope
} from 'lucide-react';

const AIFollowUps = ({
    eligible = [],
    flagged = [],
    onSendFollowUp,
    onSimulateResponse,
    onViewEhr
}) => {
    return (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            {/* Critical Alerts (Flagged) */}
            <div className="bg-gradient-to-br from-rose-500 to-rose-600 p-10 rounded-[3.5rem] shadow-2xl shadow-rose-200">
                <div className="flex items-center space-x-3 mb-10">
                    <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
                        <BrainCircuit size={24} className="text-white" />
                    </div>
                    <h3 className="text-xl font-black text-white tracking-tight">Clinical AI: Anomalous Responses</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {flagged.length > 0 ? flagged.map((p) => (
                        <div key={p._id} className="bg-white p-8 rounded-[2.5rem] shadow-xl group hover:scale-[1.02] transition-all duration-500 border border-white/50">
                            <div className="flex justify-between items-start mb-6">
                                <div className="min-w-0">
                                    <h4 className="font-black text-slate-900 truncate uppercase tracking-tight">{p.name}</h4>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{p.contact}</p>
                                </div>
                                <span className="bg-rose-100 text-rose-600 text-[10px] font-black px-2.5 py-1 rounded-lg uppercase whitespace-nowrap">
                                    {p.followUp.patientResponse}
                                </span>
                            </div>

                            <div className="bg-rose-50/50 p-5 rounded-3xl border border-rose-100/50 mb-6">
                                <p className="text-xs font-black text-rose-900 leading-relaxed italic">
                                    "{p.followUp.aiAssessment}"
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => onViewEhr(p.patientId)}
                                    className="flex-grow bg-slate-900 text-white py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all flex items-center justify-center space-x-2"
                                >
                                    <span>Review EHR</span>
                                    <ChevronRight size={14} />
                                </button>
                                <button className="bg-slate-50 text-slate-400 p-3 rounded-2xl hover:bg-rose-50 hover:text-rose-500 transition-all border border-slate-100">
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    )) : (
                        <div className="col-span-full py-20 text-center flex flex-col items-center">
                            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-6">
                                <CheckCircle size={32} className="text-white" />
                            </div>
                            <p className="text-white/80 font-black uppercase tracking-[0.2em] text-sm">No critical clinical anomalies detected</p>
                        </div>
                    )}
                </div>
            </div>

            {/* General Monitoring Queue */}
            <div className="bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-2xl shadow-slate-100/30">
                <div className="flex justify-between items-center mb-10">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em]">AI Post-Discharge Observation Stream</h3>
                    <div className="flex items-center space-x-2 bg-primary-50 px-3 py-1.5 rounded-xl border border-primary-100">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary-500 animate-pulse" />
                        <span className="text-[10px] font-black text-primary-700 uppercase tracking-widest">Autonomous</span>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-separate border-spacing-y-4">
                        <thead className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                            <tr>
                                <th className="px-6 py-2">Patient Detail</th>
                                <th className="px-6 py-2">Last Contact</th>
                                <th className="px-6 py-2">AI Stream State</th>
                                <th className="px-6 py-2 text-right">Intervention</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {eligible.map((p) => (
                                <tr key={p._id} className="group hover:bg-slate-50 transition-all duration-300">
                                    <td className="px-6 py-6 rounded-l-[2rem]">
                                        <div className="flex items-center space-x-4">
                                            <div className="bg-slate-50 p-3 rounded-2xl text-slate-400 group-hover:bg-white group-hover:text-primary-500 transition-all shadow-sm">
                                                <User size={20} />
                                            </div>
                                            <div>
                                                <p className="font-black text-slate-900 text-sm uppercase tracking-tight">{p.name}</p>
                                                <p className="text-[10px] text-slate-400 font-bold font-mono">ID: {p.patientId}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-6">
                                        <div className="flex items-center space-x-2">
                                            <Clock size={14} className="text-slate-300" />
                                            <span className="text-xs font-bold text-slate-600">{new Date(p.consultationCompletedAt).toLocaleDateString()}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-6">
                                        <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase border tracking-widest ${p.followUp.status === 'Sent'
                                            ? 'bg-indigo-50 text-indigo-700 border-indigo-100'
                                            : 'bg-slate-100 text-slate-500 border-slate-200'
                                            }`}>
                                            {p.followUp.status === 'Sent' ? 'Monitoring Active' : 'Observation Pending'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-6 rounded-r-[2rem] text-right">
                                        <div className="flex items-center justify-end space-x-2">
                                            {p.followUp.status === 'Pending' ? (
                                                <button
                                                    onClick={() => onSendFollowUp(p._id)}
                                                    className="bg-primary-600 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-primary-700 hover:shadow-lg transition-all"
                                                >
                                                    Start AI Protocol
                                                </button>
                                            ) : (
                                                <div className="flex space-x-2">
                                                    <button
                                                        onClick={() => onSimulateResponse(p._id, 'Normal')}
                                                        className="bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase hover:bg-emerald-100 transition-all"
                                                    >
                                                        Safe Res
                                                    </button>
                                                    <button
                                                        onClick={() => onSimulateResponse(p._id, 'Worsening')}
                                                        className="bg-rose-50 text-rose-700 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase hover:bg-rose-100 transition-all"
                                                    >
                                                        Anomaly
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {eligible.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="py-20 text-center font-black text-slate-300 uppercase tracking-widest text-xs italic">
                                        Observation Stream Clear
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AIFollowUps;
