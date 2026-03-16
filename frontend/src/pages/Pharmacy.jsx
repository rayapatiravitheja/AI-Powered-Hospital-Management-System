import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Pill, Plus, Search, Trash2, ShieldAlert, Package, LayoutGrid, List, Receipt, CheckCircle, CreditCard, Clock, Activity, Loader2 } from 'lucide-react';

const Pharmacy = () => {
    const [activeTab, setActiveTab] = useState('dispense'); // 'dispense' or 'inventory'
    const [medicines, setMedicines] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [newMedicine, setNewMedicine] = useState({ name: '', category: 'Pain & Fever', price: '', description: '' });
    const [viewMode, setViewMode] = useState('grid');
    const role = localStorage.getItem('userRole') || 'receptionist';
    const isAdmin = role === 'admin';
    const isPharmacist = role === 'pharmacist' || isAdmin;


    // Dispensing State
    const [billSearch, setBillSearch] = useState('');
    const [activeBill, setActiveBill] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const categories = [
        'Pain & Fever', 'Antibiotics', 'Antiviral & Antifungal', 'Vaccines',
        'Diabetes', 'Heart & BP', 'Respiratory', 'Gastrointestinal',
        'Allergy & Skin', 'Emergency', 'Antiseptics & Supplements'
    ];

    const fetchMedicines = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/medicines');
            // Sort by category then name
            const sorted = res.data.sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
            setMedicines(sorted);
        } catch (err) { console.error(err); }
    };

    useEffect(() => {
        if (activeTab === 'inventory') fetchMedicines();
    }, [activeTab]);

    const handleSearchBill = async (e) => {
        if (e) e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await axios.get(`http://localhost:5000/api/bills/number/${billSearch.toUpperCase()}`);
            setActiveBill(res.data);
        } catch {
            setError('Bill not found or invalid code.');
            setActiveBill(null);
        } finally {
            setLoading(false);
        }
    };

    const handleDispense = async () => {
        try {
            // In a real system, we'd update a 'dispensed' status. 
            // Here, we'll mark the bill as processed if it wasn't already paid, 
            // or just show a success message.
            // or just show a success message.
            toast.success(`Medicines dispensed for ${activeBill.patientName}!`);
            setActiveBill(null);
            setBillSearch('');
        } catch {
            toast.error('Error dispensing medicines');
        }
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/medicines', newMedicine);
            setShowAddModal(false);
            setNewMedicine({ name: '', category: 'Pain & Fever', price: '', description: '' });
            setNewMedicine({ name: '', category: 'Pain & Fever', price: '', description: '' });
            fetchMedicines();
            toast.success('Medicine added to inventory');
        } catch { toast.error('Error adding medicine'); }
    };

    const handleDelete = (id) => {
        toast((t) => (
            <div className="flex flex-col gap-2">
                <span className="font-bold text-slate-900">Delete this medicine?</span>
                <div className="flex space-x-2 mt-1">
                    <button
                        onClick={() => { confirmDelete(id); toast.dismiss(t.id); }}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
                    >
                        Delete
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
            await axios.delete(`http://localhost:5000/api/medicines/${id}`);
            fetchMedicines();
            toast.success('Medicine removed from inventory');
        } catch { toast.error('Error deleting medicine'); }
    };

    const filteredMedicines = medicines.filter(m =>
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (!isPharmacist) {
        return (
            <div className="h-[60vh] flex flex-col items-center justify-center text-center space-y-4">
                <div className="bg-red-50 p-6 rounded-full text-red-500">
                    <ShieldAlert size={64} />
                </div>
                <h2 className="text-2xl font-black text-slate-900">Access Restricted</h2>
                <p className="text-slate-500 max-w-sm">
                    Only authorized Pharmacy personnel can access the medicine inventory and dispensing system.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <header className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Pharmacy Center</h1>
                    <p className="text-slate-500 mt-2 font-medium">Dispense prescriptions and manage medical inventory.</p>
                </div>
                <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200">
                    <button
                        onClick={() => setActiveTab('dispense')}
                        className={`px-6 py-2 rounded-xl text-sm font-black transition-all ${activeTab === 'dispense' ? 'bg-white text-primary-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Dispense
                    </button>
                    <button
                        onClick={() => setActiveTab('inventory')}
                        className={`px-6 py-2 rounded-xl text-sm font-black transition-all ${activeTab === 'inventory' ? 'bg-white text-primary-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Inventory
                    </button>
                </div>
            </header>

            {activeTab === 'dispense' ? (
                <div className="space-y-10">
                    {/* Search Bar */}
                    <form onSubmit={handleSearchBill} className="max-w-xl mx-auto relative group">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={24} />
                        <input
                            className="w-full bg-white border-2 border-slate-100 py-6 pl-16 pr-32 rounded-3xl text-xl font-bold shadow-xl shadow-slate-200/50 outline-none focus:border-primary-500 transition-all uppercase placeholder:normal-case"
                            placeholder="Patient Bill Number (e.g. BL-1001)"
                            value={billSearch}
                            onChange={(e) => setBillSearch(e.target.value)}
                        />
                        <button
                            type="submit"
                            className="absolute right-3 top-1/2 -translate-y-1/2 bg-slate-900 text-white px-8 py-3.5 rounded-2xl font-black text-sm hover:bg-slate-800 transition-all flex items-center space-x-2"
                        >
                            {loading ? <Loader2 size={18} className="animate-spin" /> : <span>Search</span>}
                        </button>
                        {error && <p className="mt-4 text-center text-red-500 font-bold">{error}</p>}
                    </form>

                    {activeBill ? (
                        <div className="max-w-4xl mx-auto bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-4">
                            <div className="p-10 border-b border-dashed border-slate-200 bg-slate-50/50 flex justify-between items-center">
                                <div>
                                    <div className="flex items-center space-x-2 mb-2">
                                        <Activity size={16} className="text-primary-500" />
                                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 font-mono">Verified Prescription</span>
                                    </div>
                                    <h2 className="text-3xl font-black text-slate-900">{activeBill.billNumber}</h2>
                                    <p className="text-slate-500 font-bold mt-1">Patient: {activeBill.patientName}</p>
                                </div>
                                <div className={`px-4 py-2 rounded-2xl font-black text-xs uppercase tracking-widest ${activeBill.status === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                    {activeBill.status}
                                </div>
                            </div>

                            <div className="p-10 space-y-8">
                                <div>
                                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 border-b border-slate-50 pb-2">Medical Items to Dispense</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {activeBill.items.map((item, i) => (
                                            <div key={i} className="flex items-center space-x-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:bg-white hover:border-primary-100 transition-all">
                                                <div className="bg-white p-3 rounded-xl text-primary-600 shadow-sm">
                                                    <Pill size={20} />
                                                </div>
                                                <div className="flex-grow">
                                                    <p className="font-black text-slate-900 leading-tight">{item.description}</p>
                                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">
                                                        Qty: {item.quantity || 1} • ₹{item.unitPrice?.toLocaleString() || item.amount?.toLocaleString()} each
                                                    </p>
                                                </div>
                                                <div className="text-right mr-2">
                                                    <p className="text-xs font-black text-slate-900">₹{item.amount.toLocaleString()}</p>
                                                </div>
                                                <CheckCircle size={20} className="text-slate-200 group-hover:text-green-500 transition-colors shrink-0" />
                                            </div>
                                        ))}

                                    </div>
                                </div>

                                {activeBill.doctorNotes && (
                                    <div className="p-6 bg-primary-50/50 rounded-3xl border border-primary-100">
                                        <p className="text-[10px] font-black text-primary-600 uppercase mb-2 tracking-widest">Doctor's Clinical Notes</p>
                                        <p className="text-slate-700 italic font-medium">"{activeBill.doctorNotes}"</p>
                                    </div>
                                )}

                                <div className="pt-6 flex justify-between items-center">
                                    <div className="text-slate-400">
                                        <p className="text-[10px] font-black uppercase tracking-widest mb-1">Total Billing</p>
                                        <p className="text-4xl font-black text-slate-900">₹{activeBill.totalAmount.toLocaleString()}</p>
                                    </div>
                                    <button
                                        onClick={handleDispense}
                                        className="bg-primary-600 hover:bg-primary-700 text-white px-12 py-5 rounded-[2rem] font-black text-xl shadow-2xl shadow-primary-200 transition-all flex items-center space-x-3 active:scale-95"
                                    >
                                        <Package size={24} />
                                        <span>Dispense Medicines</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="h-64 border-4 border-dashed border-slate-100 rounded-[2.5rem] flex flex-col items-center justify-center text-slate-300">
                            <Receipt size={64} className="mb-4 opacity-20" />
                            <p className="text-xl font-black">Scan or Enter Bill Number</p>
                        </div>
                    )}
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Existing Inventory Management UI */}
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-3xl border border-slate-100 shadow-sm">
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input
                                type="text"
                                placeholder="Filter stock..."
                                className="w-full pl-12 pr-4 py-3 rounded-2xl bg-slate-50 border-none outline-none focus:ring-2 focus:ring-primary-500 font-bold text-slate-700"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div className="flex items-center space-x-4">
                            <div className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
                                <button onClick={() => setViewMode('grid')} className={`p-2.5 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-white text-primary-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>
                                    <LayoutGrid size={20} />
                                </button>
                                <button onClick={() => setViewMode('list')} className={`p-2.5 rounded-xl transition-all ${viewMode === 'list' ? 'bg-white text-primary-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>
                                    <List size={20} />
                                </button>
                            </div>
                            {isAdmin && (
                                <button onClick={() => setShowAddModal(true)} className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-primary-200 flex items-center space-x-2 transition-all active:scale-95">
                                    <Plus size={20} />
                                    <span>Add Stock</span>
                                </button>
                            )}
                        </div>
                    </div>

                    {viewMode === 'grid' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {filteredMedicines.map((m, index) => (
                                <div key={m._id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm group animate-in zoom-in duration-300" style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'both' }}>
                                    <span className="text-[10px] font-black uppercase tracking-widest bg-slate-100 text-slate-500 px-2 py-1 rounded-md">{m.category}</span>
                                    <h3 className="text-xl font-black text-slate-900 mt-3">{m.name}</h3>
                                    <div className="flex justify-between items-center mt-3">
                                        <p className="text-2xl font-black text-primary-600">₹{m.price}</p>
                                        <div className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${m.stock <= m.minStockLevel ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-green-100 text-green-600'}`}>
                                            Stock: {m.stock}
                                        </div>
                                    </div>
                                    {isAdmin && (
                                        <button onClick={() => handleDelete(m._id)} className="w-full mt-4 py-2 bg-red-50 text-red-500 rounded-xl font-bold flex items-center justify-center space-x-2 hover:bg-red-500 hover:text-white transition-all">
                                            <Trash2 size={16} />
                                            <span>Delete</span>
                                        </button>
                                    )}

                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] border-b">
                                    <tr>
                                        <th className="px-8 py-4">Category</th>
                                        <th className="px-8 py-4">Medicine</th>
                                        <th className="px-8 py-4">Stock</th>
                                        <th className="px-8 py-4">Price</th>
                                        {isAdmin && <th className="px-8 py-4 text-right">Actions</th>}

                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 font-bold">
                                    {filteredMedicines.map(m => (
                                        <tr key={m._id} className="hover:bg-slate-50/50">
                                            <td className="px-8 py-4 text-slate-400 font-mono text-xs">{m.category}</td>
                                            <td className="px-8 py-4 text-slate-900">{m.name}</td>
                                            <td className="px-8 py-4">
                                                <span className={`px-2 py-1 rounded-lg text-xs font-black ${m.stock <= m.minStockLevel ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-600'}`}>
                                                    {m.stock} Units
                                                </span>
                                            </td>
                                            <td className="px-8 py-4 text-primary-600">₹{m.price}</td>
                                            {isAdmin && (
                                                <td className="px-8 py-4 text-right">
                                                    <button onClick={() => handleDelete(m._id)} className="text-red-300 hover:text-red-500"><Trash2 size={20} /></button>
                                                </td>
                                            )}

                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* Add Modal (Unchanged) */}
            {showAddModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
                    <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-8">
                        <h2 className="text-2xl font-bold mb-6">Add New Medicine</h2>
                        <form onSubmit={handleAdd} className="space-y-4">
                            <input required className="w-full p-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-primary-500" placeholder="Name" value={newMedicine.name} onChange={(e) => setNewMedicine({ ...newMedicine, name: e.target.value })} />
                            <select className="w-full p-4 bg-slate-50 rounded-2xl outline-none" value={newMedicine.category} onChange={(e) => setNewMedicine({ ...newMedicine, category: e.target.value })}>
                                {categories.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                            <input type="number" required className="w-full p-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-primary-500" placeholder="Price" value={newMedicine.price} onChange={(e) => setNewMedicine({ ...newMedicine, price: e.target.value })} />
                            <textarea className="w-full p-4 bg-slate-50 rounded-2xl outline-none" placeholder="Description" value={newMedicine.description} onChange={(e) => setNewMedicine({ ...newMedicine, description: e.target.value })} />
                            <button className="w-full py-4 bg-primary-600 text-white rounded-2xl font-black text-lg">Add to Inventory</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Pharmacy;
