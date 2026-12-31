import { useState } from "react";
import { calculate } from "../utils/calculate";
import { UNITS, convert } from "../utils/units";

const KEYS = ["(", ")", "%", "^", "7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "0", ".", "√", "+"];

const send = (v) => window.dispatchEvent(new CustomEvent("insert", { detail: String(v) }));

export default function Tools({ onClose }) {
  const [exp, setExp] = useState("");
  const [group, setGroup] = useState("Weight");
  const [value, setValue] = useState("1");
  const [from, setFrom] = useState("kg");
  const [to, setTo] = useState("g");
  let result = "";
  try { if (exp) result = calculate(exp); } catch (e) { result = e.message; }
  const out = value === "" ? "" : Number(convert(group, Number(value), from, to).toPrecision(8));

  const pick = (g) => { const u = Object.keys(UNITS[g]); setGroup(g); setFrom(u[0]); setTo(u[1]); };
  const select = (val, set, label, list) => (
    <select className="form-select" aria-label={label} value={val} onChange={(e) => set(e.target.value)}>
      {list.map((u) => <option key={u}>{u}</option>)}
    </select>
  );

  return (
    <aside className="tools">
      <div className="d-flex justify-content-between"><h5>Calculator</h5><button className="btn-close" aria-label="Close tools" onClick={onClose} /></div>
      <input className="form-control" aria-label="Expression" placeholder="e.g. 2500 × 18%" value={exp} onChange={(e) => setExp(e.target.value)} />
      <output className="result">{result}</output>
      <button className="btn btn-sm btn-outline-secondary w-100 mb-2" disabled={typeof result !== "number"} onClick={() => send(result)}>Put result in file</button>
      <div className="keys">
        {KEYS.map((k) => <button key={k} onClick={() => setExp(exp + k)}>{k}</button>)}
        <button onClick={() => setExp("")}>C</button>
        <button onClick={() => setExp(exp.slice(0, -1))}>⌫</button>
        <button className="equals" onClick={() => typeof result === "number" && setExp(String(result))}>=</button>
      </div>
      <h5 className="mt-4">Converter</h5>
      {select(group, pick, "Type", Object.keys(UNITS))}
      <div className="input-group my-2">
        <input type="number" className="form-control" aria-label="Value" value={value} onChange={(e) => setValue(e.target.value)} />
        {select(from, setFrom, "From", Object.keys(UNITS[group]))}
      </div>
      <div className="input-group">
        <output className="form-control">{out}</output>
        {select(to, setTo, "To", Object.keys(UNITS[group]))}
      </div>
      <button className="btn btn-sm btn-outline-secondary w-100 mt-2" disabled={out === ""} onClick={() => send(`${out} ${to}`)}>Put converted value in file</button>
      {group === "Length and height" && to === "feet" && out > 0 && (
        <p className="hint mt-2">{Math.floor(Math.round(out * 12) / 12)} ft {Math.round(out * 12) % 12} in</p>
      )}
    </aside>
  );
}
