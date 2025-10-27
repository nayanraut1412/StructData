import React from "react";

/*
Load object forms:
- point: { type: 'point', p: number, x: number }
- udl:   { type: 'udl', w: number, start: number, end: number }
- uvl:   { type: 'uvl', w1: number, w2: number, start: number, end: number }
- moment:{ type: 'moment', m: number, x: number }
*/

export default function LoadEditor({ loads, setLoads, length }) {
  const add = (type) => {
    let obj;
    if (type === "point") obj = { type: "point", p: 10, x: Math.min(1, length / 2) };
    if (type === "udl") obj = { type: "udl", w: 5, start: 0, end: Math.min(length, 1) };
    if (type === "uvl") obj = { type: "uvl", w1: 0, w2: 5, start: 0, end: Math.min(length, 1) };
    if (type === "moment") obj = { type: "moment", m: 10, x: Math.min(1, length / 2) };
    setLoads([...loads, obj]);
  };

  const update = (i, patch) => {
    const c = loads.slice();
    c[i] = { ...c[i], ...patch };
    setLoads(c);
  };

  const remove = (i) => {
    const c = loads.slice();
    c.splice(i, 1);
    setLoads(c);
  };

  return (
    <div className="p-4 bg-white dark:bg-gray-200 rounded-md shadow">
      <div className="flex items-center justify-between p-2"> 
        <h2 className="text-lg font-medium">Loads</h2>
        <div className="flex gap-4">
          <button onClick={() => add("point")} className="p-2 text-sm bg-gray-100 dark:bg-gray-200 rounded">Point</button>
          <button onClick={() => add("udl")} className="p-2 text-sm bg-gray-100 dark:bg-gray-200 rounded">UDL</button>
          <button onClick={() => add("uvl")} className="p-2 text-sm bg-gray-100 dark:bg-gray-200 rounded">UVL</button>
          <button onClick={() => add("moment")} className="p-2 text-sm bg-gray-100 dark:bg-gray-200 rounded">Moment</button>
        </div>
      </div>

      <div className="mt-3 space-y-2">
        {loads.length === 0 && <div className="text-sm text-gray-500">No loads added yet.</div>}
        {loads.map((L, i) => (
          <div key={i} className="p-4 bg-gray-50 dark:bg-gray-600 rounded">
            <div className="flex items-start justify-between">
              <div className="font-medium">{L.type.toUpperCase()}</div>
              <div className="text-sm">
                <button onClick={() => remove(i)} className="text-red-500">Remove</button>
              </div>
            </div>

            {/* fields */}
            {L.type === "point" && (
              <div className="grid grid-cols-2 gap-2 mt-2">
                <label className="text-sm">P (kN)
                  <input type="number" step="0.1" value={L.p} onChange={(e) => update(i, { p: Number(e.target.value) })} className="w-full p-2 mt-1 rounded border bg-white dark:bg-gray-200" />
                </label>
                <label className="text-sm">x (m)
                  <input type="number" step="0.01" min="0" max={length} value={L.x} onChange={(e) => update(i, { x: clamp(Number(e.target.value), 0, length) })} className="w-full p-2 mt-1 rounded border bg-white dark:bg-gray-200" />
                </label>
              </div>
            )}

            {L.type === "udl" && (
              <div className="grid grid-cols-3 gap-2 mt-2">
                <label className="text-sm">w (kN/m)
                  <input type="number" step="0.1" value={L.w} onChange={(e) => update(i, { w: Number(e.target.value) })} className="w-full p-2 mt-1 rounded border bg-white dark:bg-gray-200" />
                </label>
                <label className="text-sm">start (m)
                  <input type="number" step="0.01" min="0" max={length} value={L.start} onChange={(e) => update(i, { start: clamp(Number(e.target.value), 0, length) })} className="w-full p-2 mt-1 rounded border bg-white dark:bg-gray-200" />
                </label>
                <label className="text-sm">end (m)
                  <input type="number" step="0.01" min="0" max={length} value={L.end} onChange={(e) => update(i, { end: clamp(Number(e.target.value), 0, length) })} className="w-full p-2 mt-1 rounded border bg-white dark:bg-gray-200" />
                </label>
              </div>
            )}

            {L.type === "uvl" && (
              <div className="grid grid-cols-4 gap-2 mt-2">
                <label className="text-sm">w1 (kN/m)
                  <input type="number" step="0.1" value={L.w1} onChange={(e) => update(i, { w1: Number(e.target.value) })} className="w-full p-2 mt-1 rounded border bg-white dark:bg-gray-200" />
                </label>
                <label className="text-sm">w2 (kN/m)
                  <input type="number" step="0.1" value={L.w2} onChange={(e) => update(i, { w2: Number(e.target.value) })} className="w-full p-2 mt-1 rounded border bg-white dark:bg-gray-200" />
                </label>
                <label className="text-sm">start (m)
                  <input type="number" step="0.01" min="0" max={length} value={L.start} onChange={(e) => update(i, { start: clamp(Number(e.target.value), 0, length) })} className="w-full p-2 mt-1 rounded border bg-white dark:bg-gray-200" />
                </label>
                <label className="text-sm">end (m)
                  <input type="number" step="0.01" min="0" max={length} value={L.end} onChange={(e) => update(i, { end: clamp(Number(e.target.value), 0, length) })} className="w-full p-2 mt-1 rounded border bg-white dark:bg-gray-200" />
                </label>
              </div>
            )}

            {L.type === "moment" && (
              <div className="grid grid-cols-2 gap-2 mt-2">
                <label className="text-sm">M (kN·m)
                  <input type="number" step="0.1" value={L.m} onChange={(e) => update(i, { m: Number(e.target.value) })} className="w-full p-2 mt-1 rounded border bg-white dark:bg-gray-200" />
                </label>
                <label className="text-sm">x (m)
                  <input type="number" step="0.01" min="0" max={length} value={L.x} onChange={(e) => update(i, { x: clamp(Number(e.target.value), 0, length) })} className="w-full p-2 mt-1 rounded border bg-white dark:bg-gray-200" />
                </label>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// local clamp
function clamp(v, a, b) {
  if (Number.isNaN(Number(v))) return a;
  return Math.max(a, Math.min(b, Number(v)));
}
