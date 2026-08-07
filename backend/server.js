const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const patientRoutes = require('./routes/patientRoutes');
const queueRoutes = require('./routes/queueRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const billRoutes = require('./routes/billRoutes');
const facilityRoutes = require('./routes/facilityRoutes');
const medicineRoutes = require('./routes/medicineRoutes');
const statsRoutes = require('./routes/statsRoutes');
const authRoutes = require('./routes/authRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const auditRoutes = require('./routes/auditRoutes');
const { sanitizeRequest, globalRateLimiter } = require('./middleware/securityMiddleware');

const { syncQueueWithDB } = require('./controllers/queueController');
const { seedFacilities } = require('./controllers/facilityController');
const { seedMedicines } = require('./controllers/medicineController');
const { seedDoctors } = require('./controllers/doctorController');
const { seedUsers } = require('./controllers/authController');

const app = express();
const path = require('path');

// Middleware
app.use(express.json());
app.use(cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true
}));
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(morgan('dev'));
app.use(globalRateLimiter);
app.use(sanitizeRequest);

const { swaggerSpec, swaggerHtml } = require('./config/swagger');
const errorHandler = require('./middleware/errorHandler');

// Serve uploaded EHR files as static assets
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Swagger API Documentation
app.get('/api/docs/json', (_req, res) => res.json(swaggerSpec));
app.get('/api/docs', (_req, res) => res.send(swaggerHtml));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/queue', queueRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/bills', billRoutes);
app.use('/api/facilities', facilityRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/audit', auditRoutes);

app.get('/', (req, res) => {
    res.send('HQMS API is running...');
});

// Centralized Error Handling Middleware
app.use(errorHandler);

// Database Connection
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/hqms';

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('MongoDB Connected');
        syncQueueWithDB();
        seedFacilities();
        seedMedicines();
        seedDoctors();
        seedUsers();

        const server = require('http').createServer(app);
        const io = require('./socket').init(server);

        io.on('connection', () => {
            console.log('Client connected');
        });

        server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch(err => console.log('Database Connection Error:', err));
