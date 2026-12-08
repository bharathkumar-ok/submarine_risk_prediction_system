import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Cpu, Loader2, ShieldCheck } from 'lucide-react';
import { assessmentAPI, componentAPI, dashboardAPI } from '../api/client';
import { RiskBadge } from '../components/MotionPrimitives';

const STAGES = [
  'Loading assessment data',
  'Processing records',
  'Running machine learning analysis',
  'Detecting unusual patterns',
  'Generating risk classification',
  'Synchronizing digital twin',
  'Preparing maintenance recommendations',
];

export default function AIPredictionPage() {
  const [components, setComponents] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [form, setForm] = useState({
    component_id: '',
    simulated_depth_m: 260,
    condition_score: 74,
    corrosion_index: 0.28,
    thermal_delta_c: 5.5,
    vibration_index: 3.4,
    strain_ratio: 0.45,
    moisture_ingress_indicator: 0.22,
  });

  const [running, setRunning] = useState(false);
  const [stageIndex, setStageIndex] = useState(-1);
  const [result, setResult] = useState(null);

  useEffect(() => {
    Promise.all([componentAPI.list(), dashboardAPI.modelMetrics()]).then(([compRes, metRes]) => {
      const comps = compRes.data || [];
      setComponents(comps);
      setMetrics(metRes.data);
      if (comps.length > 0) {
        setForm((prev) => ({
          ...prev,
          component_id: comps[0].id,
          condition_score: comps[0].condition_score,
          corrosion_index: comps[0].corrosion_indicator,
        }));
      }
    });
  }, []);

  const handleRunAssessment = async (e) => {
    e.preventDefault();
    setRunning(true);
    setResult(null);
    setStageIndex(0);

    // Animate stages while actual backend API call executes
    const stageTimer = setInterval(() => {
      setStageIndex((prev) => (prev < 5 ? prev + 1 : prev));
    }, 320);

    try {
      const pressure = Number((form.simulated_depth_m * 0.0101).toFixed(3));
      const res = await assessmentAPI.run({
        ...form,
        simulated_pressure_mpa: pressure,
      });
      clearInterval(stageTimer);
      setStageIndex(6);
      setResult(res.data);
    } finally {
      clearInterval(stageTimer);
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">AI Structural Risk Prediction</h1>
        <p className="text-xs sm:text-sm text-[#8496A3]">
          Execute Random Forest, Logistic Regression, XGBoost, and Isolation Forest analysis on simulated assessment inputs.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Input Form */}
        <form onSubmit={handleRunAssessment} className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#54C6C2]" /> Assessment Parameters
          </h2>

          <div>
            <label className="block text-xs text-[#9BE7E5] mb-1">Target Submarine Component</label>
            <select
              value={form.component_id}
              onChange={(e) => {
                const c = components.find((item) => item.id === Number(e.target.value));
                setForm({
                  ...form,
                  component_id: e.target.value,
                  condition_score: c ? c.condition_score : form.condition_score,
                  corrosion_index: c ? c.corrosion_indicator : form.corrosion_index,
                });
              }}
              className="w-full px-3 py-2.5 rounded-xl bg-[#071B2C]/80 border border-[#9BE7E5]/15 text-sm"
            >
              {components.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.component_code} — {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Simulated Depth (m)', key: 'simulated_depth_m', min: 20, max: 600, step: 5 },
              { label: 'Condition Score (0-100)', key: 'condition_score', min: 5, max: 100, step: 1 },
              { label: 'Corrosion Index (0-1)', key: 'corrosion_index', min: 0.01, max: 0.99, step: 0.02 },
              { label: 'Thermal Delta (°C)', key: 'thermal_delta_c', min: -2, max: 18, step: 0.5 },
              { label: 'Vibration Index (0-10)', key: 'vibration_index', min: 0.2, max: 10, step: 0.2 },
              { label: 'Strain Ratio (0-1)', key: 'strain_ratio', min: 0.05, max: 0.99, step: 0.02 },
              { label: 'Moisture Indicator (0-1)', key: 'moisture_ingress_indicator', min: 0.01, max: 0.99, step: 0.02 },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-[11px] text-[#8496A3] mb-1">{field.label}</label>
                <input
                  type="number"
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  value={form[field.key]}
                  onChange={(e) => setForm({ ...form, [field.key]: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-[#071B2C]/80 border border-[#9BE7E5]/15 text-sm font-mono"
                />
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={running}
            className="w-full py-3 rounded-xl font-semibold text-sm text-[#071B2C] bg-gradient-to-r from-[#54C6C2] to-[#9BE7E5] hover:opacity-95 transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Cpu className="w-4 h-4" />}
            {running ? 'Running ML Pipeline...' : 'Run AI Structural Assessment'}
          </button>
        </form>

        {/* Progress & Output */}
        <div className="lg:col-span-7 space-y-6">
          {/* 7-Stage Pipeline */}
          {(running || result) && (
            <div className="glass-panel rounded-3xl p-6">
              <h3 className="font-display text-sm font-bold text-[#9BE7E5] mb-3">AI Processing Workflow</h3>
              <div className="grid sm:grid-cols-2 gap-2">
                {STAGES.map((stage, idx) => {
                  const done = result ? true : idx < stageIndex;
                  const active = running && idx === stageIndex;
                  return (
                    <div
                      key={stage}
                      className={`px-3 py-2 rounded-xl text-xs flex items-center gap-2 border ${
                        done
                          ? 'bg-[#54C6C2]/15 border-[#54C6C2]/40 text-[#9BE7E5]'
                          : active
                          ? 'bg-[#E7B65C]/15 border-[#E7B65C]/40 text-[#E7B65C]'
                          : 'bg-[#071B2C]/50 border-[#9BE7E5]/10 text-[#8496A3]'
                      }`}
                    >
                      {done ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <Loader2 className={`w-3.5 h-3.5 shrink-0 ${active ? 'animate-spin' : ''}`} />}
                      <span>{idx + 1}. {stage}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Result Card */}
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel rounded-3xl p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-mono text-[#54C6C2]">{result.assessment_code}</span>
                  <h3 className="font-display text-xl font-bold">{result.component_name}</h3>
                </div>
                <RiskBadge risk={result.predicted_risk} />
              </div>

              <div className="grid sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#071B2C]/80 border border-[#9BE7E5]/10">
                  <span className="text-[#8496A3] block">Model Probability</span>
                  <span className="font-display text-lg font-bold text-[#9BE7E5]">
                    {(result.confidence * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#071B2C]/80 border border-[#9BE7E5]/10">
                  <span className="text-[#8496A3] block">Anomaly Status</span>
                  <span className={`font-bold ${result.anomaly_detected ? 'text-[#E58B79]' : 'text-[#54C6C2]'}`}>
                    {result.anomaly_detected ? 'Anomaly Flagged' : 'Normal Distribution'}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#071B2C]/80 border border-[#9BE7E5]/10">
                  <span className="text-[#8496A3] block">3D Digital Twin</span>
                  <span className="font-bold text-[#54C6C2]">Synchronized</span>
                </div>
              </div>

              {/* Model Comparison */}
              <div>
                <p className="text-xs font-semibold text-[#9BE7E5] mb-2">Model Comparison (Synthetic Evaluation)</p>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {Object.entries(result.model_comparison_json || {}).map(([name, info]) => (
                    <div key={name} className="p-2.5 rounded-xl bg-[#071B2C]/70 border border-[#9BE7E5]/10">
                      <span className="capitalize text-[#8496A3] block">{name.replace('_', ' ')}</span>
                      <strong className="text-[#F4F8F7]">{info.prediction}</strong>
                    </div>
                  ))}
                </div>
              </div>

              {/* Contributing Indicators */}
              <div>
                <p className="text-xs font-semibold text-[#9BE7E5] mb-2">Contributing Indicators</p>
                <div className="space-y-1.5">
                  {(result.contributing_indicators_json || []).map((ind, i) => (
                    <div key={i} className="text-xs p-2.5 rounded-xl bg-[#071B2C]/60 flex justify-between">
                      <span className="text-[#F4F8F7] font-medium">{ind.name} ({ind.value})</span>
                      <span className="text-[#8496A3]">{ind.note}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#E7B65C]/10 border border-[#E7B65C]/30 text-[11px] text-[#E7B65C] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Academic Simulation Notice: Prediction probabilities reflect synthetic dataset patterns and are NOT physical safety guarantees.
                </span>
              </div>
            </motion.div>
          )}

          {/* Model Evaluation Metrics */}
          {metrics && (
            <div className="glass-panel rounded-3xl p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#54C6C2]" /> Trained Model Evaluation Metrics
                </h3>
                <span className="text-[11px] font-mono text-[#8496A3]">
                  Train: {metrics.train_rows} / Test: {metrics.test_rows}
                </span>
              </div>
              <div className="grid sm:grid-cols-3 gap-3 text-xs">
                {metrics.classifiers.map((c) => (
                  <div key={c.model} className="p-3.5 rounded-xl bg-[#071B2C]/70 border border-[#9BE7E5]/10">
                    <p className="font-semibold text-[#9BE7E5]">{c.model}</p>
                    <p className="text-[#8496A3] mt-1">Accuracy: <strong className="text-[#F4F8F7]">{(c.accuracy * 100).toFixed(2)}%</strong></p>
                    <p className="text-[#8496A3]">F1-Score: <strong className="text-[#F4F8F7]">{(c.f1_weighted * 100).toFixed(2)}%</strong></p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
