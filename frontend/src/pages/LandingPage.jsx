import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  Box,
  Cpu,
  Database,
  FileText,
  Layers,
  Shield,
  Sliders,
  Sparkles,
  Wrench,
} from 'lucide-react';
import Submarine3D from '../components/Submarine3D';
import { DeepShieldLogo, FadeInSection } from '../components/MotionPrimitives';

const FEATURES = [
  { icon: Box, title: '3D Submarine Digital Twin', desc: 'Interactive Three.js & React Three Fiber hull with live risk color-coding and component inspection.' },
  { icon: Cpu, title: 'Multi-Model AI Prediction', desc: 'Random Forest, Logistic Regression, and XGBoost trained on synthetic structural assessment records.' },
  { icon: AlertTriangle, title: 'Leakage Anomaly Detection', desc: 'Unsupervised Isolation Forest flags unusual multi-sensor patterns distinct from confirmed physical leaks.' },
  { icon: Sliders, title: 'Simulation Center', desc: 'Run controlled depth, hydrostatic pressure, corrosion, and moisture scenarios with comparative analytics.' },
  { icon: Wrench, title: 'Maintenance Intelligence', desc: 'Automatically generates prioritized inspection recommendations grounded in historical records.' },
  { icon: FileText, title: 'Automated PDF Reports', desc: 'Export structured engineering-style academic reports with model metrics and disclaimers.' },
];

const TECH_STACK = [
  { group: 'Frontend & 3D', items: ['React.js', 'Tailwind CSS', 'Three.js & R3F', 'Drei', 'Framer Motion', 'Recharts'] },
  { group: 'Backend & APIs', items: ['Python', 'Django', 'Django REST Framework', 'JWT Auth', 'ReportLab PDF'] },
  { group: 'AI & Data', items: ['Scikit-learn', 'Random Forest', 'Isolation Forest', 'Logistic Regression', 'XGBoost', 'Pandas & NumPy'] },
  { group: 'Database', items: ['MySQL (Primary)', 'Django ORM', '10 Relational Tables', 'Validated Schemas'] },
];

export default function LandingPage() {
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 600], [0, 90]);

  return (
    <div className="min-h-screen bg-[#071B2C] text-[#F4F8F7] overflow-x-hidden">
      {/* Top Navbar */}
      <header className="fixed top-0 inset-x-0 z-50 h-16 px-4 sm:px-8 flex items-center justify-between bg-[#071B2C]/75 backdrop-blur-xl border-b border-[#9BE7E5]/10">
        <Link to="/">
          <DeepShieldLogo />
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm text-[#8496A3]">
          <a href="#about" className="hover:text-[#9BE7E5] transition">About</a>
          <a href="#problem" className="hover:text-[#9BE7E5] transition">Problem</a>
          <a href="#digital-twin" className="hover:text-[#9BE7E5] transition">Digital Twin</a>
          <a href="#ai" className="hover:text-[#9BE7E5] transition">AI Engine</a>
          <a href="#features" className="hover:text-[#9BE7E5] transition">Features</a>
          <a href="#stack" className="hover:text-[#9BE7E5] transition">Tech Stack</a>
        </nav>
        <div className="flex items-center gap-3">
          <Link to="/login" className="px-4 py-2 text-sm font-medium text-[#9BE7E5] hover:text-white transition">
            Sign In
          </Link>
          <Link
            to="/dashboard"
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-[#167D83] to-[#54C6C2] text-[#071B2C] shadow-lg shadow-[#54C6C2]/20 hover:opacity-95 transition"
          >
            Launch Platform
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center pt-16 overflow-hidden ocean-gradient-bg">
        {/* Live 3D Submarine Background */}
        <motion.div style={{ y: heroY }} className="absolute inset-0 z-0 opacity-90">
          <Submarine3D interactive={false} autoRotate={true} />
        </motion.div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#123B56]/70 border border-[#54C6C2]/35 text-xs font-medium text-[#9BE7E5] backdrop-blur-md"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#54C6C2]" />
              <span>MCA Final-Year Research Prototype • Academic Simulation</span>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08 }}
              className="font-mono text-sm tracking-[0.28em] uppercase text-[#54C6C2]"
            >
              DEEPSHIELD
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.14 }}
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight text-[#F4F8F7]"
            >
              Intelligent Protection Beneath the Ocean
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.22 }}
              className="text-base sm:text-lg text-[#9BE7E5]/85 max-w-2xl leading-relaxed"
            >
              AI-powered structural risk intelligence and digital twin simulation for underwater research.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.3 }}
              className="flex flex-wrap gap-4 pt-2"
            >
              <Link
                to="/digital-twin"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-[#071B2C] bg-gradient-to-r from-[#54C6C2] to-[#9BE7E5] shadow-xl shadow-[#54C6C2]/25 hover:scale-[1.02] transition"
              >
                Explore Digital Twin
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#ai"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-[#F4F8F7] glass-panel hover:border-[#54C6C2]/50 transition"
              >
                Discover AI Technology
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 1. About DeepShield */}
      <section id="about" className="py-20 px-4 sm:px-8 max-w-7xl mx-auto">
        <FadeInSection className="glass-panel rounded-3xl p-8 sm:p-12">
          <p className="text-xs font-mono uppercase tracking-widest text-[#54C6C2] mb-2">01 / About DeepShield</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
            Bridging Underwater Digital Twins with Predictive AI
          </h2>
          <p className="text-[#8496A3] leading-relaxed max-w-4xl">
            DEEPSHIELD is an academic decision-support and simulation platform designed to study how synthetic structural
            assessment records, hydrostatic pressure indicators, and machine learning models can work together. By
            coupling an interactive 3D submarine model with Scikit-learn &amp; XGBoost pipelines, researchers can visualize
            risk classifications, statistical anomalies, and maintenance recommendations in real time.
          </p>
        </FadeInSection>
      </section>

      {/* 2 & 3. Real-World Problem & Proposed Solution */}
      <section id="problem" className="py-12 px-4 sm:px-8 max-w-7xl mx-auto grid md:grid-cols-2 gap-8">
        <FadeInSection className="glass-panel rounded-3xl p-8 border-l-4 border-l-[#E58B79]">
          <p className="text-xs font-mono uppercase tracking-widest text-[#E58B79] mb-2">02 / Real-World Problem</p>
          <h3 className="font-display text-2xl font-bold mb-3">Hydrostatic Pressure &amp; Structural Degradation</h3>
          <p className="text-sm text-[#8496A3] leading-relaxed">
            Submarines operate in extreme deep-water environments where external water pressure increases steadily with
            depth. Structural corrosion, material fatigue, seal wear, and abnormal sensor patterns can elevate
            structural risk and water ingress hazards if left undetected across fragmented inspection logs.
          </p>
        </FadeInSection>

        <FadeInSection delay={0.1} className="glass-panel rounded-3xl p-8 border-l-4 border-l-[#54C6C2]">
          <p className="text-xs font-mono uppercase tracking-widest text-[#54C6C2] mb-2">03 / Proposed Solution</p>
          <h3 className="font-display text-2xl font-bold mb-3">Unified AI Risk &amp; Digital Twin Platform</h3>
          <p className="text-sm text-[#8496A3] leading-relaxed">
            DeepShield creates a virtual submarine twin, analyzes simulated structural assessment records, identifies
            unusual multi-sensor patterns via Isolation Forest, classifies risk categories with Random Forest, and
            automatically generates prioritized maintenance inspection recommendations and PDF reports.
          </p>
        </FadeInSection>
      </section>

      {/* 4. Digital Twin Technology */}
      <section id="digital-twin" className="py-16 px-4 sm:px-8 max-w-7xl mx-auto">
        <FadeInSection className="glass-panel rounded-3xl p-8 sm:p-12 grid lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-4">
            <p className="text-xs font-mono uppercase tracking-widest text-[#54C6C2]">04 / Digital Twin Technology</p>
            <h2 className="font-display text-3xl font-bold">Synchronized 3D Structural Visualization</h2>
            <p className="text-sm text-[#8496A3] leading-relaxed">
              Built with Three.js and React Three Fiber, the 3D submarine features selectable bow, mid-hull, stern,
              conning tower, ballast tank, sonar dome, viewport seal, and propulsion components. Every AI assessment
              saved to the database immediately updates the corresponding 3D section&apos;s risk state.
            </p>
            <div className="flex flex-wrap gap-3 pt-2 text-xs">
              <span className="px-3 py-1.5 rounded-full bg-[#54C6C2]/15 text-[#9BE7E5] border border-[#54C6C2]/30">Aqua: Low Risk</span>
              <span className="px-3 py-1.5 rounded-full bg-[#E7B65C]/15 text-[#E7B65C] border border-[#E7B65C]/30">Amber: Medium Risk</span>
              <span className="px-3 py-1.5 rounded-full bg-[#E58B79]/15 text-[#E58B79] border border-[#E58B79]/30">Coral: High Risk</span>
            </div>
          </div>
          <div className="h-72 sm:h-80 rounded-2xl overflow-hidden bg-[#071B2C]/70 border border-[#9BE7E5]/15">
            <Submarine3D interactive={true} autoRotate={false} />
          </div>
        </FadeInSection>
      </section>

      {/* 5. AI Intelligence */}
      <section id="ai" className="py-14 px-4 sm:px-8 max-w-7xl mx-auto">
        <FadeInSection className="text-center max-w-3xl mx-auto mb-10">
          <p className="text-xs font-mono uppercase tracking-widest text-[#54C6C2] mb-2">05 / AI Intelligence</p>
          <h2 className="font-display text-3xl font-bold mb-3">Four-Model Machine Learning Architecture</h2>
          <p className="text-sm text-[#8496A3]">
            Trained on a synthetic academic dataset with strict train/test separation to prevent data leakage.
          </p>
        </FadeInSection>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { name: 'Random Forest', role: 'Primary Classifier', desc: 'Predicts Low, Medium, or High educational risk categories and extracts feature importances.' },
            { name: 'Isolation Forest', role: 'Anomaly Detector', desc: 'Unsupervised detection of unusual multi-sensor combinations for simulated leakage analysis.' },
            { name: 'Logistic Regression', role: 'Baseline Model', desc: 'Provides an interpretable linear baseline for comparative evaluation.' },
            { name: 'XGBoost', role: 'Gradient Boosting', desc: 'Additional ensemble benchmark displayed alongside Random Forest probabilities.' },
          ].map((m, i) => (
            <FadeInSection key={m.name} delay={i * 0.07} className="glass-panel glass-panel-hover rounded-2xl p-6">
              <span className="text-[11px] font-mono text-[#54C6C2] uppercase">{m.role}</span>
              <h3 className="font-display text-lg font-bold mt-1 mb-2">{m.name}</h3>
              <p className="text-xs text-[#8496A3] leading-relaxed">{m.desc}</p>
            </FadeInSection>
          ))}
        </div>
      </section>

      {/* 6. Key Features */}
      <section id="features" className="py-14 px-4 sm:px-8 max-w-7xl mx-auto">
        <FadeInSection className="mb-10">
          <p className="text-xs font-mono uppercase tracking-widest text-[#54C6C2] mb-2">06 / Key Features</p>
          <h2 className="font-display text-3xl font-bold">End-to-End Engineering Research Capabilities</h2>
        </FadeInSection>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc }, i) => (
            <FadeInSection key={title} delay={i * 0.05} className="glass-panel glass-panel-hover rounded-2xl p-6">
              <div className="w-10 h-10 rounded-xl bg-[#167D83]/30 border border-[#54C6C2]/30 flex items-center justify-center text-[#9BE7E5] mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-semibold mb-2">{title}</h3>
              <p className="text-xs text-[#8496A3] leading-relaxed">{desc}</p>
            </FadeInSection>
          ))}
        </div>
      </section>

      {/* 7. Technology Stack */}
      <section id="stack" className="py-14 px-4 sm:px-8 max-w-7xl mx-auto">
        <FadeInSection className="mb-8">
          <p className="text-xs font-mono uppercase tracking-widest text-[#54C6C2] mb-2">07 / Technology Stack</p>
          <h2 className="font-display text-3xl font-bold">Full-Stack Architecture</h2>
        </FadeInSection>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TECH_STACK.map((t) => (
            <FadeInSection key={t.group} className="glass-panel rounded-2xl p-6">
              <h3 className="font-display text-base font-bold text-[#9BE7E5] mb-3">{t.group}</h3>
              <ul className="space-y-2 text-xs text-[#8496A3]">
                {t.items.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#54C6C2]" />
                    {item}
                  </li>
                ))}
              </ul>
            </FadeInSection>
          ))}
        </div>
      </section>

      {/* 8. Project Overview & Disclaimer */}
      <section className="py-16 px-4 sm:px-8 max-w-7xl mx-auto">
        <FadeInSection className="glass-panel rounded-3xl p-8 border border-[#E7B65C]/25">
          <div className="flex items-start gap-4">
            <Shield className="w-7 h-7 text-[#E7B65C] shrink-0 mt-1" />
            <div>
              <p className="text-xs font-mono uppercase tracking-widest text-[#E7B65C] mb-1">08 / Project Overview &amp; Academic Scope</p>
              <h3 className="font-display text-xl font-bold mb-2">Academic Simulation &amp; Decision-Support Prototype</h3>
              <p className="text-xs sm:text-sm text-[#8496A3] leading-relaxed">
                DEEPSHIELD is an MCA final-year academic project built for educational demonstration of full-stack
                engineering, 3D digital twins, and machine learning workflows. It is NOT a certified submarine safety
                system, does not define real hull thickness or safe operating depth thresholds, and software predictions
                cannot prevent real submarine implosion or certify a vessel as safe.
              </p>
            </div>
          </div>
        </FadeInSection>
      </section>

      <footer className="border-t border-[#9BE7E5]/10 py-8 px-4 sm:px-8 text-center text-xs text-[#8496A3]">
        DEEPSHIELD — AI-Based Submarine Pressure Risk Prediction &amp; Structural Failure Early Warning System (MCA Project)
      </footer>
    </div>
  );
}
