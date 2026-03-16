import React from 'react';
import { Activity, CheckCircle, Clock, Trash2, ShieldAlert } from 'lucide-react';

const QueueTable = ({
    consultingPatients = [],
    waitingPatients = [],
    role = '',
    isAdmin = false,
    handleComplete,
    openPatientEhr,
    deletePatient
}) => {

    const getPriorityColor = (priority) => {
        switch (priority?.toLowerCase()) {
            case 'critical': return 'bg-red-50 text-red-600 border-red-100 shadow-sm shadow-red-100/50';
            case 'high': return 'bg-orange-50 text-orange-600 border-orange-100 shadow-sm shadow-orange-100/50';
            case 'medium': return 'bg-blue-50 text-blue-600 border-blue-100 shadow-sm shadow-blue-100/50';
            default: return 'bg-slate-50 text-slate-500 border-slate-100';
        }
    };

    const isActionable = role === 'doctor' || role === 'admin';

    return (
        <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-white to-slate-50/50">
                <div className="flex items-center space-x-3">
                    <div className="p-2 bg-primary-100 rounded-xl text-primary-600">
                        <Activity size={20} />
                    </div>
                    <div>
                        <h2 className="text-lg font-black text-slate-800 tracking-tight">Clinical Workflow Queue</h2>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5 flex items-center">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-2 animate-pulse" />
                            Active Real-time Stream
                        </p>
                    </div>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-slate-50/80 text-slate-400 text-[10px] font-black uppercase tracking-[0.15em]">
                        <tr>
                            <th className="px-8 py-5 border-b border-slate-100/50">Token</th>
                            <th className="px-8 py-5 border-b border-slate-100/50">Patient Identity</th>
                            <th className="px-8 py-5 border-b border-slate-100/50">Severity</th>
                            <th className="px-8 py-5 border-b border-slate-100/50">Priority Class</th>
                            <th className="px-8 py-5 border-b border-slate-100/50">Arrival Window</th>
                            <th className="px-8 py-5 border-b border-slate-100/50 text-right">Operations</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100/60">
                        {/* Consulting Patients */}
                        {consultingPatients.map((patient) => (
                            <tr key={patient._id} className="bg-primary-50/30 hover:bg-primary-50 transition-all duration-300 group">
                                <td className="px-8 py-6">
                                    <div className="flex items-center space-x-2">
                                        <span className="text-sm font-black text-primary-600 font-mono tracking-tighter">#{patient.tokenNumber}</span>
                                    </div>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="flex flex-col">
                                        <span className="text-sm font-bold text-slate-900 leading-tight group-hover:text-primary-700 transition-colors uppercase tracking-tight">{patient.name}</span>
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mt-1">{patient.age}y • {patient.gender}</span>
                                    </div>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden max-w-[80px]">
                                        <div
                                            className={`h-full rounded-full transition-all duration-1000 ${patient.severityScore > 80 ? 'bg-red-500' : (patient.severityScore > 50 ? 'bg-orange-400' : 'bg-green-400')}`}
                                            style={{ width: `${Math.min(patient.severityScore, 100)}%` }}
                                        />
                                    </div>
                                    <span className="text-[10px] font-black text-slate-500 mt-2 block">{Math.min(patient.severityScore, 100)}% Load</span>
                                </td>
                                <td className="px-8 py-6">
                                    <span className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all ${getPriorityColor(patient.priority)}`}>
                                        {patient.priority}
                                    </span>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="flex flex-col">
                                        <span className="text-xs font-bold text-slate-700">{new Date(patient.admittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Check-in time</span>
                                    </div>
                                </td>
                                <td className="px-8 py-6 text-right">
                                    <div className="flex items-center justify-end gap-3">
                                        {isActionable ? (
                                            <button
                                                onClick={() => handleComplete(patient)}
                                                className="bg-primary-600 text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-primary-700 hover:scale-105 active:scale-95 transition-all flex items-center space-x-2 shadow-lg shadow-primary-200"
                                            >
                                                <CheckCircle size={14} />
                                                <span>Conclude Case</span>
                                            </button>
                                        ) : (
                                            <div className="flex items-center space-x-1.5 text-orange-600 bg-orange-50 px-3 py-1.5 rounded-lg border border-orange-100 animate-pulse">
                                                <Activity size={14} />
                                                <span className="text-[10px] font-black uppercase tracking-widest">In Session</span>
                                            </div>
                                        )}
                                        <button
                                            onClick={() => openPatientEhr(patient._id)}
                                            className="bg-white text-slate-600 px-4 py-2.5 rounded-xl border border-slate-200 text-[10px] font-black uppercase tracking-widest hover:border-primary-300 hover:text-primary-600 transition-all"
                                        >
                                            Portal
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}

                        {/* Waiting Patients */}
                        {waitingPatients.map((patient) => (
                            <tr key={patient._id} className="hover:bg-slate-50 transition-all duration-300 group opacity-85 hover:opacity-100">
                                <td className="px-8 py-6">
                                    <span className="text-sm font-black text-slate-400 font-mono tracking-tighter group-hover:text-slate-600 transition-colors">#{patient.tokenNumber}</span>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="flex flex-col">
                                        <span className="text-sm font-bold text-slate-700 tracking-tight uppercase">{patient.name}</span>
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mt-1">{patient.age}y • {patient.gender}</span>
                                    </div>
                                </td>
                                <td className="px-8 py-6">
                                    <span className="text-[10px] font-black text-slate-400">{Math.min(patient.severityScore, 100)}% Load</span>
                                </td>
                                <td className="px-8 py-6">
                                    <span className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all ${getPriorityColor(patient.priority)}`}>
                                        {patient.priority}
                                    </span>
                                </td>
                                <td className="px-8 py-6">
                                    <span className="text-xs font-bold text-slate-500">{new Date(patient.admittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                </td>
                                <td className="px-8 py-6 text-right">
                                    <div className="flex items-center justify-end gap-3">
                                        <div className="flex items-center space-x-1.5 text-slate-400 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                                            <Clock size={12} />
                                            <span className="text-[9px] font-black uppercase tracking-[0.15em]">Pending</span>
                                        </div>
                                        {isAdmin && (
                                            <button
                                                onClick={() => deletePatient(patient._id)}
                                                className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                                title="Revoke Permission"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                        <button
                                            onClick={() => openPatientEhr(patient._id)}
                                            className="bg-white text-slate-400 px-4 py-2.5 rounded-xl border border-slate-200 text-[10px] font-black uppercase tracking-widest hover:border-slate-400 hover:text-slate-700 transition-all font-mono"
                                        >
                                            Review
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}

                        {(!waitingPatients.length && !consultingPatients.length) && (
                            <tr>
                                <td colSpan="6" className="py-24 text-center">
                                    <div className="flex flex-col items-center">
                                        <div className="p-6 bg-slate-50 rounded-[2.5rem] mb-6 border border-dashed border-slate-200">
                                            <ShieldAlert size={48} className="text-slate-200" />
                                        </div>
                                        <p className="text-slate-400 font-black uppercase tracking-[0.25em] text-xs">No active cases in system</p>
                                        <p className="text-[10px] text-slate-300 font-bold mt-2 italic">Queue integrity verified and clear.</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default QueueTable;
