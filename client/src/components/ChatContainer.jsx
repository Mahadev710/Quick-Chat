

import React, { useEffect, useRef, useState, useContext } from 'react'
import { AuthContext } from '../../context/AuthContext'
import { ChatContext } from '../../context/ChatContext'
import assets from '../assets/assets'
import { formatMessageTime } from '../libs/utils'
import toast from 'react-hot-toast'

const ChatContainer = () => {
    const { messages, selectedUser, setSelectedUser, sendMessage, getMessages } = useContext(ChatContext);
    const { authUser, onlineUsers } = useContext(AuthContext); 

    const scrollEnd = useRef()
    const [input, setInput] = useState('')
    const [selectedImage, setSelectedImage] = useState(null)
    const [isSending, setIsSending] = useState(false)
    const [imageModal, setImageModal] = useState(null) 

    // Fetch messages when user is selected
    useEffect(() => {
        if (selectedUser) {
            getMessages(selectedUser._id)
        }
    }, [selectedUser])

    // Auto scroll to bottom when new messages arrive
    useEffect(() => {
        if (scrollEnd.current && messages) {
            scrollEnd.current.scrollIntoView({ behavior: 'smooth' })
        }
    }, [messages])

    const handleSendMessage = async (e) => {
        if (e) {
            e.preventDefault()
            e.stopPropagation() 
        }
        
        if ((!input.trim() && !selectedImage) || isSending) return

        setIsSending(true)
        try {
            let messageData = {}

            if (input.trim()) {
                messageData.text = input.trim()
            }

            if (selectedImage) {
                const reader = new FileReader()
                const base64Image = await new Promise((resolve, reject) => {
                    reader.onload = () => resolve(reader.result)
                    reader.onerror = reject
                    reader.readAsDataURL(selectedImage)
                })
                messageData.image = base64Image
            }

            await sendMessage(messageData)
            setInput("")
            setSelectedImage(null)
            
            // Reset file input
            const fileInput = document.getElementById('image')
            if (fileInput) fileInput.value = ''
            
        } catch (error) {
            toast.error('Failed to send message')
        } finally {
            setIsSending(false)
        }
    }

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSendMessage(e)
        }
    }

    const handleImageSelect = (e) => {
        const file = e.target.files[0]
        if (!file) return

        if (!file.type.startsWith("image/")) {
            toast.error("Please select an image file")
            return
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error('Image size should be less than 5MB')
            return
        }

        setSelectedImage(file)
    }

    const removeSelectedImage = () => {
        setSelectedImage(null)
        const fileInput = document.getElementById('image')
        if (fileInput) fileInput.value = ''
    }

    const handleSendClick = (e) => {
        e.preventDefault()
        e.stopPropagation()
        handleSendMessage(e)
    }

    // Function to handle image click - opens modal instead of new window
    const handleImageClick = (imageUrl) => {
        setImageModal(imageUrl)
    }

    return selectedUser ? (
        <div className="h-full overflow-hidden relative backdrop-blur-lg">
            {/* Header */}
            <div className="flex items-center gap-3 py-3 mx-4 border-b border-stone-300">
                <img 
                    src={selectedUser?.profilePic || assets.avatar_icon} 
                    alt="" 
                    className="w-8 h-8 rounded-full object-cover" 
                />

                <p className="flex-1 text-lg text-white flex items-center gap-2">
                    {selectedUser.fullName}
                    {onlineUsers.includes(selectedUser._id) && (
                        <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    )}
                </p>

                {/* Back button for mobile */}
                <img
                    onClick={() => setSelectedUser(null)}
                    src={assets.arrow_icon}
                    alt="back"
                    className="md:hidden max-w-7 cursor-pointer"
                />

                {/* Help button */}
                <img src={assets.help_icon} alt="help" className="max-md:hidden max-w-5" />
            </div>

            {/* Messages */}
            <div className="flex flex-col h-[calc(100%-120px)] overflow-y-scroll p-3 pb-6">
                {messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-gray-400">No messages yet. Start the conversation!</p>
                    </div>
                ) : (
                    messages.map((msg, index) => {
                        const isCurrentUser = msg.senderId === authUser?._id
                        return (
                            <div
                                key={msg._id || index}
                                className={`flex items-end gap-2 mb-6 ${
                                    isCurrentUser ? 'justify-end' : 'justify-start'
                                }`}
                            >
                                {/* Message bubble */}
                                {msg.image ? (
                                    <img
                                        src={msg.image}
                                        alt="message"
                                        className="max-w-[230px] border border-gray-700 rounded-lg overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
                                        onClick={() => handleImageClick(msg.image)}
                                    />
                                ) : (
                                    <p
                                        className={`p-2 max-w-[200px] md:text-sm font-light rounded-lg break-words text-white ${
                                            isCurrentUser
                                                ? 'bg-violet-500/30 rounded-br-none'
                                                : 'bg-gray-700/40 rounded-bl-none'
                                        }`}
                                    >
                                        {msg.text}
                                    </p>
                                )}

                                {/* Avatar + Time */}
                                <div className="flex flex-col items-center text-center text-xs text-gray-500">
                                    <img
                                        src={isCurrentUser 
                                            ? (authUser?.profilePic || assets.avatar_icon) 
                                            : (selectedUser?.profilePic || assets.avatar_icon)}
                                        alt="avatar"
                                        className="w-7 h-7 rounded-full object-cover"
                                    />
                                    <p>{formatMessageTime(msg.createdAt)}</p>
                                </div>
                            </div>
                        )
                    })
                )}
                <div ref={scrollEnd}></div>
            </div>

            {/* Bottom input section */}
            <form onSubmit={handleSendMessage} className='absolute bottom-0 left-0 right-0 flex items-center gap-3 p-3'>
                <div className='flex-1 flex items-center bg-gray-100/12 px-3 rounded-full'>
                    <input 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                        type="text" 
                        placeholder='Send a message' 
                        disabled={isSending}
                        className='flex-1 text-sm p-3 border-none rounded-lg outline-none text-white placeholder-gray-400 bg-transparent'
                    />
                    
                    {selectedImage && (
                        <div className="relative mr-2">
                            <img 
                                src={URL.createObjectURL(selectedImage)} 
                                alt="selected" 
                                className="w-8 h-8 rounded object-cover"
                            />
                            <button
                                type="button"
                                onClick={removeSelectedImage}
                                className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-xs"
                            >
                                ×
                            </button>
                        </div>
                    )}

                    <input 
                        type="file" 
                        id='image' 
                        accept='image/png,image/jpeg,image/jpg' 
                        hidden 
                        onChange={handleImageSelect}
                    />
                    <label htmlFor="image" className="cursor-pointer">
                        <img 
                            src={assets.gallery_icon} 
                            alt="gallery" 
                            className='w-5 mr-2 cursor-pointer' 
                        />
                    </label>
                </div>
                
                <button
                    type="button"
                    onClick={handleSendClick}
                    disabled={isSending || (!input.trim() && !selectedImage)}
                    className="disabled:opacity-50 cursor-pointer"
                >
                    <img 
                        src={assets.send_button} 
                        alt="send" 
                        className={`w-7 cursor-pointer ${isSending ? 'opacity-50' : ''}`}
                    />
                </button>
            </form>

            {/* Image Modal */}
            {imageModal && (
                <div 
                    className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
                    onClick={() => setImageModal(null)}
                >
                    <div className="relative max-w-4xl max-h-4xl p-4">
                        <button
                            onClick={() => setImageModal(null)}
                            className="absolute top-2 right-2 text-white bg-black bg-opacity-50 rounded-full w-8 h-8 flex items-center justify-center hover:bg-opacity-75 transition-all"
                        >
                            ×
                        </button>
                        <img
                            src={imageModal}
                            alt="Full size"
                            className="max-w-full max-h-full object-contain"
                            onClick={(e) => e.stopPropagation()}
                        />
                    </div>
                </div>
            )}
        </div>
    ) : (
        <div className="flex flex-col items-center justify-center gap-2 text-gray-500 bg-white/10 max-md:hidden">
            <img src={assets.logo_icon} alt="" className="max-w-16" />
            <p className="text-lg font-medium text-white">Chat anytime, anywhere</p>
        </div>
    )
}

export default ChatContainer