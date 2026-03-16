const Medicine = require('../models/Medicine');

// @desc    Get all medicines
// @route   GET /api/medicines
exports.getMedicines = async (req, res) => {
    try {
        const medicines = await Medicine.find().sort({ category: 1, name: 1 });
        res.json(medicines);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Add a new medicine (Admin only)
// @route   POST /api/medicines
exports.addMedicine = async (req, res) => {
    try {
        const medicine = new Medicine(req.body);
        await medicine.save();
        res.status(201).json(medicine);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Delete a medicine (Admin only)
// @route   DELETE /api/medicines/:id
exports.deleteMedicine = async (req, res) => {
    try {
        await Medicine.findByIdAndDelete(req.params.id);
        res.json({ message: 'Medicine deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Seed essential medicines
exports.seedMedicines = async () => {
    try {
        const count = await Medicine.countDocuments();
        if (count === 0) {
            const essentialMedicines = [
                // Pain & Fever
                { name: 'Paracetamol', category: 'Pain & Fever', price: 10 },
                { name: 'Ibuprofen', category: 'Pain & Fever', price: 25 },
                { name: 'Aspirin', category: 'Pain & Fever', price: 15 },
                { name: 'Diclofenac', category: 'Pain & Fever', price: 30 },
                { name: 'Morphine', category: 'Pain & Fever', price: 150 },
                // Antibiotics
                { name: 'Amoxicillin', category: 'Antibiotics', price: 45 },
                { name: 'Azithromycin', category: 'Antibiotics', price: 120 },
                { name: 'Ciprofloxacin', category: 'Antibiotics', price: 65 },
                { name: 'Doxycycline', category: 'Antibiotics', price: 55 },
                { name: 'Ceftriaxone', category: 'Antibiotics', price: 200 },
                { name: 'Metronidazole', category: 'Antibiotics', price: 40 },
                { name: 'Penicillin', category: 'Antibiotics', price: 80 },
                // Antiviral & Antifungal
                { name: 'Acyclovir', category: 'Antiviral & Antifungal', price: 90 },
                { name: 'Oseltamivir', category: 'Antiviral & Antifungal', price: 450 },
                { name: 'Fluconazole', category: 'Antiviral & Antifungal', price: 110 },
                { name: 'Nystatin', category: 'Antiviral & Antifungal', price: 75 },
                // Vaccines
                { name: 'BCG vaccine', category: 'Vaccines', price: 500 },
                { name: 'Polio vaccine', category: 'Vaccines', price: 300 },
                { name: 'Measles vaccine', category: 'Vaccines', price: 600 },
                { name: 'Hepatitis B vaccine', category: 'Vaccines', price: 800 },
                // Diabetes
                { name: 'Insulin', category: 'Diabetes', price: 1200 },
                { name: 'Metformin', category: 'Diabetes', price: 35 },
                { name: 'Glibenclamide', category: 'Diabetes', price: 25 },
                // Heart & BP
                { name: 'Amlodipine', category: 'Heart & BP', price: 40 },
                { name: 'Atenolol', category: 'Heart & BP', price: 50 },
                { name: 'Enalapril', category: 'Heart & BP', price: 45 },
                { name: 'Furosemide', category: 'Heart & BP', price: 20 },
                { name: 'Nitroglycerin', category: 'Heart & BP', price: 150 },
                // Respiratory
                { name: 'Salbutamol inhaler', category: 'Respiratory', price: 250 },
                { name: 'Beclomethasone inhaler', category: 'Respiratory', price: 450 },
                { name: 'Theophylline', category: 'Respiratory', price: 120 },
                { name: 'Ipratropium bromide', category: 'Respiratory', price: 380 },
                // Gastrointestinal
                { name: 'Omeprazole', category: 'Gastrointestinal', price: 60 },
                { name: 'Ranitidine', category: 'Gastrointestinal', price: 50 },
                { name: 'Oral Rehydration Salts (ORS)', category: 'Gastrointestinal', price: 30 },
                { name: 'Zinc sulfate', category: 'Gastrointestinal', price: 20 },
                { name: 'Loperamide', category: 'Gastrointestinal', price: 15 },
                // Allergy & Skin
                { name: 'Cetirizine', category: 'Allergy & Skin', price: 25 },
                { name: 'Loratadine', category: 'Allergy & Skin', price: 30 },
                { name: 'Hydrocortisone cream', category: 'Allergy & Skin', price: 85 },
                { name: 'Calamine lotion', category: 'Allergy & Skin', price: 120 },
                // Emergency
                { name: 'Epinephrine (Adrenaline)', category: 'Emergency', price: 500 },
                { name: 'Diazepam', category: 'Emergency', price: 150 },
                { name: 'Activated charcoal', category: 'Emergency', price: 200 },
                { name: 'Atropine', category: 'Emergency', price: 250 },
                // Antiseptics & Supplements
                { name: 'Povidone-iodine', category: 'Antiseptics & Supplements', price: 110 },
                { name: 'Hydrogen peroxide', category: 'Antiseptics & Supplements', price: 45 },
                { name: 'Iron supplements', category: 'Antiseptics & Supplements', price: 35 },
                { name: 'Vitamin A', category: 'Antiseptics & Supplements', price: 20 },
                { name: 'Folic acid', category: 'Antiseptics & Supplements', price: 15 }
            ];
            await Medicine.insertMany(essentialMedicines);
            console.log('Essential medicines list seeded.');
        }
    } catch (err) {
        console.error('Error seeding medicines:', err);
    }
};
