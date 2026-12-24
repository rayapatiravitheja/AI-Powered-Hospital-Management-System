import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Volume2, Users, ArrowRight } from 'lucide-react';

import io from 'socket.io-client';
import { API_BASE, API_ORIGIN } from '../config';

const Display = () => {
    const [queue, setQueue] = useState({ waiting: [], consulting: [] });
    const [stats, setStats] = useState({ waitingCount: 0, avgWaitTime: 0 });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const qRes = await axios.get(`${API_BASE}/queue`);
                const sRes = await axios.get(`${API_BASE}/queue/stats`);
                setQueue(qRes.data);
                setStats(sRes.data);
            } catch (err) { console.error(err); }
        };

        fetchData();

        // Connect to Socket.io
        const socket = io(API_ORIGIN);

        socket.on('connect', () => console.log('Connected to WebSocket'));

        socket.on('queue_updated', () => {
            console.log('Queue updated via socket');
            fetchData();
        });

        // Optional: Play sound or flash screen on specific events
        socket.on('call_patient', (patient) => {
            // Logic for announcing patient could go here
            console.log('Calling patient:', patient.name);
        });

        // Fallback polling (slower, just in case)
        const interval = setInterval(fetchData, 30000);

        return () => {
            socket.disconnect();
            clearInterval(interval);
        };
    }, []);

    const currentToken = queue.consulting?.length > 0 ? queue.consulting[0].tokenNumber : '--';
    const nextToken = queue.waiting?.length > 0 ? queue.waiting[0].tokenNumber : '--';


    return (
        <div className="min-h-screen bg-slate-900 text-white p-12 flex flex-col items-center justify-center">
            <header className="mb-20 text-center">
                <h1 className="text-5xl font-black tracking-tighter text-primary-500 mb-4">NOW SERVING</h1>
                <div className="flex items-center justify-center space-x-4 text-slate-400">
                    <Volume2 size={24} />
                    <span className="text-xl font-medium">Please proceed to assigned counter</span>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 w-full max-w-6xl">
                {/* Current Token */}
                <div className="bg-slate-800 rounded-3xl p-16 border-4 border-primary-500 shadow-2xl shadow-primary-500/20 text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-6 opacity-10">
                        <Users size={120} />
                    </div>
                    <p className="text-2xl font-bold text-slate-400 uppercase tracking-widest mb-4">Current Token</p>
                    <div className="text-[12rem] font-black leading-none text-white drop-shadow-lg">
                        {currentToken}
                    </div>
                </div>

                {/* Next Token */}
                <div className="bg-slate-800/50 rounded-3xl p-16 border-4 border-slate-700 text-center relative">
                    <p className="text-2xl font-bold text-slate-500 uppercase tracking-widest mb-4">Next Ticket</p>
                    <div className="text-[12rem] font-black leading-none text-slate-400">
                        {nextToken}
                    </div>
                    <div className="mt-8 flex items-center justify-center space-x-2 text-primary-400 font-bold">
                        <span>Preparation Required</span>
                        <ArrowRight size={20} />
                    </div>
                </div>
            </div>

            <footer className="mt-20 w-full max-w-6xl grid grid-cols-3 gap-8 text-center border-t border-slate-800 pt-12">
                <div>
                    <p className="text-slate-500 text-sm uppercase font-bold tracking-widest mb-2">Patients Waiting</p>
                    <p className="text-4xl font-bold">{stats.waitingCount}</p>
                </div>
                <div>
                    <p className="text-slate-500 text-sm uppercase font-bold tracking-widest mb-2">Avg Wait Time</p>
                    <p className="text-4xl font-bold text-primary-400">{stats.avgWaitTime} <span className="text-lg">MINS</span></p>
                </div>
                <div>
                    <p className="text-slate-500 text-sm uppercase font-bold tracking-widest mb-2">Hospital Status</p>
                    <p className="text-4xl font-bold text-green-400 uppercase">Operational</p>
                </div>
            </footer>
        </div>
    );
};

export default Display;
