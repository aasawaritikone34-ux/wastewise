
"use client";

import { useState, useEffect } from "react";
import {
  LayoutDashboard, Trash2, MapPin, Users, Recycle,
  Bell, Plus, CheckCircle, Clock, TrendingUp,
  Leaf, Menu, X, Camera
} from "lucide-react";
import WasteMap from "@/components/WasteMap";

// Convert a database report into the shape the screen uses
function toUi(r) {
  return {
    ...r,
    id: r._id,
    code: "WW-" + r._id.slice(-5).toUpperCase(),
    date: new Date(r.createdAt).toLocaleDateString("en-IN"),
  };
}

export default function Home() {
  const [active, setActive] = useState("Overview");
  const [reports, setReports] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [area, setArea] = useState("");
  const [category, setCategory] = useState("Mixed Waste");
    const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
    const [photo, setPhoto] = useState("");
      const [priority, setPriority] = useState("Medium");

  const pending = reports.filter(r => r.status === "Pending").length;
  const progress = reports.filter(r => r.status === "In Progress").length;
    const resolved = reports.filter(r => r.status === "Resolved").length;

  const shown = reports.filter(r =>
    (filter === "All" || r.status === filter) &&
    `${r.title} ${r.area} ${r.category}`.toLowerCase().includes(search.toLowerCase())
  );

  // Load saved reports when the page opens
  useEffect(() => {
    fetch("/api/reports")
      .then(res => res.json())
      .then(data => {
        if (data.success) setReports(data.reports.map(toUi));
        else alert(data.message);
      })
      .catch(() => alert("Could not load reports"));
  }, []);
  async function choosePhoto(e) {
    const file = e.target.files[0];
    if (!file) return setPhoto("");
    try {
      const img = await createImageBitmap(file);
      const scale = Math.min(1, 800 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      setPhoto(canvas.toDataURL("image/jpeg", 0.6));
    } catch {
      alert("Please choose a JPG or PNG image");
    }
  }
  async function submitReport(e) {
    e.preventDefault();
    if (!title.trim() || !area.trim()) return;

    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, area, category, photo, priority })
    });
    const data = await res.json();
    if (!data.success) return alert(data.message);

    setReports(old => [toUi(data.report), ...old]);
    setTitle("");
    setArea("");
       setPhoto("");
           setPriority("Medium");
    setShowForm(false);
    setActive("Reports");
  }

     async function updateReport(id, changes) {
    const password = window.prompt("Enter admin password");
    if (!password) return;

    const res = await fetch(`/api/reports/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-password": password },
      body: JSON.stringify(changes),
    });
    if (res.status === 401) return alert("Wrong password");
    if (!res.ok) return alert("Could not update report");

    setReports(old => old.map(x => (x.id === id ? { ...x, ...changes } : x)));
  }

  const updateStatus = (id, status) => updateReport(id, { status });
  async function deleteReport(id) {
    const password = window.prompt("Enter admin password to delete this report");
    if (!password) return;

    const res = await fetch(`/api/reports/${id}`, {
      method: "DELETE",
      headers: { "x-admin-password": password },
    });
    if (res.status === 401) return alert("Wrong password");
    if (!res.ok) return alert("Could not delete report");

    setReports(old => old.filter(x => x.id !== id));
  }
    function downloadReports() {
    const cell = value => {
      let text = String(value ?? "");
      if (/^[=+\-@]/.test(text)) text = "'" + text; // stops Excel running it as a formula
      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = [
      ["ID", "Title", "Area", "Category", "Priority", "Status", "Worker", "Date"],
      ...shown.map(r => [r.code, r.title, r.area, r.category, r.priority || "Medium", r.status, r.assignedTo, r.date]),
    ];
    const csv = rows.map(row => row.map(cell).join(",")).join("\n");

    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv" }));
    link.download = "wastewise-reports.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }
  const nav = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Reports", icon: Trash2 },
    { name: "Map View", icon: MapPin },
    { name: "Workers", icon: Users },
    { name: "Recycling", icon: Recycle },
  ];

  return (
    <div className="min-h-screen bg-[#f5f8f5] text-slate-800">
      <aside className={`${menuOpen ? "translate-x-0" : "-translate-x-full"} fixed inset-y-0 left-0 z-30 w-64 bg-[#123c2d] p-6 text-white transition-transform md:translate-x-0`}>
        <div className="mb-10 flex items-center gap-3">
          <div className="rounded-xl bg-[#a3e635] p-2 text-[#123c2d]">
            <Leaf size={25}/>
          </div>
          <div>
            <h1 className="text-2xl font-bold">WasteWise</h1>
            <p className="text-xs text-green-200">Smart waste management</p>
          </div>
          <button className="ml-auto md:hidden" onClick={() => setMenuOpen(false)}>
            <X/>
          </button>
        </div>

        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-green-300">Workspace</p>

        <nav className="space-y-2">
          {nav.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                onClick={() => {
                  setActive(item.name);
                  setMenuOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm ${
                  active === item.name
                    ? "bg-[#a3e635] font-semibold text-[#123c2d]"
                    : "text-green-100 hover:bg-white/10"
                }`}
              >
                <Icon size={19}/>
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-6 left-6 right-6 rounded-2xl bg-white/10 p-4">
          <Leaf className="mb-2 text-lime-300"/>
          <p className="font-semibold">Keep your city clean!</p>
          <p className="mt-1 text-xs text-green-200">Small actions create a greener tomorrow.</p>
        </div>
      </aside>

      {menuOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 md:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <main className="min-h-screen md:ml-64">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/90 px-5 py-4 backdrop-blur md:px-9">
          <div className="flex items-center gap-3">
            <button className="md:hidden" onClick={() => setMenuOpen(true)}>
              <Menu/>
            </button>
            <div>
              <p className="text-sm text-slate-500">Welcome back!</p>
              <h2 className="text-xl font-bold">{active}</h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="rounded-xl border p-2 text-slate-500">
              <Bell size={19}/>
            </button>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-lime-100 font-bold text-green-800">
              A
            </div>
          </div>
        </header>

        <div className="p-5 md:p-9">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm text-green-700">WASTE MANAGEMENT DASHBOARD</p>
              <h1 className="mt-1 text-3xl font-bold">Let's make our city cleaner.</h1>
              <p className="mt-2 text-slate-500">Monitor and manage waste collection activities.</p>
            </div>

            <button
              onClick={() => setShowForm(true)}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#176b45] px-5 py-3 font-semibold text-white shadow-lg hover:bg-green-800"
            >
              <Plus size={19}/> Report Waste
            </button>
          </div>

          {active === "Overview" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: "Total Reports", value: reports.length, icon: Trash2, color: "bg-blue-50 text-blue-700" },
                  { label: "Pending Reports", value: pending, icon: Clock, color: "bg-amber-50 text-amber-700" },
                  { label: "In Progress", value: progress, icon: TrendingUp, color: "bg-purple-50 text-purple-700" },
                  { label: "Resolved Reports", value: resolved, icon: CheckCircle, color: "bg-green-50 text-green-700" }
                ].map(s => {
                  const Icon = s.icon;

                  return (
                    <div key={s.label} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-500">{s.label}</span>
                        <div className={`rounded-xl p-3 ${s.color}`}>
                          <Icon size={20}/>
                        </div>
                      </div>
                      <p className="mt-4 text-3xl font-bold">{s.value}</p>
                      <p className="mt-1 text-xs text-slate-400">Live data</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-7 grid gap-6 xl:grid-cols-3">
                <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm xl:col-span-2">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold">Recent Reports</h3>
                      <p className="text-sm text-slate-500">Latest waste complaints</p>
                    </div>
                    <button onClick={() => setActive("Reports")} className="text-sm font-semibold text-green-700">
                      View all →
                    </button>
                  </div>

                  <div className="space-y-4">
                    {reports.slice(0, 4).map(r => (
                      <div key={r.id} className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
                        <div>
                          <p className="font-semibold">{r.title}</p>
                          <p className="mt-1 text-xs text-slate-500">{r.code} · {r.area} · {r.date}</p>
                                                {r.photo && <img src={r.photo} alt={r.title} className="mt-3 h-32 rounded-lg" />}
                        </div>
                        <Status status={r.status}/>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-2xl bg-[#123c2d] p-6 text-white">
                  <div className="flex items-center gap-2 text-lime-300">
                    <Leaf/>
                    <span className="font-semibold">WasteWise Impact</span>
                  </div>
                  <h3 className="mt-5 text-3xl font-bold">{resolved * 25} kg</h3>
                  <p className="text-sm text-green-200">Illustrative waste handled</p>
                  <div className="my-6 h-px bg-white/20"/>
                  <p className="text-sm text-green-100">Every report helps make our neighbourhood cleaner.</p>
                  <button onClick={() => setShowForm(true)} className="mt-5 w-full rounded-xl bg-lime-300 py-3 font-bold text-green-950">
                    Create a report
                  </button>
                </section>
              </div>
            </>
          )}

          {active === "Reports" && (
            <section className="rounded-2xl border bg-white p-6">
              <h3 className="mb-5 text-xl font-bold">All Waste Reports</h3>
                            <button onClick={downloadReports} className="mb-4 rounded-xl border px-4 py-2 text-sm font-semibold text-green-700">
                Download CSV
              </button>
                            <div className="mb-5 flex flex-col gap-3 sm:flex-row">
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search by title, area or category"
                  className="flex-1 rounded-xl border p-3"
                />
                <select
                  aria-label="Filter by status"
                  value={filter}
                  onChange={e => setFilter(e.target.value)}
                  className="rounded-xl border p-3"
                >
                  <option>All</option>
                  <option>Pending</option>
                  <option>In Progress</option>
                  <option>Resolved</option>
                </select>
              </div>
              {shown.length === 0 && <p className="text-slate-500">No reports found.</p>}

              <div className="space-y-4">
                {shown.map(r => (
                  <div key={r.id} className="flex flex-col justify-between gap-3 rounded-xl border p-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="font-semibold">{r.title}</p>
                      <p className="text-sm text-slate-500">{r.code} · {r.category} · {r.area}</p>
                                            <p className={`text-sm font-semibold ${r.priority === "High" ? "text-red-600" : "text-slate-500"}`}>
                        Priority: {r.priority || "Medium"}
                      </p>
                                            <select
                        aria-label="Assign worker"
                        className="mt-2 rounded-lg border p-2 text-sm"
                        value={r.assignedTo || ""}
                        onChange={e => updateReport(r.id, { assignedTo: e.target.value })}
                      >
                        <option value="">Not assigned</option>
                        <option>Rahul Patil</option>
                        <option>Sneha Jadhav</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-3">
                      <Status status={r.status}/>
                      <select        
                        aria-label="Update report status"
                        className="rounded-lg border p-2 text-sm"
                        value={r.status}
                        onChange={e => updateStatus(r.id, e.target.value)}
                      >
                        <option>Pending</option>
                        <option>In Progress</option>
                        <option>Resolved</option>
                      </select>
                                            <button
                        onClick={() => deleteReport(r.id)}
                        aria-label="Delete report"
                        className="rounded-lg border p-2 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={16}/>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* {active === "Map View" && (
            <section className="rounded-2xl border bg-white p-6">
              <h3 className="text-xl font-bold">Collection Areas</h3>
              <p className="mb-4 text-sm text-slate-500">Sample areas in Pune.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {["Wakad", "Hinjewadi", "Tathawade", "Baner"].map(a => (
                  <div key={a} className="rounded-xl bg-green-50 p-5">
                    <MapPin className="mb-2 text-green-700"/>
                    <p className="font-semibold">{a}, Pune</p>
                    <p className="text-sm text-slate-500">
                      {reports.filter(r => r.area.toLowerCase().includes(a.toLowerCase())).length} report(s)
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )} */}
          {active === "Map View" && (
            <section className="rounded-2xl border bg-white p-6">
              <h3 className="mb-4 text-xl font-bold">Collection Areas</h3>
              <WasteMap reports={reports} />
            </section>
          )}
          {active === "Workers" && (
            <section className="rounded-2xl border bg-white p-6">
              <h3 className="text-xl font-bold">Collection Workers</h3>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {["Rahul Patil", "Sneha Jadhav"].map((name, i) => (
                  <div key={name} className="rounded-xl bg-green-50 p-5">
                    <Users className="mb-2 text-green-700"/>
                    <p className="font-bold">{name}</p>
                    <p className="text-sm text-slate-500">
                      {i === 0 ? "Wakad" : "Hinjewadi"} collection zone
                    </p>
                                        <p className="mt-2 font-semibold text-green-700">
                      {reports.filter(r => r.assignedTo === name && r.status !== "Resolved").length} open task(s)
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {active === "Recycling" && (
            <section className="rounded-2xl border bg-white p-6">
              <h3 className="text-xl font-bold">Recycling Guide</h3>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  { n: "Plastic", d: "Clean bottles and containers before recycling." },
                  { n: "Paper", d: "Keep paper dry and separate from food waste." },
                  { n: "Organic", d: "Compost vegetable peels and food scraps." },
                  { n: "Glass", d: "Separate glass bottles and jars safely." },
                  { n: "E-Waste", d: "Take electronics to authorized collection centres." },
                  { n: "Metal", d: "Separate clean aluminium and steel items." }
                ].map(x => (
                  <div key={x.n} className="rounded-xl bg-green-50 p-5">
                    <Recycle className="mb-3 text-green-700"/>
                    <h4 className="font-bold">{x.n}</h4>
                    <p className="mt-2 text-sm text-slate-600">{x.d}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <p className="mt-8 text-center text-xs text-slate-400">
            WasteWise · Smart Waste Management · Demo application
          </p>
        </div>
      </main>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={submitReport} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-xl font-bold">Report Waste</h3>
              <button type="button" onClick={() => setShowForm(false)}>
                <X/>
              </button>
            </div>

            <label className="mb-2 block text-sm font-medium">Problem description</label>
            <input required value={title} onChange={e => setTitle(e.target.value)} placeholder="Overflowing garbage bin" className="mb-4 w-full rounded-xl border p-3"/>

            <label className="mb-2 block text-sm font-medium">Area / Location</label>
            <input required value={area} onChange={e => setArea(e.target.value)} placeholder="Wakad, Pune" className="mb-4 w-full rounded-xl border p-3"/>

            <label className="mb-2 block text-sm font-medium">Waste category</label>
            <select value={category} onChange={e => setCategory(e.target.value)} className="mb-5 w-full rounded-xl border p-3">
              {["Mixed Waste", "Plastic", "Organic", "Paper", "Glass", "Metal", "E-Waste"].map(x => <option key={x}>{x}</option>)}
            </select>
            <label className="mb-2 block text-sm font-medium">Priority</label>
            <select value={priority} onChange={e => setPriority(e.target.value)} className="mb-5 w-full rounded-xl border p-3">
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>

                        <div className="mb-5 rounded-xl border border-dashed p-4 text-center text-sm text-slate-500">
              <Camera className="mx-auto mb-2"/>
              <input type="file" accept="image/*" onChange={choosePhoto} />
              {photo && <img src={photo} alt="Preview" className="mx-auto mt-3 h-32 rounded-lg" />}
            </div>

            <button className="w-full rounded-xl bg-green-700 py-3 font-semibold text-white">
              Submit Report
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function Status({ status }) {
  const styles = {
    Pending: "bg-amber-100 text-amber-800",
    "In Progress": "bg-blue-100 text-blue-800",
    Resolved: "bg-green-100 text-green-800"
  };

  return (
    <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${styles[status] || "bg-slate-100"}`}>
      {status}
    </span>
  );
}