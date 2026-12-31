import { num } from "../utils/calculate";
import { UNITS, convert } from "../utils/units";

const blank = () => ({ label: "", group: "Weight", value: "", from: "kg", to: "g" });

export default function ConvertSheet({ content, onChange }) {
  const rows = content ? JSON.parse(content) : [blank()];
  const update = (next) => onChange(JSON.stringify(next));
  const edit = (i, changes) => update(rows.map((r, j) => (j === i ? { ...r, ...changes } : r)));
  const pick = (value, label, list, set) => (
    <select className="form-select" aria-label={label} value={value} onChange={(e) => set(e.target.value)}>
      {list.map((o) => <option key={o}>{o}</option>)}
    </select>
  );

  return (
    <div className="paper p-3 table-responsive">
      <table className="table align-middle sheet">
        <thead><tr>{["Item", "Type", "Value", "From", "To", "Result", ""].map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => {
            const n = num(r.value);
            const units = Object.keys(UNITS[r.group]);
            return (
              <tr key={i}>
                <td><input className="form-control" aria-label="Item" value={r.label} onChange={(e) => edit(i, { label: e.target.value })} /></td>
                <td>{pick(r.group, "Type", Object.keys(UNITS), (g) => {
                  const u = Object.keys(UNITS[g]);
                  edit(i, { group: g, from: u[0], to: u[1] });
                })}</td>
                <td><input className={`form-control ${n === null ? "is-invalid" : ""}`} inputMode="decimal" aria-label="Value" value={r.value} onChange={(e) => edit(i, { value: e.target.value })} /></td>
                <td>{pick(r.from, "From", units, (from) => edit(i, { from }))}</td>
                <td>{pick(r.to, "To", units, (to) => edit(i, { to }))}</td>
                <td>{r.value && n !== null ? Number(convert(r.group, n, r.from, r.to).toPrecision(8)) : ""}</td>
                <td><button className="btn-close" aria-label="Remove row" onClick={() => update(rows.filter((_, j) => j !== i))} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <button className="btn btn-outline-secondary" onClick={() => update([...rows, blank()])}>Add row</button>
    </div>
  );
}
