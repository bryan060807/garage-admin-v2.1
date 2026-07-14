"use client";

import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  Bot,
  Box,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleDot,
  Clock3,
  Code2,
  Command,
  Database,
  FileCheck2,
  Gauge,
  GitBranch,
  HardDrive,
  History,
  LayoutDashboard,
  Menu,
  Network,
  RefreshCw,
  RotateCcw,
  Search,
  Server,
  Settings,
  Shield,
  ShieldCheck,
  TerminalSquare,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type Status = "healthy" | "warning" | "offline";
type Service = {
  id: string;
  name: string;
  group: "Windows" | "Fedora" | "Edge";
  description: string;
  status: Status;
  latency: string;
  uptime: string;
  manager: string;
  port: string;
  checks: { label: string; state: "pass" | "warn"; detail: string }[];
};

const services: Service[] = [
  {
    id: "garage-admin-v2",
    name: "Garage Admin v2",
    group: "Windows",
    description: "Operator console & control plane",
    status: "healthy",
    latency: "18 ms",
    uptime: "14d 6h",
    manager: "PM2",
    port: "3010",
    checks: [
      { label: "API health", state: "pass", detail: "HTTP 200 · 18 ms" },
      { label: "Frontend build", state: "pass", detail: "Current bundle ready" },
      { label: "Memory bridge", state: "pass", detail: "Connected · fresh" },
    ],
  },
  {
    id: "trackmaster-api",
    name: "TrackMaster API",
    group: "Windows",
    description: "Track analysis and catalog API",
    status: "warning",
    latency: "684 ms",
    uptime: "2d 18h",
    manager: "PM2",
    port: "3004",
    checks: [
      { label: "API health", state: "pass", detail: "HTTP 200 · 684 ms" },
      { label: "Readiness", state: "warn", detail: "Slow database probe" },
      { label: "Runtime", state: "pass", detail: "Online · 0 restarts" },
    ],
  },
  {
    id: "music-vault-api",
    name: "Music Vault API",
    group: "Windows",
    description: "Read-only music vault access",
    status: "healthy",
    latency: "31 ms",
    uptime: "9d 3h",
    manager: "PM2",
    port: "4050",
    checks: [
      { label: "API health", state: "pass", detail: "HTTP 200 · 31 ms" },
      { label: "Vault root", state: "pass", detail: "Available · read-only" },
      { label: "Public route", state: "pass", detail: "TLS active" },
    ],
  },
  {
    id: "postgres-primary",
    name: "Postgres Primary",
    group: "Fedora",
    description: "Shared durable data store",
    status: "healthy",
    latency: "4 ms",
    uptime: "41d 11h",
    manager: "systemd",
    port: "5432",
    checks: [
      { label: "Connection", state: "pass", detail: "Accepting connections" },
      { label: "Storage", state: "pass", detail: "32% used" },
      { label: "Last backup", state: "pass", detail: "Today at 03:00" },
    ],
  },
  {
    id: "cloudflare-ingress",
    name: "Cloudflare Ingress",
    group: "Edge",
    description: "Public routing and access layer",
    status: "healthy",
    latency: "42 ms",
    uptime: "30d 0h",
    manager: "cloudflared",
    port: "—",
    checks: [
      { label: "Tunnel", state: "pass", detail: "4 connectors active" },
      { label: "Public probe", state: "pass", detail: "HTTP 200 · 42 ms" },
      { label: "Certificate", state: "pass", detail: "Managed · valid" },
    ],
  },
];

const nav = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "services", label: "Services", icon: Server, count: 12 },
  { id: "incidents", label: "Incidents", icon: AlertTriangle, count: 1 },
  { id: "actions", label: "Action queue", icon: ShieldCheck, count: 2 },
  { id: "workers", label: "Evidence", icon: Bot },
  { id: "history", label: "History", icon: History },
];

const activityItems = [
  { time: "05:41", title: "Fresh health evidence collected", detail: "windows-runtime · 12 services", kind: "ok" },
  { time: "05:36", title: "Restart proposal created", detail: "TrackMaster API · awaiting authorization", kind: "warn" },
  { time: "05:29", title: "Repository check passed", detail: "fedora-repo · clean worktree", kind: "ok" },
  { time: "03:00", title: "Nightly backup verified", detail: "postgres-primary · 4.2 GB", kind: "ok" },
];

function StatusDot({ status }: { status: Status }) {
  return <span className={`status-dot status-dot--${status}`} aria-label={status} />;
}

function ServiceIcon({ id }: { id: string }) {
  if (id.includes("postgres")) return <Database size={18} />;
  if (id.includes("cloudflare")) return <Network size={18} />;
  if (id.includes("vault")) return <HardDrive size={18} />;
  if (id.includes("garage")) return <Gauge size={18} />;
  return <Server size={18} />;
}

export default function Home() {
  const [activeView, setActiveView] = useState("overview");
  const [selectedId, setSelectedId] = useState("trackmaster-api");
  const [query, setQuery] = useState("");
  const [commandOpen, setCommandOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(true);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const [refreshed, setRefreshed] = useState(false);

  const selected = services.find((service) => service.id === selectedId) ?? services[0];
  const filteredServices = useMemo(
    () => services.filter((service) => `${service.name} ${service.description} ${service.group}`.toLowerCase().includes(query.toLowerCase())),
    [query]
  );

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((open) => !open);
      }
      if (event.key === "Escape") {
        setCommandOpen(false);
        setReviewOpen(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const openService = (id: string) => {
    setSelectedId(id);
    setDetailOpen(true);
    setCommandOpen(false);
    setActiveView("services");
  };

  const changeView = (id: string) => {
    setActiveView(id);
    setMobileOpen(false);
  };

  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "sidebar--open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><span>G</span></div>
          <div>
            <div className="brand-title">GARAGE ADMIN</div>
            <div className="brand-subtitle">CONTROL ROOM / V2</div>
          </div>
          <button className="icon-button sidebar-close" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={18} /></button>
        </div>

        <button className="command-trigger" onClick={() => setCommandOpen(true)}>
          <Search size={16} />
          <span>Find anything...</span>
          <kbd>⌘ K</kbd>
        </button>

        <nav className="primary-nav" aria-label="Main navigation">
          <div className="nav-label">OPERATIONS</div>
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} className={`nav-item ${activeView === item.id ? "nav-item--active" : ""}`} onClick={() => changeView(item.id)}>
                <Icon size={18} />
                <span>{item.label}</span>
                {item.count ? <span className={`nav-count ${item.id === "incidents" ? "nav-count--alert" : ""}`}>{item.count}</span> : null}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="authority-card">
            <div className="authority-title"><Shield size={15} /> AUTHORITY MODEL</div>
            <div className="authority-flow">
              <span className="authority-step authority-step--active">Observe</span>
              <ChevronRight size={12} />
              <span className="authority-step">Propose</span>
              <ChevronRight size={12} />
              <span className="authority-step">Authorize</span>
            </div>
            <p>No state change bypasses review.</p>
          </div>
          <button className="nav-item"><Settings size={18} /><span>Settings</span></button>
          <div className="operator">
            <div className="operator-avatar">BM</div>
            <div><strong>Bryan</strong><span>Owner · Local</span></div>
            <ChevronDown size={15} />
          </div>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button menu-button" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={20} /></button>
            <div className="breadcrumb"><span>Garage Admin</span><ChevronRight size={14} /><strong>{nav.find((item) => item.id === activeView)?.label}</strong></div>
          </div>
          <div className="topbar-right">
            <div className="system-pill"><span className="live-pulse" /> SYSTEM OPERATIONAL</div>
            <span className="last-sync">Evidence: just now</span>
            <button className={`icon-button ${refreshed ? "is-spinning" : ""}`} onClick={() => { setRefreshed(true); setTimeout(() => setRefreshed(false), 700); }} aria-label="Refresh evidence"><RefreshCw size={17} /></button>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={17} /><span /></button>
          </div>
        </header>

        <div className="content">
          <div className="page-heading">
            <div>
              <span className="eyebrow">TUESDAY, JULY 14 · 05:47</span>
              <h1>{activeView === "overview" ? "Morning, Bryan." : nav.find((item) => item.id === activeView)?.label}</h1>
              <p>{activeView === "overview" ? "Your infrastructure is stable. One service needs attention; nothing is on fire." : "Evidence-first visibility across your AIBRY infrastructure."}</p>
            </div>
            <div className="heading-actions">
              <button className="button button--secondary" onClick={() => setActiveView("history")}><History size={16} /> View history</button>
              <button className="button button--primary" onClick={() => setCommandOpen(true)}><Zap size={16} /> Quick check</button>
            </div>
          </div>

          {activeView === "overview" ? (
            <Overview selected={selected} openService={openService} onReview={() => setReviewOpen(true)} reviewed={reviewed} />
          ) : activeView === "services" ? (
            <ServicesView services={filteredServices} query={query} setQuery={setQuery} selectedId={selectedId} openService={openService} />
          ) : activeView === "incidents" ? (
            <IncidentView openService={openService} />
          ) : activeView === "actions" ? (
            <ActionsView onReview={() => setReviewOpen(true)} reviewed={reviewed} />
          ) : activeView === "workers" ? (
            <EvidenceView />
          ) : (
            <HistoryView />
          )}
        </div>
      </section>

      {detailOpen && (activeView === "services" || activeView === "overview") ? (
        <ServiceDrawer service={selected} onClose={() => setDetailOpen(false)} onReview={() => setReviewOpen(true)} />
      ) : null}

      {commandOpen ? <CommandPalette query={query} setQuery={setQuery} services={filteredServices} openService={openService} close={() => setCommandOpen(false)} changeView={changeView} /> : null}
      {reviewOpen ? <ReviewModal close={() => setReviewOpen(false)} reviewed={reviewed} authorize={() => { setReviewed(true); setReviewOpen(false); }} /> : null}
    </main>
  );
}

function Overview({ selected, openService, onReview, reviewed }: { selected: Service; openService: (id: string) => void; onReview: () => void; reviewed: boolean }) {
  return (
    <div className="overview-grid">
      <section className="hero-status panel">
        <div className="hero-status-copy">
          <span className="eyebrow"><CircleDot size={13} /> LIVE PULSE</span>
          <h2>11 of 12 services are healthy</h2>
          <p>TrackMaster API is responding, but its readiness probe is 6× slower than baseline. No customer-facing outage detected.</p>
          <button className="text-button" onClick={() => openService("trackmaster-api")}>Inspect the slow service <ArrowRight size={15} /></button>
        </div>
        <div className="health-ring" aria-label="92 percent healthy">
          <svg viewBox="0 0 120 120"><circle className="ring-bg" cx="60" cy="60" r="48" /><circle className="ring-value" cx="60" cy="60" r="48" /></svg>
          <div><strong>92%</strong><span>healthy</span></div>
        </div>
      </section>

      <section className="metrics-strip panel">
        <div className="metric"><span>ONLINE</span><strong>11</strong><em className="positive">+ stable</em></div>
        <div className="metric"><span>NEEDS ATTENTION</span><strong>1</strong><em className="warning">slow probe</em></div>
        <div className="metric"><span>OPEN INCIDENTS</span><strong>1</strong><em>low severity</em></div>
        <div className="metric"><span>AWAITING REVIEW</span><strong>{reviewed ? "1" : "2"}</strong><em>no auto-run</em></div>
      </section>

      <section className="panel fleet-panel">
        <div className="panel-heading">
          <div><span className="eyebrow">FLEET</span><h3>Service health</h3></div>
          <button className="text-button">View all 12 <ArrowRight size={14} /></button>
        </div>
        <div className="service-list">
          {services.map((service) => (
            <button className={`service-row ${selected.id === service.id ? "service-row--selected" : ""}`} key={service.id} onClick={() => openService(service.id)}>
              <div className="service-icon"><ServiceIcon id={service.id} /></div>
              <div className="service-name"><strong>{service.name}</strong><span>{service.description}</span></div>
              <span className="host-label">{service.group}</span>
              <div className="service-latency"><strong>{service.latency}</strong><span>latency</span></div>
              <div className={`status-label status-label--${service.status}`}><StatusDot status={service.status} />{service.status === "warning" ? "Degraded" : "Healthy"}</div>
              <ChevronRight size={16} />
            </button>
          ))}
        </div>
      </section>

      <aside className="panel attention-panel">
        <div className="panel-heading"><div><span className="eyebrow">ATTENTION</span><h3>Needs a human</h3></div><span className="count-badge">2</span></div>
        <div className="attention-card attention-card--warning">
          <div className="attention-icon"><AlertTriangle size={18} /></div>
          <div><span className="attention-meta">DEGRADED · 11 MIN AGO</span><strong>TrackMaster readiness is slow</strong><p>Database probe reached 684 ms. Baseline is 110 ms.</p><button className="text-button" onClick={() => openService("trackmaster-api")}>Open evidence <ArrowRight size={14} /></button></div>
        </div>
        <div className="attention-card">
          <div className="attention-icon"><RotateCcw size={18} /></div>
          <div><span className="attention-meta">ACTION · {reviewed ? "REVIEWED" : "AWAITING REVIEW"}</span><strong>Restart TrackMaster API</strong><p>Proposal is prepared. Execution remains locked behind authorization.</p><button className="text-button" onClick={onReview}>{reviewed ? "View authorization" : "Review proposal"} <ArrowRight size={14} /></button></div>
        </div>
      </aside>

      <section className="panel activity-panel">
        <div className="panel-heading"><div><span className="eyebrow">AUDIT TRAIL</span><h3>Recent activity</h3></div><button className="icon-button"><ChevronRight size={16} /></button></div>
        <div className="timeline">
          {activityItems.map((item) => (
            <div className="timeline-item" key={`${item.time}-${item.title}`}>
              <span className={`timeline-dot timeline-dot--${item.kind}`} />
              <time>{item.time}</time>
              <div><strong>{item.title}</strong><span>{item.detail}</span></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function ServicesView({ services, query, setQuery, selectedId, openService }: { services: Service[]; query: string; setQuery: (value: string) => void; selectedId: string; openService: (id: string) => void }) {
  return (
    <section className="panel full-panel">
      <div className="table-toolbar">
        <div className="search-field"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter services, hosts, or status..." /></div>
        <div className="filter-buttons"><button className="chip chip--active">All <span>12</span></button><button className="chip">Windows <span>8</span></button><button className="chip">Fedora <span>3</span></button><button className="chip">Edge <span>1</span></button></div>
      </div>
      <div className="service-table">
        <div className="service-table-head"><span>SERVICE</span><span>HOST</span><span>MANAGER</span><span>UPTIME</span><span>LATENCY</span><span>STATUS</span><span /></div>
        {services.map((service) => (
          <button className={`service-table-row ${selectedId === service.id ? "service-table-row--selected" : ""}`} key={service.id} onClick={() => openService(service.id)}>
            <span className="table-service"><span className="service-icon"><ServiceIcon id={service.id} /></span><span><strong>{service.name}</strong><small>{service.description}</small></span></span>
            <span>{service.group}</span><span>{service.manager}</span><span>{service.uptime}</span><span>{service.latency}</span>
            <span className={`status-label status-label--${service.status}`}><StatusDot status={service.status} />{service.status === "warning" ? "Degraded" : "Healthy"}</span><ChevronRight size={16} />
          </button>
        ))}
      </div>
    </section>
  );
}

function IncidentView({ openService }: { openService: (id: string) => void }) {
  return (
    <div className="two-column-view">
      <section className="panel incident-list-panel">
        <div className="panel-heading"><div><span className="eyebrow">OPEN INCIDENTS</span><h3>1 active</h3></div><button className="chip chip--active">Open</button></div>
        <button className="incident-list-item incident-list-item--active"><span className="severity severity--low">LOW</span><div><strong>Readiness probe above baseline</strong><span>TrackMaster API · opened 11 min ago</span></div><ChevronRight size={16} /></button>
        <div className="empty-quiet"><CheckCircle2 size={18} /><span>No other active incidents.</span></div>
      </section>
      <section className="panel incident-detail">
        <div className="incident-title"><div><span className="severity severity--low">LOW SEVERITY</span><h2>Readiness probe above baseline</h2><p>TrackMaster API is healthy but its database readiness check is responding slowly.</p></div><button className="button button--secondary" onClick={() => openService("trackmaster-api")}>Open service</button></div>
        <div className="evidence-summary"><div><span>FIRST OBSERVED</span><strong>05:36</strong></div><div><span>LATEST PROBE</span><strong>684 ms</strong></div><div><span>BASELINE</span><strong>110 ms</strong></div><div><span>USER IMPACT</span><strong>None detected</strong></div></div>
        <div className="diagnosis-box"><div className="diagnosis-icon"><FileCheck2 size={19} /></div><div><span className="eyebrow">EVIDENCE-BASED DIAGNOSIS</span><strong>Likely transient database contention</strong><p>Health stayed green, memory is stable, and no restart loop exists. Collect another probe before authorizing a restart.</p></div></div>
      </section>
    </div>
  );
}

function ActionsView({ onReview, reviewed }: { onReview: () => void; reviewed: boolean }) {
  return (
    <section className="panel full-panel">
      <div className="panel-heading action-heading"><div><span className="eyebrow">GUARDED WORKFLOW</span><h3>Action queue</h3><p>State-changing work requires fresh evidence and explicit human authorization.</p></div><div className="authority-inline"><span>Observe</span><ChevronRight size={13} /><span>Propose</span><ChevronRight size={13} /><strong>Authorize</strong><ChevronRight size={13} /><span>Apply</span><ChevronRight size={13} /><span>Verify</span></div></div>
      <div className="action-table-head"><span>PROPOSAL</span><span>RISK</span><span>EVIDENCE</span><span>CREATED</span><span>STATE</span><span /></div>
      <button className="action-row" onClick={onReview}><span className="action-name"><span className="action-icon"><RotateCcw size={17} /></span><span><strong>Restart TrackMaster API</strong><small>trackmaster-api · Windows PM2</small></span></span><span className="risk risk--medium">MEDIUM</span><span className="freshness"><Check size={14} /> Fresh · 6m</span><span>05:36</span><span className={`proposal-state ${reviewed ? "proposal-state--reviewed" : ""}`}>{reviewed ? "Authorized" : "Needs review"}</span><ChevronRight size={16} /></button>
      <button className="action-row"><span className="action-name"><span className="action-icon"><GitBranch size={17} /></span><span><strong>Apply memory patch proposal</strong><small>garage-admin-memory · 1 file</small></span></span><span className="risk risk--low">LOW</span><span className="freshness"><Check size={14} /> Fresh · 2m</span><span>05:42</span><span className="proposal-state">Needs review</span><ChevronRight size={16} /></button>
      <div className="action-note"><Shield size={17} /><span><strong>Nothing runs from this screen automatically.</strong> Authorization and execution are separate, audited steps.</span></div>
    </section>
  );
}

function EvidenceView() {
  const workers = [
    { name: "windows-runtime", host: "Windows", status: "Ready", jobs: "12 services · 14 checks", icon: Server },
    { name: "fedora-infra", host: "Fedora", status: "Ready", jobs: "Health · capabilities", icon: Network },
    { name: "fedora-bootstrap", host: "Fedora", status: "Ready", jobs: "Read-only bootstrap evidence", icon: Box },
    { name: "fedora-repo", host: "Fedora", status: "Ready", jobs: "Git · package · syntax", icon: GitBranch },
  ];
  return (
    <div className="evidence-grid">
      <section className="panel workers-panel">
        <div className="panel-heading"><div><span className="eyebrow">EVIDENCE COLLECTORS</span><h3>Workers</h3><p>Bounded, read-only collectors. No shell. No state changes.</p></div><button className="button button--secondary"><RefreshCw size={15} /> Refresh</button></div>
        <div className="worker-grid">
          {workers.map((worker) => { const Icon = worker.icon; return <div className="worker-card" key={worker.name}><div className="worker-card-top"><span className="worker-icon"><Icon size={18} /></span><span className="status-label status-label--healthy"><StatusDot status="healthy" />{worker.status}</span></div><strong>{worker.name}</strong><span>{worker.host} · localhost guarded</span><div className="worker-capability">{worker.jobs}</div><button className="text-button">Inspect capabilities <ArrowRight size={14} /></button></div>; })}
        </div>
      </section>
      <section className="panel repo-panel">
        <div className="panel-heading"><div><span className="eyebrow">REPOSITORY EVIDENCE</span><h3>Latest checks</h3></div><span className="status-label status-label--healthy"><Check size={13} /> Clean</span></div>
        <div className="repo-check"><span className="repo-check-icon"><GitBranch size={16} /></span><div><strong>aibry-worker-bootstrap</strong><span>Clean worktree · main · 05:29</span></div><CheckCircle2 size={17} /></div>
        <div className="repo-check"><span className="repo-check-icon"><Code2 size={16} /></span><div><strong>server.js syntax</strong><span>node_check passed · 05:29</span></div><CheckCircle2 size={17} /></div>
        <div className="repo-check"><span className="repo-check-icon"><FileCheck2 size={16} /></span><div><strong>Package scripts</strong><span>6 scripts inventoried · 05:28</span></div><CheckCircle2 size={17} /></div>
      </section>
    </div>
  );
}

function HistoryView() {
  return (
    <section className="panel full-panel">
      <div className="panel-heading"><div><span className="eyebrow">IMMUTABLE RECORD</span><h3>Audit history</h3><p>Evidence collection, proposals, authorization, execution, and verification.</p></div><button className="button button--secondary">Export view</button></div>
      <div className="history-list">
        {activityItems.concat([{ time: "Yesterday", title: "Garage Admin v2 restarted", detail: "Authorized by Bryan · independently verified", kind: "ok" }]).map((item) => <div className="history-row" key={`${item.time}-${item.title}`}><span className={`history-icon history-icon--${item.kind}`}>{item.kind === "ok" ? <Check size={15} /> : <AlertTriangle size={15} />}</span><div><strong>{item.title}</strong><span>{item.detail}</span></div><time>{item.time}</time><button className="icon-button"><ChevronRight size={15} /></button></div>)}
      </div>
    </section>
  );
}

function ServiceDrawer({ service, onClose, onReview }: { service: Service; onClose: () => void; onReview: () => void }) {
  return (
    <aside className="service-drawer">
      <div className="drawer-header"><div className="drawer-service-icon"><ServiceIcon id={service.id} /></div><div><span className="eyebrow">SERVICE DETAIL</span><h2>{service.name}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close service detail"><X size={18} /></button></div>
      <div className={`drawer-state drawer-state--${service.status}`}><StatusDot status={service.status} /><div><strong>{service.status === "warning" ? "Degraded" : "Operational"}</strong><span>{service.status === "warning" ? "Responding, readiness is slow" : "All checks are passing"}</span></div><span>LIVE</span></div>
      <div className="drawer-stats"><div><span>UPTIME</span><strong>{service.uptime}</strong></div><div><span>LATENCY</span><strong>{service.latency}</strong></div><div><span>PORT</span><strong>{service.port}</strong></div></div>
      <div className="drawer-section"><div className="drawer-section-title"><span>HEALTH CHECKS</span><button className="icon-button"><RefreshCw size={14} /></button></div>{service.checks.map((check) => <div className="health-check" key={check.label}><span className={`check-icon check-icon--${check.state}`}>{check.state === "pass" ? <Check size={14} /> : <AlertTriangle size={14} />}</span><div><strong>{check.label}</strong><span>{check.detail}</span></div><time>now</time></div>)}</div>
      <div className="drawer-section"><div className="drawer-section-title"><span>PROVENANCE</span></div><dl className="detail-list"><div><dt>Host</dt><dd>{service.group}</dd></div><div><dt>Manager</dt><dd>{service.manager}</dd></div><div><dt>Evidence source</dt><dd>windows-runtime</dd></div><div><dt>Collected</dt><dd>just now</dd></div></dl></div>
      {service.status === "warning" ? <div className="drawer-action"><div><span className="eyebrow">GUARDED ACTION</span><strong>Restart proposal is ready</strong><p>Requires explicit authorization. Execution is a separate step.</p></div><button className="button button--primary button--wide" onClick={onReview}><ShieldCheck size={16} /> Review proposal</button></div> : null}
    </aside>
  );
}

function CommandPalette({ query, setQuery, services, openService, close, changeView }: { query: string; setQuery: (value: string) => void; services: Service[]; openService: (id: string) => void; close: () => void; changeView: (id: string) => void }) {
  return (
    <div className="modal-backdrop" onMouseDown={close}>
      <div className="command-palette" onMouseDown={(event) => event.stopPropagation()}>
        <div className="command-input"><Search size={19} /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search services, incidents, actions..." /><kbd>ESC</kbd></div>
        <div className="command-results">
          <span className="command-group-label">SERVICES</span>
          {services.slice(0, 4).map((service, index) => <button className="command-result" key={service.id} onClick={() => openService(service.id)}><span className="service-icon"><ServiceIcon id={service.id} /></span><div><strong>{service.name}</strong><span>{service.group} · {service.description}</span></div><span className={`status-label status-label--${service.status}`}><StatusDot status={service.status} />{service.status}</span>{index === 0 ? <kbd>↵</kbd> : null}</button>)}
          <span className="command-group-label">JUMP TO</span>
          <div className="command-shortcuts"><button onClick={() => { changeView("incidents"); close(); }}><AlertTriangle size={16} />Incidents</button><button onClick={() => { changeView("actions"); close(); }}><ShieldCheck size={16} />Action queue</button><button onClick={() => { changeView("workers"); close(); }}><Bot size={16} />Evidence</button></div>
        </div>
        <div className="command-footer"><span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span><span><kbd>↵</kbd> Open</span><span><kbd>ESC</kbd> Close</span></div>
      </div>
    </div>
  );
}

function ReviewModal({ close, authorize, reviewed }: { close: () => void; authorize: () => void; reviewed: boolean }) {
  return (
    <div className="modal-backdrop" onMouseDown={close}>
      <div className="review-modal" onMouseDown={(event) => event.stopPropagation()}>
        <div className="review-header"><div className="review-icon"><ShieldCheck size={22} /></div><div><span className="eyebrow">HUMAN AUTHORIZATION</span><h2>Restart TrackMaster API</h2></div><button className="icon-button" onClick={close}><X size={18} /></button></div>
        <div className="review-warning"><AlertTriangle size={17} /><span><strong>Medium-risk state change.</strong> This interrupts the service briefly. Nothing will execute from this prototype.</span></div>
        <div className="review-section"><span className="review-label">WHY THIS WAS PROPOSED</span><p>Readiness latency is 684 ms, approximately 6× above its recent baseline. The service is still responding and no users appear affected.</p></div>
        <div className="review-evidence"><div><CheckCircle2 size={16} /><span><strong>Service identity confirmed</strong><small>trackmaster-api · PM2 · Windows</small></span></div><div><CheckCircle2 size={16} /><span><strong>Evidence is fresh</strong><small>Collected 6 minutes ago</small></span></div><div><CheckCircle2 size={16} /><span><strong>Rollback path available</strong><small>PM2 will preserve last known process definition</small></span></div></div>
        <div className="review-flow"><span className="complete">Observe <Check size={12} /></span><ChevronRight size={13} /><span className="complete">Propose <Check size={12} /></span><ChevronRight size={13} /><span className="current">Authorize</span><ChevronRight size={13} /><span>Apply</span><ChevronRight size={13} /><span>Verify</span></div>
        <div className="review-actions"><button className="button button--secondary" onClick={close}>Cancel</button><button className="button button--primary" onClick={authorize} disabled={reviewed}>{reviewed ? <><Check size={16} /> Authorized</> : <><ShieldCheck size={16} /> Authorize proposal</>}</button></div>
        <p className="prototype-note">Demo behavior only — no runtime action is connected.</p>
      </div>
    </div>
  );
}
