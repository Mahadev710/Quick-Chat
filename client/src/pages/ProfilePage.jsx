

import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import assets from '../assets/assets';
import { AuthContext } from '../../context/AuthContext';

const ProfilePage = () => {
    const { authUser, updateProfile } = useContext(AuthContext);
    const [selectedImg, setSelectedImg] = useState(null);
    const [name, setName] = useState(authUser?.fullName || '');
    const [bio, setBio] = useState(authUser?.bio || '');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            let profileData = { fullName: name, bio };

            if (selectedImg) {
                // Convert image to base64
                const reader = new FileReader();
                const base64Image = await new Promise((resolve, reject) => {
                    reader.onload = () => resolve(reader.result);
                    reader.onerror = reject;
                    reader.readAsDataURL(selectedImg);
                });
                profileData.profilePic = base64Image;
            }

            const result = await updateProfile(profileData);
            
            if (result && result.success !== false) {
                navigate('/');
            } else {
                setError(result?.message || 'Failed to update profile');
            }
            
        } catch (error) {
            console.error('Profile update error:', error);
            setError('An error occurred while updating profile');
        } finally {
            setIsLoading(false);
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Check file size (limit to 5MB)
            if (file.size > 5 * 1024 * 1024) {
                setError('Image size should be less than 5MB');
                return;
            }
            
            // Check file type
            if (!file.type.startsWith('image/')) {
                setError('Please select a valid image file');
                return;
            }
            
            setSelectedImg(file);
            setError('');
        }
    };

    // Use selected image preview or current profile pic
    const currentProfileImage = selectedImg 
        ? URL.createObjectURL(selectedImg) 
        : authUser?.profilePic || assets.avatar_icon;

    return (
        <div className="min-h-screen bg-cover bg-no-repeat flex items-center justify-center p-4">
            <div className="w-full max-w-2xl backdrop-blur-2xl text-gray-300 border-2 border-gray-600 flex items-center justify-between max-sm:flex-col-reverse rounded-lg overflow-hidden">
                
                <form onSubmit={handleSubmit} className="flex flex-col gap-5 p-10 flex-1">
                    <div className="flex items-center justify-between">
                        <h3 className="text-2xl font-medium text-white">Profile Details</h3>
                        <button
                            type="button"
                            onClick={() => navigate('/')}
                            className="text-gray-400 hover:text-white"
                        >
                            <img src={assets.arrow_icon} alt="back" className="w-6" />
                        </button>
                    </div>

                    {error && (
                        <div className="bg-red-500/20 border border-red-500 text-red-100 px-4 py-2 rounded-md text-sm">
                            {error}
                        </div>
                    )}

                    {/* Upload image */}
                    <label htmlFor="avatar" className="flex items-center gap-3 cursor-pointer hover:bg-gray-700/20 p-3 rounded-lg transition-colors">
                        <input
                            onChange={handleImageChange}
                            type="file"
                            id="avatar"
                            accept=".png,.jpg,.jpeg"
                            hidden
                        />
                        <img
                            src={currentProfileImage}
                            alt="Profile Preview"
                            className="w-12 h-12 rounded-full object-cover border-2 border-gray-500"
                        />
                        <div>
                            <p className="text-white font-medium">Upload profile image</p>
                            <p className="text-xs text-gray-400">PNG, JPG up to 5MB</p>
                        </div>
                    </label>

                    {/* Name input */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Full Name
                        </label>
                        <input
                            onChange={(e) => setName(e.target.value)}
                            value={name}
                            type="text"
                            required
                            placeholder="Your name"
                            className="w-full p-3 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 bg-gray-800/50 text-white placeholder-gray-400"
                        />
                    </div>

                    {/* Bio textarea */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Bio
                        </label>
                        <textarea
                            onChange={(e) => setBio(e.target.value)}
                            value={bio}
                            placeholder="Write profile bio"
                            required
                            maxLength={200}
                            className="w-full p-3 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 bg-gray-800/50 text-white placeholder-gray-400 resize-none"
                            rows={4}
                        />
                        <p className="text-xs text-gray-400 mt-1">
                            {bio.length}/200 characters
                        </p>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="bg-gradient-to-r from-purple-400 to-violet-600 text-white p-3 rounded-lg text-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all hover:shadow-lg"
                    >
                        {isLoading ? 'Saving...' : 'Save Profile'}
                    </button>
                </form>

                {/* Right-side preview */}
                <div className="flex flex-col items-center p-10 max-sm:pb-0">
                    <img
                        className="w-44 h-44 rounded-full object-cover border-4 border-violet-500/30 shadow-xl"
                        src={currentProfileImage}
                        alt="Profile Preview"
                    />
                    <h4 className="mt-4 text-xl font-medium text-white">
                        {name || 'Your Name'}
                    </h4>
                    <p className="text-gray-400 text-center mt-2 max-w-xs">
                        {bio || 'Your bio will appear here...'}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;