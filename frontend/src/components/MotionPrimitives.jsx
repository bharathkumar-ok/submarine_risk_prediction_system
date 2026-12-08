import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export function DeepShieldLogo({ size = 34, showText = true }) {
  const shouldReduce = useReducedMotion();
  return (
    <div className="flex items-center gap-2.5 select-none">
      <motion.div
        className="relative flex items-center justify-center rounded-xl bg-gradient-to-br from-[#167D83] to-[#123B56] border border-[#9BE7E5]/30 shadow-lg shadow-[#54C6C2]/15"
        style={{ width: size, height: size }}
        animate={shouldReduce ? {} : { boxShadow: ['0 0 12px rgba(84,198,194,0.18)', '0 0 22px rgba(84,198,194,0.38)', '0 0 12px rgba(84,198,194,0.18)'] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#9BE7E5]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M12 2L4 5.5v6.2c0 5.1 3.4 9.5 8 10.8 4.6-1.3 8-5.7 8-10.8V5.5L12 2z" />
          <ellipse cx="12" cy="12" rx="4.5" ry="2.2" className="stroke-[#54C6C2]" />
          <circle cx="12" cy="12" r="0.9" fill="#9BE7E5" />
        </svg>
      </motion.div>
      {showText && (
        <div className="leading-tight">
          <span className="font-display font-bold tracking-wider text-base text-[#F4F8F7]">
            DEEP<span className="text-[#54C6C2]">SHIELD</span>
          </span>
          <p className="text-[10px] uppercase tracking-widest text-[#8496A3]">Digital Twin AI</p>
        </div>
      )}
    </div>
  );
}

export function AnimatedCounter({ value, suffix = '', decimals = 0 }) {
  const [display, setDisplay] = useState(0);
  const shouldReduce = useReducedMotion();

  useEffect(() => {
    const target = Number(value) || 0;
    if (shouldReduce) {
      setDisplay(target);
      return;
    }
    let start = 0;
    const duration = 700;
    const startTime = performance.now();
    let frameId;

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(start + (target - start) * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value, shouldReduce]);

  return (
    <span>
      {display.toFixed(decimals)}
      {suffix}
    </span>
  );
}

export function FadeInSection({ children, className = '', delay = 0 }) {
  const shouldReduce = useReducedMotion();
  return (
    <motion.div
      initial={shouldReduce ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function RiskBadge({ risk }) {
  const styles = {
    Low: 'bg-[#54C6C2]/15 text-[#9BE7E5] border-[#54C6C2]/40',
    Medium: 'bg-[#E7B65C]/15 text-[#E7B65C] border-[#E7B65C]/40',
    High: 'bg-[#E58B79]/15 text-[#E58B79] border-[#E58B79]/40',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[risk] || styles.Low}`}>
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          risk === 'High' ? 'bg-[#E58B79]' : risk === 'Medium' ? 'bg-[#E7B65C]' : 'bg-[#54C6C2]'
        }`}
      />
      {risk} Risk
    </span>
  );
}
