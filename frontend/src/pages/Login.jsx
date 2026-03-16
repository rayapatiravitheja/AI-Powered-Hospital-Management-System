import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, Lock, Mail, Users, Shield, UserCircle, Pill } from 'lucide-react';


import axios from 'axios';
import { toast } from 'react-hot-toast';

import useStore from '../store/useStore';

const Login = () => {
    const navigate = useNavigate();
    const setAuth = useStore((state) => state.setAuth);
    const [role, setRole] = useState('receptionist');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (role === 'patient') {
                const res = await axios.post('http://localhost:5000/api/patients/login', {
                    name: username,
                    contact: password
                });

                setAuth({
                    role: 'patient',
                    username: res.data.name,
                    userId: res.data._id,
                    activePatient: res.data // Use store to manage this later
                });

                toast.success(`Welcome to your Health Portal, ${res.data.name}!`);
                navigate('/portal');
                return;
            }

            // Staff Login
            const res = await axios.post('http://localhost:5000/api/auth/login', {
                username: role,
                password: password || 'password123'
            });

            setAuth({
                role: res.data.role,
                token: res.data.token,
                username: res.data.username,
                userId: res.data._id
            });

            toast.success(`Welcome back, ${res.data.username}!`);
            navigate('/');
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };



    const roles = [
        { id: 'admin', name: 'Administrator', icon: Shield, desc: 'Full system access & management' },
        { id: 'doctor', name: 'Doctor', icon: Stethoscope, desc: 'Patient checkups & AI triage' },
        { id: 'receptionist', name: 'Receptionist', icon: UserCircle, desc: 'Registration & queue management' },
        { id: 'pharmacist', name: 'Pharmacist', icon: Pill, desc: 'Inventory & medicine dispensing' },
        { id: 'patient', name: 'Patient', icon: Users, desc: 'Access your records & book slots' },
    ];


    return (

        <div className="max-w-4xl mx-auto mt-20 flex bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 animate-in fade-in zoom-in duration-500">
            {/* Left Decor */}
            <div className="hidden lg:flex w-1/2 bg-primary-600 p-12 flex-col justify-between text-white relative overflow-hidden">
                <div className="relative z-10 animate-in slide-in-from-left duration-700 delay-100">
                    <div className="bg-white/20 w-16 h-16 rounded-2xl flex items-center justify-center mb-8 backdrop-blur-md">
                        <Stethoscope size={32} />
                    </div>
                    <h1 className="text-4xl font-black mb-4">HQMS AI</h1>
                    <p className="text-primary-100 text-lg leading-relaxed">
                        Intelligent Hospital Management with Real-time AI Triage and Patient Flow Optimization.
                    </p>
                </div>
                <div className="relative z-10 text-sm text-primary-200 animate-in fade-in duration-1000 delay-300">
                    &copy; 2026 HQMS AI Systems. All rights reserved.
                </div>
                {/* Decorative blobs */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 blur-3xl animate-pulse"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary-400/20 rounded-full -ml-20 -mb-20 blur-3xl animate-pulse delay-700"></div>
            </div>

            {/* Right Form */}
            <div className="w-full lg:w-1/2 p-12 flex flex-col justify-center">
                <div className="space-y-2 mb-8 animate-in slide-in-from-bottom-4 duration-500 delay-200">
                    <h2 className="text-3xl font-black text-slate-900">Welcome Back</h2>
                    <p className="text-slate-500 font-medium">Select your workspace role to continue.</p>
                </div>

                <div className="grid grid-cols-1 gap-4 mb-8">
                    {roles.map((r, index) => {
                        const Icon = r.icon;
                        const isSelected = role === r.id;
                        return (
                            <button
                                key={r.id}
                                onClick={() => setRole(r.id)}
                                className={`flex items-center p-4 rounded-2xl border-2 transition-all text-left animate-in slide-in-from-right duration-500 ${isSelected
                                    ? 'border-primary-500 bg-primary-50 ring-4 ring-primary-50 scale-[1.02] shadow-lg'
                                    : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                                    }`}
                                style={{ animationDelay: `${index * 100 + 300}ms`, animationFillMode: 'both' }}
                            >
                                <div className={`p-3 rounded-xl mr-4 transition-colors ${isSelected ? 'bg-primary-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                                    <Icon size={24} />
                                </div>
                                <div className="flex-1">
                                    <p className={`font-bold transition-colors ${isSelected ? 'text-primary-900' : 'text-slate-700'}`}>{r.name}</p>
                                    <p className="text-xs text-slate-500">{r.desc}</p>
                                </div>
                                {isSelected && (
                                    <div className="ml-auto bg-primary-500 text-white p-1 rounded-full animate-in zoom-in duration-300">
                                        <CheckCircle size={14} />
                                    </div>
                                )}
                            </button>
                        );
                    })}
                </div>

                <div className="space-y-4 animate-in fade-in duration-700 delay-700" style={{ animationFillMode: 'both' }}>
                    {role === 'patient' && (
                        <div className="relative group/input">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/input:text-primary-500 transition-colors" size={20} />
                            <input
                                type="text"
                                placeholder="Enter Registered Name"
                                className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold text-slate-900 focus:outline-none focus:border-primary-500 focus:bg-white transition-all"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                            />
                        </div>
                    )}

                    <div className="relative group/input">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/input:text-primary-500 transition-colors" size={20} />
                        <input
                            type="password"
                            placeholder={role === 'patient' ? "Enter Contact Number" : "Enter Password (default: password123)"}
                            className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold text-slate-900 focus:outline-none focus:border-primary-500 focus:bg-white transition-all placeholder:font-normal placeholder:text-slate-400"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <button
                        onClick={handleLogin}
                        disabled={loading}
                        className="w-full py-4 bg-primary-600 hover:bg-primary-700 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed text-white rounded-2xl font-black text-lg transition-all shadow-xl shadow-primary-200 flex items-center justify-center space-x-2 group"
                    >
                        {loading ? 'Authenticating...' : (
                            <>
                                <span>Enter Workspace</span>
                                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </button>

                    <div className="relative py-4">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-slate-100"></div>
                        </div>
                        <div className="relative flex justify-center text-xs">
                            <span className="bg-white px-4 text-slate-400 font-bold uppercase tracking-widest">or</span>
                        </div>
                    </div>

                    <div className="text-center">
                        <button
                            onClick={() => navigate('/portal')}
                            className="w-full py-4 bg-white border-2 border-slate-100 text-slate-600 rounded-2xl font-black text-lg hover:bg-slate-50 hover:border-slate-200 transition-all flex items-center justify-center space-x-2 active:scale-95"
                        >
                            <Users size={20} />
                            <span>Patient Portal Tracking</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>

    );
};

// Simple icon for selection state check
const CheckCircle = ({ size, className }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polyline points="20 6 9 17 4 12" />
    </svg>
);

const ArrowRight = ({ size }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="5" y1="12" x2="19" y2="12" />
        <polyline points="12 5 19 12 12 19" />
    </svg>
);

export default Login;
