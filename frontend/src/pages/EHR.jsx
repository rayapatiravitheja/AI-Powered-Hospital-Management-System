import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { FileText, Search, PlusCircle, Stethoscope, Pill, Calendar } from 'lucide-react';
import useStore from '../store/useStore';

import { API_BASE } from '../config';

const EHR = () => {
    const [searchParams] = useSearchParams();
    const initialPatientId = searchParams.get('patientId') || '';
    const { role, username } = useStore();
    const canAddVisit = role === 'admin' || role === 'doctor';

    const [patients, setPatients] = useState([]);
    const [search, setSearch] = useState('');
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [visits, setVisits] = useState([]);
    const [loadingVisits, setLoadingVisits] = useState(false);

    const [visitForm, setVisitForm] = useState({
        doctor: username || '',
        department: '',
        diagnosis: '',
        medicines: '',
        notes: ''
    });

    const fetchPatients = useCallback(async () => {
        try {
            const res = await axios.get(`${API_BASE}/patients?limit=50${search ? `&search=${encodeURIComponent(search)}` : ''}`);
            const list = res.data?.data || [];
            setPatients(list);
            if (initialPatientId && !selectedPatient) {
                const match = list.find(p => p._id === initialPatientId || p.patientId === initialPatientId);
                if (match) setSelectedPatient(match);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to load patients');
        }
    }, [search, initialPatientId, selectedPatient]);

    const fetchVisits = useCallback(async (patientId) => {
        if (!patientId) return;
        setLoadingVisits(true);
        try {
            const res = await axios.get(`${API_BASE}/patients/${patientId}/visits`);
            setVisits(res.data?.visits || []);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to load visits');
        } finally {
            setLoadingVisits(false);
        }
    }, []);

    useEffect(() => {
        fetchPatients();
    }, [fetchPatients]);

    useEffect(() => {
        if (selectedPatient?._id) {
            fetchVisits(selectedPatient._id);
        }
    }, [selectedPatient, fetchVisits]);

    const handleAddVisit = async (e) => {
        e.preventDefault();
        if (!selectedPatient?._id) return;
        try {
            const res = await axios.post(`${API_BASE}/patients/${selectedPatient._id}/visits`, {
                doctor: visitForm.doctor || username || 'Doctor',
                department: visitForm.department,
                diagnosis: visitForm.diagnosis,
                medicines: visitForm.medicines.split(',').map(m => m.trim()).filter(Boolean),
                notes: visitForm.notes
            });
            if (res.data?.safetyAlerts?.length > 0) {
                res.data.safetyAlerts.forEach(alert => toast.error(alert, { duration: 6000 }));
            } else {
                toast.success('Visit record added');
            }
            setVisitForm({ doctor: username || '', department: '', diagnosis: '', medicines: '', notes: '' });
            fetchVisits(selectedPatient._id);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to add visit');
        }
    };

    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Electronic Health Records</h1>
                <p className="text-slate-500 mt-1">View patient visit timelines, diagnoses, and prescriptions.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white rounded-3xl border border-slate-100 p-5 space-y-4 shadow-sm">
                    <div className="relative">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search patient name or phone..."
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary-500"
                        />
                    </div>
                    <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                        {patients.map(p => (
                            <button
                                key={p._id}
                                onClick={() => setSelectedPatient(p)}
                                className={`w-full text-left p-3.5 rounded-2xl border transition-all ${selectedPatient?._id === p._id ? 'bg-primary-50 border-primary-200' : 'bg-white border-slate-100 hover:bg-slate-50'}`}
                            >
                                <p className="font-bold text-slate-900 text-sm">{p.name}</p>
                                <p className="text-xs text-slate-500">{p.patientId || p._id} • {p.contact}</p>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="lg:col-span-2 space-y-6">
                    {selectedPatient ? (
                        <>
                            {canAddVisit && (
                                <form onSubmit={handleAddVisit} className="bg-white rounded-3xl border border-slate-100 p-6 space-y-4 shadow-sm">
                                    <h2 className="font-black text-slate-900 flex items-center gap-2">
                                        <PlusCircle size={18} className="text-primary-600" />
                                        Add Visit for {selectedPatient.name}
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <input
                                            required
                                            placeholder="Doctor Name"
                                            value={visitForm.doctor}
                                            onChange={(e) => setVisitForm({ ...visitForm, doctor: e.target.value })}
                                            className="px-4 py-2.5 bg-slate-50 rounded-xl text-sm outline-none"
                                        />
                                        <input
                                            placeholder="Department"
                                            value={visitForm.department}
                                            onChange={(e) => setVisitForm({ ...visitForm, department: e.target.value })}
                                            className="px-4 py-2.5 bg-slate-50 rounded-xl text-sm outline-none"
                                        />
                                        <input
                                            required
                                            placeholder="Diagnosis"
                                            value={visitForm.diagnosis}
                                            onChange={(e) => setVisitForm({ ...visitForm, diagnosis: e.target.value })}
                                            className="px-4 py-2.5 bg-slate-50 rounded-xl text-sm outline-none md:col-span-2"
                                        />
                                        <input
                                            placeholder="Medicines (comma separated)"
                                            value={visitForm.medicines}
                                            onChange={(e) => setVisitForm({ ...visitForm, medicines: e.target.value })}
                                            className="px-4 py-2.5 bg-slate-50 rounded-xl text-sm outline-none md:col-span-2"
                                        />
                                        <textarea
                                            placeholder="Clinical Notes"
                                            value={visitForm.notes}
                                            onChange={(e) => setVisitForm({ ...visitForm, notes: e.target.value })}
                                            className="px-4 py-2.5 bg-slate-50 rounded-xl text-sm outline-none md:col-span-2 h-20"
                                        />
                                    </div>
                                    <button className="bg-primary-600 text-white px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-primary-700">
                                        Save Visit Record
                                    </button>
                                </form>
                            )}

                            <div className="bg-white rounded-3xl border border-slate-100 p-6 space-y-4 shadow-sm">
                                <h2 className="font-black text-slate-900 flex items-center gap-2">
                                    <FileText size={18} className="text-primary-600" />
                                    Visit History
                                </h2>
                                {loadingVisits ? (
                                    <p className="text-slate-500 text-sm">Loading visits...</p>
                                ) : visits.length === 0 ? (
                                    <p className="text-slate-400 text-sm">No visits recorded for this patient.</p>
                                ) : (
                                    <div className="space-y-4">
                                        {visits.map((v) => (
                                            <div key={v._id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                                                <div className="flex justify-between items-start">
                                                    <h3 className="font-black text-slate-900">{v.diagnosis}</h3>
                                                    <span className="text-xs text-slate-500 flex items-center gap-1">
                                                        <Calendar size={12} />
                                                        {new Date(v.visitDate).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-slate-600 flex items-center gap-1.5">
                                                    <Stethoscope size={12} />
                                                    {v.doctor} {v.department ? `(${v.department})` : ''}
                                                </p>
                                                {v.medicines?.length > 0 && (
                                                    <div className="flex flex-wrap gap-1.5 pt-1">
                                                        {v.medicines.map((m, idx) => (
                                                            <span key={idx} className="px-2.5 py-1 bg-white rounded-lg text-xs font-bold text-slate-700 border border-slate-200 flex items-center gap-1">
                                                                <Pill size={11} className="text-primary-500" />
                                                                {m}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                                {v.notes && <p className="text-xs text-slate-500 italic">"{v.notes}"</p>}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-16 text-center text-slate-400">
                            Select a patient from the list to view or add EHR records.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default EHR;
