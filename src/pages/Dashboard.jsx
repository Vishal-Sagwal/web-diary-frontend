import { useEffect, useRef, useState } from "react";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import Editor from "../components/Editor";
import Tools from "../components/Tools";

const KINDS = { note: "Note", tasks: "Task list", balance: "Balance sheet", salary: "Salary sheet", calc: "Calculation sheet", convert: "Conversion sheet" };

export default function Dashboard() {
  const { logout } = useAuth();
  const [folders, setFolders] = useState([]);
  const [folder, setFolder] = useState(null);
  const [files, setFiles] = useState([]);
  const [file, setFile] = useState(null);
  const [kind, setKind] = useState("note");
  const [tools, setTools] = useState(false);
  const [error, setError] = useState("");
  const dirty = useRef(false);

  const run = async (fn) => { try { setError(""); await fn(); } catch (e) { setError(e.message); } };
  const loadFolders = async () => setFolders(await api("/folders"));
  const loadFiles = async (id) => setFiles(await api(`/folders/${id}/files`));
  const canLeave = () => !dirty.current || window.confirm("Discard unsaved changes?");
  const close = () => { dirty.current = false; setFile(null); };

  useEffect(() => { run(loadFolders); }, []);

  const openFolder = (f) => canLeave() && run(async () => { close(); setFolder(f); setFiles([]); await loadFiles(f.id); });
  const openFile = (id) => canLeave() && run(async () => { const f = await api(`/files/${id}`); dirty.current = false; setFile(f); });

  const addFolder = () => {
    const name = window.prompt("Folder name");
    if (name?.trim() && canLeave()) run(async () => {
      const f = await api("/folders", { method: "POST", body: { name } });
      await loadFolders(); close(); setFolder(f); setFiles([]);
    });
  };
  const renameFolder = () => {
    const name = window.prompt("New folder name", folder.name);
    if (name?.trim()) run(async () => { setFolder(await api(`/folders/${folder.id}`, { method: "PUT", body: { name } })); await loadFolders(); });
  };
  const deleteFolder = () => window.confirm(`Delete "${folder.name}" and all its files?`) && run(async () => {
    await api(`/folders/${folder.id}`, { method: "DELETE" }); close(); setFolder(null); await loadFolders();
  });
  const addFile = () => {
    const name = window.prompt(`Name for the new ${KINDS[kind].toLowerCase()}`);
    if (name?.trim() && canLeave()) run(async () => {
      const f = await api(`/folders/${folder.id}/files`, { method: "POST", body: { name, kind } });
      dirty.current = false; setFile(f); await loadFiles(folder.id);
    });
  };
  const moveFile = (id) => run(async () => {
    await api(`/files/${file.id}`, { method: "PUT", body: { folder_id: id } });
    setFolder(folders.find((f) => f.id === id));
    await loadFiles(id);
  });
  const deleteFile = () => window.confirm(`Delete "${file.name}"?`) && run(async () => {
    await api(`/files/${file.id}`, { method: "DELETE" }); close(); await loadFiles(folder.id);
  });

  return (
    <>
      <div className={tools ? "with-tools" : ""}>
      <header className="topbar">
        <strong>My Diary</strong>
        <div>
          <button className="btn btn-sm btn-mark me-2" onClick={() => setTools(!tools)}>Calculator and converters</button>
          <button className="btn btn-sm btn-outline-light" onClick={() => canLeave() && logout()}>Log out</button>
        </div>
      </header>
      {error && <div className="alert alert-danger m-2">{error}</div>}
      <div className="container-fluid">
        <div className="row">
          <nav className="col-md-3 col-lg-2 side">
            <button className="btn btn-ink w-100 mb-2" onClick={addFolder}>New folder</button>
            {folders.map((f) => (
              <button key={f.id} className={`item folder ${folder?.id === f.id ? "active" : ""}`} onClick={() => openFolder(f)}>{f.name}</button>
            ))}
            {!folders.length && <p className="hint">Create a folder to start your diary.</p>}
          </nav>
          <section className="col-md-3 col-lg-2 side">
            {folder ? (
              <>
                <div className="d-flex gap-2 mb-2">
                  <button className="btn btn-sm btn-outline-secondary" onClick={renameFolder}>Rename</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={deleteFolder}>Delete folder</button>
                </div>
                <select className="form-select mb-2" aria-label="File type" value={kind} onChange={(e) => setKind(e.target.value)}>
                  {Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <button className="btn btn-ink w-100 mb-2" onClick={addFile}>New file</button>
                {files.map((f) => (
                  <button key={f.id} className={`item ${file?.id === f.id ? "active" : ""}`} onClick={() => openFile(f.id)}>
                    {f.name}<small>{KINDS[f.kind]}</small>
                  </button>
                ))}
              </>
            ) : <p className="hint">Pick a folder to see its files.</p>}
          </section>
          <main className="col-md-6 col-lg-8 py-3">
            {file ? <Editor key={file.id} file={file} dirty={dirty} onDelete={deleteFile} folders={folders} folderId={folder.id} onMove={moveFile} onSaved={() => run(() => loadFiles(folder.id))} />
              : <div className="paper empty">Open a file, or create one, to start writing.</div>}
          </main>
        </div>
      </div>
      </div>
      {tools && <Tools onClose={() => setTools(false)} />}
    </>
  );
}
