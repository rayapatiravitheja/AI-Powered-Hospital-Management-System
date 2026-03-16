import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
    ArrowRight, CheckCircle, Trash2, TrendingUp, AlertTriangle,
    FileText, Calendar, Printer, BarChart, MessageCircle, Sparkles,
    Stethoscope, UserCircle, Receipt, ClipboardList, Timer, Plus, Minus,
    Clock, Activity, ShieldPlus, Search, X
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import io from 'socket.io-client';
import { jsPDF } from 'jspdf';
import { useNavigate } from 'react-router-dom';

import useStore from '../store/useStore';
import QueueStats from '../components/dashboard/QueueStats';
import QueueTable from '../components/dashboard/QueueTable';
import DoctorDutyList from '../components/dashboard/DoctorDutyList';
import AnalyticsDashboard from '../components/dashboard/AnalyticsDashboard';
import AIFollowUps from '../components/dashboard/AIFollowUps';
import { StatsSkeleton, TableSkeleton, ChartSkeleton } from '../components/SkeletonLoader';

const Dashboard = () => {
    const navigate = useNavigate();
    const {
        role, userId,
        patients, consultingPatients, queueStats, analyticsData, loadingQueue,
        peakHoursData, forecastData,
        fetchQueue, fetchStats, fetchAnalytics,
        medicines, fetchMedicines,
        facilities, fetchFacilities,
        recommendations, setRecommendations,
        followUpEligible, fetchFollowUpEligible,
        followUpFlagged, fetchFollowUpFlagged,
        ehrVisits, setEhrVisits, ehrLoading, setEhrLoading, ehrSaveStatus, setEhrSaveStatus
    } = useStore();

    const downloadInvoice = () => {
        if (!generatedBill || !currentPatient) return;
        const doc = new jsPDF();
        doc.setFontSize(22);
        doc.text("HQMS AI HOSPITAL", 20, 20);
        doc.setFontSize(10);
        doc.text("Clinical Intelligence & Operations", 20, 26);
        doc.setFontSize(12);
        doc.text(`Bill #: ${generatedBill.billNumber}`, 140, 20);
        doc.text(`Date: ${new Date().toLocaleDateString()}`, 140, 26);
        doc.line(20, 32, 190, 32);
        doc.text(`Patient Name: ${currentPatient.name}`, 20, 42);
        doc.text(`Age/Gender: ${currentPatient.age}y / ${currentPatient.gender}`, 20, 48);
        doc.text(`Contact: ${currentPatient.contact}`, 20, 54);
        let y = 70;
        doc.setFillColor(241, 245, 249);
        doc.rect(20, y - 6, 170, 8, 'F');
        doc.setFont(undefined, 'bold');
        doc.text("Description", 24, y);
        doc.text("Qty", 120, y);
        doc.text("Price", 140, y);
        doc.text("Amount", 170, y);
        doc.setFont(undefined, 'normal');
        y += 10;
        generatedBill.items.forEach(item => {
            doc.text(item.description, 24, y);
            doc.text(String(item.quantity), 120, y);
            doc.text(String(item.unitPrice), 140, y);
            doc.text(String(item.amount), 170, y);
            y += 8;
        });
        doc.line(20, y, 190, y);
        y += 10;
        const total = generatedBill.items.reduce((acc, i) => acc + (i.amount || 0), 0);
        doc.setFont(undefined, 'bold');
        doc.text(`Total Amount:`, 140, y);
        doc.text(`INR ${total}`, 170, y);
        doc.setFont(undefined, 'italic');
        doc.setFontSize(10);
        doc.text("Thank you for choosing HQMS AI Hospital.", 20, 280);
        doc.save(`Invoice_${generatedBill.billNumber}.pdf`);
    };

    const [view, setView] = useState('queue');
    const [doctors, setDoctors] = useState([]);
    const [recentBills, setRecentBills] = useState([]);
    const [medSearch, setMedSearch] = useState('');
    const [facilitySearch, setFacilitySearch] = useState('');

    // UI Modals & Billing
    const [showBillModal, setShowBillModal] = useState(false);
    const [currentPatient, setCurrentPatient] = useState(null);
    const [billItems, setBillItems] = useState([{ description: 'Consultation Fee', quantity: 1, unitPrice: 500, amount: 500 }]);
    const [billNotes, setBillNotes] = useState('');
    const [generatedBill, setGeneratedBill] = useState(null);

    const isAdmin = role === 'admin';

    const fetchData = useCallback(async () => {
        fetchQueue();
        fetchStats();
        fetchMedicines();
        fetchFacilities();
        fetchFollowUpEligible();
        fetchFollowUpFlagged();
        if (isAdmin) fetchAnalytics();

        try {
            const token = localStorage.getItem('token');
            const canViewBills = isAdmin || role === 'receptionist' || role === 'pharmacist';

            const requests = [
                axios.get('http://localhost:5000/api/doctors/public'),
                canViewBills
                    ? axios.get('http://localhost:5000/api/bills', {
                        headers: token ? { Authorization: `Bearer ${token}` } : {}
                    })
                    : Promise.resolve({ data: [] })
            ];

            const [docsRes, billsRes] = await Promise.all(requests);
            setDoctors(Array.isArray(docsRes?.data) ? docsRes.data : []);
            setRecentBills(Array.isArray(billsRes?.data) ? billsRes.data.slice(0, 5) : []);
        } catch (err) {
            console.error('Core data fetch error:', err);
            setDoctors([]);
            setRecentBills([]);
        }
    }, [isAdmin, role, fetchQueue, fetchStats, fetchMedicines, fetchFacilities, fetchFollowUpEligible, fetchFollowUpFlagged, fetchAnalytics]);

    const handleSendFollowUp = async (id) => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(`http://localhost:5000/api/patients/${id}/follow-up/send`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success(res.data.message, { icon: '🤖' });
            fetchData();
        } catch (err) {
            console.error('Follow-up error:', err);
            toast.error('Failed to initiate AI follow-up');
        }
    };

    const handleSimulateResponse = async (id, response) => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(`http://localhost:5000/api/patients/${id}/follow-up/respond`, { response }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response === 'Worsening' || response === 'Critical') {
                toast.error('AI ALERT: Patient health declining!', { icon: '🚨', duration: 5000 });
            } else {
                toast.success('Patient response recorded: Positive', { icon: '✨' });
            }
            fetchData();
        } catch (err) {
            console.error('Simulate response error:', err);
            toast.error('Failed to record simulation');
        }
    };


    const processNext = async () => {
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5000/api/queue/next', {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Called next patient');
            fetchData();
        } catch {
            toast.error('Queue is empty or error processing');
        }
    };

    const handleComplete = async (patient) => {
        setCurrentPatient(patient);
        setShowBillModal(true);
        setGeneratedBill(null);
        setBillItems([{ description: 'Consultation Fee', quantity: 1, unitPrice: 500, amount: 500 }]);
        setBillNotes('');
        setMedSearch('');
        setFacilitySearch('');
        setRecommendations([]);
        setEhrVisits([]);
        setEhrLoading(true);
        setEhrSaveStatus(null);

        // Fetch symptom-table recommendations and latest EHR context in parallel for consultation view.
        try {
            const [recommendationsRes, visitsRes] = await Promise.all([
                axios.post('http://localhost:5000/api/recommendations/symptoms', { symptoms: patient.symptoms }),
                axios.get(`http://localhost:5000/api/patients/${patient._id}/visits`)
            ]);

            const symptomBasedRecommendations = recommendationsRes.data || [];

            if (symptomBasedRecommendations.length > 0) {
                setRecommendations(symptomBasedRecommendations);
            } else {
                try {
                    const fallbackRes = await axios.post('http://127.0.0.1:5001/recommend', { symptoms: patient.symptoms });
                    setRecommendations(fallbackRes.data || []);
                } catch {
                    setRecommendations([]);
                }
            }

            setEhrVisits(visitsRes.data?.visits || []);
        } catch (err) {
            console.error('Consultation context fetch error:', err);
            try {
                const fallbackRes = await axios.post('http://127.0.0.1:5001/recommend', { symptoms: patient.symptoms });
                setRecommendations(fallbackRes.data || []);
            } catch {
                setRecommendations([]);
            }
            setEhrVisits([]);
        } finally {
            setEhrLoading(false);
        }
    };

    const submitBillAndComplete = async () => {
        try {
            const token = localStorage.getItem('token');
            const visitDiagnosis = (billNotes || '').trim() || 'General Consultation';
            const itemDescriptions = billItems
                .map(item => (item.description || '').trim())
                .filter(Boolean);
            const uniqueItems = [...new Set(itemDescriptions)];

            const labKeywords = ['test', 'scan', 'lab', 'xray', 'x-ray', 'mri', 'ct'];
            const inferredLabReports = uniqueItems.filter(item =>
                labKeywords.some(keyword => item.toLowerCase().includes(keyword))
            );

            const inferredMedicines = uniqueItems.filter(item =>
                !inferredLabReports.includes(item) && item.toLowerCase() !== 'consultation fee'
            );

            const billRes = await axios.post('http://localhost:5000/api/bills/draft', {
                patientId: currentPatient._id,
                doctorNotes: billNotes,
                items: billItems
            });

            try {
                await axios.post(`http://localhost:5000/api/patients/${currentPatient._id}/visits`, {
                    doctor: localStorage.getItem('username') || 'System Doctor',
                    department: 'OPD',
                    diagnosis: visitDiagnosis,
                    symptoms: currentPatient?.symptoms || [],
                    medicines: inferredMedicines,
                    allergies: [],
                    labReports: inferredLabReports,
                    notes: billNotes || '',
                    source: 'auto'
                });
                setEhrSaveStatus('success');
            } catch (visitError) {
                console.error('Auto EHR save failed:', visitError);
                setEhrSaveStatus('failed');
                toast.error('Case completed, but EHR auto-save failed. You can add visit manually in EHR.');
            }

            setGeneratedBill(billRes.data);
            await axios.post(`http://localhost:5000/api/queue/complete/${currentPatient._id}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Consultation finalized');
            fetchData();
        } catch {
            toast.error('Error processing completion');
        }
    };

    const deletePatient = (id) => {
        toast((t) => (
            <div className="flex flex-col gap-2">
                <span className="font-bold text-slate-900">Remove from queue?</span>
                <div className="flex space-x-2 mt-1">
                    <button
                        onClick={() => { confirmDeletePatient(id); toast.dismiss(t.id); }}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
                    >
                        Remove
                    </button>
                    <button
                        onClick={() => toast.dismiss(t.id)}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        ), { duration: 5000, icon: '⚠️' });
    };

    const openPatientEhr = (patientId) => {
        navigate(`/ehr?patientId=${patientId}`);
    };

    const confirmDeletePatient = async (id) => {
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5000/api/patients/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Patient removed');
            fetchData();
        } catch {
            toast.error('Error removing patient');
        }
    };

    useEffect(() => {
        fetchData();

        // Socket.io connection
        const socket = io('http://localhost:5000');

        socket.on('connect', () => console.log('Dashboard connected to socket'));

        socket.on('queue_updated', (data) => {
            console.log('Real-time update:', data);
            fetchData();
            if (data.action === 'register') {
                toast('New patient registered', { icon: '👋' });
            }
        });

        // Fallback polling (every 60s)
        const interval = setInterval(fetchData, 60000);

        return () => {
            socket.disconnect();
            clearInterval(interval);
        };
    }, [fetchData]);

    const addItem = () => setBillItems([...billItems, { description: '', quantity: 1, unitPrice: 0, amount: 0 }]);
    const removeItem = (index) => setBillItems(billItems.filter((_, i) => i !== index));
    const updateItem = (index, field, value) => {
        const newItems = [...billItems];
        if (field === 'quantity') {
            newItems[index].quantity = Number(value) || 1;
        } else if (field === 'unitPrice') {
            newItems[index].unitPrice = Number(value) || 0;
        } else if (field === 'description') {
            newItems[index].description = value;
        } else if (field === 'amount') {
            newItems[index].amount = Number(value) || 0;
        }

        // Re-calculate amount if quantity or unitPrice changed
        if (field === 'quantity' || field === 'unitPrice') {
            newItems[index].amount = newItems[index].quantity * newItems[index].unitPrice;
        }

        setBillItems(newItems);
    };


    const addMedicineToBill = (med) => {
        setBillItems([...billItems, { description: med.name, quantity: 1, unitPrice: med.price, amount: med.price }]);
        setMedSearch('');
    };

    const addFacilityToBill = (facility) => {
        setBillItems([...billItems, { description: facility.name, quantity: 1, unitPrice: facility.price, amount: facility.price }]);
        setFacilitySearch('');
    };


    const doctorAssignedConsulting = (consultingPatients || []).filter((p) => String(p.assignedDoctor || '') === String(userId || ''));
    const displayConsulting = role === 'doctor'
        ? (doctorAssignedConsulting.length > 0 ? doctorAssignedConsulting : (consultingPatients || []))
        : (consultingPatients || []);
    const recommendationTitleMap = {
        medicine: 'Medicines',
        facility: 'Services / Tests',
        service: 'Services / Tests',
        test: 'Services / Tests',
        instruction: 'Expert Advice'
    };
    const groupedRecommendations = recommendations.reduce((acc, rec) => {
        const key = String(rec?.type || rec?.category || 'other').toLowerCase();
        if (!acc[key]) acc[key] = [];
        acc[key].push(rec);
        return acc;
    }, {});

    const filteredMeds = medSearch
        ? medicines
            .filter(m => m.name.toLowerCase().includes(medSearch.toLowerCase()))
            .slice(0, 10)
        : [];

    const filteredFacilities = facilitySearch
        ? facilities
            .filter(f => f.name.toLowerCase().includes(facilitySearch.toLowerCase()))
            .slice(0, 10)
        : [];

    const latestVisit = ehrVisits[0] || null;

    if (loadingQueue && !patients.length) {
        return (
            <div className="space-y-12 p-8">
                <StatsSkeleton />
                <TableSkeleton />
            </div>
        );
    }

    return (
        <>
            <div className="space-y-10 pb-20">
                <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                    <div className="animate-in slide-in-from-left duration-700">
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Clinical Operations</h1>
                        <p className="text-slate-500 mt-2 font-medium flex items-center">
                            <Activity size={16} className="text-primary-500 mr-2" />
                            Live triage and patient flow management systems active.
                        </p>
                    </div>

                    <div className="flex items-center gap-4 animate-in slide-in-from-right duration-700">
                        <div className="bg-white p-1.5 rounded-2xl border border-slate-100 shadow-xl shadow-slate-100/50 flex items-center">
                            <button
                                onClick={() => setView('queue')}
                                className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${view === 'queue' ? 'bg-primary-600 text-white shadow-lg shadow-primary-200' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                Queue
                            </button>
                            {isAdmin && (
                                <button
                                    onClick={() => setView('analytics')}
                                    className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${view === 'analytics' ? 'bg-primary-600 text-white shadow-lg shadow-primary-200' : 'text-slate-400 hover:text-slate-600'}`}
                                >
                                    Insights
                                </button>
                            )}
                            {(isAdmin || role === 'doctor' || role === 'receptionist') && (
                                <button
                                    onClick={() => setView('followup')}
                                    className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${view === 'followup' ? 'bg-primary-600 text-white shadow-lg shadow-primary-200' : 'text-slate-400 hover:text-slate-600'}`}
                                >
                                    AI Alerts
                                </button>
                            )}
                        </div>

                        {(isAdmin || role === 'receptionist' || role === 'doctor') && (
                            <button
                                onClick={processNext}
                                className="bg-slate-900 text-white px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-[0.2em] hover:bg-black hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-slate-200 flex items-center gap-3"
                            >
                                <span>Call Next</span>
                                <ArrowRight size={16} />
                            </button>
                        )}
                    </div>
                </header>

                <QueueStats stats={queueStats} lowStock={analyticsData?.lowStock?.length > 0} />

                {view === 'queue' ? (
                    <div className="animate-in fade-in duration-1000">
                        <QueueTable
                            consultingPatients={displayConsulting}
                            waitingPatients={patients}
                            role={role}
                            isAdmin={isAdmin}
                            handleComplete={handleComplete}
                            openPatientEhr={openPatientEhr}
                            deletePatient={deletePatient}
                            processNext={processNext}
                        />

                        <DoctorDutyList doctors={doctors} />

                        {/* Recent Stream */}
                        {(isAdmin || role === 'receptionist') && recentBills.length > 0 && (
                            <div className="mt-20">
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] mb-8 flex items-center space-x-3 ml-2">
                                    <div className="w-8 h-px bg-slate-200" />
                                    <span className="bg-white px-2">Recent System Activity</span>
                                    <Receipt size={14} className="text-primary-500" />
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                                    {recentBills.map((bill, index) => (
                                        <div key={bill._id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xl shadow-slate-50 transition-all hover:scale-105 cursor-default" style={{ animationDelay: `${index * 100}ms` }}>
                                            <div className="flex justify-between items-start mb-4">
                                                <span className="text-[9px] font-black text-slate-300 font-mono tracking-tighter">{bill.billNumber}</span>
                                                <div className="w-2 h-2 rounded-full bg-green-500 shadow-sm shadow-green-200" />
                                            </div>
                                            <p className="font-black text-slate-900 truncate text-xs uppercase tracking-tight mb-4">{bill.patientName}</p>
                                            <div className="flex items-center justify-between mt-auto">
                                                <span className="text-[10px] font-black text-primary-600 bg-primary-50 px-2.5 py-1 rounded-lg">INR {bill.totalAmount || bill.amount}</span>
                                                <div className="flex items-center text-slate-300">
                                                    <Clock size={10} className="mr-1" />
                                                    <span className="text-[9px] font-bold">{new Date(bill.dateGenerated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                ) : view === 'followup' ? (
                    <AIFollowUps
                        eligible={followUpEligible}
                        flagged={followUpFlagged}
                        onSendFollowUp={handleSendFollowUp}
                        onSimulateResponse={handleSimulateResponse}
                        onViewEhr={openPatientEhr}
                    />
                ) : (
                    <AnalyticsDashboard
                        data={analyticsData}
                        peakHours={peakHoursData}
                        forecast={forecastData}
                    />
                )}
            </div>

            {/* Completion & Billing Modal */}
            {
                showBillModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
                        <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                            {!generatedBill ? (
                                <>
                                    {/* ... existing pre-generated content ... */}
                                    <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                                        <div>
                                            <h2 className="text-2xl font-bold text-slate-900">Finalize Consultation</h2>
                                            <p className="text-slate-500">Patient: <span className="font-bold text-primary-600">{currentPatient?.name}</span></p>
                                        </div>
                                        <button onClick={() => setShowBillModal(false)} className="text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-200 transition-colors">
                                            <X size={24} />
                                        </button>
                                    </div>
                                    <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8 max-h-[70vh] overflow-y-auto">
                                        <div className="space-y-6">
                                            <div>
                                                <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wider">Diagnosis / Notes</label>
                                                <textarea
                                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none h-32 resize-none"
                                                    placeholder="Enter diagnosis details..."
                                                    value={billNotes}
                                                    onChange={(e) => setBillNotes(e.target.value)}
                                                />
                                            </div>

                                            <div className="relative">
                                                <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wider">Search Prescription</label>
                                                <div className="relative">
                                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                                    <input
                                                        type="text"
                                                        placeholder="Search medicine..."
                                                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none"
                                                        value={medSearch}
                                                        onChange={(e) => setMedSearch(e.target.value)}
                                                    />
                                                </div>
                                                {filteredMeds.length > 0 && (
                                                    <div className="absolute z-10 w-full mt-1 bg-white border border-slate-100 rounded-xl shadow-xl overflow-hidden">
                                                        {filteredMeds.map(m => (
                                                            <button
                                                                key={m._id}
                                                                onClick={() => addMedicineToBill(m)}
                                                                className="w-full p-4 text-left hover:bg-primary-50 flex justify-between items-center transition-colors border-b last:border-0"
                                                            >
                                                                <div>
                                                                    <p className="font-bold text-slate-900">{m.name}</p>
                                                                    <p className="text-[10px] text-slate-400 uppercase font-black">{m.category}</p>
                                                                </div>
                                                                <div className="flex items-center space-x-2 text-primary-600">
                                                                    <span className="font-bold">₹{m.price}</span>
                                                                    <Plus size={16} />
                                                                </div>
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="relative">
                                                <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wider">Search Services/Tests</label>
                                                <div className="relative">
                                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                                    <input
                                                        type="text"
                                                        placeholder="Search facility/service..."
                                                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-green-500 outline-none"
                                                        value={facilitySearch}
                                                        onChange={(e) => setFacilitySearch(e.target.value)}
                                                    />
                                                </div>
                                                {filteredFacilities.length > 0 && (
                                                    <div className="absolute z-10 w-full mt-1 bg-white border border-slate-100 rounded-xl shadow-xl overflow-hidden max-h-64 overflow-y-auto">
                                                        {filteredFacilities.map(f => (
                                                            <button
                                                                key={f._id}
                                                                onClick={() => addFacilityToBill(f)}
                                                                className="w-full p-4 text-left hover:bg-green-50 flex justify-between items-center transition-colors border-b last:border-0"
                                                            >
                                                                <div>
                                                                    <p className="font-bold text-slate-900">{f.name}</p>
                                                                    <p className="text-[10px] text-slate-400 uppercase font-black">{f.department}</p>
                                                                </div>
                                                                <div className="flex items-center space-x-2 text-green-600">
                                                                    <span className="font-bold">₹{f.price}</span>
                                                                    <Plus size={16} />
                                                                </div>
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            {/* AI Insights & Recommendations */}

                                            <div className="lg:col-span-1 space-y-6">
                                                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                                                    <div className="flex items-center space-x-2 text-slate-700 mb-4">
                                                        <ShieldPlus size={18} />
                                                        <span className="text-xs font-black uppercase tracking-widest">Latest EHR Snapshot</span>
                                                    </div>

                                                    {ehrLoading ? (
                                                        <p className="text-sm text-slate-500">Loading previous visit history...</p>
                                                    ) : latestVisit ? (
                                                        <div className="space-y-3">
                                                            <p className="text-xs text-slate-500">
                                                                Last visit: {new Date(latestVisit.visitDate).toLocaleString()}
                                                            </p>
                                                            <div className="flex flex-wrap gap-2">
                                                                <span className="px-2 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase">
                                                                    Dx: {latestVisit.diagnosis}
                                                                </span>
                                                                {(latestVisit.allergies || []).slice(0, 3).map((allergy, idx) => (
                                                                    <span key={`${allergy}-${idx}`} className="px-2 py-1 rounded-full bg-rose-50 text-rose-700 text-[10px] font-black uppercase">
                                                                        Allergy: {allergy}
                                                                    </span>
                                                                ))}
                                                                {(latestVisit.medicines || []).slice(0, 3).map((medicine, idx) => (
                                                                    <span key={`${medicine}-${idx}`} className="px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase">
                                                                        Med: {medicine}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                            {latestVisit.notes && (
                                                                <p className="text-xs text-slate-600 italic">Notes: {latestVisit.notes}</p>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <p className="text-sm text-slate-500">No prior visits found for this patient.</p>
                                                    )}
                                                </div>

                                                {currentPatient?.aiInsights && (
                                                    <div className="bg-primary-50 p-6 rounded-2xl border border-primary-100">
                                                        <div className="flex items-center space-x-2 text-primary-600 mb-4">
                                                            <Stethoscope size={18} />
                                                            <span className="text-xs font-black uppercase tracking-widest">Clinical AI Assessment</span>
                                                        </div>
                                                        <div className="space-y-3">
                                                            {currentPatient.aiInsights.map((ins, i) => (
                                                                <p key={i} className="text-sm text-slate-700 italic flex items-start space-x-2">
                                                                    <span className="mt-1 block h-1.5 w-1.5 rounded-full bg-primary-400 shrink-0"></span>
                                                                    <span>{ins}</span>
                                                                </p>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {recommendations.length > 0 && (
                                                    <div className="bg-orange-50 p-6 rounded-2xl border border-orange-100">
                                                        <div className="flex items-center space-x-2 text-orange-600 mb-4">
                                                            <Sparkles size={18} />
                                                            <span className="text-xs font-black uppercase tracking-widest">Smart Suggestions</span>
                                                        </div>
                                                        <div className="space-y-4">
                                                            {Object.entries(groupedRecommendations).map(([groupKey, groupItems]) => (
                                                                <div key={groupKey} className="space-y-2">
                                                                    <p className="text-[10px] font-black uppercase tracking-widest text-orange-700">
                                                                        {recommendationTitleMap[groupKey] || 'Other Recommendations'}
                                                                    </p>
                                                                    {groupItems.map((rec, i) => (
                                                                        <button
                                                                            key={`${groupKey}-${i}`}
                                                                            onClick={() => {
                                                                                if (rec.type !== 'instruction') {
                                                                                    setBillItems([...billItems, { ...rec, quantity: 1, amount: rec.unitPrice }]);
                                                                                }
                                                                            }}
                                                                            className={`w-full text-left p-3 bg-white border border-orange-100 rounded-xl transition-all flex justify-between items-center group shadow-sm ${rec.type === 'instruction' ? 'cursor-default' : 'hover:border-orange-500'}`}
                                                                        >
                                                                            <div className="flex flex-col">
                                                                                <span className="text-xs font-bold text-slate-800 leading-tight">{rec.description}</span>
                                                                                {rec.type !== 'instruction' && (
                                                                                    <span className="text-[10px] text-slate-400 mt-0.5">Rs {rec.unitPrice}</span>
                                                                                )}
                                                                            </div>
                                                                            {rec.type !== 'instruction' && (
                                                                                <Plus size={14} className="text-orange-300 group-hover:text-orange-600 transition-colors" />
                                                                            )}
                                                                        </button>
                                                                    ))}
                                                                </div>
                                                            ))}
                                                        </div>
                                                        <p className="text-[9px] text-orange-400 mt-4 text-center italic font-medium">Click to instantly add to bill</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <div className="flex justify-between items-center mb-4">
                                                <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Billing & Prescription</label>
                                                <button onClick={addItem} className="text-xs font-bold text-primary-600 hover:text-primary-700 flex items-center space-x-1 bg-primary-50 px-2 py-1 rounded-md">
                                                    <Plus size={14} />
                                                    <span>Add Custom</span>
                                                </button>
                                            </div>
                                            <div className="space-y-3">
                                                {billItems.map((item, idx) => (
                                                    <div key={idx} className="flex flex-col space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-100 shadow-sm">
                                                        <input
                                                            placeholder="Item/Service Name"
                                                            value={item.description}
                                                            onChange={(e) => updateItem(idx, 'description', e.target.value)}
                                                            className="w-full px-3 py-1.5 rounded-lg border-none bg-white text-sm font-bold focus:ring-2 focus:ring-primary-500 outline-none"
                                                        />
                                                        <div className="flex items-center space-x-3">
                                                            <div className="flex-1">
                                                                <label className="text-[10px] font-black uppercase text-slate-400 block ml-1">Price</label>
                                                                <input
                                                                    type="number"
                                                                    placeholder="Price"
                                                                    value={item.unitPrice}
                                                                    onChange={(e) => updateItem(idx, 'unitPrice', e.target.value)}
                                                                    className="w-full px-3 py-1.5 rounded-lg border-none bg-white text-xs font-mono focus:ring-2 focus:ring-primary-500 outline-none"
                                                                />
                                                            </div>
                                                            <div className="w-16">
                                                                <label className="text-[10px] font-black uppercase text-slate-400 block ml-1">Qty</label>
                                                                <input
                                                                    type="number"
                                                                    placeholder="Qty"
                                                                    value={item.quantity}
                                                                    onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                                                                    className="w-full px-3 py-1.5 rounded-lg border-none bg-white text-xs font-mono focus:ring-2 focus:ring-primary-500 outline-none"
                                                                />
                                                            </div>
                                                            <div className="flex-1 text-right">
                                                                <label className="text-[10px] font-black uppercase text-slate-400 block mr-1">Subtotal</label>
                                                                <span className="text-sm font-black text-slate-900 block px-1 py-1.5">₹{item.amount.toLocaleString()}</span>
                                                            </div>
                                                            <button onClick={() => removeItem(idx)} className="text-slate-300 hover:text-red-500 p-1 mt-4">
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                        </div>
                                    </div>
                                    <div className="p-8 bg-slate-50 flex justify-between items-center">
                                        <div className="text-slate-500 text-sm font-bold">Total: <span className="text-3xl font-black text-slate-900 ml-2 font-mono">₹{billItems.reduce((acc, i) => acc + (i.amount || 0), 0)}</span></div>
                                        <button onClick={submitBillAndComplete} className="bg-primary-600 hover:bg-primary-700 text-white px-10 py-4 rounded-2xl font-black text-lg shadow-xl shadow-primary-200 transition-all active:scale-95 flex items-center space-x-2 uppercase tracking-widest">
                                            <Receipt size={24} />
                                            <span>Finalize Case</span>
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <div className="p-12 text-center space-y-6">
                                    <div className="bg-green-100 text-green-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <CheckCircle size={40} />
                                    </div>
                                    <h3 className="text-3xl font-black text-slate-900">Case Completed</h3>
                                    <p className="text-slate-500 mb-8 max-w-sm mx-auto">Bill generated successfully. Mention this number for the patient at the counter.</p>
                                    <div className="bg-primary-50 text-primary-600 text-5xl font-black p-8 rounded-3xl border-4 border-dashed border-primary-200 tracking-widest inline-block mb-8">
                                        {generatedBill.billNumber}
                                    </div>

                                    <div className={`max-w-xl mx-auto rounded-2xl border px-5 py-4 text-left ${ehrSaveStatus === 'success'
                                        ? 'bg-emerald-50 border-emerald-200'
                                        : 'bg-amber-50 border-amber-200'
                                        }`}>
                                        <p className={`text-sm font-black uppercase tracking-wider ${ehrSaveStatus === 'success' ? 'text-emerald-700' : 'text-amber-700'}`}>
                                            {ehrSaveStatus === 'success' ? 'Auto-saved to EHR' : 'EHR needs manual update'}
                                        </p>
                                        <p className={`text-xs mt-1 ${ehrSaveStatus === 'success' ? 'text-emerald-700' : 'text-amber-700'}`}>
                                            {ehrSaveStatus === 'success'
                                                ? 'Visit summary was added to patient records successfully.'
                                                : 'Billing is complete, but visit summary was not saved automatically.'}
                                        </p>
                                        <button
                                            onClick={() => navigate(`/ehr?patientId=${currentPatient?._id || ''}`)}
                                            className="mt-3 px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-black hover:bg-slate-50"
                                        >
                                            Open Patient EHR
                                        </button>
                                    </div>

                                    <div className="flex space-x-4">
                                        <button onClick={downloadInvoice} className="flex-grow bg-white border-2 border-slate-200 py-4 rounded-2xl font-black flex items-center justify-center space-x-2 hover:bg-slate-50">
                                            <Printer size={20} />
                                            <span>Download PDF</span>
                                        </button>
                                        <button onClick={() => { setShowBillModal(false); setGeneratedBill(null); }} className="flex-grow bg-slate-900 text-white py-4 rounded-2xl font-black shadow-lg">
                                            Return to Queue
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )
            }

            {/* Print Layout */}
            {
                generatedBill && (
                    <div className="print-only print-padding space-y-10">
                        <div className="flex justify-between items-start border-b-4 border-slate-900 pb-8">
                            <div>
                                <h1 className="text-4xl font-black tracking-tighter">HQMS AI HOSPITAL</h1>
                                <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Clinical Intelligence & Operations</p>
                            </div>
                            <div className="text-right">
                                <p className="font-black text-xl">#{generatedBill.billNumber}</p>
                                <p className="text-sm font-bold text-slate-400">{new Date().toLocaleDateString()}</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-10 border-b border-slate-100 pb-8">
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Patient</p>
                                <p className="text-xl font-black">{currentPatient?.name}</p>
                                <p className="text-sm text-slate-600">{currentPatient?.age}y • {currentPatient?.gender}</p>
                            </div>
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Doctor Notes</p>
                            <p className="text-lg text-slate-800 italic leading-relaxed">"{generatedBill.doctorNotes || 'N/A'}"</p>
                        </div>
                        <table className="w-full">
                            <thead className="border-b-2 border-slate-900">
                                <tr className="text-left text-[10px] font-black uppercase tracking-wider text-slate-400">
                                    <th className="py-4">Description</th>
                                    <th className="py-4 text-center">Qty</th>
                                    <th className="py-4 text-center">Unit Price</th>
                                    <th className="py-4 text-right">Subtotal</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {generatedBill.items.map((item, i) => (
                                    <tr key={i} className="text-sm">
                                        <td className="py-4 font-bold text-slate-800">{item.description}</td>
                                        <td className="py-4 text-center font-bold">{item.quantity}</td>
                                        <td className="py-4 text-center font-mono">₹{item.unitPrice?.toLocaleString() || 0}</td>
                                        <td className="py-4 text-right font-black">₹{item.amount.toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="border-t-4 border-slate-900">
                                <tr>
                                    <td colSpan="3" className="py-6 text-xl font-black uppercase">Grand Total</td>
                                    <td className="py-6 text-right text-3xl font-black">₹{generatedBill.totalAmount.toLocaleString()}</td>
                                </tr>
                            </tfoot>
                        </table>

                    </div>
                )
            }
        </>
    );
};

export default Dashboard;

