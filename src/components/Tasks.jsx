import { useState } from "react";

export default function Tasks({ content, onChange }) {
  const [text, setText] = useState("");
  const tasks = content ? JSON.parse(content) : [];
  const update = (next) => onChange(JSON.stringify(next));
  const add = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    update([...tasks, { text: text.trim(), done: false }]);
    setText("");
  };
  return (
    <div className="paper p-3">
      <form onSubmit={add} className="input-group mb-3">
        <input className="form-control" placeholder="What needs doing today?" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn btn-ink">Add task</button>
      </form>
      <p className="hint">{tasks.filter((t) => t.done).length} of {tasks.length} done</p>
      {tasks.map((t, i) => (
        <div key={i} className="task">
          <input type="checkbox" className="form-check-input" checked={t.done} aria-label={t.text}
            onChange={() => update(tasks.map((x, j) => (j === i ? { ...x, done: !x.done } : x)))} />
          <input className={`form-control border-0 ${t.done ? "done" : ""}`} aria-label="Task" value={t.text}
            onChange={(e) => update(tasks.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} />
          <button className="btn-close" aria-label="Remove task" onClick={() => update(tasks.filter((_, j) => j !== i))} />
        </div>
      ))}
    </div>
  );
}
