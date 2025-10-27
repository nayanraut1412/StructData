import React from "react";
import Plot from "react-plotly.js";

export default function DiagramPanel({ result }) {
  if (!result) return (
    <div className="p-4 bg-white dark:bg-gray-200 rounded-md shadow">
      <div className="text-sm text-gray-500">Diagrams will appear here</div>
    </div>
  );

  const { x, V, M } = result;

  const shearTrace = {
    x,
    y: V,
    mode: "lines",
    name: "Shear (kN)",
    line: { width: 2 }
  };

  const momentTrace = {
    x,
    y: M,
    mode: "lines",
    name: "Moment (kN·m)",
    line: { width: 2 }
  };

  return (
    <div className="p-4 bg-white dark:bg-gray-200 rounded-md shadow">
      <h2 className="text-lg font-medium mb-2">Diagrams</h2>

      <div className="mb-4">
        <Plot
          data={[shearTrace]}
          layout={{ title: "Shear Force Diagram (kN)", margin: { t: 30 }, xaxis: { title: 'x (m)' }, yaxis: { title: 'V (kN)' } }}
          style={{ width: "100%", height: 320 }}
          config={{ responsive: true }}
        />
      </div>

      <div>
        <Plot
          data={[momentTrace]}
          layout={{ title: "Bending Moment Diagram (kN·m)", margin: { t: 30 }, xaxis: { title: 'x (m)' }, yaxis: { title: 'M (kN·m)' } }}
          style={{ width: "100%", height: 360 }}
          config={{ responsive: true }}
        />
      </div>
    </div>
  );
}
