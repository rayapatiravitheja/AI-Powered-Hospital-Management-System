import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
    User, Plus, MapPin, Phone, Trash2, Shield,
    Stethoscope, Clock, CheckCircle2, XCircle,
    MoreVertical, Search, Filter, AlertCircle,
    UserCircle, UserPlus
} from 'lucide-react';


const Doctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        specialization: '',
        contact: '',
        roomNumber: '',
        availability: true
    });

    const role = localStorage.getItem('userRole') || 'receptionist';
    const isAdmin = role === 'admin';

    const fetchDoctors = async () => {
        try {
            setLoading(true);
            const res = await axios.get('http://localhost:5000/api/doctors');
            setDoctors(Array.isArray(res.data) ? res.data : (res.data?.data || []));
        } catch (err) {
            console.error('Error fetching doctors:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchDoctors(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/doctors', formData);
            setFormData({ name: '', specialization: '', contact: '', roomNumber: '', availability: true });
            setShowForm(false);
            toast.success('Staff added successfully');
            fetchDoctors();
        } catch {
            toast.error('Error adding staff');
        }
    };

    const deleteDoctor = (id) => {
        toast((t) => (
            <div className="flex flex-col gap-2">
                <span className="font-bold text-slate-900">Remove {doctors.find(d => d._id === id)?.name}?</span>
                <span className="text-xs text-slate-500">This action cannot be undone.</span>
                <div className="flex space-x-2 mt-1">
                    <button
                        onClick={() => { confirmDelete(id); toast.dismiss(t.id); }}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
                    >
                        Confirm Removal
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

    const confirmDelete = async (id) => {
        try {
            await axios.delete(`http://localhost:5000/api/doctors/${id}`);
            toast.success('Staff member removed successfully');
            fetchDoctors();
        } catch {
            toast.error('Error deleting staff');
        }
    };

    const toggleAvailability = async (id) => {
        try {
            await axios.patch(`http://localhost:5000/api/doctors/${id}/toggle`);
            toast.success('Availability status updated');
            fetchDoctors();
        } catch (err) {
            console.error('Error toggling availability:', err);
            toast.error('Error updating availability');
        }
    };

    const filteredDoctors = doctors.filter(doc =>
        doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.specialization.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="max-w-7xl mx-auto space-y-10 animate-in slide-in-from-bottom-2 duration-700">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-primary-600 font-black uppercase tracking-[0.3em] text-[10px]">
                        <Shield size={14} />
                        <span>Staff Directory</span>
                    </div>
                    <h1 className="text-5xl font-black text-slate-900 tracking-tighter">Medical Professionals</h1>
                    <p className="text-slate-500 font-medium">Manage hospital staff, specializations, and real-time availability.</p>
                </div>

                {isAdmin && (
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className={`flex items-center space-x-3 px-8 py-4 rounded-2xl font-black transition-all shadow-xl hover:-translate-y-1 active:scale-95 ${showForm ? 'bg-slate-900 text-white' : 'bg-primary-600 text-white shadow-primary-200'}`}
                    >
                        {showForm ? <Clock size={20} /> : <Plus size={20} />}
                        <span>{showForm ? 'View Directory' : 'Register New Staff'}</span>
                    </button>
                )}
            </div>

            {/* Registration Form */}
            {showForm && (
                <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-2xl animate-in slide-in-from-top-4 duration-500">
                    <div className="flex items-center space-x-3 mb-8">
                        <div className="bg-primary-50 p-3 rounded-2xl text-primary-600">
                            <UserPlus size={24} />
                        </div>
                        <h2 className="text-2xl font-black text-slate-900">Personnel Registration</h2>
                    </div>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Full Name</label>
                            <input
                                required
                                placeholder="e.g. Dr. John Wick"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                className="w-full bg-slate-50 border-none px-5 py-4 rounded-2xl focus:ring-2 focus:ring-primary-500 outline-none font-bold text-slate-700 transition-all"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Specialization</label>
                            <input
                                required
                                placeholder="e.g. Neurosurgeon"
                                value={formData.specialization}
                                onChange={e => setFormData({ ...formData, specialization: e.target.value })}
                                className="w-full bg-slate-50 border-none px-5 py-4 rounded-2xl focus:ring-2 focus:ring-primary-500 outline-none font-bold text-slate-700 transition-all"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Room / Cabin</label>
                            <input
                                required
                                placeholder="e.g. OPD-302"
                                value={formData.roomNumber}
                                onChange={e => setFormData({ ...formData, roomNumber: e.target.value })}
                                className="w-full bg-slate-50 border-none px-5 py-4 rounded-2xl focus:ring-2 focus:ring-primary-500 outline-none font-bold text-slate-700 transition-all"
                            />
                        </div>
                        <div className="flex items-end">
                            <button type="submit" className="w-full bg-primary-600 hover:bg-primary-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-primary-100 transition-all active:scale-95 flex items-center justify-center space-x-2">
                                <CheckCircle2 size={20} />
                                <span>Save Profile</span>
                            </button>

                        </div>
                    </form>
                </div>
            )}

            {/* Filters & Search */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white/50 backdrop-blur-md p-4 rounded-3xl border border-white/20 shadow-sm">
                <div className="relative w-full md:w-96 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary-500 transition-colors" size={18} />
                    <input
                        type="text"
                        placeholder="Search by name or specialization..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-6 py-4 bg-white border-none rounded-2xl shadow-inner-sm focus:ring-2 focus:ring-primary-500 outline-none font-bold text-slate-600 text-sm transition-all"
                    />
                </div>
                <div className="flex items-center space-x-4">
                    <div className="px-4 py-2 bg-slate-100 rounded-xl text-xs font-black text-slate-500 uppercase tracking-widest">
                        Total Staff: {doctors.length}
                    </div>
                </div>
            </div>

            {/* Doctors Grid */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 space-y-4">
                    <div className="animate-spin text-primary-600">
                        <Clock size={48} />
                    </div>
                    <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Loading Personnel...</p>
                </div>
            ) : filteredDoctors.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredDoctors.map((doc, index) => (
                        <div key={doc._id} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-primary-100/30 transition-all duration-500 group relative overflow-hidden flex flex-col animate-in zoom-in-95 duration-500" style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'both' }}>
                            {/* Card Content */}
                            <div className="p-8 space-y-6 flex-grow">
                                <div className="flex justify-between items-start">
                                    <div className="bg-primary-50 p-4 rounded-3xl text-primary-600 group-hover:bg-primary-600 group-hover:text-white transition-all duration-500">
                                        <UserCircle size={32} strokeWidth={1.5} />
                                    </div>
                                    <div className="flex flex-col items-end space-y-2">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center space-x-1.5 ${doc.availability ? 'bg-green-50 text-green-600 border border-green-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
                                            <span className={`h-1.5 w-1.5 rounded-full ${doc.availability ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
                                            <span>{doc.availability ? 'Available' : 'On Leave'}</span>
                                        </span>
                                        <div className="flex items-center space-x-1 text-slate-400">
                                            <MapPin size={12} />
                                            <span className="text-[10px] font-bold uppercase tracking-widest">{doc.roomNumber}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <h3 className="text-2xl font-black text-slate-900 group-hover:text-primary-600 transition-colors uppercase tracking-tighter">{doc.name}</h3>
                                    <p className="text-primary-600 font-bold text-sm bg-primary-50 px-3 py-1 rounded-xl inline-block">{doc.specialization}</p>
                                </div>

                                <div className="pt-6 border-t border-slate-50 space-y-4">
                                    <div className="flex justify-between items-center text-xs font-bold text-slate-400">
                                        <div className="flex items-center space-x-2">
                                            <Phone size={14} className="text-slate-300" />
                                            <span>{doc.contact || 'No Contact Info'}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Actions Footer */}
                            {(isAdmin) && (
                                <div className="px-4 pb-4 grid grid-cols-2 gap-3 mt-auto">
                                    <button
                                        onClick={() => toggleAvailability(doc._id)}
                                        className={`py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${doc.availability ? 'bg-slate-100 text-slate-600 hover:bg-red-50 hover:text-red-700' : 'bg-green-50 text-green-600 hover:bg-green-600 hover:text-white'}`}
                                    >
                                        {doc.availability ? 'Mark Unavailable' : 'Mark Available'}
                                    </button>
                                    <button
                                        onClick={() => deleteDoctor(doc._id)}
                                        className="py-3 bg-slate-50 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center justify-center space-x-2"
                                    >
                                        <Trash2 size={14} />
                                        <span>Remove</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-white p-20 rounded-[3rem] border border-dashed border-slate-200 text-center space-y-6">
                    <div className="bg-slate-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto text-slate-200">
                        <UserCircle size={64} />
                    </div>
                    <div className="space-y-2">
                        <h3 className="text-2xl font-black text-slate-900">No Professionals Found</h3>
                        <p className="text-slate-400 max-w-sm mx-auto">We couldn't find any medical staff matching your search criteria. Try a different term or register new staff.</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Doctors;
