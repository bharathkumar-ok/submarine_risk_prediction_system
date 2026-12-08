import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  Bell,
  Box,
  CheckCircle2,
  Cpu,
  Layers,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { dashboardAPI } from '../api/client';
import { AnimatedCounter, RiskBadge } from '../components/MotionPrimitives';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI
      .overview()
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-80 text-sm text-[#9BE7E5]">
        Loading DeepShield telemetry from database...
      </div>
    );
  }

  const s = data.stats;
  const kpis = [
    { label: 'Submarine Profiles', value: s.total_submarines, icon: Box, accent: 'text-[#9BE7E5]' },
    { label: 'Component Records', value: s.total_components, icon: Layers, accent: 'text-[#54C6C2]' },
    { label: 'Total AI Assessments', value: s.total_assessments, icon: Cpu, accent: 'text-[#9BE7E5]' },
    { label: 'Low-Risk Assessments', value: s.low_risk_assessments, icon: CheckCircle2, accent: 'text-[#54C6C2]' },
    { label: 'Medium-Risk Assessments', value: s.medium_risk_assessments, icon: Activity, accent: 'text-[#E7B65C]' },
    { label: 'High-Risk Assessments', value: s.high_risk_assessments, icon: ShieldAlert, accent: 'text-[#E58B79]' },
    { label: 'Detected Anomalies', value: s.detected_anomalies, icon: AlertTriangle, accent: 'text-[#E58B79]' },
    { label: 'Pending Maintenance', value: s.pending_maintenance, icon: Wrench, accent: 'text-[#E7B65C]' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Monitoring Dashboard</h1>
          <p className="text-xs sm:text-sm text-[#8496A3]">{data.simulation_notice}</p>
        </div>
        <div className="flex gap-2.5">
          <Link
            to="/ai-prediction"
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#167D83] to-[#54C6C2] text-[#071B2C] hover:opacity-95 transition"
          >
            + Run AI Assessment
          </Link>
        </div>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map(({ label, value, icon: Icon, accent }, idx) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04 }}
            className="glass-panel glass-panel-hover rounded-2xl p-4 sm:p-5"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-[#8496A3]">{label}</span>
              <Icon className={`w-4 h-4 ${accent}`} />
            </div>
            <div className={`font-display text-2xl sm:text-3xl font-bold ${accent}`}>
              <AnimatedCounter value={value} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Risk Distribution */}
        <div className="lg:col-span-4 glass-panel rounded-3xl p-6">
          <h2 className="font-display text-base font-bold mb-1">Risk Category Distribution</h2>
          <p className="text-xs text-[#8496A3] mb-4">Simulated AI classifications</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.risk_distribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {data.risk_distribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#071B2C', borderColor: '#167D83', borderRadius: 12, fontSize: 12 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 text-xs mt-2">
            {data.risk_distribution.map((d) => (
              <span key={d.name} className="flex items-center gap-1.5 text-[#8496A3]">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                {d.name}: <strong className="text-[#F4F8F7]">{d.value}</strong>
              </span>
            ))}
          </div>
        </div>

        {/* Historical Assessment Trends */}
        <div className="lg:col-span-8 glass-panel rounded-3xl p-6">
          <h2 className="font-display text-base font-bold mb-1">Historical Assessment Confidence Trend</h2>
          <p className="text-xs text-[#8496A3] mb-4">Recent synthetic model confidence &amp; risk trajectory</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.assessment_trends}>
                <defs>
                  <linearGradient id="dsAqua" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#54C6C2" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#54C6C2" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(155,231,229,0.08)" />
                <XAxis dataKey="component" stroke="#8496A3" fontSize={11} />
                <YAxis stroke="#8496A3" fontSize={11} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#071B2C', borderColor: '#167D83', borderRadius: 12, fontSize: 12 }}
                />
                <Area type="monotone" dataKey="confidence" stroke="#54C6C2" fill="url(#dsAqua)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Component Condition Chart */}
      <div className="glass-panel rounded-3xl p-6">
        <h2 className="font-display text-base font-bold mb-1">Component Condition &amp; Corrosion Indicators</h2>
        <p className="text-xs text-[#8496A3] mb-4">Simulated structural condition score (0-100) vs corrosion %</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.component_conditions}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(155,231,229,0.08)" />
              <XAxis dataKey="code" stroke="#8496A3" fontSize={11} />
              <YAxis stroke="#8496A3" fontSize={11} />
              <Tooltip
                contentStyle={{ backgroundColor: '#071B2C', borderColor: '#167D83', borderRadius: 12, fontSize: 12 }}
              />
              <Bar dataKey="condition_score" name="Condition Score" fill="#54C6C2" radius={[6, 6, 0, 0]} />
              <Bar dataKey="corrosion" name="Corrosion (%)" fill="#E7B65C" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Activity Panels */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Anomaly History */}
        <div className="glass-panel rounded-3xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#E58B79]" /> Anomaly History
            </h3>
            <Link to="/anomalies" className="text-xs text-[#54C6C2] hover:underline">View all</Link>
          </div>
          {data.recent_anomalies.length === 0 ? (
            <p className="text-xs text-[#8496A3]">No statistical anomalies detected.</p>
          ) : (
            data.recent_anomalies.map((a) => (
              <div key={a.id} className="p-3 rounded-xl bg-[#071B2C]/70 border border-[#E58B79]/20 text-xs">
                <div className="flex justify-between font-semibold text-[#F4F8F7] mb-1">
                  <span>{a.component_name}</span>
                  <span className="text-[#E58B79]">{a.severity}</span>
                </div>
                <p className="text-[#8496A3] line-clamp-2">{a.explanation}</p>
              </div>
            ))
          )}
        </div>

        {/* Maintenance Activity */}
        <div className="glass-panel rounded-3xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold flex items-center gap-2">
              <Wrench className="w-4 h-4 text-[#E7B65C]" /> Maintenance Activity
            </h3>
            <Link to="/maintenance" className="text-xs text-[#54C6C2] hover:underline">View all</Link>
          </div>
          {data.recent_maintenance.map((m) => (
            <div key={m.id} className="p-3 rounded-xl bg-[#071B2C]/70 border border-[#9BE7E5]/10 text-xs">
              <div className="flex justify-between font-semibold mb-1">
                <span className="text-[#F4F8F7] truncate">{m.component_name}</span>
                <span className="text-[#E7B65C]">{m.priority}</span>
              </div>
              <p className="text-[#8496A3] line-clamp-2">{m.recommendation_summary}</p>
            </div>
          ))}
        </div>

        {/* Recent Notifications */}
        <div className="glass-panel rounded-3xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#54C6C2]" /> Recent Notifications
            </h3>
            <Link to="/notifications" className="text-xs text-[#54C6C2] hover:underline">View all</Link>
          </div>
          {data.recent_notifications.map((n) => (
            <div key={n.id} className="p-3 rounded-xl bg-[#071B2C]/70 border border-[#9BE7E5]/10 text-xs">
              <div className="flex justify-between items-center mb-1">
                <span className="font-semibold text-[#9BE7E5] truncate">{n.title}</span>
                <RiskBadge risk={n.priority === 'High' ? 'High' : n.priority === 'Warning' ? 'Medium' : 'Low'} />
              </div>
              <p className="text-[#8496A3] line-clamp-2">{n.message}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
