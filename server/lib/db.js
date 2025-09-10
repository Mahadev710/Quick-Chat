
import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        mongoose.connection.on('connected', () => {
            console.log('MongoDB Connected Successfully');
        });

        mongoose.connection.on('error', (err) => {
            console.log('MongoDB Connection Error:', err);
        });

        mongoose.connection.on('disconnected', () => {
            console.log('MongoDB Disconnected');
        });

        if (!process.env.MONGO_URI) {
            throw new Error('MONGO_URI environment variable is required');
        }

        await mongoose.connect(process.env.MONGO_URI, {
            dbName: 'chat-app',
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log('🎉 Database connection established');

    } catch (err) {
        console.error(' MongoDB Connection Failed:', err.message);
        
        if (err.message.includes('authentication failed')) {
            console.error(' Check your MongoDB username and password');
        }
        if (err.message.includes('network')) {
            console.error(' Check your internet connection and MongoDB Atlas IP whitelist');
        }
        
        process.exit(1);
    }
};
