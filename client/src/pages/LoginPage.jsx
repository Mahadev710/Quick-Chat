
import React, { useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import assets from '../assets/assets'
import { AuthContext } from '../../context/AuthContext'

const LoginPage = () => {
  const [currState, setCurrState] = useState("Sign up")
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [bio, setBio] = useState("")
  const [isDataSubmitted, setDataSubmitted] = useState(false)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  
  const { login } = useContext(AuthContext)
  const navigate = useNavigate()

  const onSubmitHandler = async (event) => {
    event.preventDefault()
    setError("")

    if (currState === 'Sign up' && !isDataSubmitted) {
      if (!fullName.trim()) {
        setError("Full name is required")
        return
      }
      setDataSubmitted(true)
      return
    }

    if (currState === 'Sign up' && !bio.trim()) {
      setError("Bio is required")
      return
    }

    if (!email.trim() || !password.trim()) {
      setError("Email and password are required")
      return
    }

    setIsLoading(true)

    try {
      const result = await login(
        currState === "Sign up" ? 'signup' : 'login',
        { fullName, email, password, bio }
      )

      if (result.success) {
        navigate('/')
      } else {
        setError(result.message || "Authentication failed")
      }
    } catch (error) {
      console.error('Login error:', error)
      setError("Network error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const resetForm = () => {
    setFullName("")
    setEmail("")
    setPassword("")
    setBio("")
    setError("")
    setDataSubmitted(false)
  }

  const switchMode = (mode) => {
    setCurrState(mode)
    resetForm()
  }

  return (
    <div className='min-h-screen bg-cover bg-center flex items-center justify-center gap-8 sm:justify-evenly max-sm:flex-col backdrop-blur-2xl'>
      {/*------------left----------*/}
      <img src={assets.logo_big} alt="" className='w-[min(30vw,250px)]' />

      {/*------right-----*/}
      <form 
        onSubmit={onSubmitHandler} 
        className='border-2 bg-white/8 text-white border-gray-500 p-6 flex flex-col gap-6 rounded-lg shadow-lg max-w-md w-full'
      >
        <h2 className='font-medium text-2xl flex justify-between items-center'>
          {currState}
          {isDataSubmitted && (
            <img 
              onClick={() => setDataSubmitted(false)}   
              src={assets.arrow_icon} 
              alt="back" 
              className='w-5 cursor-pointer' 
            />
          )}
        </h2>

        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-100 px-4 py-2 rounded-md text-sm">
            {error}
          </div>
        )}

        {currState === 'Sign up' && !isDataSubmitted && (
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full Name"
            required
            className='p-3 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white/10 text-white placeholder-gray-300'
          />
        )}

        {!isDataSubmitted && (
          <>
            <input
              type="email"
              onChange={(e) => setEmail(e.target.value)}
              value={email}
              placeholder='Email Address'
              required
              className='p-3 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white/10 text-white placeholder-gray-300'
            />

            <input
              type="password"
              onChange={(e) => setPassword(e.target.value)}
              value={password}
              placeholder='Password'
              required
              minLength="6"
              className='p-3 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white/10 text-white placeholder-gray-300'
            />
          </>
        )}

        {currState === 'Sign up' && isDataSubmitted && (
          <textarea
            onChange={(e) => setBio(e.target.value)}
            value={bio}
            rows={4}
            placeholder='Provide a short bio'
            required
            className='p-3 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white/10 text-white placeholder-gray-300 resize-none'
          />
        )}

        <button
          type='submit'
          disabled={isLoading}
          className='py-3 bg-gradient-to-r from-purple-400 to-violet-600 text-white rounded-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed font-medium'
        >
          {isLoading ? "Processing..." : 
           currState === 'Sign up' ? "Create Account" : "Login Now"}
        </button>

        <div className='flex items-center gap-2 text-sm text-gray-400'>
          <input type="checkbox" required />
          <p>Agree to the terms of use & privacy policy.</p>
        </div>

        <div className='flex flex-col gap-2'>
          {currState === "Sign up" ? (
            <p className='text-sm text-gray-400'>
              Already have an account?{" "}
              <span 
                onClick={() => switchMode("Login")} 
                className='font-medium text-violet-400 cursor-pointer hover:text-violet-300'
              >
                Login here
              </span>
            </p>
          ) : (
            <p className='text-sm text-gray-400'>
              Create an account{" "}
              <span 
                onClick={() => switchMode("Sign up")} 
                className='font-medium text-violet-400 cursor-pointer hover:text-violet-300'
              >
                Click Here
              </span>
            </p>
          )}
        </div>
      </form>
    </div>
  )
}

export default LoginPage