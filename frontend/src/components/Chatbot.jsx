import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { MessageSquare, X, Send, Bot, User, Loader2, Sparkles } from 'lucide-react';

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { text: "Hello! I'm your AI Triage Assistant. How can I help you today?", sender: 'bot' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [lang, setLang] = useState('en'); // 'en', 'hi', 'es'
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMsg = input.trim();
        setInput('');
        setMessages(prev => [...prev, { text: userMsg, sender: 'user' }]);
        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const API_BASE = 'http://localhost:5000/api/recommendations';

            // Use Backend Recommendations endpoint (Better: has KB + AI + Pricing)
            const res = await axios.post(`${API_BASE}/symptoms`, { symptoms: [userMsg], lang }, config);
            const data = res.data;
            const recommendations = data.items || [];
            const metadata = data.metadata;

            let responseText = "";
            if (recommendations && Array.isArray(recommendations) && recommendations.length > 0) {
                const meds = recommendations.filter(r => r.type === 'medicine').map(r => r.description);
                const tests = recommendations.filter(r => r.type === 'facility').map(r => r.description);
                const instructions = recommendations.filter(r => r.type === 'instruction').map(r => r.description);

                if (metadata && metadata.header) {
                    responseText = metadata.header;
                    if (meds.length > 0) responseText += `${metadata.labels.medicine}: ${meds.join(', ')}\n`;
                    if (tests.length > 0) responseText += `${metadata.labels.facility}: ${tests.join(', ')}\n`;
                    if (instructions.length > 0) responseText += `${metadata.labels.instruction}: ${instructions.join(', ')}\n`;
                    responseText += metadata.footer;
                } else {
                    responseText = "I've analyzed your symptoms. Here's what I recommend:\n\n";
                    if (meds.length > 0) responseText += `💊 Medications: ${meds.join(', ')}\n`;
                    if (tests.length > 0) responseText += `🔬 Diagnostics: ${tests.join(', ')}\n`;
                    if (instructions.length > 0) responseText += `📋 Instructions: ${instructions.join(', ')}\n`;
                    responseText += "\n Please consult a professional doctor for a definitive diagnosis.";
                }
            } else {
                // Triage prediction via Backend Proxy
                const triageRes = await axios.post(`${API_BASE}/triage`, { symptoms: [userMsg], age: 30, lang }, config);
                const { severityClass, insights } = triageRes.data;
                responseText = `${severityClass}. ${insights?.[0] || 'Vitals appear within normal range based on symptom analysis.'}`;
            }

            setMessages(prev => [...prev, { text: responseText, sender: 'bot' }]);
        } catch (error) {
            console.error('Chatbot API Error:', error.message);
            setMessages(prev => [...prev, { text: "I'm having trouble connecting to the medical assistance system. Please ensure the backend is running.", sender: 'bot' }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50">
            {!isOpen ? (
                <button
                    onClick={() => setIsOpen(true)}
                    className="bg-primary-600 text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform active:scale-95 flex items-center gap-2 group"
                >
                    <Sparkles size={20} className="group-hover:animate-spin" />
                    <span className="font-bold pr-1">AI Triage</span>
                </button>
            ) : (
                <div className="bg-white w-80 md:w-96 h-[500px] rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 duration-300">
                    <header className="bg-primary-600 p-4 text-white flex items-center justify-between">
                        <div className="flex bg-primary-600 p-4 justify-between items-center shrink-0 w-full">
                            <div className="flex items-center gap-2">
                                <div className="bg-primary-500 p-1.5 rounded-lg">
                                    <Bot className="text-white" size={18} />
                                </div>
                                <div>
                                    <h3 className="font-black text-white text-sm uppercase tracking-wider leading-tight">Medical AI Assistant</h3>
                                    <p className="text-[10px] text-primary-200 font-bold uppercase tracking-widest tracking-tighter">Triage & Recommendation</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-1 bg-slate-800/50 p-1 rounded-lg">
                                {['en', 'hi', 'es'].map(l => (
                                    <button
                                        key={l}
                                        onClick={() => setLang(l)}
                                        className={`px-2 py-1 rounded text-[10px] font-black uppercase transition-all ${lang === l ? 'bg-primary-600 text-white' : 'text-slate-400 hover:text-white'}`}
                                    >
                                        {l}
                                    </button>
                                ))}
                            </div>
                            <button onClick={() => setIsOpen(false)} className="text-slate-300 hover:text-white p-1">
                                <X size={20} />
                            </button>
                        </div>
                    </header>

                    <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                        {messages.map((m, i) => (
                            <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] p-3 rounded-2xl text-sm shadow-sm ${m.sender === 'user'
                                    ? 'bg-primary-600 text-white rounded-tr-none'
                                    : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
                                    }`}>
                                    {m.text}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className="flex justify-start">
                                <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-2">
                                    <Loader2 size={14} className="animate-spin text-primary-500" />
                                    <span className="text-xs text-slate-500">Consulting Medical Engine...</span>
                                </div>
                            </div>
                        )}
                    </div>

                    <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-100 flex gap-2">
                        <input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Describe your symptoms..."
                            className="flex-1 px-4 py-2 bg-slate-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                        <button
                            type="submit"
                            disabled={!input.trim() || loading}
                            className="bg-primary-600 text-white p-2 rounded-xl disabled:opacity-50"
                        >
                            <Send size={18} />
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
};

export default Chatbot;
