import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { anomalyAPI } from '../api/client';

export default function AnomalyDetectionPage() {
  const [anomalies, setAnomalies] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAnomalies = () => {
    setLoading(true);
    anomalyAPI
      .list()
      .then((res) => setAnomalies(res.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAnomalies();
  }, []);

  const handleResolve = async (id) => {
    await anomalyAPI.resolve(id);
    loadAnomalies();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Simulated Leakage Anomaly Detection</h1>
        <p className="text-xs sm:text-sm text-[#8496A3]">
          Unsupervised Isolation Forest analysis identifying unusual multi-sensor patterns in synthetic telemetry.
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-[#E7B65C]/10 border border-[#E7B65C]/30 text-xs text-[#E7B65C] flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <strong>Important Distinction:</strong> A statistical anomaly flagged by Isolation Forest indicates an unusual
          combination of synthetic sensor indicators (such as moisture ingress indicator, vibration, and strain). It is{' '}
          <strong>NOT</strong> confirmation of physical water leakage.
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-[#9BE7E5]">Loading anomaly records...</p>
      ) : anomalies.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 text-center text-sm text-[#8496A3]">
          No statistical anomalies recorded yet.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {anomalies.map((a) => (
            <div key={a.id} className="glass-panel rounded-2xl p-5 space-y-3 border border-[#E58B79]/25">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono text-[#54C6C2]">{a.assessment_code} • {a.component_code}</span>
                  <h3 className="font-display text-lg font-bold">{a.component_name}</h3>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    a.is_resolved
                      ? 'bg-[#54C6C2]/15 text-[#54C6C2]'
                      : 'bg-[#E58B79]/20 text-[#E58B79]'
                  }`}
                >
                  {a.is_resolved ? 'Reviewed' : a.severity}
                </span>
              </div>

              <p className="text-xs text-[#8496A3] leading-relaxed">{a.explanation}</p>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-[#9BE7E5]/10">
                <span className="font-mono text-[#9BE7E5]">Score: {a.anomaly_score.toFixed(4)}</span>
                {!a.is_resolved ? (
                  <button
                    onClick={() => handleResolve(a.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#167D83]/40 text-[#9BE7E5] hover:bg-[#167D83]/70 transition"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Mark Reviewed
                  </button>
                ) : (
                  <span className="text-[#54C6C2] flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Logged in History
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
