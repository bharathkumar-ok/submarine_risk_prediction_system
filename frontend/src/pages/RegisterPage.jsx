import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DeepShieldLogo } from '../components/MotionPrimitives';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    role: 'researcher',
    organization: 'DeepShield Academic Lab',
    password: '',
    password_confirm: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.password_confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      const data = err.response?.data;
      if (data && typeof data === 'object') {
        const firstMsg = Object.values(data).flat()[0];
        setError(String(firstMsg || 'Registration failed.'));
      } else {
        setError('Registration failed. Please check your inputs.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen ocean-gradient-bg flex items-center justify-center p-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg glass-panel rounded-3xl p-8"
      >
        <div className="flex justify-center mb-5">
          <Link to="/">
            <DeepShieldLogo size={38} />
          </Link>
        </div>

        <h1 className="font-display text-2xl font-bold text-center mb-1">Create Research Account</h1>
        <p className="text-xs text-[#8496A3] text-center mb-6">Register to run AI assessments and 3D simulations</p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[#E58B79]/15 border border-[#E58B79]/40 text-xs text-[#E58B79] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#9BE7E5] mb-1">First Name</label>
              <input
                type="text"
                required
                value={form.first_name}
                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#071B2C]/80 border border-[#9BE7E5]/15 text-sm text-[#F4F8F7] focus:outline-none focus:border-[#54C6C2]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9BE7E5] mb-1">Last Name</label>
              <input
                type="text"
                required
                value={form.last_name}
                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#071B2C]/80 border border-[#9BE7E5]/15 text-sm text-[#F4F8F7] focus:outline-none focus:border-[#54C6C2]"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#9BE7E5] mb-1">Username</label>
              <input
                type="text"
                required
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#071B2C]/80 border border-[#9BE7E5]/15 text-sm text-[#F4F8F7] focus:outline-none focus:border-[#54C6C2]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9BE7E5] mb-1">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#071B2C]/80 border border-[#9BE7E5]/15 text-sm text-[#F4F8F7] focus:outline-none focus:border-[#54C6C2]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9BE7E5] mb-1">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#071B2C]/80 border border-[#9BE7E5]/15 text-sm text-[#F4F8F7] focus:outline-none focus:border-[#54C6C2]"
            >
              <option value="researcher">Academic Researcher</option>
              <option value="engineer">Maintenance Engineer</option>
            </select>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#9BE7E5] mb-1">Password (min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#071B2C]/80 border border-[#9BE7E5]/15 text-sm text-[#F4F8F7] focus:outline-none focus:border-[#54C6C2]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9BE7E5] mb-1">Confirm Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={form.password_confirm}
                onChange={(e) => setForm({ ...form, password_confirm: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#071B2C]/80 border border-[#9BE7E5]/15 text-sm text-[#F4F8F7] focus:outline-none focus:border-[#54C6C2]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-semibold text-sm text-[#071B2C] bg-gradient-to-r from-[#54C6C2] to-[#9BE7E5] hover:opacity-95 transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-xs text-[#8496A3] text-center mt-6">
          Already registered?{' '}
          <Link to="/login" className="text-[#54C6C2] hover:underline font-medium">
            Sign In
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
