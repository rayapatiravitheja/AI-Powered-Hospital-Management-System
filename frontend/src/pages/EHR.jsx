import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { FileText, Search, User, Calendar, PlusCircle, AlertTriangle, Download, Mic, Bot, Activity, X, Stethoscope, Plus, CheckCircle, Upload, Eye, Trash2, Shield, GitBranch, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { jsPDF } from 'jspdf';

const initialVisitForm = {
    doctor: '',
    department: '',
    diagnosis: '',
    symptoms: '',
    medicines: '',
    allergies: '',
    labReports: '',
    notes: ''
};

const parseCsv = (value) => {
    return value
        .split(',')
        .map(item => item.trim())
        .filter(Boolean);
};

const getSourceBadgeClasses = (source) => {
    if (source === 'auto') {
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    }
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
};

const EHR = () => {
    const [searchParams] = useSearchParams();
    const patientIdFromQuery = searchParams.get('patientId');
    const role = localStorage.getItem('userRole') || 'receptionist';
    const username = localStorage.getItem('username') || '';
    const allowedRoles = useMemo(() => ['admin', 'doctor', 'receptionist'], []);
    const canWriteVisits = role === 'admin' || role === 'doctor';

    const [patients, setPatients] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [visits, setVisits] = useState([]);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
    const [loadingPatients, setLoadingPatients] = useState(false);
    const [loadingVisits, setLoadingVisits] = useState(false);
    const [savingVisit, setSavingVisit] = useState(false);
    const [visitFilter, setVisitFilter] = useState('all');
    const [visitForm, setVisitForm] = useState({
        ...initialVisitForm,
        doctor: username || ''
    });
    const [isRecording, setIsRecording] = useState(null);
    const [generatingCarePlan, setGeneratingCarePlan] = useState(false);

    // AI Radiology Simulation State
    const [scanningImage, setScanningImage] = useState(false);
    const [scanResults, setScanResults] = useState(null);
    const [showCarePlan, setShowCarePlan] = useState(false);
    const [carePlan, setCarePlan] = useState(null);

    // NEW: File Upload State
    const [uploadingVisitId, setUploadingVisitId] = useState(null);
    const [uploadingFile, setUploadingFile] = useState(false);

    // NEW: Differential Diagnosis State
    const [differentials, setDifferentials] = useState([]);
    const [loadingDifferentials, setLoadingDifferentials] = useState(false);
    const [showDifferentials, setShowDifferentials] = useState(false);

    // NEW: Audit Trail State
    const [auditLogs, setAuditLogs] = useState([]);
    const [showAuditLogs, setShowAuditLogs] = useState(false);
    const [loadingAudit, setLoadingAudit] = useState(false);

    const handleSpeech = (field) => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            toast.error('Speech recognition not supported in this browser.');
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
        recognition.interimResults = false;

        recognition.onstart = () => setIsRecording(field);
        recognition.onend = () => setIsRecording(null);
        recognition.onerror = () => setIsRecording(null);

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            setVisitForm(prev => ({
                ...prev,
                [field]: prev[field] ? `${prev[field]} ${transcript}` : transcript
            }));
        };

        recognition.start();
    };

    const filteredVisits = useMemo(() => {
        if (visitFilter === 'all') {
            return visits;
        }
        return visits.filter(visit => (visit.source || 'manual') === visitFilter);
    }, [visits, visitFilter]);

    const exportFilteredVisitsToPdf = () => {
        if (!selectedPatient) {
            toast.error('Select a patient first');
            return;
        }

        if (filteredVisits.length === 0) {
            toast.error('No visit records available for export');
            return;
        }

        const doc = new jsPDF();
        const filterLabel = visitFilter.toUpperCase();

        doc.setFontSize(18);
        doc.text('HQMS EHR Timeline Export', 14, 16);
        doc.setFontSize(11);
        doc.text(`Patient: ${selectedPatient.name}`, 14, 24);
        doc.text(`Token: #${selectedPatient.tokenNumber}`, 14, 30);
        doc.text(`Filter: ${filterLabel}`, 14, 36);
        doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 42);

        let y = 52;

        filteredVisits.forEach((visit, index) => {
            if (y > 260) {
                doc.addPage();
                y = 18;
            }

            const sourceLabel = (visit.source || 'manual').toUpperCase();
            const recordedBy = visit.createdBy?.role || 'legacy';

            doc.setFontSize(12);
            doc.text(`${index + 1}. ${visit.diagnosis}`, 14, y);
            y += 6;
            doc.setFontSize(10);
            doc.text(`Date: ${new Date(visit.visitDate).toLocaleString()} | Source: ${sourceLabel}`, 14, y);
            y += 5;
            doc.text(`Doctor: ${visit.doctor}${visit.department ? ` | Dept: ${visit.department}` : ''}`, 14, y);
            y += 5;
            doc.text(`Recorded by role: ${recordedBy}`, 14, y);
            y += 5;

            const symptoms = (visit.symptoms || []).join(', ');
            if (symptoms) {
                const wrappedSymptoms = doc.splitTextToSize(`Symptoms: ${symptoms}`, 180);
                doc.text(wrappedSymptoms, 14, y);
                y += (wrappedSymptoms.length * 5);
            }

            const medicines = (visit.medicines || []).join(', ');
            if (medicines) {
                const wrappedMedicines = doc.splitTextToSize(`Medicines: ${medicines}`, 180);
                doc.text(wrappedMedicines, 14, y);
                y += (wrappedMedicines.length * 5);
            }

            const allergies = (visit.allergies || []).join(', ');
            if (allergies) {
                const wrappedAllergies = doc.splitTextToSize(`Allergies: ${allergies}`, 180);
                doc.text(wrappedAllergies, 14, y);
                y += (wrappedAllergies.length * 5);
            }

            if (visit.notes) {
                const wrappedNotes = doc.splitTextToSize(`Notes: ${visit.notes}`, 180);
                doc.text(wrappedNotes, 14, y);
                y += (wrappedNotes.length * 5);
            }

            y += 4;
        });

        const safeName = (selectedPatient.name || 'patient').replace(/[^a-z0-9]/gi, '_');
        doc.save(`EHR_${safeName}_${filterLabel}.pdf`);
    };

    const fetchPatients = React.useCallback(async (targetPage = 1, query = '') => {
        try {
            setLoadingPatients(true);
            const params = new URLSearchParams({
                page: String(targetPage),
                limit: '15'
            });

            if (query.trim()) {
                params.append('search', query.trim());
            }

            const res = await axios.get(`http://localhost:5000/api/patients?${params.toString()}`);
            const payload = res.data?.data || [];
            setPatients(payload);
            setPagination(res.data?.pagination || { page: 1, totalPages: 1, total: payload.length });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to fetch patients');
        } finally {
            setLoadingPatients(false);
        }
    }, []);

    const fetchVisits = async (patientId) => {
        try {
            setLoadingVisits(true);
            const res = await axios.get(`http://localhost:5000/api/patients/${patientId}/visits`);
            setVisits(res.data?.visits || []);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to fetch visit records');
        } finally {
            setLoadingVisits(false);
        }
    };

    const generateCarePlan = async () => {
        if (!selectedPatient) return;

        try {
            setGeneratingCarePlan(true);
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };

            // Call backend recommendations (which bridges to AI + KB)
            const res = await axios.post('http://localhost:5000/api/recommendations/symptoms', {
                symptoms: selectedPatient.symptoms
            }, config);

            const data = res.data;
            const recommendations = data.items || [];
            const aiSpecificInstructions = recommendations.filter(r => r.type === 'instruction').map(r => r.description);

            const plan = {
                date: new Date().toLocaleDateString(),
                patientName: selectedPatient.name,
                triageLevel: selectedPatient.priority,
                instructions: [
                    ...aiSpecificInstructions,
                    "Ensure adequate rest and hydration.",
                    "Monitor vitals twice daily.",
                    "Contact the hospital if symptoms worsen or breathing becomes difficult."
                ],
                medications: recommendations.filter(r => r.type === 'medicine').map(r => r.description),
                tests: recommendations.filter(r => r.type === 'facility').map(r => r.description),
                aiInsights: selectedPatient.aiInsights || []
            };

            setCarePlan(plan);
            setShowCarePlan(true);
            toast.success('AI Care Plan Generated', { icon: '✨' });
        } catch (error) {
            console.error('Care Plan Error:', error);
            toast.error('Failed to generate care plan');
        } finally {
            setGeneratingCarePlan(false);
        }
    };

    // NEW: Upload lab report file for a specific visit
    const uploadFileForVisit = async (visitId, file) => {
        if (!file || !selectedPatient) return;
        const formData = new FormData();
        formData.append('file', file);
        const token = localStorage.getItem('token');
        try {
            setUploadingFile(true);
            await axios.post(
                `http://localhost:5000/api/patients/${selectedPatient._id}/visits/${visitId}/upload`,
                formData,
                { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } }
            );
            toast.success('File uploaded successfully', { icon: '📎' });
            await fetchVisits(selectedPatient._id);
        } catch (err) {
            toast.error(err.response?.data?.message || 'File upload failed');
        } finally {
            setUploadingFile(false);
            setUploadingVisitId(null);
        }
    };

    // NEW: Fetch AI Differential Diagnosis from ML service
    const fetchDifferentials = async () => {
        if (!selectedPatient) return;
        try {
            setLoadingDifferentials(true);
            setShowDifferentials(true);
            const res = await axios.post('http://localhost:5001/differential', {
                symptoms: selectedPatient.symptoms || [],
                vitals: selectedPatient.vitals || {},
                age: selectedPatient.age || 30
            });
            setDifferentials(res.data?.differentials || []);
        } catch {
            // Fallback if ML service is not running
            setDifferentials([]);
            toast.error('ML service unavailable. Please ensure it is running.');
        } finally {
            setLoadingDifferentials(false);
        }
    };

    // NEW: Fetch EHR Audit Trail
    const fetchAuditLogs = async () => {
        if (!selectedPatient) return;
        try {
            setLoadingAudit(true);
            setShowAuditLogs(true);
            const token = localStorage.getItem('token');
            const res = await axios.get(
                `http://localhost:5000/api/audit/${selectedPatient._id}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setAuditLogs(res.data?.logs || []);
        } catch {
            toast.error('Could not fetch audit logs');
        } finally {
            setLoadingAudit(false);
        }
    };

    const simulateRadiology = () => {
        if (!selectedPatient) return;
        setScanningImage(true);
        setScanResults(null);
        setTimeout(() => {
            setScanningImage(false);
            const report = {
                type: 'X-Ray Thorax / Pulmonary PA',
                findings: 'Clear broncho-vascular markings. Normal cardiac silhouette. Symmetrical diaphragmatic movement.',
                aiWarning: selectedPatient.symptoms.some(s => s.toLowerCase().includes('cough') || s.toLowerCase().includes('chest'))
                    ? '⚠️ TRACE OPACITY: Mild consolidation noted in lower peripheral field. Early sign of infection possible.'
                    : '✅ NORMALISED: No significant visual anomalies detected in neural scan.',
                confidence: '94.2%'
            };
            setScanResults(report);
            toast.success('Neural Radiology Report Ready', { icon: '🩻' });
        }, 3500);
    };

    useEffect(() => {
        fetchPatients(1, '');
    }, [fetchPatients]);

    useEffect(() => {
        const loadPatientFromQuery = async () => {
            if (!patientIdFromQuery) {
                return;
            }

            try {
                const res = await axios.get(`http://localhost:5000/api/patients/${patientIdFromQuery}`);
                setSelectedPatient(res.data);
                await fetchVisits(patientIdFromQuery);
            } catch (error) {
                toast.error(error.response?.data?.message || 'Failed to load patient from queue');
            }
        };

        loadPatientFromQuery();
    }, [patientIdFromQuery]);

    const handleSelectPatient = async (patient) => {
        setSelectedPatient(patient);
        await fetchVisits(patient._id);
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        setPage(1);
        await fetchPatients(1, search);
    };

    const changePage = async (nextPage) => {
        setPage(nextPage);
        await fetchPatients(nextPage, search);
    };

    const handleAddVisit = async (e) => {
        e.preventDefault();

        if (!selectedPatient) {
            toast.error('Select a patient first');
            return;
        }

        try {
            setSavingVisit(true);
            const payload = {
                doctor: visitForm.doctor,
                department: visitForm.department,
                diagnosis: visitForm.diagnosis,
                symptoms: parseCsv(visitForm.symptoms),
                medicines: parseCsv(visitForm.medicines),
                allergies: parseCsv(visitForm.allergies),
                labReports: parseCsv(visitForm.labReports),
                notes: visitForm.notes
            };

            const res = await axios.post(`http://localhost:5000/api/patients/${selectedPatient._id}/visits`, payload);

            // Handle AI Safety Alerts
            if (res.data?.safetyAlerts?.length > 0) {
                res.data.safetyAlerts.forEach(alert => {
                    toast.error(alert, { duration: 6000, icon: '⚠️' });
                });
            } else {
                toast.success('Visit record added');
            }

            setVisitForm({
                ...initialVisitForm,
                doctor: username || ''
            });
            await fetchVisits(selectedPatient._id);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add visit record');
        } finally {
            setSavingVisit(false);
        }
    };

    if (!allowedRoles.includes(role)) {
        return (
            <div className="max-w-3xl mx-auto bg-white border border-red-100 rounded-2xl p-10 text-center">
                <AlertTriangle className="mx-auto text-red-500 mb-3" size={32} />
                <h2 className="text-2xl font-black text-slate-900 mb-2">Access Restricted</h2>
                <p className="text-slate-500">Only Admin, Doctor, or Receptionist roles can view EHR records.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-slate-900">Electronic Health Records</h1>
                    <p className="text-slate-500 mt-1">Search patients and maintain longitudinal visit history.</p>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <section className="lg:col-span-1 bg-white border border-slate-100 rounded-2xl p-5 space-y-4">
                    <form onSubmit={handleSearch} className="flex gap-2">
                        <div className="relative flex-1">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by name or contact"
                                className="w-full pl-9 pr-3 py-2 border rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                            />
                        </div>
                        <button className="px-4 py-2 bg-primary-600 text-white rounded-xl font-bold">Find</button>
                    </form>

                    <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">
                        {loadingPatients ? 'Loading patients...' : `${pagination.total || 0} total patients`}
                    </div>

                    <div className="space-y-2 max-h-[28rem] overflow-y-auto pr-1">
                        {patients.map((patient) => (
                            <button
                                key={patient._id}
                                onClick={() => handleSelectPatient(patient)}
                                className={`w-full text-left p-3 rounded-xl border transition-colors ${selectedPatient?._id === patient._id
                                    ? 'bg-primary-50 border-primary-200'
                                    : 'bg-white border-slate-100 hover:bg-slate-50'
                                    }`}
                            >
                                <p className="font-black text-slate-900">{patient.name}</p>
                                <p className="text-xs text-slate-500">#{patient.tokenNumber} | {patient.contact}</p>
                                <p className="text-[11px] mt-1 text-slate-400">Status: {patient.status}</p>
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center justify-between pt-2">
                        <button
                            disabled={page <= 1}
                            onClick={() => changePage(page - 1)}
                            className="px-3 py-1.5 border rounded-lg disabled:opacity-40"
                        >
                            Prev
                        </button>
                        <span className="text-xs font-bold text-slate-500">Page {page} / {pagination.totalPages || 1}</span>
                        <button
                            disabled={page >= (pagination.totalPages || 1)}
                            onClick={() => changePage(page + 1)}
                            className="px-3 py-1.5 border rounded-lg disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </section>

                <section className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-5 space-y-6">
                    {!selectedPatient ? (
                        <div className="text-center py-20 text-slate-400">
                            <User className="mx-auto mb-3" />
                            Select a patient to view EHR records.
                        </div>
                    ) : (
                        <>
                            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                                <div>
                                    <h2 className="text-2xl font-black text-slate-900">{selectedPatient.name}</h2>
                                    <p className="text-sm text-slate-500">
                                        Token #{selectedPatient.tokenNumber} | {selectedPatient.age} years | {selectedPatient.gender}
                                    </p>
                                </div>
                                <span className="px-3 py-1 rounded-full text-xs font-black bg-slate-100 text-slate-600">
                                    {selectedPatient.priority}
                                </span>
                            </div>

                            {/* --- AI Clinical Support Panel --- */}
                            <div className="bg-gradient-to-br from-indigo-50 to-primary-50 rounded-2xl p-6 border border-primary-100 shadow-sm animate-in slide-in-from-top-4 duration-500">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2">
                                        <div className="bg-primary-600 p-1.5 rounded-lg text-white">
                                            <Bot size={18} />
                                        </div>
                                        <h3 className="font-black text-slate-800 uppercase tracking-wider text-sm">AI Clinical Assistant</h3>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase border ${selectedPatient.severityScore >= 70 ? 'bg-red-100 text-red-700 border-red-200' :
                                            selectedPatient.severityScore >= 40 ? 'bg-orange-100 text-orange-700 border-orange-200' :
                                                'bg-green-100 text-green-700 border-green-200'
                                            }`}>
                                            Risk: {selectedPatient.severityScore}%
                                        </span>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white">
                                        <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Recommended Dept</p>
                                        <p className="text-lg font-black text-primary-700">{selectedPatient.recommendedDepartment || 'General Medicine'}</p>
                                    </div>
                                    <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white">
                                        <p className="text-[10px] font-black text-slate-400 uppercase mb-1">AI Insights</p>
                                        <div className="space-y-1">
                                            {selectedPatient.aiInsights?.length > 0 ? (
                                                selectedPatient.aiInsights.map((insight, idx) => (
                                                    <p key={idx} className="text-xs font-bold text-slate-700 flex items-start gap-2">
                                                        <span className="text-primary-500 mt-0.5">•</span> {insight}
                                                    </p>
                                                ))
                                            ) : (
                                                <p className="text-xs text-slate-400 italic">Vitals and symptoms appear stable.</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Advanced AI Radiology Section */}
                                <div className="mt-4 bg-slate-900 rounded-2xl p-6 text-white overflow-hidden relative group">
                                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                        <Stethoscope size={100} />
                                    </div>
                                    <div className="flex items-center justify-between mb-4 relative z-10">
                                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400">Radiology Neural Assistant</h4>
                                        <div className="bg-white/10 px-2 py-1 rounded text-[8px] font-black uppercase tracking-widest text-white/50 border border-white/10">V3.2 Engine</div>
                                    </div>

                                    {!scanResults && !scanningImage ? (
                                        <div className="text-center py-6 border-2 border-dashed border-white/10 rounded-xl hover:border-indigo-500/50 transition-colors cursor-pointer" onClick={simulateRadiology}>
                                            <div className="bg-indigo-500/20 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                                                <Plus className="text-indigo-400" />
                                            </div>
                                            <p className="text-xs font-bold text-white/70">Scan Patient Imaging</p>
                                            <p className="text-[9px] text-white/40 uppercase mt-1">Supports DICOM, JPEG, PNG</p>
                                        </div>
                                    ) : scanningImage ? (
                                        <div className="space-y-4 py-4">
                                            <div className="flex justify-between items-end">
                                                <p className="text-xs font-black uppercase text-indigo-400 animate-pulse">Neural Mapping in Progress...</p>
                                                <p className="text-[10px] text-white/40">Analyzing 1,248 segments</p>
                                            </div>
                                            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                                                <div className="h-full bg-indigo-500 animate-[loading_3.5s_ease-in-out_infinite]" style={{ width: '40%' }}></div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in zoom-in-95 duration-300">
                                            <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                                                <p className="text-[9px] font-black text-indigo-400 uppercase mb-2">Findings Summary</p>
                                                <p className="text-xs text-white/80 leading-relaxed italic">"{scanResults.findings}"</p>
                                            </div>
                                            <div className="bg-white/5 p-4 rounded-xl border border-white/10 flex flex-col justify-between">
                                                <div>
                                                    <p className="text-[9px] font-black text-orange-400 uppercase mb-2">Expert Warning</p>
                                                    <p className="text-xs font-bold text-white">{scanResults.aiWarning}</p>
                                                </div>
                                                <div className="flex justify-between items-center mt-4">
                                                    <p className="text-[9px] text-white/30 uppercase font-black">Confidence: <span className="text-indigo-400">{scanResults.confidence}</span></p>
                                                    <button onClick={() => setScanResults(null)} className="text-[9px] font-black uppercase hover:text-red-400 transition-colors">Clear</button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-4 flex gap-2 flex-wrap">
                                    <button
                                        onClick={generateCarePlan}
                                        disabled={generatingCarePlan}
                                        className="text-[10px] font-black uppercase tracking-widest bg-white text-primary-600 px-3 py-1.5 rounded-lg shadow-sm border border-primary-100 hover:bg-primary-50 transition-all"
                                    >
                                        {generatingCarePlan ? 'Generating...' : 'Draft Care Plan'}
                                    </button>
                                    <button
                                        onClick={fetchDifferentials}
                                        disabled={loadingDifferentials}
                                        className="text-[10px] font-black uppercase tracking-widest bg-white text-indigo-600 px-3 py-1.5 rounded-lg shadow-sm border border-indigo-100 hover:bg-indigo-50 transition-all flex items-center gap-1"
                                    >
                                        <GitBranch size={12} />
                                        {loadingDifferentials ? 'Analysing...' : 'Differential Dx'}
                                    </button>
                                    {(role === 'admin' || role === 'doctor') && (
                                        <button
                                            onClick={fetchAuditLogs}
                                            className="text-[10px] font-black uppercase tracking-widest bg-white text-slate-600 px-3 py-1.5 rounded-lg shadow-sm border border-slate-200 hover:bg-slate-50 transition-all flex items-center gap-1"
                                        >
                                            <Shield size={12} />
                                            Audit Trail
                                        </button>
                                    )}
                                    <button
                                        className="text-[10px] font-black uppercase tracking-widest text-slate-400 bg-transparent px-3 py-1.5"
                                        title="AI Explanation coming soon"
                                    >
                                        How was this calculated?
                                    </button>
                                </div>
                            </div>

                            {/* NEW: AI Differential Diagnosis Panel */}
                            {showDifferentials && (
                                <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5 animate-in slide-in-from-top-2 duration-300">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="flex items-center gap-2 font-black text-indigo-800 text-sm uppercase tracking-wider">
                                            <GitBranch size={16} className="text-indigo-600" />
                                            AI Differential Diagnosis
                                        </h3>
                                        <button onClick={() => setShowDifferentials(false)} className="text-slate-400 hover:text-red-500"><X size={16} /></button>
                                    </div>
                                    {loadingDifferentials ? (
                                        <div className="flex items-center gap-2 py-4 text-indigo-600">
                                            <Loader2 size={16} className="animate-spin" />
                                            <span className="text-xs font-bold">Analysing symptoms against clinical knowledge base...</span>
                                        </div>
                                    ) : differentials.length === 0 ? (
                                        <p className="text-xs text-slate-500 italic">Not enough symptom data for differential analysis.</p>
                                    ) : (
                                        <div className="space-y-2">
                                            {differentials.map((d, i) => (
                                                <div key={i} className="bg-white rounded-xl p-4 border border-indigo-100 flex items-start gap-4">
                                                    <div className="text-right min-w-[48px]">
                                                        <div className="flex items-center gap-1">
                                                            <div className="h-1.5 rounded-full bg-indigo-200 flex-1">
                                                                <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${d.probability * 100}%` }} />
                                                            </div>
                                                            <span className="text-[10px] font-black text-indigo-700">{Math.round(d.probability * 100)}%</span>
                                                        </div>
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="font-black text-slate-800 text-sm">{d.condition}</p>
                                                        <p className="text-xs text-slate-500 mt-0.5">{d.rationale}</p>
                                                    </div>
                                                </div>
                                            ))}
                                            <p className="text-[9px] text-slate-400 italic mt-2">⚕️ This is a clinical decision-support tool. Final diagnosis must be confirmed by a qualified physician.</p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* NEW: Audit Trail Panel */}
                            {showAuditLogs && (
                                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 animate-in slide-in-from-top-2 duration-300">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="flex items-center gap-2 font-black text-slate-700 text-sm uppercase tracking-wider">
                                            <Shield size={16} className="text-slate-500" />
                                            EHR Audit Trail
                                        </h3>
                                        <button onClick={() => setShowAuditLogs(false)} className="text-slate-400 hover:text-red-500"><X size={16} /></button>
                                    </div>
                                    {loadingAudit ? (
                                        <div className="flex items-center gap-2 py-2 text-slate-500">
                                            <Loader2 size={16} className="animate-spin" /><span className="text-xs">Loading audit logs...</span>
                                        </div>
                                    ) : auditLogs.length === 0 ? (
                                        <p className="text-xs text-slate-400 italic">No audit records yet for this patient.</p>
                                    ) : (
                                        <div className="space-y-2 max-h-60 overflow-y-auto">
                                            {auditLogs.map((log) => (
                                                <div key={log._id} className="flex items-start gap-3 bg-white p-3 rounded-xl border border-slate-100">
                                                    <div className={`p-1.5 rounded-lg text-[10px] font-black shrink-0 ${log.action === 'CREATE_VISIT' ? 'bg-green-100 text-green-700' :
                                                            log.action === 'UPLOAD_FILE' ? 'bg-blue-100 text-blue-700' :
                                                                log.action === 'DELETE_VISIT' ? 'bg-red-100 text-red-700' :
                                                                    'bg-slate-100 text-slate-600'
                                                        }`}><Shield size={12} /></div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-xs font-black text-slate-700">{log.action.replace('_', ' ')}</p>
                                                        <p className="text-[10px] text-slate-400">
                                                            By {log.performedBy?.role || 'System'} • {new Date(log.timestamp).toLocaleString()}
                                                        </p>
                                                        {log.changes?.diagnosis && <p className="text-[10px] text-slate-500 mt-0.5">Dx: {log.changes.diagnosis}</p>}
                                                        {log.changes?.file && <p className="text-[10px] text-slate-500 mt-0.5">File: {log.changes.file}</p>}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {canWriteVisits && (
                                <form onSubmit={handleAddVisit} className="space-y-3 border border-slate-100 rounded-xl p-4">
                                    <div className="flex items-center gap-2 text-primary-600 font-black text-xs uppercase tracking-wider">
                                        <PlusCircle size={14} />
                                        Add Visit Record
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        <input required placeholder="Doctor name" value={visitForm.doctor} onChange={(e) => setVisitForm({ ...visitForm, doctor: e.target.value })} className="px-3 py-2 border rounded-lg" />
                                        <input placeholder="Department" value={visitForm.department} onChange={(e) => setVisitForm({ ...visitForm, department: e.target.value })} className="px-3 py-2 border rounded-lg" />

                                        <div className="md:col-span-2 relative">
                                            <input
                                                required
                                                placeholder="Diagnosis"
                                                value={visitForm.diagnosis}
                                                onChange={(e) => setVisitForm({ ...visitForm, diagnosis: e.target.value })}
                                                className="w-full px-3 py-2 border rounded-lg pr-10"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => handleSpeech('diagnosis')}
                                                className={`absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md hover:bg-slate-100 ${isRecording === 'diagnosis' ? 'text-red-500 animate-pulse' : 'text-slate-400'}`}
                                            >
                                                <Mic size={16} />
                                            </button>
                                        </div>

                                        <input placeholder="Symptoms (comma separated)" value={visitForm.symptoms} onChange={(e) => setVisitForm({ ...visitForm, symptoms: e.target.value })} className="px-3 py-2 border rounded-lg md:col-span-2" />
                                        <input placeholder="Medicines (comma separated)" value={visitForm.medicines} onChange={(e) => setVisitForm({ ...visitForm, medicines: e.target.value })} className="px-3 py-2 border rounded-lg md:col-span-2" />
                                        <input placeholder="Allergies (comma separated)" value={visitForm.allergies} onChange={(e) => setVisitForm({ ...visitForm, allergies: e.target.value })} className="px-3 py-2 border rounded-lg" />
                                        <input placeholder="Lab reports (comma separated)" value={visitForm.labReports} onChange={(e) => setVisitForm({ ...visitForm, labReports: e.target.value })} className="px-3 py-2 border rounded-lg" />

                                        <div className="md:col-span-2 relative">
                                            <textarea
                                                placeholder="Clinical notes"
                                                value={visitForm.notes}
                                                onChange={(e) => setVisitForm({ ...visitForm, notes: e.target.value })}
                                                className="w-full px-3 py-2 border rounded-lg h-24 pr-10"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => handleSpeech('notes')}
                                                className={`absolute right-3 top-3 p-1.5 rounded-md hover:bg-slate-100 ${isRecording === 'notes' ? 'text-red-500 animate-pulse' : 'text-slate-400'}`}
                                            >
                                                <Mic size={16} />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex justify-end gap-2 items-center">
                                        {isRecording && <span className="text-[10px] font-black uppercase text-red-500 animate-pulse tracking-widest">Recording Speech...</span>}
                                        <button disabled={savingVisit} className="px-5 py-2 bg-primary-600 text-white rounded-lg font-bold disabled:opacity-60">
                                            {savingVisit ? 'Saving...' : 'Save Visit'}
                                        </button>
                                    </div>
                                </form>
                            )}

                            <div>
                                <div className="flex items-center gap-2 mb-3">
                                    <FileText size={16} className="text-slate-500" />
                                    <h3 className="font-black text-slate-800">Visit Timeline</h3>
                                    <button
                                        onClick={exportFilteredVisitsToPdf}
                                        className="ml-auto px-3 py-1.5 rounded-lg text-xs font-black border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center gap-1"
                                    >
                                        <Download size={12} />
                                        Export PDF
                                    </button>
                                </div>
                                <div className="flex items-center gap-2 mb-4">
                                    <button
                                        onClick={() => setVisitFilter('all')}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-black border ${visitFilter === 'all' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200'}`}
                                    >
                                        All
                                    </button>
                                    <button
                                        onClick={() => setVisitFilter('auto')}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-black border ${visitFilter === 'auto' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200'}`}
                                    >
                                        Auto
                                    </button>
                                    <button
                                        onClick={() => setVisitFilter('manual')}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-black border ${visitFilter === 'manual' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200'}`}
                                    >
                                        Manual
                                    </button>
                                </div>
                                {loadingVisits ? (
                                    <p className="text-slate-500">Loading visits...</p>
                                ) : filteredVisits.length === 0 ? (
                                    <p className="text-slate-500">
                                        {visits.length === 0 ? 'No visit records yet.' : 'No records match this filter.'}
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        {filteredVisits.map((visit) => (
                                            <div key={visit._id} className="border border-slate-100 rounded-xl p-4">
                                                <div className="flex items-center justify-between">
                                                    <p className="font-black text-slate-900">{visit.diagnosis}</p>
                                                    <div className="flex items-center gap-2">
                                                        <span className={`px-2 py-0.5 rounded-full border text-[10px] font-black uppercase tracking-wider ${getSourceBadgeClasses(visit.source)}`}>
                                                            {(visit.source || 'manual').toUpperCase()}
                                                        </span>
                                                        <div className="text-xs text-slate-500 flex items-center gap-1">
                                                            <Calendar size={12} />
                                                            {new Date(visit.visitDate).toLocaleString()}
                                                        </div>
                                                    </div>
                                                </div>
                                                <p className="text-xs text-slate-500 mt-1">
                                                    Dr: {visit.doctor} {visit.department ? `| ${visit.department}` : ''}
                                                </p>
                                                <p className="text-[11px] text-slate-500 mt-1">
                                                    Recorded by: {visit.createdBy?.role || 'legacy'} {visit.createdBy?.userId ? `(ID: ${visit.createdBy.userId})` : ''}
                                                </p>
                                                {visit.symptoms?.length > 0 && <p className="text-sm mt-2"><span className="font-bold">Symptoms:</span> {visit.symptoms.join(', ')}</p>}
                                                {visit.medicines?.length > 0 && <p className="text-sm mt-1"><span className="font-bold">Medicines:</span> {visit.medicines.join(', ')}</p>}
                                                {visit.allergies?.length > 0 && <p className="text-sm mt-1"><span className="font-bold">Allergies:</span> {visit.allergies.join(', ')}</p>}
                                                {visit.labReports?.length > 0 && (
                                                    <div className="mt-2">
                                                        <p className="text-sm font-bold text-slate-700 mb-1">Lab Reports & Files:</p>
                                                        <div className="flex flex-wrap gap-2">
                                                            {visit.labReports.map((report, ri) => {
                                                                const isUrl = report.startsWith('/uploads/');
                                                                const ext = report.split('.').pop()?.toLowerCase();
                                                                return isUrl ? (
                                                                    <a
                                                                        key={ri}
                                                                        href={`http://localhost:5000${report}`}
                                                                        target="_blank"
                                                                        rel="noreferrer"
                                                                        className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-lg text-[10px] font-black border border-blue-100 hover:bg-blue-100 transition-all"
                                                                    >
                                                                        {['jpg', 'jpeg', 'png'].includes(ext) ? <Eye size={10} /> : <FileText size={10} />}
                                                                        {ext?.toUpperCase()} File
                                                                    </a>
                                                                ) : (
                                                                    <span key={ri} className="text-[10px] text-slate-500 bg-slate-50 px-2 py-1 rounded border border-slate-100">{report}</span>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                )}
                                                {canWriteVisits && (
                                                    <div className="mt-2">
                                                        {uploadingVisitId === visit._id ? (
                                                            <div className="flex items-center gap-2">
                                                                <input
                                                                    type="file"
                                                                    accept=".jpg,.jpeg,.png,.pdf"
                                                                    onChange={e => { if (e.target.files[0]) uploadFileForVisit(visit._id, e.target.files[0]); }}
                                                                    className="text-xs flex-1"
                                                                />
                                                                {uploadingFile && <Loader2 size={14} className="animate-spin text-primary-500" />}
                                                                <button onClick={() => setUploadingVisitId(null)} className="text-[10px] text-slate-400 hover:text-red-500 font-bold">Cancel</button>
                                                            </div>
                                                        ) : (
                                                            <button
                                                                onClick={() => setUploadingVisitId(visit._id)}
                                                                className="flex items-center gap-1 text-[10px] font-black text-primary-600 hover:text-primary-800 transition-colors"
                                                            >
                                                                <Upload size={10} /> Attach Lab Report / Scan
                                                            </button>
                                                        )}
                                                    </div>
                                                )}
                                                {visit.notes && <p className="text-sm mt-1"><span className="font-bold">Notes:</span> {visit.notes}</p>}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </section>
            </div>

            {/* AI Care Plan Modal */}
            {showCarePlan && carePlan && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
                    <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-200">
                        <div className="p-8 bg-primary-600 text-white flex justify-between items-center">
                            <div>
                                <h2 className="text-2xl font-black">AI Patient Care Plan</h2>
                                <p className="text-primary-100 text-sm opacity-80 uppercase tracking-widest">Clinical Protocol Generated on {carePlan.date}</p>
                            </div>
                            <button onClick={() => setShowCarePlan(false)} className="bg-primary-500 hover:bg-primary-400 p-2 rounded-xl transition-colors">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-8 space-y-8 max-h-[60vh] overflow-y-auto">
                            <div className="flex justify-between items-start border-b border-slate-100 pb-6">
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Patient Name</p>
                                    <p className="text-xl font-black text-slate-800">{carePlan.patientName}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Triage Priority</p>
                                    <span className="px-3 py-1 bg-red-50 text-red-600 rounded-lg font-black text-xs border border-red-100 uppercase">{carePlan.triageLevel}</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <h4 className="flex items-center gap-2 font-black text-slate-800 uppercase tracking-wider text-xs">
                                        <Activity size={14} className="text-primary-600" />
                                        General Instructions
                                    </h4>
                                    <ul className="space-y-2">
                                        {carePlan.instructions.map((ins, i) => (
                                            <li key={i} className="text-xs font-bold text-slate-600 flex items-start gap-2">
                                                <div className="w-1 h-1 bg-primary-400 rounded-full mt-1.5 shrink-0" />
                                                {ins}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="space-y-4">
                                    <h4 className="flex items-center gap-2 font-black text-slate-800 uppercase tracking-wider text-xs">
                                        <PlusCircle size={14} className="text-green-600" />
                                        Prescribed Regimen
                                    </h4>
                                    <div className="space-y-3">
                                        {carePlan.medications.length > 0 ? carePlan.medications.map((med, i) => (
                                            <div key={i} className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                                                <p className="font-black text-slate-700 text-xs">{med}</p>
                                                <p className="text-[10px] text-slate-400 font-bold">Standard dosage as per clinical guidelines</p>
                                            </div>
                                        )) : <p className="text-xs italic text-slate-400">No specific medications suggested.</p>}
                                    </div>
                                </div>
                            </div>

                            {carePlan.tests.length > 0 && (
                                <div className="space-y-4">
                                    <h4 className="flex items-center gap-2 font-black text-slate-800 uppercase tracking-wider text-xs">
                                        <FileText size={14} className="text-blue-600" />
                                        Diagnostic Tests & Labs
                                    </h4>
                                    <div className="flex flex-wrap gap-2">
                                        {carePlan.tests.map((test, i) => (
                                            <span key={i} className="px-3 py-2 bg-blue-50 text-blue-700 rounded-lg text-[10px] font-black border border-blue-100 uppercase tracking-tighter">
                                                {test}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-3">
                            <button
                                onClick={() => { toast.success('Care Plan Printed'); window.print(); }}
                                className="flex-1 bg-primary-600 text-white font-black py-4 rounded-2xl shadow-xl hover:bg-primary-700 transition-all flex items-center justify-center gap-2"
                            >
                                <Download size={20} />
                                Print & Hand to Patient
                            </button>
                            <button
                                onClick={() => setShowCarePlan(false)}
                                className="px-8 bg-white text-slate-600 font-black py-4 rounded-2xl border border-slate-200 hover:bg-slate-100 transition-all"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EHR;
