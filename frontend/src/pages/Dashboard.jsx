import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import io from 'socket.io-client';
import { toast } from 'react-hot-toast';
import { ArrowRight, BarChart3, BrainCircuit, LayoutDashboard, AlertTriangle } from 'lucide-react';
import useStore from '../store/useStore';
import QueueStats from '../components/dashboard/QueueStats';
import QueueTable from '../components/dashboard/QueueTable';
import DoctorDutyList from '../components/dashboard/DoctorDutyList';
import AnalyticsDashboard from '../components/dashboard/AnalyticsDashboard';
import AIFollowUps from '../components/dashboard/AIFollowUps';

import { API_BASE, API_ORIGIN } from '../config';

const Dashboard = () => {
    const navigate = useNavigate();
    const {
        role,
        patients,
        consultingPatients,
        queueStats,
        analyticsData,
        peakHoursData,
        forecastData,
        followUpEligible,
        followUpFlagged,
        fetchQueue,
        fetchStats,
        fetchAnalytics,
        fetchFollowUpEligible,
        fetchFollowUpFlagged
    } = useStore();

    const [activeTab, setActiveTab] = useState('queue');
    const [doctors, setDoctors] = useState([]);
    const isAdmin = role === 'admin';
    const canCallNext = role === 'doctor' || role === 'admin' || role === 'receptionist';

    const fetchDoctors = async () => {
        try {
            const res = await axios.get(`${API_BASE}/doctors?availability=true&limit=100`);
            setDoctors(Array.isArray(res.data) ? res.data : (res.data?.data || []));
        } catch (err) {
            console.error('Error fetching doctors:', err);
        }
    };

    useEffect(() => {
        fetchQueue();
        fetchStats();
        fetchDoctors();
        if (isAdmin) fetchAnalytics();
        if (role === 'admin' || role === 'doctor') {
            fetchFollowUpEligible();
            fetchFollowUpFlagged();
        }

        const socket = io(API_ORIGIN);
        socket.on('queue_updated', () => {
            fetchQueue();
            fetchStats();
        });
        socket.on('emergency_alert', (alert) => {
            toast.error(`Emergency Alert: ${alert.department} (${alert.roomNumber})`);
        });

        const interval = setInterval(() => {
            fetchQueue();
            fetchStats();
        }, 60000);

        return () => {
            socket.disconnect();
            clearInterval(interval);
        };
    }, [role, isAdmin, fetchQueue, fetchStats, fetchAnalytics, fetchFollowUpEligible, fetchFollowUpFlagged]);

    const handleCallNext = async () => {
        try {
            const res = await axios.post(`${API_BASE}/queue/next`);
            toast.success(`Called ${res.data.patient?.name || 'next patient'}`);
            fetchQueue();
            fetchStats();
        } catch (err) {
            toast.error(err.response?.data?.message || 'No patients in queue');
        }
    };

    const handleComplete = async (patient) => {
        try {
            await axios.post(`${API_BASE}/queue/complete/${patient._id}`);
            toast.success(`Consultation completed for ${patient.name}`);
            fetchQueue();
            fetchStats();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to complete consultation');
        }
    };

    const handleDeletePatient = async (patientId) => {
        try {
            await axios.delete(`${API_BASE}/patients/${patientId}`);
            toast.success('Patient removed from queue');
            fetchQueue();
            fetchStats();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to remove patient');
        }
    };

    const handleSendFollowUp = async (patientId) => {
        try {
            await axios.post(`${API_BASE}/patients/${patientId}/follow-up/send`);
            toast.success('AI Follow-up sent');
            fetchFollowUpEligible();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to send follow-up');
        }
    };

    const handleSimulateResponse = async (patientId, response) => {
        try {
            await axios.post(`${API_BASE}/patients/${patientId}/follow-up/respond`, { response });
            toast.success(`Recorded response: ${response}`);
            fetchFollowUpEligible();
            fetchFollowUpFlagged();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to record response');
        }
    };

    return (
        <div className="space-y-8">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Clinical Operations</h1>
                    <p className="text-slate-500 mt-1">Real-time AI triage queue, analytics, and patient monitoring.</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
                        <button
                            onClick={() => setActiveTab('queue')}
                            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all ${activeTab === 'queue' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800'}`}
                        >
                            <LayoutDashboard size={14} />
                            Queue
                        </button>
                        {isAdmin && (
                            <button
                                onClick={() => setActiveTab('analytics')}
                                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all ${activeTab === 'analytics' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800'}`}
                            >
                                <BarChart3 size={14} />
                                Analytics
                            </button>
                        )}
                        {(isAdmin || role === 'doctor') && (
                            <button
                                onClick={() => setActiveTab('followups')}
                                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all ${activeTab === 'followups' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800'}`}
                            >
                                <BrainCircuit size={14} />
                                AI Follow-ups
                            </button>
                        )}
                    </div>

                    {canCallNext && activeTab === 'queue' && (
                        <button
                            onClick={handleCallNext}
                            className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-primary-200 flex items-center gap-2 transition-all active:scale-95"
                        >
                            <span>Call Next Patient</span>
                            <ArrowRight size={16} />
                        </button>
                    )}
                </div>
            </header>

            {activeTab === 'queue' && (
                <>
                    <QueueStats stats={queueStats} lowStock={(analyticsData?.lowStock?.length || 0) > 0} />
                    <QueueTable
                        consultingPatients={consultingPatients}
                        waitingPatients={patients}
                        role={role}
                        isAdmin={isAdmin}
                        handleComplete={handleComplete}
                        openPatientEhr={(id) => navigate(`/ehr?patientId=${id}`)}
                        deletePatient={handleDeletePatient}
                    />
                    <DoctorDutyList doctors={doctors} />
                </>
            )}

            {activeTab === 'analytics' && isAdmin && (
                <AnalyticsDashboard
                    data={analyticsData || {}}
                    peakHours={peakHoursData}
                    forecast={forecastData}
                />
            )}

            {activeTab === 'followups' && (isAdmin || role === 'doctor') && (
                <AIFollowUps
                    eligible={followUpEligible}
                    flagged={followUpFlagged}
                    onSendFollowUp={handleSendFollowUp}
                    onSimulateResponse={handleSimulateResponse}
                    onViewEhr={(id) => navigate(`/ehr?patientId=${id}`)}
                />
            )}
        </div>
    );
};

export default Dashboard;
