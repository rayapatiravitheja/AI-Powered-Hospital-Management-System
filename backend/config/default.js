module.exports = {
    MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/hqms',
    PORT: process.env.PORT || 5000,
    ML_SERVICE_URL: process.env.ML_SERVICE_URL || 'http://127.0.0.1:5001'
};
