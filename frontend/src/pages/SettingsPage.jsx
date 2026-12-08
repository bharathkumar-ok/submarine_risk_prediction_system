import React, { useState } from 'react';
import { CheckCircle2, Settings as SettingsIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../api/client';

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    organization: user?.organization || '',
  });
  const [saved, setSaved] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    await authAPI.updateProfile(form);
    await refreshUser();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Account &amp; System Settings</h1>
        <p className="text-xs sm:text-sm text-[#8496A3]">Manage your DeepShield researcher profile and preferences.</p>
      </div>

      <form onSubmit={handleSave} className="glass-panel rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-base font-bold flex items-center gap-2">
          <SettingsIcon className="w-4 h-4 text-[#54C6C2]" /> Profile Information
        </h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#9BE7E5] mb-1">First Name</label>
            <input
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#071B2C]/80 border border-[#9BE7E5]/15 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[#9BE7E5] mb-1">Last Name</label>
            <input
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#071B2C]/80 border border-[#9BE7E5]/15 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-[#9BE7E5] mb-1">Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#071B2C]/80 border border-[#9BE7E5]/15 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs text-[#9BE7E5] mb-1">Organization / Lab</label>
          <input
            value={form.organization}
            onChange={(e) => setForm({ ...form, organization: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#071B2C]/80 border border-[#9BE7E5]/15 text-sm"
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          {saved ? (
            <span className="text-xs text-[#54C6C2] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Profile updated!
            </span>
          ) : (
            <span className="text-xs text-[#8496A3]">Role: {user?.role}</span>
          )}
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#167D83] to-[#54C6C2] text-[#071B2C]"
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
