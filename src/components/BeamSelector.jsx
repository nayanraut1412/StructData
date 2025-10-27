import React from "react";

const BEAM_INFO = {
  "simply-supported": "A beam supported at both ends with no moment restraint — common basic case.",
  cantilever: "A beam fixed at one end and free at the other — reacts with bending moment at the fixed end.",
  fixed: "A fixed beam has both ends restrained against rotation (built into supports).",
  continuous: "A continuous beam has more than two supports (multiple spans).",
  overhanging: "An overhanging beam extends beyond one or both supports.",
  "propped-cantilever": "A propped cantilever is supported at the free end with an additional support (statically indeterminate).",
};

export default function BeamSelector({ beamType, setBeamType, length, setLength }) {
  const options = [
    { key: "simply-supported", label: "Simply Supported" },
    { key: "cantilever", label: "Cantilever" },
    { key: "fixed", label: "Fixed" },
    { key: "continuous", label: "Continuous" },
    { key: "overhanging", label: "Overhanging" },
    { key: "propped-cantilever", label: "Propped Cantilever" },
  ];

  return (
    <div className="p-4 bg-white rounded-md shadow">
      <h2 className="text-lg font-medium mb-2">Beam Type</h2>
      <div className="flex flex-wrap gap-2 mb-3">
        {options.map((opt) => (
          <button
            key={opt.key}
            onClick={() => setBeamType(opt.key)}
            className={`px-3 py-1 rounded ${beamType === opt.key ? "bg-blue-600 text-white" : "bg-gray-100"}`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="text-sm text-gray-700 mb-3">
        <strong>Selected:</strong> {options.find(o => o.key === beamType)?.label || "—"}
        <div className="mt-2 text-xs text-gray-600">{BEAM_INFO[beamType]}</div>
      </div>

      <label className="text-sm">Length (m)</label>
      <input
        type="number"
        min="0.1"
        step="0.1"
        value={length}
        onChange={(e) => setLength(Number(e.target.value))}
        className="w-full p-2 mt-1 border rounded bg-gray-50 dark:bg-gray-200"
      />
    </div>
  );
}
