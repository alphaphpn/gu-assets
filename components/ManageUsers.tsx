"use client";
import { useEffect, useState } from "react";
type User = {
  id: number;
  username: string;
  name: string;
  role: string;
  status: string;
  password: string;
};
const seed: User[] = [
  {
    id: 1,
    username: "sadmin",
    name: "Super Administrator",
    role: "Super Admin",
    status: "Active",
    password: "GU-Sadmin-2026!",
  },
  {
    id: 2,
    username: "genser",
    name: "General Services In-charge",
    role: "General Services",
    status: "Active",
    password: "GU-Genser-2026!",
  },
  {
    id: 3,
    username: "viewer",
    name: "Property Viewer",
    role: "Viewer",
    status: "Active",
    password: "GU-Viewer-2026!",
  },
];
export default function ManageUsers() {
  const [users, setUsers] = useState(seed);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState<Omit<User, "id">>({
    username: "",
    name: "",
    role: "Viewer",
    status: "Active",
    password: "",
  });
  useEffect(() => { fetch('/api/users', { cache: 'no-store' }).then(r => r.ok ? r.json() : []).then(data => { if (data.length) setUsers(data); }); }, []);
  const edit = (u: User) => {
    setEditing(u);
    setForm(u);
    setOpen(true);
  };
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const response = await fetch(editing ? `/api/users/${editing.id}` : '/api/users', { method: editing ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    const saved = await response.json();
    setUsers(editing ? users.map((u) => (u.id === editing.id ? saved : u)) : [...users, saved]);
    setOpen(false);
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
          <a href="/property-items">▤ &nbsp; Property Items</a>
          <a>♧ &nbsp; Offices</a><a>♙ &nbsp; Accountable Persons</a>
          <p className="nav-label">ADMINISTRATION</p>
          <a className="active" href="/manage-users">
            ♙ &nbsp; Manage Users
          </a>
        </nav>
      </aside>
      <section className="content">
        <header><div><p className="eyebrow">GOVERNMENT UNIT ASSETS</p><h2>Manage Users</h2></div><div className="header-actions"><button className="icon-button">⌕</button><button className="icon-button">♧</button><div className="avatar">SA</div><span className="account-name">Super Admin</span></div></header>
        <div className="page-title">
          <div>
            <h1>Manage Users</h1>
            <p className="muted">
              Create and maintain system user accounts and access roles.
            </p>
          </div>
          <button
            className="primary"
            onClick={() => {
              setEditing(null);
              setForm({
                username: "",
                name: "",
                role: "Viewer",
                status: "Active",
                password: "",
              });
              setOpen(true);
            }}
          >
            ＋ Add user
          </button>
        </div>
        <div className="table-card">
          <div className="table-head">
            <div>
              <h3>User accounts</h3>
              <span>{users.length} users</span>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>USERNAME</th>
                  <th>FULL NAME</th>
                  <th>ROLE</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <b>{u.username}</b>
                    </td>
                    <td>{u.name}</td>
                    <td>{u.role}</td>
                    <td>
                      <span className="pill good">{u.status}</span>
                    </td>
                    <td>
                      <button className="row-action" onClick={() => edit(u)}>
                        Edit
                      </button>
                      <button
                        className="delete-action"
                        onClick={async () => { if (confirm('Delete this user?')) { await fetch(`/api/users/${u.id}`, { method: 'DELETE' }); setUsers(users.filter((x) => x.id !== u.id)); } }}
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        {open && (
          <div className="modal-backdrop">
            <form className="modal" onSubmit={save}>
              <div className="modal-head">
                <h2>{editing ? "Edit user" : "Add user"}</h2>
                <button type="button" onClick={() => setOpen(false)}>
                  ×
                </button>
              </div>
              {(["username", "name", "password"] as const).map((k) => (
                <label key={k}>
                  {k}
                  <input
                    required
                    value={form[k]}
                    type={k === "password" ? "password" : "text"}
                    onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  />
                </label>
              ))}
              <label>
                Role
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  <option>Super Admin</option>
                  <option>General Services</option>
                  <option>Viewer</option>
                </select>
              </label>
              <label>
                Status
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </label>
              <button className="primary">Save user</button>
            </form>
          </div>
        )}
      </section>
    </div>
  );
}
