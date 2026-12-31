import { useEffect, useRef, useState } from "react";
import { api } from "../api/client";
import Sheet from "./Sheet";
import Tasks from "./Tasks";
import ConvertSheet from "./ConvertSheet";

const SIGNS = ["%", "$", "₹", "€", "£", "¥", "+", "−", "×", "÷", "=", "±", "√", "°", "π", "≤", "≥", "✓", "•"];

export default function Editor({ file, dirty, onSaved, onDelete, folders, folderId, onMove }) {
  const [content, setContent] = useState(file.content);
  const [status, setStatus] = useState("Saved");
  const [name, setName] = useState(file.name);
  const field = useRef();
  const saver = useRef();
  const latest = useRef();
  latest.current = { content, name };

  const touch = () => { dirty.current = true; setStatus("Unsaved changes"); };
  const change = (value) => { setContent(value); touch(); };

  async function save() {
    const sent = latest.current;
    setStatus("Saving…");
    try {
      await api(`/files/${file.id}`, { method: "PUT", body: { content: sent.content, name: sent.name.trim() || file.name } });
      const same = latest.current.content === sent.content && latest.current.name === sent.name;
      dirty.current = !same;
      setStatus(same ? "Saved" : "Unsaved changes");
      onSaved();
    } catch (e) { setStatus(e.message); }
  }

  saver.current = save;

  useEffect(() => {
    const key = (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "s") { e.preventDefault(); saver.current(); } };
    const leave = (e) => { if (dirty.current) e.preventDefault(); };
    const fromTools = (e) => insert(e.detail);
    window.addEventListener("insert", fromTools);
    window.addEventListener("keydown", key);
    window.addEventListener("beforeunload", leave);
    return () => { window.removeEventListener("insert", fromTools); window.removeEventListener("keydown", key); window.removeEventListener("beforeunload", leave); };
  }, []);

  // Types the text into whichever box in this file was used last
  function insert(text) {
    const el = field.current;
    if (!el?.isConnected) return setStatus("Click a box in the file first");
    const { selectionStart: from, selectionEnd: to, value } = el;
    const setValue = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value").set;
    setValue.call(el, value.slice(0, from) + text + value.slice(to));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.focus();
    el.setSelectionRange(from + text.length, from + text.length);
  }

  return (
    <div onFocus={(e) => { if (e.target.matches("textarea, input:not([type=checkbox]):not(.title)")) field.current = e.target; }}>
      <div className="d-flex gap-2 align-items-center mb-2 flex-wrap">
        <input className="form-control title" aria-label="File name" maxLength={80} value={name} onChange={(e) => { setName(e.target.value); touch(); }} />
        <span className="hint" role="status">{status}</span>
        <select className="form-select w-auto" aria-label="Move to folder" value="" onChange={(e) => onMove(Number(e.target.value))}>
          <option value="" disabled>Move to…</option>
          {folders.filter((f) => f.id !== folderId).map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
        <button className="btn btn-ink" onClick={save}>Save</button>
        <button className="btn btn-outline-danger" onClick={onDelete}>Delete</button>
      </div>
      <div className="signs">{SIGNS.map((x) => <button key={x} onMouseDown={(e) => e.preventDefault()} onClick={() => insert(x)}>{x}</button>)}</div>
      {file.kind === "note" && <textarea className="paper note" aria-label="Note" value={content} onChange={(e) => change(e.target.value)} placeholder="Dear diary…" />}
      {file.kind === "tasks" && <Tasks content={content} onChange={change} />}
      {file.kind === "convert" && <ConvertSheet content={content} onChange={change} />}
      {["balance", "salary", "calc"].includes(file.kind) && <Sheet kind={file.kind} content={content} onChange={change} />}
    </div>
  );
}
