import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { TrendingUp, Receipt, Clock, IndianRupee } from 'lucide-react';

const isToday = (dateValue) => {
    const value = new Date(dateValue);
    const now = new Date();
    return value.getFullYear() === now.getFullYear()
        && value.getMonth() === now.getMonth()
        && value.getDate() === now.getDate();
};

const PharmacistHome = () => {
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(false);

    const fetchBills = async () => {
        try {
            setLoading(true);
            const res = await axios.get('http://localhost:5000/api/bills');
            setBills(Array.isArray(res.data) ? res.data : []);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to load billing analytics');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBills();
    }, []);

    const analytics = useMemo(() => {
        const totalRevenue = bills.reduce((sum, bill) => sum + (bill.totalAmount || 0), 0);
        const paidBills = bills.filter(bill => bill.status === 'Paid');
        const pendingBills = bills.filter(bill => bill.status !== 'Paid');
        const todayBills = bills.filter(bill => isToday(bill.dateGenerated));
        const todayRevenue = todayBills.reduce((sum, bill) => sum + (bill.totalAmount || 0), 0);

        return {
            totalRevenue,
            paidCount: paidBills.length,
            pendingCount: pendingBills.length,
            todayRevenue
        };
    }, [bills]);

    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-3xl font-black text-slate-900">Pharmacist Home</h1>
                <p className="text-slate-500 mt-1">Billing analytics and recent transaction history.</p>
            </header>

            <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-100 rounded-2xl p-5">
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Total Revenue</p>
                    <p className="text-2xl font-black text-slate-900 mt-2 flex items-center gap-1"><IndianRupee size={20} />{analytics.totalRevenue.toLocaleString()}</p>
                </div>
                <div className="bg-white border border-slate-100 rounded-2xl p-5">
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Today Revenue</p>
                    <p className="text-2xl font-black text-slate-900 mt-2 flex items-center gap-1"><TrendingUp size={20} />{analytics.todayRevenue.toLocaleString()}</p>
                </div>
                <div className="bg-white border border-slate-100 rounded-2xl p-5">
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Paid Bills</p>
                    <p className="text-2xl font-black text-emerald-700 mt-2 flex items-center gap-1"><Receipt size={20} />{analytics.paidCount}</p>
                </div>
                <div className="bg-white border border-slate-100 rounded-2xl p-5">
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Pending Bills</p>
                    <p className="text-2xl font-black text-orange-700 mt-2 flex items-center gap-1"><Clock size={20} />{analytics.pendingCount}</p>
                </div>
            </section>

            <section className="bg-white border border-slate-100 rounded-2xl p-5">
                <h2 className="font-black text-slate-900 mb-4">Previous Billing Details</h2>
                {loading ? (
                    <p className="text-slate-500">Loading billing records...</p>
                ) : bills.length === 0 ? (
                    <p className="text-slate-500">No billing records found.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="text-xs uppercase text-slate-500">
                                <tr>
                                    <th className="py-2">Bill</th>
                                    <th className="py-2">Patient</th>
                                    <th className="py-2">Date</th>
                                    <th className="py-2">Status</th>
                                    <th className="py-2 text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {bills.slice(0, 20).map((bill) => (
                                    <tr key={bill._id}>
                                        <td className="py-3 font-bold text-slate-900">{bill.billNumber}</td>
                                        <td className="py-3 text-slate-700">{bill.patientName}</td>
                                        <td className="py-3 text-slate-500">{new Date(bill.dateGenerated).toLocaleDateString()}</td>
                                        <td className="py-3">
                                            <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase ${bill.status === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-orange-50 text-orange-700'}`}>
                                                {bill.status}
                                            </span>
                                        </td>
                                        <td className="py-3 text-right font-black text-slate-900">Rs {bill.totalAmount?.toLocaleString() || 0}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
};

export default PharmacistHome;
