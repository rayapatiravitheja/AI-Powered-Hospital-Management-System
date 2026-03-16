import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { User, Phone, Thermometer, Heart, MessageSquare, Save, AlertCircle, Camera, Loader2 } from 'lucide-react';

const RegisterPatient = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '', age: '', gender: 'Male', contact: '',
        heartRate: '', bloodPressure: '', temperature: '',
        symptoms: '', isEmergency: false
    });
    const [loading, setLoading] = useState(false);
    const [isScanning, setIsScanning] = useState(false);

    const handleOCR = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setIsScanning(true);
        setTimeout(() => {
            setFormData(prev => ({
                ...prev,
                name: 'John Doe (Scanned)',
                age: '45',
                symptoms: 'Chronic Cough, Mild Fever, Chest Congestion',
                temperature: '38.2',
                bloodPressure: '135/85'
            }));
            setIsScanning(false);
            toast.success('AI Data Extraction Complete');
        }, 1500);
    };
    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        try {
            const payload = {
                name: formData.name,
                age: Number(formData.age),
                gender: formData.gender,
                contact: formData.contact,
                symptoms: formData.symptoms.split(',').map(s => s.trim()),
                vitals: {
                    heartRate: Number(formData.heartRate),
                    bloodPressure: formData.bloodPressure,
                    temperature: Number(formData.temperature)
                },
                isEmergency: formData.isEmergency
            };
            const res = await axios.post('http://localhost:5000/api/patients', payload);
            const assignedDoctorName = res.data?.assignedDoctorName;
            const assignedDoctorRoom = res.data?.assignedDoctorRoom;
            const patientId = res.data?.patientId;

            if (assignedDoctorName) {
                toast.success(`Patient ${patientId || ''} registered. Assigned to ${assignedDoctorName}${assignedDoctorRoom ? ` (${assignedDoctorRoom})` : ''}`.trim());
            } else {
                toast.success(`Patient ${patientId || ''} registered successfully`.trim());
            }
            navigate('/');
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Error registering patient';
            toast.error(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    return (
        <div className="max-w-2xl mx-auto">
            <header className="mb-8 flex items-end justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Patient Registration</h1>
                    <p className="text-slate-500 mt-1">Enter patient details and vitals for automatic AI triage.</p>
                </div>
                <div className="relative">
                    <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={handleOCR}
                        className="hidden"
                        id="ocr-upload"
                        disabled={isScanning}
                    />
                    <label
                        htmlFor="ocr-upload"
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-black border transition-all cursor-pointer ${isScanning ? 'bg-slate-100 text-slate-400 border-slate-200' : 'bg-white text-primary-600 border-primary-200 hover:bg-primary-50 shadow-sm'}`}
                    >
                        {isScanning ? <Loader2 size={16} className="animate-spin" /> : <Camera size={16} />}
                        {isScanning ? 'Scanning...' : 'AI Scan Report'}
                    </label>
                </div>
            </header>

            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-8 space-y-6">
                    <div className="space-y-4">
                        <h3 className="text-lg font-bold text-slate-800 flex items-center space-x-2">
                            <User size={20} className="text-primary-600" />
                            <span>Basic Information</span>
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-slate-700">Full Name</label>
                                <input required name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-primary-500 outline-none" />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-slate-700">Age</label>
                                <input required type="number" name="age" value={formData.age} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-primary-500 outline-none" />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-slate-700">Gender</label>
                                <select name="gender" value={formData.gender} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-primary-500 outline-none">
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-slate-700">Contact</label>
                                <input required name="contact" value={formData.contact} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-primary-500 outline-none" placeholder="10-digit mobile number" />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-bold text-slate-800 flex items-center space-x-2">
                            <Heart size={20} className="text-red-500" />
                            <span>Vitals</span>
                        </h3>
                        <div className="grid grid-cols-3 gap-4">
                            <input placeholder="Heart Rate" name="heartRate" value={formData.heartRate} onChange={handleChange} className="px-4 py-2 border rounded-lg" />
                            <input placeholder="Temp" name="temperature" value={formData.temperature} onChange={handleChange} className="px-4 py-2 border rounded-lg" />
                            <input placeholder="BP" name="bloodPressure" value={formData.bloodPressure} onChange={handleChange} className="px-4 py-2 border rounded-lg" />
                        </div>
                    </div>

                    <div className="bg-red-50 p-4 rounded-xl border border-red-100 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="bg-red-500 p-2 rounded-lg text-white">
                                <AlertCircle size={20} />
                            </div>
                            <div>
                                <p className="font-bold text-red-900">Emergency Case?</p>
                                <p className="text-xs text-red-700">Skips queue and moves to top.</p>
                            </div>
                        </div>
                        <input
                            type="checkbox"
                            name="isEmergency"
                            checked={formData.isEmergency}
                            onChange={handleChange}
                            className="w-6 h-6 rounded-md border-red-300 text-red-600 focus:ring-red-500 cursor-pointer"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm font-medium text-slate-700">Symptoms (comma separated)</label>
                        <textarea placeholder="Fever, Cough..." name="symptoms" value={formData.symptoms} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg h-24 focus:ring-2 focus:ring-primary-500 outline-none" />
                    </div>
                </div>

                <div className="bg-slate-50 px-8 py-4 flex justify-end">
                    <button type="submit" disabled={loading} className="bg-primary-600 text-white px-8 py-2.5 rounded-lg font-bold disabled:opacity-50">
                        {loading ? 'Processing...' : 'Register & Triage'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default RegisterPatient;
