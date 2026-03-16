import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Receipt, Search, CheckCircle, CreditCard, Clock, User, ArrowRight, Printer, AlertCircle, ShieldAlert } from 'lucide-react';


const Billing = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeBill, setActiveBill] = useState(null);
    const [allBills, setAllBills] = useState([]);
    const [_loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const role = localStorage.getItem('userRole') || 'receptionist';
    const isAccounting = role === 'admin' || role === 'pharmacist' || role === 'receptionist';



    const fetchAllBills = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/bills');
            setAllBills(res.data);
        } catch (err) { console.error(err); }
    };

    const searchBill = async (e) => {
        if (e) e.preventDefault();
        if (!searchQuery) return;

        setLoading(true);
        setError('');
        try {
            const res = await axios.get(`http://localhost:5000/api/bills/number/${searchQuery}`);
            setActiveBill(res.data);
        } catch {
            setError('Invalid Bill Number or Bill not found.');
            setActiveBill(null);
        } finally {
            setLoading(false);
        }
    };

    const finalizePayment = async () => {
        try {
            const res = await axios.put(`http://localhost:5000/api/bills/finalize/${activeBill._id}`, {
                items: activeBill.items,
                totalAmount: activeBill.totalAmount
            });
            setActiveBill(res.data);
            fetchAllBills();
            setActiveBill(res.data);
            fetchAllBills();
            toast.success('Payment processed successfully');
        } catch {
            toast.error('Payment processing failed');
        }
    };

    useEffect(() => {
        fetchAllBills();
    }, []);

    if (!isAccounting) {
        return (
            <div className="h-[60vh] flex flex-col items-center justify-center text-center space-y-4">
                <div className="bg-red-50 p-6 rounded-full text-red-500">
                    <ShieldAlert size={64} />
                </div>
                <h2 className="text-2xl font-black text-slate-900">Access Restricted</h2>
                <p className="text-slate-500 max-w-sm">
                    Only authorized Pharmacy or Administration personnel can access the financial billing features.
                </p>
            </div>
        );
    }

    return (

        <div className="space-y-10">
            <header>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Financial Center</h1>
                <p className="text-slate-500">Search bill numbers to process patient payments.</p>
            </header>

            {/* Search Bar */}
            <form onSubmit={searchBill} className="max-w-xl mx-auto relative">
                <div className="relative group">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={24} />
                    <input
                        className="w-full bg-white border-2 border-slate-100 py-6 pl-16 pr-32 rounded-3xl text-xl font-bold shadow-xl shadow-slate-200/50 outline-none focus:border-primary-500 transition-all placeholder:text-slate-300"
                        placeholder="Enter Bill Number (e.g. BL-1001)"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value.toUpperCase())}
                    />
                    <button
                        type="submit"
                        className="absolute right-3 top-1/2 -translate-y-1/2 bg-slate-900 text-white px-8 py-3.5 rounded-2xl font-black text-sm hover:bg-slate-800 transition-all"
                    >
                        Search
                    </button>
                </div>
                {error && <p className="mt-4 text-center text-red-500 font-bold flex items-center justify-center space-x-2 animate-in slide-in-from-top-2">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                </p>}
            </form>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Active/Selected Bill */}
                <div className="lg:col-span-2">
                    {activeBill ? (
                        <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100 animate-in fade-in slide-in-from-bottom-4">
                            <div className="p-10 border-b border-dashed border-slate-200 bg-slate-50/50 flex justify-between items-start">
                                <div>
                                    <div className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-3 ${activeBill.status === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                        {activeBill.status} REQUISITION
                                    </div>
                                    <h2 className="text-4xl font-black text-slate-900">{activeBill.billNumber}</h2>
                                    <p className="text-slate-500 mt-2 font-medium">Patient: <span className="text-slate-900 font-bold">{activeBill.patientName}</span></p>
                                </div>
                                <div className="text-right">
                                    <p className="text-slate-400 text-sm font-bold uppercase tracking-wider">Date Issued</p>
                                    <p className="text-lg font-bold text-slate-700">{new Date(activeBill.dateGenerated).toLocaleDateString()}</p>
                                </div>
                            </div>

                            <div className="p-10">
                                <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-6">Medical Items & Services</h3>
                                <div className="space-y-4">
                                    {activeBill.items.map((item, i) => (
                                        <div key={i} className="flex justify-between items-center py-4 border-b border-slate-50">
                                            <div className="flex flex-col">
                                                <span className="text-slate-800 font-bold">{item.description}</span>
                                                <span className="text-[10px] text-slate-400 font-black uppercase tracking-wide">
                                                    {item.quantity || 1} x ₹{item.unitPrice?.toLocaleString() || item.amount?.toLocaleString()}
                                                </span>
                                            </div>
                                            <span className="text-slate-900 font-black font-mono text-lg">₹{item.amount.toLocaleString()}</span>
                                        </div>
                                    ))}

                                </div>

                                {activeBill.doctorNotes && (
                                    <div className="mt-8 p-6 bg-slate-50 rounded-2xl border-l-4 border-primary-500">
                                        <p className="text-xs font-black text-slate-400 uppercase mb-2">Doctor's Notes</p>
                                        <p className="text-slate-600 italic">"{activeBill.doctorNotes}"</p>
                                    </div>
                                )}

                                <div className="mt-10 flex justify-between items-end">
                                    <div className="text-slate-400">
                                        <p className="text-sm font-bold uppercase mb-1">Total Payable</p>
                                        <p className="text-6xl font-black text-slate-900 tracking-tighter">₹{activeBill.totalAmount.toLocaleString()}</p>
                                    </div>

                                    {activeBill.status !== 'Paid' ? (
                                        <button
                                            onClick={finalizePayment}
                                            className="bg-primary-600 hover:bg-primary-700 text-white px-10 py-5 rounded-[2rem] font-black text-xl shadow-2xl shadow-primary-200 flex items-center space-x-3 transition-all active:scale-95"
                                        >
                                            <CreditCard size={28} />
                                            <span>Collect Payment</span>
                                        </button>
                                    ) : (
                                        <div className="flex flex-col items-end space-y-4">
                                            <div className="flex items-center space-x-2 text-green-600 bg-green-50 px-6 py-3 rounded-2xl font-bold border border-green-100">
                                                <CheckCircle size={24} />
                                                <span>Payment Confirmed</span>
                                            </div>
                                            <button className="text-slate-400 hover:text-slate-900 font-bold flex items-center space-x-2 transition-colors">
                                                <Printer size={18} />
                                                <span>Print Official Invoice</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full min-h-[500px] border-4 border-dashed border-slate-100 rounded-[2.5rem] flex flex-col items-center justify-center text-slate-300">
                            <Receipt size={100} className="mb-6 opacity-20" />
                            <p className="text-2xl font-black">Waiting for Bill Search...</p>
                            <p className="text-sm font-bold mt-2">Enter a unique identifier above to load financial records</p>
                        </div>
                    )}
                </div>

                {/* History/Recent Bills */}
                <div className="space-y-6">
                    <h3 className="text-xl font-bold text-slate-800 flex items-center space-x-2">
                        <Clock size={22} className="text-primary-500" />
                        <span>Recent Transactions</span>
                    </h3>
                    <div className="bg-white rounded-3xl border border-slate-100 divide-y divide-slate-50 overflow-hidden shadow-sm">
                        {allBills.length > 0 ? allBills.slice(0, 8).map((b, index) => (
                            <button
                                key={b._id}
                                onClick={() => setActiveBill(b)}
                                className="w-full p-6 text-left hover:bg-slate-50 transition-colors group animate-in slide-in-from-right duration-300"
                                style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'both' }}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <span className="text-xs font-black text-slate-400">{b.billNumber}</span>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${b.status === 'Paid' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
                                        {b.status}
                                    </span>
                                </div>
                                <p className="font-bold text-slate-900 group-hover:text-primary-600 transition-colors">{b.patientName}</p>
                                <div className="flex justify-between items-center mt-3">
                                    <span className="text-sm text-slate-400">{new Date(b.dateGenerated).toLocaleDateString()}</span>
                                    <span className="font-black text-slate-900 font-mono">₹{b.totalAmount.toLocaleString()}</span>
                                </div>
                            </button>
                        )) : (
                            <div className="p-10 text-center text-slate-400 italic text-sm">No transactions yet</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Billing;
