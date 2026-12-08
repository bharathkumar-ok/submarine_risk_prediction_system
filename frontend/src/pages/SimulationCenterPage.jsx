import React, { useEffect, useRef, useState } from 'react';
import { BarChart3, Pause, Play, RotateCcw, Sliders } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { simulationAPI, submarineAPI } from '../api/client';
import { RiskBadge } from '../components/MotionPrimitives';

const PRESET_SCENARIOS = [
  {
    name: 'Coastal Shallow Research Cruise',
    description: 'Nominal shallow-water educational simulation with low corrosion and vibration.',
    target_depth_m: 120,
    corrosion_factor: 0.14,
    thermal_delta_c: 3.0,
    vibration_factor: 1.8,
    moisture_factor: 0.12,
  },
  {
    name: 'Mid-Depth Thermal Gradient Study',
    description: 'Moderate hydrostatic pressure with elevated thermal delta and vibration.',
    target_depth_m: 280,
    corrosion_factor: 0.34,
    thermal_delta_c: 8.5,
    vibration_factor: 4.2,
    moisture_factor: 0.28,
  },
  {
    name: 'Deep-Sea Multi-Indicator Stress Test',
    description: 'High synthetic pressure, elevated corrosion, and moisture ingress anomaly simulation.',
    target_depth_m: 470,
    corrosion_factor: 0.58,
    thermal_delta_c: 13.8,
    vibration_factor: 7.4,
    moisture_factor: 0.72,
  },
];

export default function SimulationCenterPage() {
  const [submarines, setSubmarines] = useState([]);
  const [scenarios, setScenarios] = useState([]);
  const [selectedSub, setSelectedSub] = useState('');
  const [params, setParams] = useState(PRESET_SCENARIOS[0]);
  const [simState, setSimState] = useState('idle'); // idle | running | paused | completed
  const [progress, setProgress] = useState(0);
  const [telemetrySeries, setTelemetrySeries] = useState([]);
  const [latestResults, setLatestResults] = useState(null);
  const [compareList, setCompareList] = useState([]);
  const timerRef = useRef(null);

  const loadData = async () => {
    const [subRes, scenRes] = await Promise.all([submarineAPI.list(), simulationAPI.list()]);
    setSubmarines(subRes.data || []);
    setScenarios(scenRes.data || []);
    if (subRes.data?.length && !selectedSub) {
      setSelectedSub(subRes.data[0].id);
    }
  };

  useEffect(() => {
    loadData();
    return () => clearInterval(timerRef.current);
  }, []);

  const executeBackendSimulation = async () => {
    const pressure = Number((params.target_depth_m * 0.0101).toFixed(3));
    const res = await simulationAPI.run({
      submarine_id: selectedSub || undefined,
      name: params.name,
      description: params.description,
      target_depth_m: params.target_depth_m,
      target_pressure_mpa: pressure,
      corrosion_factor: params.corrosion_factor,
      thermal_delta_c: params.thermal_delta_c,
      vibration_factor: params.vibration_factor,
      moisture_factor: params.moisture_factor,
    });
    setLatestResults(res.data);
    await loadData();
    setSimState('completed');
  };

  const startSimulation = () => {
    if (simState === 'running') return;
    setSimState('running');
    if (progress === 0 || simState === 'completed') {
      setProgress(0);
      setTelemetrySeries([]);
    }

    timerRef.current = setInterval(() => {
      setProgress((prev) => {
        const next = prev + 20;
        const stepDepth = Math.round((params.target_depth_m * next) / 100);
        const stepPressure = Number((stepDepth * 0.0101).toFixed(2));
        setTelemetrySeries((series) => [
          ...series,
          {
            step: `${next}%`,
            depth: stepDepth,
            pressure: stepPressure,
            strain: Number(((stepPressure / 6.0) * 0.65 + params.corrosion_factor * 0.25).toFixed(3)),
          },
        ]);
        if (next >= 100) {
          clearInterval(timerRef.current);
          executeBackendSimulation();
          return 100;
        }
        return next;
      });
    }, 450);
  };

  const pauseSimulation = () => {
    clearInterval(timerRef.current);
    setSimState('paused');
  };

  const resetSimulation = () => {
    clearInterval(timerRef.current);
    setSimState('idle');
    setProgress(0);
    setTelemetrySeries([]);
    setLatestResults(null);
  };

  const toggleCompare = (scen) => {
    setCompareList((prev) =>
      prev.some((s) => s.id === scen.id) ? prev.filter((s) => s.id !== scen.id) : [...prev.slice(-2), scen]
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Simulation Center</h1>
        <p className="text-xs sm:text-sm text-[#8496A3]">
          Run controlled educational scenarios using synthetic depth, pressure, and structural degradation parameters.
        </p>
      </div>

      {/* Presets */}
      <div className="grid md:grid-cols-3 gap-4">
        {PRESET_SCENARIOS.map((preset) => (
          <button
            key={preset.name}
            onClick={() => {
              resetSimulation();
              setParams(preset);
            }}
            className={`text-left p-5 rounded-2xl glass-panel transition border ${
              params.name === preset.name ? 'border-[#54C6C2]' : 'border-[#9BE7E5]/10 hover:border-[#54C6C2]/40'
            }`}
          >
            <p className="font-display font-bold text-sm text-[#9BE7E5]">{preset.name}</p>
            <p className="text-xs text-[#8496A3] mt-1">{preset.description}</p>
            <div className="mt-3 flex gap-3 text-[11px] font-mono text-[#54C6C2]">
              <span>Depth: {preset.target_depth_m}m</span>
              <span>Corrosion: {preset.corrosion_factor}</span>
            </div>
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Controls */}
        <div className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#54C6C2]" /> Scenario Parameters
          </h2>

          <div>
            <label className="block text-xs text-[#9BE7E5] mb-1">Submarine Twin Profile</label>
            <select
              value={selectedSub}
              onChange={(e) => setSelectedSub(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#071B2C]/80 border border-[#9BE7E5]/15 text-sm"
            >
              {submarines.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
          </div>

          {[
            { label: 'Simulated Depth (m)', key: 'target_depth_m', min: 40, max: 580, step: 10 },
            { label: 'Corrosion Factor', key: 'corrosion_factor', min: 0.05, max: 0.95, step: 0.05 },
            { label: 'Thermal Delta (°C)', key: 'thermal_delta_c', min: 0, max: 18, step: 0.5 },
            { label: 'Vibration Factor', key: 'vibration_factor', min: 0.5, max: 9.5, step: 0.5 },
            { label: 'Moisture Indicator', key: 'moisture_factor', min: 0.05, max: 0.95, step: 0.05 },
          ].map((ctrl) => (
            <div key={ctrl.key}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[#8496A3]">{ctrl.label}</span>
                <span className="font-mono text-[#9BE7E5]">{params[ctrl.key]}</span>
              </div>
              <input
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={ctrl.step}
                value={params[ctrl.key]}
                onChange={(e) => setParams({ ...params, [ctrl.key]: Number(e.target.value) })}
                className="w-full accent-[#54C6C2]"
              />
            </div>
          ))}

          <div className="text-xs text-[#8496A3] p-3 rounded-xl bg-[#071B2C]/70 border border-[#9BE7E5]/10">
            Estimated Hydrostatic Pressure:{' '}
            <strong className="text-[#9BE7E5] font-mono">{(params.target_depth_m * 0.0101).toFixed(3)} MPa</strong>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              onClick={startSimulation}
              disabled={simState === 'running'}
              className="flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#167D83] to-[#54C6C2] text-[#071B2C] flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <Play className="w-4 h-4" /> Start Simulation
            </button>
            <button
              onClick={pauseSimulation}
              disabled={simState !== 'running'}
              className="py-2.5 px-4 rounded-xl text-xs font-semibold bg-[#E7B65C]/20 text-[#E7B65C] border border-[#E7B65C]/30 flex items-center gap-1.5 disabled:opacity-40"
            >
              <Pause className="w-4 h-4" /> Pause
            </button>
            <button
              onClick={resetSimulation}
              className="py-2.5 px-4 rounded-xl text-xs font-semibold glass-panel flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
          </div>
        </div>

        {/* Live Telemetry & Results */}
        <div className="lg:col-span-7 glass-panel rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Simulation Telemetry &amp; Progress</h2>
            <span className="text-xs font-mono text-[#54C6C2] uppercase">{simState} ({progress}%)</span>
          </div>

          <div className="w-full h-2 rounded-full bg-[#071B2C] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#167D83] to-[#9BE7E5] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={telemetrySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(155,231,229,0.08)" />
                <XAxis dataKey="step" stroke="#8496A3" fontSize={11} />
                <YAxis stroke="#8496A3" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#071B2C', borderColor: '#167D83', borderRadius: 12, fontSize: 12 }} />
                <Line type="monotone" dataKey="depth" name="Depth (m)" stroke="#54C6C2" strokeWidth={2} />
                <Line type="monotone" dataKey="pressure" name="Pressure (MPa)" stroke="#E7B65C" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {latestResults && (
            <div className="p-4 rounded-2xl bg-[#0B2338]/80 border border-[#54C6C2]/30 space-y-3">
              <p className="text-xs font-semibold text-[#9BE7E5]">
                Simulation Saved &amp; Evaluated ({latestResults.predictions.length} components updated in 3D Digital Twin)
              </p>
              <div className="grid sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
                {latestResults.predictions.map((p) => (
                  <div key={p.id} className="p-2.5 rounded-xl bg-[#071B2C]/80 flex items-center justify-between text-xs">
                    <span className="truncate mr-2">{p.component_name}</span>
                    <RiskBadge risk={p.predicted_risk} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Scenario Comparison & History */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-panel rounded-3xl p-6">
          <h3 className="font-display text-base font-bold mb-3">Simulation History (Click to Compare)</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {scenarios.map((sc) => {
              const selected = compareList.some((c) => c.id === sc.id);
              return (
                <div
                  key={sc.id}
                  onClick={() => toggleCompare(sc)}
                  className={`p-3 rounded-xl cursor-pointer border text-xs flex items-center justify-between transition ${
                    selected ? 'bg-[#167D83]/30 border-[#54C6C2]' : 'bg-[#071B2C]/60 border-[#9BE7E5]/10'
                  }`}
                >
                  <div>
                    <p className="font-semibold text-[#F4F8F7]">{sc.name}</p>
                    <p className="text-[#8496A3]">
                      Depth: {sc.target_depth_m}m • Pressure: {sc.target_pressure_mpa} MPa • Corrosion: {sc.corrosion_factor}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-[#54C6C2]">{selected ? 'Comparing' : 'Compare'}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 glass-panel rounded-3xl p-6">
          <h3 className="font-display text-base font-bold mb-3 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#54C6C2]" /> Scenario Comparison
          </h3>
          {compareList.length === 0 ? (
            <p className="text-xs text-[#8496A3]">Select up to 3 scenarios from history to compare depth &amp; anomalies.</p>
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={compareList.map((s) => ({
                    name: s.name.slice(0, 14),
                    depth: s.target_depth_m,
                    highRisk: s.results_summary?.risk_counts?.High || 0,
                  }))}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(155,231,229,0.08)" />
                  <XAxis dataKey="name" stroke="#8496A3" fontSize={10} />
                  <YAxis stroke="#8496A3" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#071B2C', borderColor: '#167D83', borderRadius: 12, fontSize: 12 }} />
                  <Bar dataKey="depth" name="Depth (m)" fill="#54C6C2" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="highRisk" name="High Risk Count" fill="#E58B79" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
