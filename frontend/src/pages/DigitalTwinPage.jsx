import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Cpu, Layers, RefreshCw, RotateCcw, ShieldAlert, Wrench } from 'lucide-react';
import Submarine3D from '../components/Submarine3D';
import { assessmentAPI, componentAPI, maintenanceAPI } from '../api/client';
import { RiskBadge } from '../components/MotionPrimitives';

export default function DigitalTwinPage() {
  const [components, setComponents] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [selectedSection, setSelectedSection] = useState(null);
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchTwinData = async () => {
    setLoading(true);
    try {
      const [compRes, predRes, maintRes] = await Promise.all([
        componentAPI.list(),
        assessmentAPI.list(),
        maintenanceAPI.list(),
      ]);
      const comps = compRes.data || [];
      setComponents(comps);
      setPredictions(predRes.data || []);
      setMaintenance(maintRes.data || []);
      if (comps.length > 0 && !selectedComponent) {
        setSelectedComponent(comps[0]);
        setSelectedSection(comps[0].section_key);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTwinData();
  }, []);

  const handleSelectSection = (sectionKey, comp) => {
    setSelectedSection(sectionKey);
    if (comp) {
      setSelectedComponent(comp);
    } else {
      const found = components.find((c) => c.section_key === sectionKey);
      if (found) setSelectedComponent(found);
    }
  };

  const latestPred = selectedComponent
    ? predictions.find((p) => p.component === selectedComponent.id)
    : null;
  const previousPred = selectedComponent
    ? predictions.filter((p) => p.component === selectedComponent.id)[1]
    : null;
  const compMaint = selectedComponent
    ? maintenance.filter((m) => m.component === selectedComponent.id).slice(0, 3)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">3D Submarine Digital Twin</h1>
          <p className="text-xs sm:text-sm text-[#8496A3]">
            Rotate, zoom, and click any submarine section to inspect synchronized AI structural risk data.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setSelectedSection(null)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium glass-panel hover:border-[#54C6C2]/40 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Camera
          </button>
          <button
            onClick={fetchTwinData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#167D83]/40 border border-[#54C6C2]/30 text-[#9BE7E5] hover:bg-[#167D83]/60 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Sync Twin
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* 3D Viewport */}
        <div className="lg:col-span-8 glass-panel rounded-3xl overflow-hidden flex flex-col">
          <div className="h-[420px] sm:h-[520px] relative">
            <Submarine3D
              components={components}
              selectedSection={selectedSection}
              onSelectSection={handleSelectSection}
              interactive={true}
            />
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              <div className="px-3 py-1.5 rounded-xl bg-[#071B2C]/80 backdrop-blur-md border border-[#9BE7E5]/15 text-[11px] text-[#9BE7E5] flex items-center gap-4">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#54C6C2]" /> Low Risk</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#E7B65C]" /> Medium Risk</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#E58B79]" /> High Risk</span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-[#071B2C]/80 backdrop-blur-md border border-[#9BE7E5]/15 text-[11px] text-[#8496A3]">
                Drag to rotate • Scroll/Pinch to zoom • Click hull sections
              </div>
            </div>
          </div>

          {/* Quick section selector pills */}
          <div className="p-4 border-t border-[#9BE7E5]/10 flex flex-wrap gap-2">
            {components.map((c) => (
              <button
                key={c.id}
                onClick={() => handleSelectSection(c.section_key, c)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition border ${
                  selectedComponent?.id === c.id
                    ? 'bg-[#54C6C2]/20 text-[#9BE7E5] border-[#54C6C2]'
                    : 'bg-[#071B2C]/60 text-[#8496A3] border-[#9BE7E5]/10 hover:text-[#F4F8F7]'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Component Inspection Panel */}
        <motion.div
          key={selectedComponent?.id || 'empty'}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-4 glass-panel rounded-3xl p-6 space-y-5"
        >
          {selectedComponent ? (
            <>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono text-[#54C6C2]">{selectedComponent.component_code}</span>
                  <h2 className="font-display text-xl font-bold mt-0.5">{selectedComponent.name}</h2>
                </div>
                <RiskBadge risk={selectedComponent.current_risk_category} />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#071B2C]/70 border border-[#9BE7E5]/10">
                  <span className="text-[#8496A3] block">Category</span>
                  <span className="font-semibold text-[#F4F8F7]">{selectedComponent.category}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#071B2C]/70 border border-[#9BE7E5]/10">
                  <span className="text-[#8496A3] block">Material</span>
                  <span className="font-semibold text-[#F4F8F7]">{selectedComponent.material_category}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#071B2C]/70 border border-[#9BE7E5]/10">
                  <span className="text-[#8496A3] block">Condition Score</span>
                  <span className="font-semibold text-[#9BE7E5]">{selectedComponent.condition_score.toFixed(1)} / 100</span>
                </div>
                <div className="p-3 rounded-xl bg-[#071B2C]/70 border border-[#9BE7E5]/10">
                  <span className="text-[#8496A3] block">Corrosion Index</span>
                  <span className="font-semibold text-[#E7B65C]">{selectedComponent.corrosion_indicator.toFixed(2)}</span>
                </div>
              </div>

              {/* Latest AI Result */}
              <div className="p-4 rounded-2xl bg-[#0B2338]/80 border border-[#54C6C2]/20 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#9BE7E5] flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-[#54C6C2]" />
                    Latest AI Result
                  </span>
                  {latestPred && <span className="text-[11px] font-mono text-[#8496A3]">{latestPred.assessment_code}</span>}
                </div>
                {latestPred ? (
                  <div className="text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-[#8496A3]">Synthetic Confidence</span>
                      <span className="font-semibold">{(latestPred.confidence * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8496A3]">Anomaly Flag</span>
                      <span className={latestPred.anomaly_detected ? 'text-[#E58B79] font-semibold' : 'text-[#54C6C2]'}>
                        {latestPred.anomaly_detected ? 'Statistical Anomaly' : 'Normal Pattern'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#8496A3]">No AI assessment recorded yet.</p>
                )}
              </div>

              {/* Previous Assessment */}
              <div className="p-3.5 rounded-xl bg-[#071B2C]/60 border border-[#9BE7E5]/10 text-xs">
                <span className="text-[#8496A3] flex items-center gap-1.5 mb-1">
                  <Activity className="w-3.5 h-3.5 text-[#54C6C2]" /> Previous Assessment
                </span>
                {previousPred ? (
                  <p className="text-[#F4F8F7]">
                    {previousPred.assessment_code} — {previousPred.predicted_risk} Risk ({(previousPred.confidence * 100).toFixed(0)}%)
                  </p>
                ) : (
                  <p className="text-[#8496A3]">Baseline inspection ({selectedComponent.previous_inspection_date || 'N/A'})</p>
                )}
              </div>

              {/* Maintenance History */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-[#9BE7E5] flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5 text-[#54C6C2]" /> Maintenance History
                </span>
                {compMaint.length > 0 ? (
                  compMaint.map((m) => (
                    <div key={m.id} className="p-3 rounded-xl bg-[#071B2C]/60 border border-[#9BE7E5]/10 text-xs">
                      <div className="flex justify-between font-medium mb-1">
                        <span className="text-[#F4F8F7]">{m.priority}</span>
                        <span className="text-[#54C6C2]">{m.status}</span>
                      </div>
                      <p className="text-[#8496A3] line-clamp-2">{m.recommendation_summary}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-[#8496A3]">No maintenance actions logged.</p>
                )}
              </div>

              <Link
                to="/ai-prediction"
                className="w-full py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#167D83] to-[#54C6C2] text-[#071B2C] flex items-center justify-center gap-2 hover:opacity-95 transition"
              >
                <ShieldAlert className="w-4 h-4" />
                Run New AI Assessment on Component
              </Link>
            </>
          ) : (
            <div className="text-center py-12 text-xs text-[#8496A3]">
              <Layers className="w-8 h-8 mx-auto mb-2 text-[#54C6C2]" />
              Select a component on the 3D submarine to inspect its telemetry and AI status.
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
