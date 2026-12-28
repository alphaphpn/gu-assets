"use client";
import { useEffect, useRef, useState } from "react";
import * as XLSX from "xlsx";
type Asset = {
  id: number;
  number: string;
  article: string;
  description: string;
  office: string;
  unit: string;
  qty: number;
  cost: number;
  year: number;
  condition: string;
  person: string;
  oldPropertyNo: string;
  ppeSubMajorAccountGroup: string;
  generalLedgerAccount: string;
  serialNumber: string;
  officeId: string;
  locationWhereabouts: string;
  remarks: string;
};
const fields = [
  "number",
  "article",
  "description",
  "office",
  "unit",
  "qty",
  "cost",
  "year",
  "condition",
  "person",
  "oldPropertyNo",
  "ppeSubMajorAccountGroup",
  "generalLedgerAccount",
  "serialNumber",
  "officeId",
  "locationWhereabouts",
  "remarks",
] as const;
const requiredFields = [
  "number",
  "article",
  "description",
  "cost",
  "year",
  "qty",
  "unit",
  "condition",
  "person",
];
const seed: Asset[] = [
  {
    id: 1,
    number: "2024-0001",
    article: "Laptop Computer",
    description: "Dell Latitude 5440",
    office: "Office of the Mayor",
    unit: "unit",
    qty: 4,
    cost: 54990,
    year: 2024,
    condition: "Good",
    person: "Maria Santos",
    oldPropertyNo: "",
    ppeSubMajorAccountGroup: "IT Equipment",
    generalLedgerAccount: "1-07-01-010",
    serialNumber: "DL5440-001",
    officeId: "MAY-01",
    locationWhereabouts: "Mayor's Office",
    remarks: "",
  },
];
export default function PropertyItems() {
  const [items, setItems] = useState(seed),
    [q, setQ] = useState(""),
    [open, setOpen] = useState(false),
    [view, setView] = useState<Asset | null>(null),
    [editing, setEditing] = useState<Asset | null>(null),
    [selected, setSelected] = useState<number[]>([]),
    [conditionFilter, setConditionFilter] = useState("All conditions"),
    [page, setPage] = useState(1),
    [pageSize, setPageSize] = useState(10),
    [pendingFile, setPendingFile] = useState<File | null>(null),
    [form, setForm] = useState<any>({
      number: "",
      article: "",
      description: "",
      office: "",
      unit: "unit",
      qty: 1,
      cost: 0,
      year: 2026,
      condition: "Good",
      person: "",
    });
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { fetch('/api/property-items', { cache: 'no-store' }).then(r => r.ok ? r.json() : []).then(data => { if (Array.isArray(data) && data.length) setItems(data.map((x: any) => ({ ...x, number: x.propertyNumber, qty: x.quantity, cost: Number(x.acquisitionCost), year: x.acquisitionYear, person: x.accountablePerson }))); }); }, []);
  const rows = items.filter((x) =>
    Object.values(x).join(" ").toLowerCase().includes(q.toLowerCase()) &&
    (conditionFilter === "All conditions" || x.condition === conditionFilter),
  );
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const pageRows = rows.slice((page - 1) * pageSize, page * pageSize);
  const remove = async (id: number) => {
    if (confirm("Delete this property item?")) { await fetch(`/api/property-items/${id}`, { method: 'DELETE' }); setItems(items.filter((x) => x.id !== id)); }
  };
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { propertyNumber: form.number, article: form.article, description: form.description, office: form.office || null, unit: form.unit, quantity: Number(form.qty), acquisitionCost: Number(form.cost), acquisitionYear: Number(form.year), condition: form.condition, accountablePerson: form.person, oldPropertyNoAssigned: form.oldPropertyNo || null, ppeSubMajorAccountGroup: form.ppeSubMajorAccountGroup || null, generalLedgerAccount: form.generalLedgerAccount || null, serialNumber: form.serialNumber || null, officeId: form.officeId || null, locationWhereabouts: form.locationWhereabouts || null, remarks: form.remarks || null };
    const response = await fetch(editing ? `/api/property-items/${editing.id}` : '/api/property-items', { method: editing ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const saved = await response.json(); const normalized = { ...saved, number: saved.propertyNumber, qty: saved.quantity, cost: Number(saved.acquisitionCost), year: saved.acquisitionYear, person: saved.accountablePerson };
    setItems(
      editing
        ? items.map((x) => (x.id === editing.id ? normalized : x))
        : [normalized, ...items],
    );
    setOpen(false);
  };
  const download = (ext: string) => {
    const d = [
      fields.join(ext === "txt" ? "\t" : ","),
      ...items.map((x) =>
        fields
          .map((f) => String(x[f]).replace(/[,\t]/g, " "))
          .join(ext === "txt" ? "\t" : ","),
      ),
    ].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([d], { type: "text/plain" }));
    a.download = `property-items.${ext}`;
    a.click();
  };
  const importFile = async (f: File) => {
    if (!f) return;
    if (/\.xlsx?$/.test(f.name.toLowerCase())) {
      const workbook = XLSX.read(await f.arrayBuffer(), { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
      const add = rows.map((row, i) => ({
        id: Date.now() + i,
        number: String(row.number ?? ""), article: String(row.article ?? ""), description: String(row.description ?? ""),
        office: String(row.office ?? ""), unit: String(row.unit ?? ""), qty: Number(row.qty) || 1, cost: Number(row.cost) || 0,
        year: Number(row.year) || new Date().getFullYear(), condition: String(row.condition ?? ""), person: String(row.person ?? ""),
        oldPropertyNo: String(row.oldPropertyNo ?? ""), ppeSubMajorAccountGroup: String(row.ppeSubMajorAccountGroup ?? ""),
        generalLedgerAccount: String(row.generalLedgerAccount ?? ""), serialNumber: String(row.serialNumber ?? ""), officeId: String(row.officeId ?? ""),
        locationWhereabouts: String(row.locationWhereabouts ?? ""), remarks: String(row.remarks ?? ""),
      }));
      const saved = await Promise.all(add.map(async x => { const response = await fetch('/api/property-items', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ propertyNumber: x.number, article: x.article, description: x.description, office: x.office || null, unit: x.unit || 'unit', quantity: Number(x.qty) || 1, acquisitionCost: Number(x.cost) || 0, acquisitionYear: Number(x.year) || new Date().getFullYear(), condition: x.condition || 'Good', accountablePerson: x.person || '', oldPropertyNoAssigned: x.oldPropertyNo || null, ppeSubMajorAccountGroup: x.ppeSubMajorAccountGroup || null, generalLedgerAccount: x.generalLedgerAccount || null, serialNumber: x.serialNumber || null, officeId: x.officeId || null, locationWhereabouts: x.locationWhereabouts || null, remarks: x.remarks || null }) }); const s = await response.json(); return { ...s, number: s.propertyNumber, qty: s.quantity, cost: Number(s.acquisitionCost), year: s.acquisitionYear, person: s.accountablePerson }; }));
      setItems([...saved, ...items]);
      setPendingFile(null);
      if (input.current) input.current.value = "";
      return;
    }
    const lines = (await f.text()).trim().split(/\r?\n/);
    const d = f.name.endsWith(".txt") ? "\t" : ",";
    const heads = lines.shift()!.split(d);
    const add = lines.map((line, i) => {
      const v = line.split(d),
        x: any = { id: Date.now() + i };
      heads.forEach((h, n) => (x[h] = v[n] || ""));
      x.qty = +x.qty || 1;
      x.cost = +x.cost || 0;
      x.year = +x.year || 2026;
      return x;
    });
    const saved = await Promise.all(add.map(async x => { const response = await fetch('/api/property-items', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ propertyNumber: x.number, article: x.article, description: x.description, office: x.office || null, unit: x.unit || 'unit', quantity: Number(x.qty) || 1, acquisitionCost: Number(x.cost) || 0, acquisitionYear: Number(x.year) || new Date().getFullYear(), condition: x.condition || 'Good', accountablePerson: x.person || '', oldPropertyNoAssigned: x.oldPropertyNo || null, ppeSubMajorAccountGroup: x.ppeSubMajorAccountGroup || null, generalLedgerAccount: x.generalLedgerAccount || null, serialNumber: x.serialNumber || null, officeId: x.officeId || null, locationWhereabouts: x.locationWhereabouts || null, remarks: x.remarks || null }) }); const s = await response.json(); return { ...s, number: s.propertyNumber, qty: s.quantity, cost: Number(s.acquisitionCost), year: s.acquisitionYear, person: s.accountablePerson }; }));
    setItems([...saved, ...items]);
    setPendingFile(null);
    if (input.current) input.current.value = "";
  };
  return (
    <div className="app-shell">
      <aside>
        <div className="side-brand">
          <div className="brand-mark small">GU</div>
          <div>
            <strong>GU Assets</strong>
            <small>Management System</small>
          </div>
        </div>
        <nav>
          <p className="nav-label">MAIN MENU</p>
          <a href="/">▦ &nbsp; Dashboard</a>
          <a className="active" href="/property-items">
            ▤ &nbsp; Property Items
          </a>
          <a>♧ &nbsp; Offices</a>
          <a>♙ &nbsp; Accountable Persons</a>
        </nav>
      </aside>
      <section className="content">
        <header><div><p className="eyebrow">GOVERNMENT UNIT ASSETS</p><h2>Property Items</h2></div><div className="header-actions"><button className="icon-button">⌕</button><button className="icon-button">♧</button><div className="avatar">GU</div><span className="account-name">Authorized user</span></div></header>
        <div className="page-title">
          <div>
            <h1>Property Items</h1>
            <p className="muted">CRUD datatable and file exchange.</p>
          </div>
          <button
            className="primary"
            onClick={() => {
              setEditing(null);
              setForm({
                number: "",
                article: "",
                description: "",
                office: "",
                unit: "unit",
                qty: 1,
                cost: 0,
                year: 2026,
                condition: "Good",
                person: "",
              });
              setOpen(true);
            }}
          >
            ＋ Add property item
          </button>
        </div>
        <div className="table-card">
          <div className="table-head">
            <div>
              <h3>Property item list</h3>
              <span>{rows.length} items found</span>
            </div>
            <div className="filters">
              <input
                placeholder="Search items..."
                value={q}
                onChange={(e) => { setQ(e.target.value); setPage(1); }}
              />
              <select value={conditionFilter} onChange={(e) => { setConditionFilter(e.target.value); setPage(1); }}>
                <option>All conditions</option><option>Good</option><option>For Repair</option><option>Unserviceable</option>
              </select>
              <input
                ref={input}
                type="file"
                accept=".csv,.txt,.xls"
                onChange={(e) => setPendingFile(e.target.files?.[0] || null)}
              />
              <button className="primary" disabled={!pendingFile} onClick={() => pendingFile && importFile(pendingFile)}>Import and save</button>
              <button className="filter-button" onClick={() => download("csv")}>
                Export CSV
              </button>
              <button className="filter-button" onClick={() => download("xls")}>
                Export Excel
              </button>
              <button className="filter-button" onClick={() => download("txt")}>
                Export Text
              </button>
            </div>
          </div>
          {selected.length > 0 && (
            <div className="bulk-bar">
              {selected.length} item(s) selected{" "}
              <button
                className="delete-action"
                onClick={async () => {
                  if (confirm("Delete selected property items?")) {
                    await Promise.all(selected.map(id => fetch(`/api/property-items/${id}`, { method: 'DELETE' })));
                    setItems(items.filter((x) => !selected.includes(x.id)));
                    setSelected([]);
                  }
                }}
              >
                Delete selected
              </button>
            </div>
          )}
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      checked={
                        rows.length > 0 &&
                        rows.every((x) => selected.includes(x.id))
                      }
                      onChange={(e) =>
                        setSelected(
                          e.target.checked ? pageRows.map((x) => x.id) : [],
                        )
                      }
                    />
                  </th>
                  {fields.map((f) => (
                    <th key={f}>{f.toUpperCase()}</th>
                  ))}
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((x) => (
                  <tr key={x.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selected.includes(x.id)}
                        onChange={(e) =>
                          setSelected(
                            e.target.checked
                              ? [...selected, x.id]
                              : selected.filter((id) => id !== x.id),
                          )
                        }
                      />
                    </td>
                    {fields.map((f) => (
                      <td key={f}>{String(x[f])}</td>
                    ))}
                    <td>
                      <button className="row-action" onClick={() => setView(x)}>
                        View
                      </button>
                      <button
                        className="row-action"
                        onClick={() => {
                          setEditing(x);
                          setForm(x);
                          setOpen(true);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="delete-action"
                        onClick={() => remove(x.id)}
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="table-foot">
            <span>Showing {rows.length ? (page - 1) * pageSize + 1 : 0} to {Math.min(page * pageSize, rows.length)} of {rows.length} items</span>
            <div className="pagination"><select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}><option value={10}>10 / page</option><option value={25}>25 / page</option><option value={50}>50 / page</option></select><button disabled={page <= 1} onClick={() => setPage(page - 1)}>←</button><b>Page {page} of {pageCount}</b><button disabled={page >= pageCount} onClick={() => setPage(page + 1)}>→</button></div>
          </div>
        </div>
        {(open || view) && (
          <div className="modal-backdrop">
            <div className="modal">
              {view ? (
                <>
                  <div className="modal-head">
                    <h2>Property item details</h2>
                    <button onClick={() => setView(null)}>×</button>
                  </div>
                  {fields.map((f) => (
                    <p key={f}>
                      <b>{f}</b>
                      <br />
                      {String(view[f])}
                    </p>
                  ))}
                </>
              ) : (
                <form onSubmit={save}>
                  <div className="modal-head">
                    <h2>
                      {editing ? "Edit property item" : "Add property item"}
                    </h2>
                    <button type="button" onClick={() => setOpen(false)}>
                      ×
                    </button>
                  </div>
                  {fields.map((f) => (
                    <label key={f}>
                      {f}
                      <input
                        required
                        value={form[f]}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            [f]: ["qty", "cost", "year"].includes(f)
                              ? Number(e.target.value)
                              : e.target.value,
                          })
                        }
                      />
                    </label>
                  ))}
                  <button className="primary">Save item</button>
                </form>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
