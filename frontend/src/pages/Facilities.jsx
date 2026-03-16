import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Activity,
    Heart,
    Stethoscope,
    Scan,
    Waves,
    Box,
    Zap,
    Accessibility,
    MapPin,
    CheckCircle2,
    AlertCircle,
    Loader2
} from 'lucide-react';

const Facilities = () => {
    const [facilities, setFacilities] = useState([]);
    const [loading, setLoading] = useState(true);

    const facilityIcons = {
        'Cathlab': Heart,
        'OPD Services': Stethoscope,
        'MRI': Scan,
        'Ultrasound': Waves,
        'CT Scan': Box,
        'X-ray': Zap,
        'Physiotherapy': Accessibility
    };

    const fetchFacilities = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/facilities');
            setFacilities(res.data);
        } catch (err) {
            console.error('Error fetching facilities:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFacilities();
    }, []);

    const getStatusColor = (status) => {
        switch (status) {
            case 'Operational': return 'text-green-600 bg-green-50 border-green-100';
            case 'Maintenance': return 'text-orange-600 bg-orange-50 border-orange-100';
            case 'Full': return 'text-red-600 bg-red-50 border-red-100';
            default: return 'text-slate-600 bg-slate-50 border-slate-100';
        }
    };

    return (
        <div className="space-y-10">
            <header className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Hospital Facilities</h1>
                    <p className="text-slate-500 mt-2">Status and live capacity tracking of specialized departments.</p>
                </div>
                <div className="flex items-center space-x-2 text-sm font-bold text-slate-400 bg-white px-4 py-2 rounded-xl border border-slate-100">
                    <Activity size={16} className="text-primary-500 animate-pulse" />
                    <span>Live Monitoring</span>
                </div>
            </header>

            {loading ? (
                <div className="h-64 flex items-center justify-center">
                    <Loader2 className="animate-spin text-primary-500" size={48} />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {facilities.map((facility) => {
                        const Icon = facilityIcons[facility.name] || Activity;
                        return (
                            <div key={facility._id} className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm hover:shadow-xl transition-all group overflow-hidden relative">
                                {/* Decorative Gradient */}
                                <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50/50 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-primary-100/50 transition-colors"></div>

                                <div className="relative z-10 space-y-6">
                                    <div className="flex justify-between items-start">
                                        <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-lg group-hover:bg-primary-600 transition-colors">
                                            <Icon size={28} />
                                        </div>
                                        <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusColor(facility.status)}`}>
                                            {facility.status}
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-black text-slate-900 mb-2">{facility.name}</h3>
                                        <p className="text-slate-500 text-sm leading-relaxed">{facility.description}</p>
                                    </div>

                                    <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                                        <div className="flex items-center space-x-2 text-slate-400">
                                            <MapPin size={16} />
                                            <span className="text-xs font-bold uppercase tracking-wider">{facility.location}</span>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Utilization</p>
                                            <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-primary-500 rounded-full transition-all duration-1000"
                                                    style={{ width: `${Math.min(100, (facility.currentLoad / (facility.capacity || 100)) * 100)}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    </div>

                                    <button className="w-full py-3 bg-slate-50 hover:bg-primary-50 text-slate-600 hover:text-primary-700 rounded-xl font-black text-xs uppercase tracking-widest transition-all border border-transparent hover:border-primary-100">
                                        View Department Details
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default Facilities;
