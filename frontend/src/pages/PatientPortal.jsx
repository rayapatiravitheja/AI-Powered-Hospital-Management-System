import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
    Search, Clock, Activity, Receipt, CheckCircle, Pill, Timer,
    ArrowRight, User, Stethoscope, Calendar,
    Heart, ChevronRight, ClipboardList, PlusCircle
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const PatientPortal = () => {

    // Auth State
    const [patient, setPatient] = useState(null);
    const [loginForm, setLoginForm] = useState({ name: '', contact: '', age: '', gender: 'Male' });
    const [isLoggingIn, setIsLoggingIn] = useState(false);

    // Navigation State
    const [activeTab, setActiveTab] = useState('queue'); // 'queue', 'booking', 'records'

    // Queue Tracking State
    const [trackingToken, setTrackingToken] = useState('');
    const [liveQueueData, setLiveQueueData] = useState(null);
    const [searchingToken, setSearchingToken] = useState(false);

    // Booking State
    const [bookingData, setBookingData] = useState({ doctorId: '', date: '', startTime: '', reason: '' });

    // Records State
    const [prescriptions, setPrescriptions] = useState([]);
    const [loadingRecords, setLoadingRecords] = useState(false);

    // Estimator State
    const [facilities, setFacilities] = useState([]);
    const [selectedServices, setSelectedServices] = useState([]);
    const [estimatorTotal, setEstimatorTotal] = useState(0);

    const API_BASE = 'http://localhost:5000/api';

    // Persist session
    useEffect(() => {
        const saved = localStorage.getItem('activePatient');
        if (saved) setPatient(JSON.parse(saved));
    }, []);

    const handleLogin = async (e) => {
        if (e) e.preventDefault();
        setIsLoggingIn(true);
        try {
            const res = await axios.post(`${API_BASE}/patients/login`, {
                name: loginForm.name,
                contact: loginForm.contact
            });
            const data = res.data;
            setPatient(data);
            localStorage.setItem('activePatient', JSON.stringify(data));
            localStorage.setItem('userRole', 'patient');
            localStorage.setItem('username', data.name);
            toast.success(`Welcome back, ${data.name}!`, { icon: '👋' });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Profile not found. Please register during booking.');
        } finally {
            setIsLoggingIn(false);
        }
    };


    const trackToken = async (e) => {
        if (e) e.preventDefault();
        setSearchingToken(true);
        try {
            const res = await axios.get(`${API_BASE}/patients/token/${trackingToken}`);
            setLiveQueueData(res.data);
        } catch {
            toast.error('Token not found in active queue');
        } finally {
            setSearchingToken(false);
        }
    };

    const bookAppointment = async () => {
        // Validation for new patient
        if (!patient && (!loginForm.name || !loginForm.contact)) {
            toast.error('Please enter your identity details first');
            return;
        }

        try {
            const payload = {
                ...(patient ? { name: patient.name, contact: patient.contact } : loginForm),
                date: bookingData.date,
                reason: bookingData.reason,
                symptoms: bookingData.reason // Used for AI triage
            };

            const res = await axios.post(`${API_BASE}/patients/intelligent-book`, payload);
            toast.success('Intelligent Booking Successful!');

            setActiveTab('queue');
            setTrackingToken(res.data.appointment.tokenNumber);

            // Auto-update tracking view
            const trackingRes = await axios.get(`${API_BASE}/patients/token/${res.data.appointment.tokenNumber}`);
            setLiveQueueData(trackingRes.data);

        } catch (err) {
            toast.error(err.response?.data?.message || 'Booking failed');
        }
    };

    const fetchPrescriptions = useCallback(async () => {
        if (!patient?._id) return;
        setLoadingRecords(true);
        try {
            const res = await axios.get(`${API_BASE}/patients/${patient._id}/prescriptions`);
            setPrescriptions(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoadingRecords(false);
        }
    }, [patient]);

    const fetchFacilities = useCallback(async () => {
        try {
            const res = await axios.get(`${API_BASE}/facilities`);
            setFacilities(res.data);
        } catch(err) {
            console.error(err);
        }
    }, []);

    useEffect(() => {
        if (activeTab === 'records') fetchPrescriptions();
        if (activeTab === 'estimate' && facilities.length === 0) fetchFacilities();
    }, [activeTab, fetchPrescriptions, fetchFacilities, facilities.length]);

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4">
            {!patient && activeTab !== 'booking' && activeTab !== 'queue' ? (
                /* Entry View */
                <div className="max-w-md mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4">
                    <div className="text-center space-y-2">
                        <div className="bg-primary-50 text-primary-600 inline-block px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-2 border border-primary-100">Patient Access</div>
                        <h2 className="text-4xl font-black text-slate-900 tracking-tighter leading-tight">Your Health, <br /><span className="text-primary-600">Simplified.</span></h2>
                        <p className="text-slate-500 font-medium">Safe clinical access via registered contact number</p>
                    </div>

                    <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-slate-100">
                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-8 text-center">Identity Check</h3>
                        <form onSubmit={handleLogin} className="space-y-6">
                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Full Name</label>
                                <div className="relative">
                                    <User className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                                    <input
                                        type="text"
                                        className="w-full bg-slate-50 border-2 border-slate-50 p-5 pl-14 rounded-2xl font-bold focus:border-primary-500 focus:bg-white transition-all outline-none"
                                        placeholder="John Doe"
                                        value={loginForm.name}
                                        onChange={e => setLoginForm({ ...loginForm, name: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Contact Number</label>
                                <div className="relative">
                                    <Activity className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                                    <input
                                        type="tel"
                                        className="w-full bg-slate-50 border-2 border-slate-50 p-5 pl-14 rounded-2xl font-bold focus:border-primary-500 focus:bg-white transition-all outline-none"
                                        placeholder="Your registered mobile"
                                        value={loginForm.contact}
                                        onChange={e => setLoginForm({ ...loginForm, contact: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                            <button
                                disabled={isLoggingIn}
                                className="w-full bg-slate-900 hover:bg-black text-white py-5 rounded-2xl font-black text-lg transition-all shadow-xl active:scale-[0.98] disabled:opacity-50"
                            >
                                {isLoggingIn ? 'Verifying...' : 'Access My Health Records'}
                            </button>
                            <div className="flex items-center gap-4 py-2">
                                <div className="h-px bg-slate-100 flex-grow"></div>
                                <span className="text-[10px] font-black text-slate-300 uppercase">New Here?</span>
                                <div className="h-px bg-slate-100 flex-grow"></div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <button type="button" onClick={() => setActiveTab('booking')} className="bg-primary-50 text-primary-600 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-primary-100 transition-all border border-primary-100">Book Slot</button>
                                <button type="button" onClick={() => setActiveTab('queue')} className="bg-slate-50 text-slate-600 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-100 transition-all border border-slate-100">Track Token</button>
                            </div>
                        </form>
                    </div>
                </div>
            ) : (
                /* Authenticated / Direct Actions View */
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                    {/* Tab Navigation */}
                    <div className="flex bg-white p-2 rounded-2xl shadow-sm border border-slate-100 mb-8 overflow-x-auto">
                        {[
                            { id: 'queue', label: 'Queue Status', icon: Timer },
                            { id: 'booking', label: 'Intelligent Booking', icon: Calendar },
                            { id: 'estimate', label: 'Bill Estimator', icon: Receipt },
                            { id: 'records', label: 'Medical History', icon: ClipboardList }
                        ].map(tab => {
                            // Records tab only for logged in patients
                            if (tab.id === 'records' && !patient) return null;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-black text-[11px] uppercase tracking-widest transition-all whitespace-nowrap ${activeTab === tab.id ? 'bg-primary-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
                                >
                                    <tab.icon size={16} />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    {/* TAB: Queue Tracker */}
                    {activeTab === 'queue' && (
                        <div className="space-y-6">
                            <section className="bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100 text-center">
                                <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-10">Live Token Tracking</h3>
                                <form onSubmit={trackToken} className="max-w-md mx-auto space-y-4">
                                    <div className="relative">
                                        <Timer className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" size={24} />
                                        <input
                                            type="text"
                                            className="w-full bg-slate-50 border-2 border-slate-50 py-6 pl-16 pr-6 rounded-3xl text-3xl font-black placeholder:text-slate-300 outline-none focus:border-primary-500 focus:bg-white transition-all"
                                            placeholder="Token #"
                                            value={trackingToken}
                                            onChange={e => setTrackingToken(e.target.value.toUpperCase())}
                                            required
                                        />
                                    </div>
                                    <button
                                        disabled={searchingToken}
                                        className="w-full bg-primary-600 text-white py-5 rounded-3xl font-black shadow-lg hover:bg-primary-700 transition-all disabled:opacity-50"
                                    >
                                        {searchingToken ? 'Syncing...' : 'Check My Position'}
                                    </button>
                                    {!patient && <button type="button" onClick={() => setActiveTab('records')} className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-4">Login to view history &rarr;</button>}
                                </form>

                                {liveQueueData && (
                                    <div className="mt-12 p-8 bg-slate-50 rounded-[2rem] animate-in zoom-in-95 border-2 border-primary-100">
                                        <p className="text-[10px] font-black text-primary-600 uppercase tracking-widest mb-2">Patient: {liveQueueData.name}</p>
                                        <h4 className="text-6xl font-black text-slate-900 mb-4">{liveQueueData.tokenNumber}</h4>
                                        <div className="flex justify-center gap-2">
                                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${liveQueueData.status === 'Waiting' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
                                                {liveQueueData.status}
                                            </span>
                                        </div>
                                        <p className="mt-6 text-sm text-slate-500 font-medium">Department: <span className="text-slate-900 font-bold uppercase">{liveQueueData.department || 'General'}</span></p>
                                    </div>
                                )}
                            </section>
                        </div>
                    )}

                    {/* TAB: Booking */}
                    {activeTab === 'booking' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
                            <section className="bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100">
                                <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-10 text-center">AI Intelligent Consultation</h3>

                                {!patient && (
                                    <div className="bg-slate-50 p-6 rounded-3xl mb-8 border border-slate-100 space-y-4">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Identity Details</p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <input type="text" className="w-full bg-white p-4 rounded-xl font-bold border border-slate-200" value={loginForm.name} onChange={e => setLoginForm({ ...loginForm, name: e.target.value })} placeholder="Full Name" />
                                            <input type="tel" className="w-full bg-white p-4 rounded-xl font-bold border border-slate-200" value={loginForm.contact} onChange={e => setLoginForm({ ...loginForm, contact: e.target.value })} placeholder="Contact Number" />
                                            <input type="number" className="w-full bg-white p-4 rounded-xl font-bold border border-slate-200" value={loginForm.age} onChange={e => setLoginForm({ ...loginForm, age: e.target.value })} placeholder="Age" />
                                            <select className="w-full bg-white p-4 rounded-xl font-bold border border-slate-200" value={loginForm.gender} onChange={e => setLoginForm({ ...loginForm, gender: e.target.value })}>
                                                <option>Male</option>
                                                <option>Female</option>
                                                <option>Other</option>
                                            </select>
                                        </div>
                                    </div>
                                )}

                                <div className="space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">1. Describe Your Symptoms (Our AI will match you to a specialist)</label>
                                        <textarea
                                            className="w-full bg-slate-50 p-6 rounded-3xl font-bold border-2 border-slate-50 focus:border-primary-500 focus:bg-white transition-all outline-none min-h-[120px]"
                                            placeholder="Example: I have severe headache and nausea since yesterday..."
                                            value={bookingData.reason}
                                            onChange={e => setBookingData({ ...bookingData, reason: e.target.value })}
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">2. Preferred Date</label>
                                            <input
                                                type="date"
                                                className="w-full bg-slate-50 p-5 rounded-2xl font-black text-slate-700 border-2 border-slate-50 focus:border-primary-500 focus:bg-white transition-all outline-none"
                                                onChange={e => setBookingData({ ...bookingData, date: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => bookAppointment()}
                                        disabled={!bookingData.reason || !bookingData.date}
                                        className="w-full bg-primary-600 text-white py-5 rounded-[2rem] font-black text-lg shadow-xl shadow-primary-100 hover:bg-primary-700 transition-all active:scale-95 disabled:opacity-50"
                                    >
                                        Confirm AI Intelligent Booking
                                    </button>
                                    <p className="text-[9px] text-center font-bold text-slate-400 uppercase tracking-widest animate-pulse">Our engine will auto-select the best doctor with least load.</p>
                                </div>
                            </section>
                        </div>
                    )}

                    {/* TAB: Estimator */}
                    {activeTab === 'estimate' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                            <section className="bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100">
                                <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-8 text-center">Cost Estimator</h3>
                                
                                <div className="space-y-4 max-h-80 overflow-y-auto pr-4 mb-8 custom-scrollbar">
                                    {facilities.map(fac => (
                                        <div key={fac._id} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100 shadow-sm hover:border-primary-100 transition-colors cursor-pointer"
                                             onClick={() => {
                                                 const isSelected = selectedServices.find(s => s._id === fac._id);
                                                 if (isSelected) {
                                                     setSelectedServices(selectedServices.filter(s => s._id !== fac._id));
                                                     setEstimatorTotal(prev => prev - fac.price);
                                                 } else {
                                                     setSelectedServices([...selectedServices, fac]);
                                                     setEstimatorTotal(prev => prev + fac.price);
                                                 }
                                             }}>
                                            <div>
                                                <h4 className="font-bold text-slate-800">{fac.name}</h4>
                                                <p className="text-[10px] uppercase font-black tracking-widest text-primary-500">{fac.department}</p>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className="font-black text-slate-900">₹{fac.price}</span>
                                                <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all ${selectedServices.find(s => s._id === fac._id) ? 'bg-primary-500 border-primary-500 text-white' : 'border-slate-300 border-transparent'}`}>
                                                    {selectedServices.find(s => s._id === fac._id) && <CheckCircle size={14} />}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                
                                <div className="bg-slate-900 p-6 rounded-3xl flex justify-between items-center text-white shadow-2xl">
                                    <div>
                                        <p className="text-[10px] font-black tracking-widest uppercase text-slate-400">Estimated Total</p>
                                        <p className="text-3xl font-black">₹{estimatorTotal}</p>
                                    </div>
                                    <div className="bg-primary-500 p-3 rounded-2xl">
                                        <Receipt size={24} />
                                    </div>
                                </div>
                                <p className="text-[9px] font-bold text-slate-400 mt-4 text-center">Note: This is an estimated cost. Final billing may vary based on doctor's prescription.</p>
                            </section>
                        </div>
                    )}

                    {/* TAB: Records */}
                    {activeTab === 'records' && patient && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-left-4">
                            <div className="grid grid-cols-1 gap-6">
                                {loadingRecords ? (
                                    [1, 2].map(i => (
                                        <div key={i} className="bg-slate-100 h-40 rounded-3xl animate-pulse"></div>
                                    ))
                                ) : prescriptions.length > 0 ? prescriptions.map(rec => (
                                    <div key={rec.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-50 shadow-xl overflow-hidden relative group">
                                        <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:scale-110 transition-transform">
                                            <ClipboardList size={80} />
                                        </div>
                                        <div className="flex justify-between items-start mb-6">
                                            <div>
                                                <p className="text-[10px] font-black text-primary-600 uppercase tracking-widest">{new Date(rec.date).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                                                <h4 className="text-xl font-black text-slate-900 mt-1">{rec.diagnosis}</h4>
                                            </div>
                                            <div className="bg-slate-900 text-white p-2 rounded-xl">
                                                <Receipt size={16} />
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-2">
                                                <Stethoscope size={14} className="text-slate-400" />
                                                <p className="text-xs font-bold text-slate-600">Specialist: {rec.doctor} ({rec.department})</p>
                                            </div>
                                            <div className="bg-slate-50 p-6 rounded-2xl space-y-3">
                                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest underline decoration-primary-500">Prescription Data</p>
                                                <div className="flex flex-wrap gap-2">
                                                    {rec.medicines?.map((med, i) => (
                                                        <span key={i} className="bg-white px-3 py-1.5 rounded-lg text-[10px] font-black text-slate-700 border border-slate-100 shadow-sm flex items-center gap-2">
                                                            <Pill size={12} className="text-primary-500" />
                                                            {med}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                            {rec.notes && (
                                                <div className="p-4 bg-primary-50/50 rounded-xl border-l-4 border-primary-500">
                                                    <p className="text-[11px] text-slate-500 italic font-medium leading-relaxed">
                                                        "{rec.notes}"
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )) : (
                                    <div className="text-center py-20 bg-white rounded-[3rem] border border-dashed border-slate-200">
                                        <ClipboardList size={40} className="mx-auto text-slate-200 mb-4" />
                                        <p className="text-slate-400 font-bold tracking-tight">No health records yet. Visit a doctor to populate your timeline.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default PatientPortal;
