import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { componentAPI, submarineAPI } from '../api/client';
import { RiskBadge } from '../components/MotionPrimitives';

export default function ComponentsPage() {
  const [components, setComponents] = useState([]);
  const [submarines, setSubmarines] = useState([]);
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');
  const [sortBy, setSortBy] = useState('code');
  const [showModal, setShowModal] = useState(false);
  const [newComp, setNewComp] = useState({
    component_code: '',
    submarine: '',
    name: '',
    category: 'Pressure Hull',
    material_category: 'HY-80 Steel',
    section_key: 'mid_hull',
    condition_score: 85,
    corrosion_indicator: 0.15,
  });

  const loadAll = async () => {
    const [cRes, sRes] = await Promise.all([componentAPI.list(), submarineAPI.list()]);
    setComponents(cRes.data || []);
    setSubmarines(sRes.data || []);
    if (sRes.data?.length && !newComp.submarine) {
      setNewComp((prev) => ({ ...prev, submarine: sRes.data[0].id }));
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const filtered = useMemo(() => {
    return components
      .filter((c) => (riskFilter === 'All' ? true : c.current_risk_category === riskFilter))
      .filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.component_code.toLowerCase().includes(search.toLowerCase())
      )
      .sort((a, b) => {
        if (sortBy === 'condition') return a.condition_score - b.condition_score;
        if (sortBy === 'corrosion') return b.corrosion_indicator - a.corrosion_indicator;
        return a.component_code.localeCompare(b.component_code);
      });
  }, [components, search, riskFilter, sortBy]);

  const handleCreate = async (e) => {
    e.preventDefault();
    await componentAPI.create(newComp);
    setShowModal(false);
    setNewComp({ ...newComp, component_code: '', name: '' });
    loadAll();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Component Management</h1>
          <p className="text-xs sm:text-sm text-[#8496A3]">
            Search, filter, sort, and manage simulated submarine component records.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#167D83] to-[#54C6C2] text-[#071B2C]"
        >
          <Plus className="w-4 h-4" /> Add Component
        </button>
      </div>

      {/* Filters */}
      <div className="glass-panel rounded-2xl p-4 flex flex-wrap gap-3 items-center justify-between">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#8496A3] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by ID or component name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#071B2C]/80 border border-[#9BE7E5]/15 text-xs"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {['All', 'Low', 'Medium', 'High'].map((r) => (
            <button
              key={r}
              onClick={() => setRiskFilter(r)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border ${
                riskFilter === r
                  ? 'bg-[#54C6C2]/20 text-[#9BE7E5] border-[#54C6C2]'
                  : 'bg-[#071B2C]/60 text-[#8496A3] border-[#9BE7E5]/10'
              }`}
            >
              {r}
            </button>
          ))}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-[#071B2C]/80 border border-[#9BE7E5]/15 text-xs text-[#9BE7E5]"
          >
            <option value="code">Sort: Component ID</option>
            <option value="condition">Sort: Lowest Condition</option>
            <option value="corrosion">Sort: Highest Corrosion</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="glass-panel rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0B2338]/90 text-[#9BE7E5] border-b border-[#9BE7E5]/10">
              <tr>
                <th className="p-4">Component ID</th>
                <th className="p-4">Name</th>
                <th className="p-4">Category</th>
                <th className="p-4">Material</th>
                <th className="p-4">Condition</th>
                <th className="p-4">Corrosion</th>
                <th className="p-4">Prev Inspection</th>
                <th className="p-4">Current Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#9BE7E5]/10">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[#123B56]/30 transition">
                  <td className="p-4 font-mono text-[#54C6C2]">{c.component_code}</td>
                  <td className="p-4 font-semibold text-[#F4F8F7]">{c.name}</td>
                  <td className="p-4 text-[#8496A3]">{c.category}</td>
                  <td className="p-4 text-[#8496A3]">{c.material_category}</td>
                  <td className="p-4 font-mono">{c.condition_score.toFixed(1)}</td>
                  <td className="p-4 font-mono">{c.corrosion_indicator.toFixed(2)}</td>
                  <td className="p-4 text-[#8496A3]">{c.previous_inspection_date || 'N/A'}</td>
                  <td className="p-4"><RiskBadge risk={c.current_risk_category} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Component Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="w-full max-w-md glass-panel rounded-3xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">Register Simulated Component</h2>
            <input
              required
              placeholder="Component Code (e.g. CMP-AUX-09)"
              value={newComp.component_code}
              onChange={(e) => setNewComp({ ...newComp, component_code: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#071B2C] border border-[#9BE7E5]/15 text-xs"
            />
            <input
              required
              placeholder="Component Name"
              value={newComp.name}
              onChange={(e) => setNewComp({ ...newComp, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#071B2C] border border-[#9BE7E5]/15 text-xs"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={newComp.category}
                onChange={(e) => setNewComp({ ...newComp, category: e.target.value })}
                className="px-3 py-2 rounded-xl bg-[#071B2C] border border-[#9BE7E5]/15 text-xs"
              >
                {['Pressure Hull', 'Ballast Tank', 'Conning Tower', 'Propulsion Shaft', 'Viewport Seal', 'Bulkhead', 'Sonar Dome'].map((cat) => (
                  <option key={cat}>{cat}</option>
                ))}
              </select>
              <select
                value={newComp.material_category}
                onChange={(e) => setNewComp({ ...newComp, material_category: e.target.value })}
                className="px-3 py-2 rounded-xl bg-[#071B2C] border border-[#9BE7E5]/15 text-xs"
              >
                {['HY-80 Steel', 'HY-100 Steel', 'Titanium Alloy', 'Composite Glass-Reinforced', 'Nickel-Aluminum Bronze'].map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-xl text-xs text-[#8496A3]">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#54C6C2] text-[#071B2C]">
                Save Component
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
