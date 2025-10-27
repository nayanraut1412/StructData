import React, { useState, useEffect } from "react";
import BeamSelector from "./components/BeamSelector";
import LoadEditor from "./components/LoadEditor";
import DiagramPanel from "./components/DiagramPanel";
import ResultsPanel from "./components/ResultsPanel";
import { computeBeam } from "./lib/solver";

export default function App() {
  // light-only app: removed theme state and dark-mode effects

  const [beamType, setBeamType] = useState("simply-supported");
  const [length, setLength] = useState(6);
  const [loads, setLoads] = useState([]);
  const [sampling, setSampling] = useState(401);
  const [result, setResult] = useState(null);

  // recompute on changes
  useEffect(() => {
    try {
      const res = computeBeam({ beamType, length: Number(length), loads, sampling: Number(sampling) });
      setResult(res);
    } catch (e) {
      console.error(e);
    }
  }, [beamType, length, loads, sampling]);

  return (
    <div className="min-h-screen p-4 bg-gray-50 text-gray-900">
      <header className="max-w-7xl mx-auto flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">StructData — Beam Analyzer</h1>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <BeamSelector beamType={beamType} setBeamType={setBeamType} length={length} setLength={setLength} />
          <LoadEditor loads={loads} setLoads={setLoads} length={length} />
          <div className="p-4 bg-white rounded-md shadow">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">Sampling points</div>
                <div className="text-xs text-gray-500">Higher = more accurate for UVL/complex loads</div>
              </div>
              <div className="text-sm">{sampling}</div>
            </div>
            <input type="range" min="51" max="1201" step="10" value={sampling} onChange={(e) => setSampling(Number(e.target.value))} className="w-full mt-3" />
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <DiagramPanel result={result} />
          <ResultsPanel result={result} positions={[1, 2]} />
        </div>
      </main>

      <footer className="max-w-7xl mx-auto mt-8 text-sm text-gray-500">
        Sign convention: Shear positive = upward on left; Moment positive = sagging (concave up). Based on standard textbook/Testbook formulas.
      </footer>
    </div>
  );
}
