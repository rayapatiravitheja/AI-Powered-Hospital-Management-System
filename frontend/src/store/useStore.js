import { create } from 'zustand';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const useStore = create((set) => ({
    // Auth State
    user: null,
    role: localStorage.getItem('userRole') || null,
    token: localStorage.getItem('token') || null,
    username: localStorage.getItem('username') || null,
    isAuthenticated: !!localStorage.getItem('userRole'),

    // Queue State
    patients: [], // Waiting patients
    consultingPatients: [],
    queueStats: {
        waitingCount: 0,
        avgWaitTime: 0,
        completedToday: 0
    },
    analyticsData: null,
    loadingQueue: false,

    // Actions
    setAuth: (authData) => {
        const { role, token, username, userId } = authData;
        localStorage.setItem('userRole', role);
        if (token) localStorage.setItem('token', token);
        localStorage.setItem('username', username);
        localStorage.setItem('userId', userId);

        set({
            role,
            token,
            username,
            isAuthenticated: true,
            user: authData
        });
    },

    logout: async () => {
        try {
            await axios.post('http://localhost:5000/api/auth/logout');
        } catch (err) {
            console.error('Logout error:', err);
        }

        localStorage.clear();
        set({
            user: null,
            role: null,
            token: null,
            username: null,
            isAuthenticated: false,
            patients: []
        });
        toast.success('Logged out successfully');
    },

    medicines: [],
    facilities: [],
    followUpEligible: [],
    followUpFlagged: [],
    ehrVisits: [],
    ehrLoading: false,
    ehrSaveStatus: null,
    recommendations: [],

    fetchQueue: async () => {
        set({ loadingQueue: true });
        try {
            const res = await axios.get('http://localhost:5000/api/queue');
            set({
                patients: res.data.waiting || [],
                consultingPatients: res.data.consulting || [],
                loadingQueue: false
            });
        } catch (err) {
            console.error('Fetch queue error:', err);
            set({ loadingQueue: false });
        }
    },

    fetchStats: async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/queue/stats');
            set({ queueStats: res.data });
        } catch (err) {
            console.error('Fetch stats error:', err);
        }
    },

    peakHoursData: [],
    forecastData: [],

    fetchAnalytics: async () => {
        try {
            const token = localStorage.getItem('token');
            const [anaRes, peakRes, foreRes] = await Promise.all([
                axios.get('http://localhost:5000/api/stats/analytics', { headers: { Authorization: `Bearer ${token}` } }),
                axios.get('http://localhost:5000/api/stats/peak-hours', { headers: { Authorization: `Bearer ${token}` } }),
                axios.get('http://localhost:5000/api/stats/forecast', { headers: { Authorization: `Bearer ${token}` } })
            ]);
            set({
                analyticsData: anaRes.data,
                peakHoursData: peakRes.data,
                forecastData: foreRes.data
            });
        } catch (err) {
            console.error('Fetch analytics error:', err);
        }
    },

    fetchMedicines: async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/medicines');
            set({ medicines: res.data });
        } catch (err) { console.error(err); }
    },

    fetchFacilities: async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/facilities');
            set({ facilities: res.data });
        } catch (err) { console.error(err); }
    },

    fetchFollowUpEligible: async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/patients/follow-up/eligible');
            set({ followUpEligible: res.data });
        } catch (err) { console.error(err); }
    },

    fetchFollowUpFlagged: async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/patients/follow-up/flagged');
            set({ followUpFlagged: res.data });
        } catch (err) { console.error(err); }
    },

    setEhrVisits: (visits) => set({ ehrVisits: visits }),
    setEhrLoading: (loading) => set({ ehrLoading: loading }),
    setEhrSaveStatus: (status) => set({ ehrSaveStatus: status }),
    setRecommendations: (recs) => set({ recommendations: recs }),

    updateQueueStats: (stats) => set({ queueStats: stats }),

    addPatientToQueue: (patient) => set((state) => ({
        patients: [...state.patients, patient].sort((a, b) => b.severityScore - a.severityScore)
    })),

    removePatientFromQueue: (patientId) => set((state) => ({
        patients: state.patients.filter(p => p._id !== patientId),
        consultingPatients: state.consultingPatients.filter(p => p._id !== patientId)
    }))
}));

export default useStore;
