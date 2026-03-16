const Joi = require('joi');

const validate = (schema) => (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
        return res.status(400).json({ message: error.details[0].message });
    }
    next();
};

const patientSchema = Joi.object({
    name: Joi.string().min(2).required(),
    age: Joi.number().integer().min(0).max(120).required(),
    gender: Joi.string().valid('Male', 'Female', 'Other').required(),
    contact: Joi.string().min(10).required(),
    symptoms: Joi.array().items(Joi.string()),
    vitals: Joi.object({
        heartRate: Joi.alternatives().try(Joi.number(), Joi.string().allow('')),
        bloodPressure: Joi.string().allow(''),
        temperature: Joi.alternatives().try(Joi.number(), Joi.string().allow(''))
    }).allow(null),
    isEmergency: Joi.boolean()
});

const billSchema = Joi.object({
    patientId: Joi.string().required(),
    doctorNotes: Joi.string().allow(''),
    items: Joi.array().items(Joi.object({
        description: Joi.string().required(),
        quantity: Joi.number().min(1).required(),
        unitPrice: Joi.number().min(0).required(),
        amount: Joi.number().min(0),
        _id: Joi.string(), // Optional if it's a medicine/tool ID
        name: Joi.string(),
        category: Joi.string(),
        stock: Joi.number(),
        price: Joi.number(),
        department: Joi.string()
    })).min(1).required()
});

const visitSchema = Joi.object({
    doctor: Joi.string().min(2).required(),
    department: Joi.string().allow(''),
    diagnosis: Joi.string().min(2).required(),
    symptoms: Joi.array().items(Joi.string()),
    medicines: Joi.array().items(Joi.string()),
    allergies: Joi.array().items(Joi.string()),
    labReports: Joi.array().items(Joi.string()),
    notes: Joi.string().allow(''),
    source: Joi.string().valid('manual', 'auto').optional(),
    visitDate: Joi.date().optional()
});

const appointmentSchema = Joi.object({
    doctorId: Joi.string().required(),
    patientId: Joi.string().allow('', null),
    patientName: Joi.string().min(2).required(),
    patientContact: Joi.string().min(5).required(),
    reason: Joi.string().allow(''),
    date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
    startTime: Joi.string().pattern(/^\d{2}:\d{2}$/).required(),
    slotMinutes: Joi.number().integer().min(5).max(60).optional()
});

const appointmentStatusSchema = Joi.object({
    status: Joi.string().valid('booked', 'completed', 'cancelled').required()
});

const doctorShiftsSchema = Joi.object({
    weeklyShifts: Joi.array().items(
        Joi.object({
            dayOfWeek: Joi.number().integer().min(0).max(6).required(),
            shifts: Joi.array().items(
                Joi.object({
                    start: Joi.string().pattern(/^\d{2}:\d{2}$/).required(),
                    end: Joi.string().pattern(/^\d{2}:\d{2}$/).required()
                })
            ).required()
        })
    ).required()
});

module.exports = {
    validate,
    patientSchema,
    billSchema,
    visitSchema,
    appointmentSchema,
    appointmentStatusSchema,
    doctorShiftsSchema
};
