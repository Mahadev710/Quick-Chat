
import {v2 as cloudinary} from "cloudinary"
import dotenv from "dotenv";
dotenv.config();

const validateCloudinaryConfig = () => {
    const requiredEnvVars = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'];
    
    for (const envVar of requiredEnvVars) {
        if (!process.env[envVar]) {
            throw new Error(`Missing required environment variable: ${envVar}`);
        }
    }
    
    console.log('Cloudinary configuration validated');
};

validateCloudinaryConfig();

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true 
});

export const testCloudinaryConnection = async () => {
    try {
        await cloudinary.api.ping();
        console.log('Cloudinary connection successful');
        return true;
    } catch (error) {
        console.error('Cloudinary connection failed:', error.message);
        throw new Error(`Cloudinary connection failed: ${error.message}`);
    }
};

export default cloudinary;