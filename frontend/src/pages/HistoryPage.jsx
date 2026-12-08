import React, { useEffect, useState } from 'react';
import { assessmentAPI } from '../api/client';
import { RiskBadge } from '../components/MotionPrimitives';

export default function HistoryPage() {
  const [predictions, setPredictions] = useState([]);

  useEffect(() => {
    assessmentAPI.list().then((res) => setPredictions(res.data || []));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Assessment History</h1>
        <p className="text-xs sm:text-sm text-[#8496A3]">
          Complete chronological log of all stored AI structural risk predictions and anomaly checks.
        </p>
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0B2338]/90 text-[#9BE7E5] border-b border-[#9BE7E5]/10">
              <tr>
                <th className="p-4">Assessment ID</th>
                <th className="p-4">Component</th>
                <th className="p-4">Depth / Pressure</th>
                <th className="p-4">Predicted Risk</th>
                <th className="p-4">Confidence</th>
                <th className="p-4">Anomaly Flag</th>
                <th className="p-4">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#9BE7E5]/10">
              {predictions.map((p) => (
                <tr key={p.id} className="hover:bg-[#123B56]/30">
                  <td className="p-4 font-mono text-[#54C6C2]">{p.assessment_code}</td>
                  <td className="p-4 font-semibold">{p.component_name}</td>
                  <td className="p-4 text-[#8496A3]">
                    {p.environmental_snapshot
                      ? `${p.environmental_snapshot.simulated_depth_m}m / ${p.environmental_snapshot.simulated_pressure_mpa} MPa`
                      : 'N/A'}
                  </td>
                  <td className="p-4"><RiskBadge risk={p.predicted_risk} /></td>
                  <td className="p-4 font-mono">{(p.confidence * 100).toFixed(1)}%</td>
                  <td className="p-4">
                    <span className={p.anomaly_detected ? 'text-[#E58B79] font-semibold' : 'text-[#54C6C2]'}>
                      {p.anomaly_detected ? 'Anomaly' : 'Normal'}
                    </span>
                  </td>
                  <td className="p-4 text-[#8496A3]">{new Date(p.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
