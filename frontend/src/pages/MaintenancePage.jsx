import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Wrench } from 'lucide-react';
import { maintenanceAPI } from '../api/client';

export default function MaintenancePage() {
  const [records, setRecords] = useState([]);

  const loadRecords = () => {
    maintenanceAPI.list().then((res) => setRecords(res.data || []));
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const updateStatus = async (id, status) => {
    await maintenanceAPI.update(id, { status });
    loadRecords();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Automatic Maintenance Intelligence</h1>
        <p className="text-xs sm:text-sm text-[#8496A3]">
          Data-driven inspection recommendations generated automatically after every AI structural assessment.
        </p>
      </div>

      <div className="space-y-4">
        {records.map((m) => (
          <div key={m.id} className="glass-panel rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono text-[#54C6C2]">{m.component_code}</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    m.priority === 'High Priority'
                      ? 'bg-[#E58B79]/20 text-[#E58B79]'
                      : m.priority === 'Moderate'
                      ? 'bg-[#E7B65C]/20 text-[#E7B65C]'
                      : 'bg-[#54C6C2]/15 text-[#9BE7E5]'
                  }`}
                >
                  {m.priority}
                </span>
                <span className="text-[11px] text-[#8496A3]">Scheduled: {m.scheduled_date || 'TBD'}</span>
              </div>
              <h3 className="font-display text-base font-bold">{m.title}</h3>
              <p className="text-xs text-[#8496A3] max-w-3xl">{m.recommendation_summary}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {['Pending', 'Scheduled', 'Completed'].map((st) => (
                <button
                  key={st}
                  onClick={() => updateStatus(m.id, st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition flex items-center gap-1 ${
                    m.status === st
                      ? 'bg-[#54C6C2]/20 text-[#9BE7E5] border-[#54C6C2]'
                      : 'bg-[#071B2C]/70 text-[#8496A3] border-[#9BE7E5]/10 hover:text-[#F4F8F7]'
                  }`}
                >
                  {st === 'Completed' ? <CheckCircle2 className="w-3 h-3" /> : st === 'Scheduled' ? <Clock className="w-3 h-3" /> : <Wrench className="w-3 h-3" />}
                  {st}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
