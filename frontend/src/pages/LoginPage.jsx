import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, User, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DeepShieldLogo } from '../components/MotionPrimitives';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid username or password.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    if (role === 'admin') {
      setUsername('admin');
      setPassword('DeepShield@2026');
    } else {
      setUsername('researcher');
      setPassword('Research@2026');
    }
  };

  return (
    <div className="min-h-screen ocean-gradient-bg flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-md glass-panel rounded-3xl p-8"
      >
        <div className="flex justify-center mb-6">
          <Link to="/">
            <DeepShieldLogo size={40} />
          </Link>
        </div>

        <h1 className="font-display text-2xl font-bold text-center mb-1">Welcome Back</h1>
        <p className="text-xs text-[#8496A3] text-center mb-6">
          Sign in to access the DeepShield Digital Twin &amp; AI Console
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[#E58B79]/15 border border-[#E58B79]/40 text-xs text-[#E58B79] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#9BE7E5] mb-1.5">Username</label>
            <div className="relative">
              <User className="w-4 h-4 text-[#8496A3] absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#071B2C]/80 border border-[#9BE7E5]/15 text-sm text-[#F4F8F7] focus:outline-none focus:border-[#54C6C2]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9BE7E5] mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8496A3] absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#071B2C]/80 border border-[#9BE7E5]/15 text-sm text-[#F4F8F7] focus:outline-none focus:border-[#54C6C2]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-semibold text-sm text-[#071B2C] bg-gradient-to-r from-[#54C6C2] to-[#9BE7E5] hover:opacity-95 transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-5 pt-5 border-t border-[#9BE7E5]/10">
          <p className="text-[11px] text-[#8496A3] text-center mb-2.5">Quick Demo Credentials (Seeded Accounts)</p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => fillDemo('admin')}
              className="py-2 px-3 rounded-xl text-xs font-medium bg-[#123B56]/60 hover:bg-[#167D83]/40 border border-[#9BE7E5]/15 text-[#9BE7E5] transition"
            >
              Demo Admin
            </button>
            <button
              type="button"
              onClick={() => fillDemo('researcher')}
              className="py-2 px-3 rounded-xl text-xs font-medium bg-[#123B56]/60 hover:bg-[#167D83]/40 border border-[#9BE7E5]/15 text-[#9BE7E5] transition"
            >
              Demo Researcher
            </button>
          </div>
        </div>

        <p className="text-xs text-[#8496A3] text-center mt-6">
          New to DeepShield?{' '}
          <Link to="/register" className="text-[#54C6C2] hover:underline font-medium">
            Create an account
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
