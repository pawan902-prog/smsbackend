const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(
            process.env.MONGODB_URI || 'mongodb+srv://kusasouser:48u0jXWAb0YfLVpD@kusasoprojectv1.dbiyud9.mongodb.net/projectv1db?retryWrites=true&w=majority&appName=kusasoprojectv1',
            {
                maxPoolSize: 10,
                serverSelectionTimeoutMS: 30000,
                socketTimeoutMS: 45000,
                connectTimeoutMS: 30000,
            }
        );

        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

        // Connection event listeners
        mongoose.connection.on('error', (err) => {
            console.error('❌ MongoDB connection error:', err);
        });

        mongoose.connection.on('disconnected', () => {
            console.warn('⚠️ MongoDB disconnected');
        });

        mongoose.connection.on('reconnected', () => {
            console.log('🔄 MongoDB reconnected');
        });

        return conn;
    } catch (error) {
        console.error('❌ Database connection error:', error.message);
        process.exit(1); // Optional: You might want to avoid this in serverless environments
    }
};

module.exports = connectDB;
