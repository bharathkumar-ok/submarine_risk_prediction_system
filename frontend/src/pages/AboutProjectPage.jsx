import React from 'react';
import { Shield } from 'lucide-react';

export default function AboutProjectPage() {
  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">About DEEPSHIELD</h1>
        <p className="text-xs sm:text-sm text-[#8496A3]">
          MCA Final-Year Academic Project — AI-Based Submarine Pressure Risk Prediction &amp; Structural Failure Early Warning System
        </p>
      </div>

      <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4 text-sm text-[#8496A3] leading-relaxed">
        <h2 className="font-display text-lg font-bold text-[#F4F8F7]">Project Architecture &amp; Scope</h2>
        <p>
          DEEPSHIELD integrates a React + Three.js 3D Digital Twin frontend with a Django REST Framework backend and a
          Scikit-learn / XGBoost machine learning engine. It demonstrates how synthetic structural assessment records,
          hydrostatic pressure simulations, and unsupervised anomaly detection can drive automated maintenance
          intelligence and PDF reporting.
        </p>
        <div className="p-4 rounded-2xl bg-[#E7B65C]/10 border border-[#E7B65C]/30 text-xs text-[#E7B65C] flex items-start gap-3">
          <Shield className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <strong>Academic Simulation Disclaimer:</strong> This platform is an educational prototype trained on
            synthetic data. It does not invent or certify real submarine structural failure thresholds, hull thickness
            specifications, or safe operating depths, and software predictions cannot prevent real submarine implosion.
          </div>
        </div>
      </div>
    </div>
  );
}
