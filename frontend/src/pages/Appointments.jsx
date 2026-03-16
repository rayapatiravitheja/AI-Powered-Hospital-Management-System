import React, { useEffect, useMemo, useState, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { CalendarDays, Clock3, PlusCircle } from 'lucide-react';

const todayIso = () => new Date().toISOString().split('T')[0];

const Appointments = () => {
    const role = localStorage.getItem('userRole') || 'receptionist';
    const canBook = role === 'admin' || role === 'receptionist';

    const [doctors, setDoctors] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState('');
    const [selectedDate, setSelectedDate] = useState(todayIso());
    const [slotMinutes, setSlotMinutes] = useState(15);
    const [slots, setSlots] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [loadingSlots, setLoadingSlots] = useState(false);
    const [loadingAppointments, setLoadingAppointments] = useState(false);
    const [weeklyShiftsText, setWeeklyShiftsText] = useState('[]');
    const [loadingShifts, setLoadingShifts] = useState(false);
    const [savingShifts, setSavingShifts] = useState(false);

    const [patientName, setPatientName] = useState('');
    const [patientContact, setPatientContact] = useState('');
    const [reason, setReason] = useState('');
    const [selectedSlot, setSelectedSlot] = useState('');

    const selectedDoctorDetails = useMemo(
        () => doctors.find(d => d._id === selectedDoctor),
        [doctors, selectedDoctor]
    );

    const fetchDoctors = useCallback(async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/doctors?availability=true&limit=500');
            const payload = Array.isArray(res.data) ? res.data : (res.data?.data || []);
            setDoctors(payload);
            if (payload.length > 0 && !selectedDoctor) {
                setSelectedDoctor(payload[0]._id);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to load doctors');
        }
    }, [selectedDoctor]);

    const fetchSlots = useCallback(async (doctorId = selectedDoctor, date = selectedDate) => {
        if (!doctorId || !date) {
            return;
        }
        try {
            setLoadingSlots(true);
            const res = await axios.get(`http://localhost:5000/api/appointments/slots?doctorId=${doctorId}&date=${date}&slotMinutes=${slotMinutes}`);
            setSlots(res.data?.slots || []);
        } catch (error) {
            setSlots([]);
            toast.error(error.response?.data?.message || 'Failed to load slots');
        } finally {
            setLoadingSlots(false);
        }
    }, [selectedDoctor, selectedDate, slotMinutes]);

    const fetchDoctorShifts = useCallback(async (doctorId = selectedDoctor) => {
        if (!doctorId) {
            return;
        }
        try {
            setLoadingShifts(true);
            const res = await axios.get(`http://localhost:5000/api/doctors/${doctorId}/shifts`);
            setWeeklyShiftsText(JSON.stringify(res.data?.weeklyShifts || [], null, 2));
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to load doctor shifts');
            setWeeklyShiftsText('[]');
        } finally {
            setLoadingShifts(false);
        }
    }, [selectedDoctor]);

    const fetchAppointments = useCallback(async (doctorId = selectedDoctor, date = selectedDate) => {
        if (!doctorId || !date) {
            return;
        }
        try {
            setLoadingAppointments(true);
            const res = await axios.get(`http://localhost:5000/api/appointments?doctorId=${doctorId}&date=${date}&limit=200`);
            setAppointments(res.data?.data || []);
        } catch (error) {
            setAppointments([]);
            toast.error(error.response?.data?.message || 'Failed to load appointments');
        } finally {
            setLoadingAppointments(false);
        }
    }, [selectedDoctor, selectedDate]);

    useEffect(() => {
        fetchDoctors();
    }, [fetchDoctors]);

    useEffect(() => {
        if (selectedDoctor && selectedDate) {
            fetchSlots(selectedDoctor, selectedDate);
            fetchAppointments(selectedDoctor, selectedDate);
            fetchDoctorShifts(selectedDoctor);
        }
    }, [selectedDoctor, selectedDate, slotMinutes, fetchSlots, fetchAppointments, fetchDoctorShifts]);

    const bookAppointment = async (e) => {
        e.preventDefault();
        if (!selectedDoctor || !selectedSlot) {
            toast.error('Choose doctor and slot first');
            return;
        }

        try {
            await axios.post('http://localhost:5000/api/appointments', {
                doctorId: selectedDoctor,
                patientName,
                patientContact,
                reason,
                date: selectedDate,
                startTime: selectedSlot,
                slotMinutes
            });

            toast.success('Appointment booked');
            setPatientName('');
            setPatientContact('');
            setReason('');
            setSelectedSlot('');
            await fetchSlots(selectedDoctor, selectedDate);
            await fetchAppointments(selectedDoctor, selectedDate);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to book appointment');
        }
    };

    const updateStatus = async (appointmentId, status) => {
        try {
            await axios.patch(`http://localhost:5000/api/appointments/${appointmentId}/status`, { status });
            toast.success(`Marked as ${status}`);
            await fetchSlots(selectedDoctor, selectedDate);
            await fetchAppointments(selectedDoctor, selectedDate);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update status');
        }
    };

    const saveDoctorShifts = async () => {
        if (!selectedDoctor) {
            toast.error('Select a doctor first');
            return;
        }

        let parsed;
        try {
            parsed = JSON.parse(weeklyShiftsText);
            if (!Array.isArray(parsed)) {
                toast.error('weeklyShifts must be an array');
                return;
            }
        } catch {
            toast.error('Invalid JSON format for weekly shifts');
            return;
        }

        try {
            setSavingShifts(true);
            await axios.put(`http://localhost:5000/api/doctors/${selectedDoctor}/shifts`, {
                weeklyShifts: parsed
            });
            toast.success('Doctor shifts updated');
            await fetchSlots(selectedDoctor, selectedDate);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update shifts');
        } finally {
            setSavingShifts(false);
        }
    };

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-black text-slate-900">Appointment Scheduling</h1>
                <p className="text-slate-500 mt-1">15-minute slot booking with conflict detection and shift-aware availability.</p>
            </header>

            <section className="bg-white border border-slate-100 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                    <label className="text-xs font-black uppercase tracking-wider text-slate-500">Doctor</label>
                    <select value={selectedDoctor} onChange={(e) => setSelectedDoctor(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-lg">
                        {doctors.map(doc => (
                            <option key={doc._id} value={doc._id}>{doc.name} | {doc.specialization}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="text-xs font-black uppercase tracking-wider text-slate-500">Date</label>
                    <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-lg" />
                </div>
                <div>
                    <label className="text-xs font-black uppercase tracking-wider text-slate-500">Slot Minutes</label>
                    <select value={slotMinutes} onChange={(e) => setSlotMinutes(Number(e.target.value))} className="w-full mt-1 px-3 py-2 border rounded-lg">
                        <option value={10}>10</option>
                        <option value={15}>15</option>
                        <option value={20}>20</option>
                        <option value={30}>30</option>
                    </select>
                </div>
                <div className="bg-slate-50 rounded-xl px-3 py-2 border border-slate-100 flex flex-col justify-center">
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Selected</p>
                    <p className="text-sm font-bold text-slate-800">{selectedDoctorDetails?.roomNumber || 'No Room'}</p>
                    <p className="text-xs text-slate-500">{selectedDoctorDetails?.specialization || ''}</p>
                </div>
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-100 rounded-2xl p-5">
                    <h2 className="font-black text-slate-800 mb-3 flex items-center gap-2">
                        <Clock3 size={16} />
                        Available Slots
                    </h2>
                    {loadingSlots ? (
                        <p className="text-slate-500">Loading slots...</p>
                    ) : slots.length === 0 ? (
                        <p className="text-slate-500">No slots available.</p>
                    ) : (
                        <div className="grid grid-cols-3 gap-2">
                            {slots.map(slot => (
                                <button
                                    key={slot.startTime}
                                    onClick={() => setSelectedSlot(slot.startTime)}
                                    className={`px-2 py-2 text-xs rounded-lg border font-bold ${selectedSlot === slot.startTime ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-slate-700 border-slate-200'}`}
                                >
                                    {slot.startTime}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="bg-white border border-slate-100 rounded-2xl p-5">
                    <h2 className="font-black text-slate-800 mb-3 flex items-center gap-2">
                        <PlusCircle size={16} />
                        Book Appointment
                    </h2>
                    {!canBook ? (
                        <p className="text-slate-500">Only Admin and Receptionist can create appointments.</p>
                    ) : (
                        <form onSubmit={bookAppointment} className="space-y-3">
                            <input required value={patientName} onChange={(e) => setPatientName(e.target.value)} placeholder="Patient name" className="w-full px-3 py-2 border rounded-lg" />
                            <input required value={patientContact} onChange={(e) => setPatientContact(e.target.value)} placeholder="Patient contact" className="w-full px-3 py-2 border rounded-lg" />
                            <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason (optional)" className="w-full px-3 py-2 border rounded-lg" />
                            <div className="text-xs text-slate-500">
                                Slot: <span className="font-black text-slate-700">{selectedSlot || 'Not selected'}</span>
                            </div>
                            <button className="w-full bg-primary-600 text-white py-2 rounded-lg font-black">
                                Confirm Booking
                            </button>
                        </form>
                    )}
                </div>
            </section>

            {(role === 'admin' || role === 'receptionist') && (
                <section className="bg-white border border-slate-100 rounded-2xl p-5">
                    <h2 className="font-black text-slate-800 mb-2">Doctor Weekly Shifts</h2>
                    <p className="text-xs text-slate-500 mb-3">
                        JSON format: [{`{"dayOfWeek":1,"shifts":[{"start":"10:00","end":"13:00"}]}`}] where dayOfWeek = 0(Sun) to 6(Sat).
                    </p>
                    {loadingShifts ? (
                        <p className="text-slate-500">Loading shift settings...</p>
                    ) : (
                        <>
                            <textarea
                                value={weeklyShiftsText}
                                onChange={(e) => setWeeklyShiftsText(e.target.value)}
                                className="w-full h-48 px-3 py-2 border rounded-lg font-mono text-xs"
                            />
                            <div className="flex justify-end mt-3">
                                <button
                                    onClick={saveDoctorShifts}
                                    disabled={savingShifts}
                                    className="px-4 py-2 bg-slate-900 text-white rounded-lg font-black text-sm disabled:opacity-60"
                                >
                                    {savingShifts ? 'Saving...' : 'Save Shift Config'}
                                </button>
                            </div>
                        </>
                    )}
                </section>
            )}

            <section className="bg-white border border-slate-100 rounded-2xl p-5">
                <h2 className="font-black text-slate-800 mb-3 flex items-center gap-2">
                    <CalendarDays size={16} />
                    Scheduled Appointments
                </h2>
                {loadingAppointments ? (
                    <p className="text-slate-500">Loading appointments...</p>
                ) : appointments.length === 0 ? (
                    <p className="text-slate-500">No appointments booked for selected date.</p>
                ) : (
                    <div className="space-y-2">
                        {appointments.map(appointment => (
                            <div key={appointment._id} className="border border-slate-100 rounded-xl p-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <p className="font-black text-slate-900">{appointment.startTime} - {appointment.endTime}</p>
                                        {appointment.tokenNumber && (
                                            <span className="bg-slate-900 text-white text-[10px] px-2 py-0.5 rounded font-black uppercase">#{appointment.tokenNumber}</span>
                                        )}
                                    </div>
                                    <p className="text-sm text-slate-700">{appointment.patientName} | {appointment.patientContact}</p>
                                    <p className="text-xs text-slate-500">{appointment.reason || 'No reason provided'}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase ${appointment.status === 'booked' ? 'bg-blue-50 text-blue-700' : appointment.status === 'completed' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>
                                        {appointment.status}
                                    </span>
                                    {appointment.status === 'booked' && (
                                        <>
                                            <button onClick={() => updateStatus(appointment._id, 'completed')} className="px-2 py-1 text-xs font-black rounded border border-emerald-200 text-emerald-700 bg-emerald-50">
                                                Complete
                                            </button>
                                            <button onClick={() => updateStatus(appointment._id, 'cancelled')} className="px-2 py-1 text-xs font-black rounded border border-red-200 text-red-700 bg-red-50">
                                                Cancel
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};

export default Appointments;
