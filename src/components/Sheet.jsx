import { num } from "../utils/calculate";

const TYPES = {
  calc: { text: "Item", nums: ["Calculation"], net: ([a]) => a, label: "Result" },
  balance: { text: "Particulars", nums: ["Income", "Expense"], net: ([i, e]) => i - e, label: "Balance" },
  salary: { text: "Employee", nums: ["Basic", "Allowance", "Deduction"], net: ([b, a, d]) => b + a - d, label: "Net pay" },
};
const money = (n) => n.toLocaleString("en-IN", { maximumFractionDigits: 2 });

export default function Sheet({ kind, content, onChange }) {
  const { text, nums, net, label } = TYPES[kind];
  const blank = () => ["", ...nums.map(() => "")];
  const rows = content ? JSON.parse(content) : [blank()];
  const update = (next) => onChange(JSON.stringify(next));
  const values = (r) => r.slice(1).map((v) => num(v) ?? 0);
  const totals = nums.map((_, i) => rows.reduce((sum, r) => sum + values(r)[i], 0));

  return (
    <div className="paper p-3 table-responsive">
      <table className="table align-middle sheet">
        <thead><tr>{[text, ...nums, label, ""].map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((v, c) => (
                <td key={c}>
                  <input className={`form-control ${c && num(v) === null ? "is-invalid" : ""}`} inputMode={c ? "decimal" : "text"} aria-label={c ? nums[c - 1] : text} value={v}
                    onChange={(e) => update(rows.map((x, j) => (j === i ? x.map((y, k) => (k === c ? e.target.value : y)) : x)))} />
                </td>
              ))}
              <td>{money(net(values(r)))}</td>
              <td><button className="btn-close" aria-label="Remove row" onClick={() => update(rows.filter((_, j) => j !== i))} /></td>
            </tr>
          ))}
        </tbody>
        <tfoot><tr><th>Total</th>{totals.map((t, i) => <th key={i}>{money(t)}</th>)}<th>{money(net(totals))}</th><th /></tr></tfoot>
      </table>
      <button className="btn btn-outline-secondary" onClick={() => update([...rows, blank()])}>Add row</button>
    </div>
  );
}
