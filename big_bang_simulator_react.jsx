import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const PHASES = [
  { id: "planck", name: "Planck Epoch", start: 0, end: 1e-43, short: "< 10⁻⁴³ s", desc: "Quantum gravity dominates. Conventional physics breaks down.", color: "from-purple-700 to-pink-500" },
  { id: "gut", name: "Grand Unification", start: 1e-43, end: 1e-36, short: "10⁻⁴³ – 10⁻³⁶ s", desc: "Forces (except gravity) might unify; precursors to inflation.", color: "from-indigo-700 to-blue-500" },
  { id: "inflation", name: "Inflationary Epoch", start: 1e-36, end: 1e-32, short: "10⁻³⁶ – 10⁻³² s", desc: "Exponential expansion increases the universe's scale by huge factors.", color: "from-yellow-400 to-red-400" },
  { id: "electroweak", name: "Electroweak Epoch", start: 1e-32, end: 1e-12, short: "10⁻³² – 10⁻¹² s", desc: "Electromagnetic and weak forces distinct; particles acquire mass.", color: "from-green-400 to-emerald-600" },
  { id: "quark", name: "Quark Epoch", start: 1e-12, end: 1e-6, short: "10⁻¹² – 10⁻⁶ s", desc: "Quarks, gluons, and leptons form a hot, dense plasma.", color: "from-cyan-500 to-sky-700" },
  { id: "hadron", name: "Hadron Epoch", start: 1e-6, end: 1, short: "10⁻⁶ – 1 s", desc: "Quarks bind into protons and neutrons (hadrons).", color: "from-rose-400 to-red-600" },
  { id: "lepton", name: "Lepton Epoch", start: 1, end: 100, short: "1 – 10² s", desc: "Leptons dominate; neutrinos decouple later.", color: "from-violet-400 to-indigo-600" },
  { id: "nucleosynthesis", name: "Big Bang Nucleosynthesis", start: 180, end: 1200, short: "~3 – 20 minutes", desc: "Light nuclei (D, He, small Li) form — sets primordial abundances.", color: "from-orange-300 to-yellow-500" },
  { id: "photon", name: "Photon (Radiation) Era", start: 1200, end: 1.2e13, short: "20 min – 3.8e5 years", desc: "Universe dominated by radiation; photons scatter off electrons.", color: "from-slate-400 to-slate-700" },
  { id: "recombination", name: "Recombination / CMB", start: 1.2e13, end: 1.2e13, short: "~3.8e5 years", desc: "Electrons combine with nuclei; universe becomes transparent — CMB released.", color: "from-blue-300 to-blue-700" },
  { id: "darkages", name: "Dark Ages & Structure Formation", start: 1.2e13, end: 4.7e15, short: "3.8e5 – 1.5e8 years", desc: "No luminous sources at first; first stars and galaxies slowly form.", color: "from-gray-500 to-black" },
  { id: "reionization", name: "Reionization", start: 4.7e15, end: 3.15e16, short: "~1.5e8 – 1e9 years", desc: "First stars/galaxies reionize hydrogen; universe lights up.", color: "from-fuchsia-400 to-pink-700" },
  { id: "modern", name: "Modern Universe", start: 3.15e16, end: 4.35e17, short: "1e9 – 1.38e10 years", desc: "Formation of large-scale structure, galaxies, planets; present day.", color: "from-green-700 to-blue-900" }
];

const MIN_EXP = -43;
const MAX_EXP = Math.log10(4.35e17);

function lerp(a, b, t) { return a + (b - a) * t; }
function formatTime(seconds) {
  if (seconds === 0) return "0 s";
  const abs = Math.abs(seconds);
  if (abs < 1e-6) return `${seconds.toExponential(2)} s`;
  if (abs < 1) return `${seconds.toFixed(6)} s`;
  if (abs < 60) return `${seconds.toFixed(3)} s`;
  if (abs < 3600) return `${(seconds / 60).toFixed(3)} min`;
  if (abs < 86400) return `${(seconds / 3600).toFixed(3)} hr`;
  const years = seconds / (365.25 * 24 * 3600);
  if (years < 1) return `${years.toExponential(3)} years`;
  if (years < 1e3) return `${years.toFixed(3)} years`;
  if (years < 1e6) return `${(years / 1e3).toFixed(3)} ky`;
  if (years < 1e9) return `${(years / 1e6).toFixed(3)} My`;
  return `${(years / 1e9).toFixed(3)} Gy`;
}

export default function BigBangSimulator() {
  const [slider, setSlider] = useState(0.33);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const rafRef = useRef(null);

  useEffect(() => {
    if (!isPlaying) { if (rafRef.current) cancelAnimationFrame(rafRef.current); return; }
    let last = performance.now();
    const step = (t) => {
      const now = performance.now();
      const dt = (now - last) / 1000;
      last = now;
      setSlider((s) => Math.min(1, s + dt * 0.02 * speed));
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isPlaying, speed]);

  const exponent = lerp(MIN_EXP, MAX_EXP, slider);
  const timeSec = Math.pow(10, exponent);
  const active = PHASES.find((p) => timeSec >= p.start && timeSec <= p.end) || PHASES[PHASES.length - 1];

  return (
    <div className="p-6 min-h-screen bg-gradient-to-b from-black via-slate-900 to-slate-800 text-white">
      <div className="max-w-5xl mx-auto">
        <header className="mb-6">
          <motion.h1 className="text-4xl font-bold" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>Big Bang Simulator</motion.h1>
          <p className="text-sm opacity-80">Drag the slider, click phases, or play through time.</p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div className="md:col-span-2 bg-white/5 rounded-2xl p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex justify-between mb-3">
              <div>
                <h2 className="text-xl font-semibold">Time: <span className="font-mono">{formatTime(timeSec)}</span></h2>
                <div className="text-sm opacity-80">Exponent: 10^{exponent.toFixed(2)}</div>
              </div>
              <div className="text-right">
                <div className="text-sm opacity-80">Active phase</div>
                <motion.div className="font-semibold" key={active.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{active.name}</motion.div>
                <div className="text-xs opacity-70">{active.short}</div>
              </div>
            </div>

            <div className="h-32 rounded-xl bg-slate-900 p-2 flex items-center">
              <div className="relative w-full h-full bg-slate-800/40 rounded-lg overflow-hidden">
                {PHASES.map((p) => {
                  const startExp = p.start <= 0 ? MIN_EXP : Math.log10(p.start);
                  const endExp = p.end <= 0 ? MIN_EXP : Math.log10(p.end);
                  const left = ((startExp - MIN_EXP) / (MAX_EXP - MIN_EXP)) * 100;
                  const right = ((endExp - MIN_EXP) / (MAX_EXP - MIN_EXP)) * 100;
                  const width = Math.max(0.5, right - left);
                  return (
                    <motion.div
                      key={p.id}
                      onClick={() => {
                        const targetExp = (startExp + endExp) / 2;
                        const t = (targetExp - MIN_EXP) / (MAX_EXP - MIN_EXP);
                        setSlider(Math.max(0, Math.min(1, t)));
                      }}
                      className={`absolute top-2 bottom-2 rounded-md cursor-pointer bg-gradient-to-r ${p.color}`}
                      style={{ left: `${left}%`, width: `${width}%`, opacity: active.id === p.id ? 1 : 0.4 }}
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.2 }}
                    />
                  );
                })}

                <motion.div className="absolute top-0 bottom-0 flex items-center" style={{ left: `${slider * 100}%`, transform: 'translateX(-50%)' }} layout>
                  <div className="w-4 h-4 rounded-full bg-white shadow-lg border-2 border-black" />
                </motion.div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-4">
              <button className="px-3 py-1 bg-white/10 rounded" onClick={() => setIsPlaying(!isPlaying)}>{isPlaying ? "Pause" : "Play"}</button>
              <label className="text-sm opacity-80">Speed</label>
              <input type="range" min={0.2} max={8} step={0.1} value={speed} onChange={(e) => setSpeed(parseFloat(e.target.value))} />
              <div className="flex-1">
                <input type="range" min={0} max={1} step={0.0005} value={slider} onChange={(e) => setSlider(parseFloat(e.target.value))} className="w-full" />
              </div>
              <button className="px-3 py-1 bg-white/10 rounded" onClick={() => setSlider(0)}>Reset</button>
              <button className="px-3 py-1 bg-white/10 rounded" onClick={() => setSlider(1)}>Now</button>
            </div>

            <motion.div className="mt-5 bg-white/3 rounded-xl p-4" key={active.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h3 className="font-semibold text-lg">{active.name}</h3>
              <div className="text-sm opacity-80 mb-2">Approx timeframe: {active.short}</div>
              <p className="text-sm">{active.desc}</p>
            </motion.div>
          </motion.div>

          <aside className="bg-white/5 rounded-2xl p-4 overflow-auto max-h-[80vh]">
            <h3 className="text-lg font-semibold mb-3">Phases</h3>
            {PHASES.map((p) => (
              <motion.div key={p.id} onClick={() => {
                const startExp = p.start <= 0 ? MIN_EXP : Math.log10(p.start);
                const endExp = p.end <= 0 ? MIN_EXP : Math.log10(p.end);
                const targetExp = (startExp + endExp) / 2;
                const t = (targetExp - MIN_EXP) / (MAX_EXP - MIN_EXP);
                setSlider(Math.max(0, Math.min(1, t)));
              }} className={`p-3 mb-2 rounded-lg cursor-pointer border border-white/5 ${active.id === p.id ? 'bg-white/10' : ''}`} whileHover={{ scale: 1.02 }}>
                <div className="flex justify-between">
                  <div>
                    <div className="font-medium">{p.name}</div>
                    <div className="text-xs opacity-70">{p.short}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </aside>
        </section>
      </div>
    </div>
  );
}
