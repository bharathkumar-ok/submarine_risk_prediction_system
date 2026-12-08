import React, { useEffect, useState } from 'react';
import { Download, FileText } from 'lucide-react';
import { reportAPI } from '../api/client';
import { RiskBadge } from '../components/MotionPrimitives';

export default function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [downloading, setDownloading] = useState(null);

  useEffect(() => {
    reportAPI.list().then((res) => setReports(res.data || []));
  }, []);

  const handleDownload = async (r) => {
    setDownloading(r.id);
    try {
      await reportAPI.downloadPDF(r.id, r.report_code);
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">PDF Assessment Reports</h1>
        <p className="text-xs sm:text-sm text-[#8496A3]">
          Download branded academic engineering reports containing simulation inputs, AI predictions, anomaly checks, and maintenance intelligence.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {reports.map((r) => (
          <div key={r.id} className="glass-panel glass-panel-hover rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#54C6C2]">{r.report_code}</span>
                <RiskBadge risk={r.predicted_risk} />
              </div>
              <h3 className="font-display text-base font-bold flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#9BE7E5]" /> {r.component_name}
              </h3>
              <p className="text-xs text-[#8496A3]">
                Assessment: <span className="font-mono text-[#F4F8F7]">{r.assessment_code}</span> •{' '}
                {(r.confidence * 100).toFixed(1)}% synthetic confidence
              </p>
              <p className="text-xs text-[#8496A3] line-clamp-2">{r.summary_notes}</p>
            </div>

            <button
              onClick={() => handleDownload(r)}
              disabled={downloading === r.id}
              className="w-full py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#167D83] to-[#54C6C2] text-[#071B2C] flex items-center justify-center gap-2 hover:opacity-95 transition disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              {downloading === r.id ? 'Generating PDF...' : 'Download PDF Report'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
