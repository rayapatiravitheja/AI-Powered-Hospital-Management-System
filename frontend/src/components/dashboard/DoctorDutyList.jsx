import React from 'react';
import { Stethoscope, UserCircle } from 'lucide-react';

const DoctorDutyList = ({ doctors = [] }) => {
    const availableDoctors = doctors.filter(doc => doc.availability);

    if (availableDoctors.length === 0) return null;

    return (
        <div className="mt-16 animate-in fade-in slide-in-from-bottom-6 duration-1000">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] mb-8 flex items-center space-x-3 ml-2">
                <div className="w-8 h-px bg-slate-200" />
                <span className="bg-white px-2">Clinical Officers On Duty</span>
                <div className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" />
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                {availableDoctors.map((doc, index) => (
                    <div
                        key={doc._id}
                        className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-100/50 flex flex-col items-center text-center group hover:border-primary-200 transition-all duration-500 cursor-default"
                        style={{ animationDelay: `${index * 100}ms` }}
                    >
                        <div className="relative mb-4">
                            <div className="bg-gradient-to-br from-primary-50 to-indigo-50 p-4 rounded-[1.5rem] text-primary-600 group-hover:from-primary-600 group-hover:to-indigo-600 group-hover:text-white transition-all duration-500">
                                <UserCircle size={32} />
                            </div>
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-4 border-white shadow-sm" />
                        </div>

                        <div className="min-w-0 w-full">
                            <p className="font-black text-slate-900 text-[11px] uppercase tracking-tighter truncate leading-none mb-1.5">{doc.name}</p>
                            <div className="inline-block px-2.5 py-1 bg-primary-50 rounded-lg border border-primary-100">
                                <p className="text-[9px] text-primary-700 font-black uppercase tracking-widest leading-none">{doc.specialization}</p>
                            </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-slate-50 w-full flex justify-center space-x-3 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                            <Stethoscope size={14} className="text-slate-200" />
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-100 mt-1.5" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DoctorDutyList;
