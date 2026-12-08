import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { notificationAPI } from '../api/client';
import { RiskBadge } from '../components/MotionPrimitives';

export default function NotificationsPage() {
  const [items, setItems] = useState([]);

  const loadItems = () => {
    notificationAPI.list().then((res) => setItems(res.data || []));
  };

  useEffect(() => {
    loadItems();
  }, []);

  const markRead = async (id) => {
    await notificationAPI.markRead(id);
    loadItems();
  };

  const markAll = async () => {
    await notificationAPI.markAllRead();
    loadItems();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Alert &amp; Notification Center</h1>
          <p className="text-xs sm:text-sm text-[#8496A3]">
            Automated alerts generated when AI detects High-risk classifications or Isolation Forest anomalies.
          </p>
        </div>
        <button
          onClick={markAll}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold glass-panel text-[#9BE7E5] hover:border-[#54C6C2]/40"
        >
          <CheckCheck className="w-4 h-4" /> Mark All Read
        </button>
      </div>

      <div className="space-y-3">
        {items.map((n) => (
          <div
            key={n.id}
            className={`glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              n.is_read ? 'opacity-70' : 'border-[#E58B79]/35'
            }`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <Bell className="w-4 h-4 text-[#54C6C2]" />
                <span className="font-display font-bold text-sm">{n.title}</span>
                <RiskBadge risk={n.priority === 'High' ? 'High' : n.priority === 'Warning' ? 'Medium' : 'Low'} />
              </div>
              <p className="text-xs text-[#8496A3]">{n.message}</p>
            </div>
            {!n.is_read && (
              <button
                onClick={() => markRead(n.id)}
                className="px-3 py-1.5 rounded-xl text-xs bg-[#167D83]/40 text-[#9BE7E5] shrink-0"
              >
                Acknowledge
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
