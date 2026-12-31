const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

export async function api(path, { method = "GET", body, form } = {}) {
  const token = localStorage.getItem("token");
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";
  const res = await fetch(BASE + path, {
    method, headers,
    body: form ? new URLSearchParams(form) : body && JSON.stringify(body),
  });
  if (res.status === 401 && token) window.dispatchEvent(new Event("logout"));
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const d = data.detail;
    throw new Error(Array.isArray(d) ? d.map((e) => `${e.loc.at(-1)}: ${e.msg}`).join(". ") : d || "Request failed.");
  }
  return data;
}
