import React from "react";

export default function ResultsPanel({ result, positions = [1, 2] }) {
  if (!result) return null;
  const { reactions, Vmax, Vmin, Mmax, Mmin, x, V, M } = result;

  const interp = (xs, ys, pos) => {
    if (!xs || xs.length === 0) return null;
    let i = xs.findIndex(xx => xx >= pos);
    if (i === -1) i = xs.length - 1;
    if (i === 0) return ys[0];
    const x1 = xs[i - 1], x2 = xs[i], y1 = ys[i - 1], y2 = ys[i];
    const t = (pos - x1) / (x2 - x1);
    return y1 + t * (y2 - y1);
  };

  return (
    <div className="p-4 bg-white dark:bg-gray-200 rounded-md shadow">
      <h2 className="text-lg font-medium mb-2">Results</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="p-3 bg-gray-50 dark:bg-gray-200 rounded">
          <div className="text-sm font-semibold">Support Reactions</div>
          {reactions.map((r, i) => (
            <div key={i} className="flex justify-between mt-2">
              <div>R{ i + 1 }</div>
              <div>{Number(r).toFixed(3)} kN{ i === 1 && " (moment for cantilever end if present)" }</div>
            </div>
          ))}
        </div>

        <div className="p-3 bg-gray-50 dark:bg-gray-200 rounded">
          <div className="text-sm font-semibold">Extrema</div>
          <div className="flex justify-between mt-2"><div>Max Shear</div><div>{Number(Vmax).toFixed(3)} kN</div></div>
          <div className="flex justify-between mt-2"><div>Min Shear</div><div>{Number(Vmin).toFixed(3)} kN</div></div>
          <div className="flex justify-between mt-2"><div>Max Moment</div><div>{Number(Mmax).toFixed(3)} kN·m</div></div>
          <div className="flex justify-between mt-2"><div>Min Moment</div><div>{Number(Mmin).toFixed(3)} kN·m</div></div>
        </div>
      </div>

      <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-200 rounded">
        <div className="text-sm font-semibold mb-2">Values at positions</div>
        {positions.map((pos, idx) => {
          const Vi = interp(x, V, pos);
          const Mi = interp(x, M, pos);
          return (<div key={idx} className="flex justify-between"><div>{pos} m</div><div>{Vi !== null ? Vi.toFixed(3) + " kN, " + Mi.toFixed(3) + " kN·m" : "--"}</div></div>);
        })}
      </div>
    </div>
  );
}
