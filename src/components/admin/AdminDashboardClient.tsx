"use client";

import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  FolderSync,
  Inbox,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Settings,
  Tag,
  Video,
} from "lucide-react";
import { useState } from "react";
import { formatCurrency } from "@/lib/constants";
import type {
  DriveSyncState,
  EnquiryRecord,
  EnquiryStatus,
  PricingPackage,
  ProjectRecord,
  StudioSettings,
} from "@/lib/types";

interface AdminDashboardClientProps {
  initialAuthenticated: boolean;
  initialProjects: ProjectRecord[];
  initialPricing: PricingPackage[];
  initialEnquiries: EnquiryRecord[];
  initialSyncState: DriveSyncState;
  initialSettings: StudioSettings;
}

type AdminTab = "portfolio" | "drive" | "pricing" | "enquiries" | "settings";

export function AdminDashboardClient({
  initialAuthenticated,
  initialProjects,
  initialPricing,
  initialEnquiries,
  initialSyncState,
  initialSettings,
}: AdminDashboardClientProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>("portfolio");
  const [projects, setProjects] = useState(initialProjects);
  const [pricing, setPricing] = useState(initialPricing);
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [syncState, setSyncState] = useState(initialSyncState);
  const [settings, setSettings] = useState(initialSettings);
  const [syncing, setSyncing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  }

  async function refreshAll() {
    const [pRes, prRes, eRes, dRes, sRes] = await Promise.all([
      fetch("/api/admin/projects"),
      fetch("/api/admin/pricing"),
      fetch("/api/admin/enquiries"),
      fetch("/api/admin/drive/sync"),
      fetch("/api/admin/settings"),
    ]);
    if (pRes.ok) setProjects((await pRes.json()).projects);
    if (prRes.ok) setPricing((await prRes.json()).pricing);
    if (eRes.ok) setEnquiries((await eRes.json()).enquiries);
    if (dRes.ok) setSyncState((await dRes.json()).syncState);
    if (sRes.ok) setSettings((await sRes.json()).settings);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoggingIn(true);
    setAuthError(null);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setLoggingIn(false);
    if (!res.ok) {
      setAuthError("Incorrect admin password.");
      return;
    }
    setAuthenticated(true);
    setPassword("");
    await refreshAll();
  }

  async function handleLogout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthenticated(false);
  }

  async function patchProject(id: string, patch: Partial<ProjectRecord>) {
    const res = await fetch("/api/admin/projects", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) {
      const { project } = (await res.json()) as { project: ProjectRecord };
      setProjects((prev) => prev.map((p) => (p.id === id ? project : p)));
      notify("Project updated.");
    }
  }

  async function handleSyncNow() {
    setSyncing(true);
    const res = await fetch("/api/admin/drive/sync", { method: "POST" });
    setSyncing(false);
    if (res.ok) {
      const data = await res.json();
      setSyncState(data.syncState);
      await refreshAll();
      notify(
        data.syncState.configured
          ? "Google Drive sync completed."
          : "Drive credentials not configured yet.",
      );
    }
  }

  async function patchPricing(id: string, patch: Partial<PricingPackage>) {
    const res = await fetch("/api/admin/pricing", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) {
      const data = await res.json();
      setPricing((prev) => prev.map((p) => (p.id === id ? data.package : p)));
      notify("Pricing package saved.");
    }
  }

  async function patchEnquiry(id: string, status: EnquiryStatus) {
    const res = await fetch("/api/admin/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setEnquiries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status } : e)),
      );
      notify("Enquiry status updated.");
    }
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      notify("Studio settings saved.");
    }
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-rk-black px-5">
        <div className="w-full max-w-md border border-rk-border-strong bg-rk-charcoal p-8">
          <div className="flex items-center gap-3">
            <span className="relative block h-12 w-12 overflow-hidden rounded-[2px] ring-1 ring-rk-yellow/60">
              <Image
                src="/brand/rk-logo.jpg"
                alt="RK Media Works"
                fill
                sizes="48px"
                className="object-cover"
              />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold text-rk-white">
                Studio Admin Console
              </h1>
              <p className="slate-label text-rk-yellow">RK Media Works</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-8 space-y-4">
            <label className="block">
              <span className="slate-label text-rk-grey">Admin Password</span>
              <input
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter ADMIN_PASSWORD"
                className="mt-2 w-full border border-rk-border bg-rk-black px-4 py-3 text-sm text-rk-white focus:border-rk-yellow focus:outline-none"
              />
            </label>
            {authError ? (
              <p role="alert" className="text-xs text-rk-red">
                {authError}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={loggingIn}
              className="flex w-full items-center justify-center gap-2 bg-rk-yellow py-3.5 font-mono text-xs font-semibold tracking-[0.14em] text-rk-black uppercase"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              {loggingIn ? "Signing in..." : "Unlock Console"}
            </button>
          </form>
          <p className="mt-5 text-[11px] leading-relaxed text-rk-muted">
            Local default password: <code>rkmedia2026</code> (override with{" "}
            <code>ADMIN_PASSWORD</code> in <code>.env.local</code>).
          </p>
          <Link
            href="/india"
            className="mt-6 inline-block slate-label text-rk-grey hover:text-rk-yellow"
          >
            ← Back to Website
          </Link>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof Video }> = [
    { id: "portfolio", label: "Portfolio", icon: Video },
    { id: "drive", label: "Google Drive", icon: FolderSync },
    { id: "pricing", label: "Pricing", icon: Tag },
    { id: "enquiries", label: `Enquiries (${enquiries.length})`, icon: Inbox },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-rk-black text-rk-white">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-rk-border bg-rk-charcoal/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="relative block h-9 w-9 overflow-hidden rounded-[2px] ring-1 ring-rk-yellow/50">
              <Image
                src="/brand/rk-logo.jpg"
                alt="RK Media Works"
                fill
                sizes="36px"
                className="object-cover"
              />
            </span>
            <div>
              <p className="font-display text-xl font-bold leading-none text-rk-white">
                RK Admin Desk
              </p>
              <p className="mt-1 slate-label text-rk-yellow">Protected Session</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/india"
              className="hidden border border-rk-border px-3 py-2 font-mono text-[10px] tracking-[0.12em] text-rk-white/80 uppercase hover:border-rk-yellow hover:text-rk-yellow sm:inline-block"
            >
              View Live Site →
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 border border-rk-border px-3 py-2 font-mono text-[10px] tracking-[0.12em] text-rk-grey uppercase hover:border-rk-red hover:text-rk-red"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8">
        {/* Toast */}
        {toast ? (
          <div
            role="status"
            className="fixed right-5 bottom-5 z-50 flex items-center gap-2 border border-rk-yellow bg-rk-charcoal px-4 py-3 font-mono text-xs text-rk-yellow shadow-xl"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {toast}
          </div>
        ) : null}

        {/* Tab Bar */}
        <nav aria-label="Admin sections" className="flex gap-2 overflow-x-auto border-b border-rk-border pb-4">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex shrink-0 items-center gap-2 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                  active
                    ? "bg-rk-yellow font-semibold text-rk-black"
                    : "border border-rk-border text-rk-white/80 hover:border-rk-yellow hover:text-rk-yellow"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* TAB 1 — PORTFOLIO */}
        {tab === "portfolio" ? (
          <section className="mt-8 space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="border border-rk-border bg-rk-charcoal p-5">
                <p className="slate-label text-rk-grey">Total Projects</p>
                <p className="mt-2 font-display text-4xl font-bold text-rk-white">
                  {projects.length}
                </p>
              </div>
              <div className="border border-rk-border bg-rk-charcoal p-5">
                <p className="slate-label text-rk-grey">Published</p>
                <p className="mt-2 font-display text-4xl font-bold text-rk-yellow">
                  {projects.filter((p) => p.status === "published").length}
                </p>
              </div>
              <div className="border border-rk-border bg-rk-charcoal p-5">
                <p className="slate-label text-rk-grey">Awaiting Approval</p>
                <p className="mt-2 font-display text-4xl font-bold text-rk-white">
                  {projects.filter((p) => p.status === "pending_approval").length}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {projects.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col gap-4 border border-rk-border bg-rk-charcoal p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="relative h-16 w-24 shrink-0 overflow-hidden bg-rk-black">
                      <Image
                        src={p.posterUrl}
                        alt={p.title}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="slate-label text-rk-yellow">{p.driveFolderName}</p>
                      <h2 className="font-display text-xl font-bold text-rk-white">
                        {p.title}
                      </h2>
                      <p className="font-mono text-[10px] text-rk-grey uppercase">
                        {p.aspectRatio} • {p.sourceLabel === "drive_synced" ? "Drive Synced" : "Studio Slot"}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => patchProject(p.id, { featured: !p.featured, isBestOfWorks: !p.isBestOfWorks })}
                      className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] border ${
                        p.isBestOfWorks
                          ? "border-rk-yellow bg-rk-yellow/15 text-rk-yellow"
                          : "border-rk-border text-rk-grey"
                      }`}
                    >
                      {p.isBestOfWorks ? "Featured" : "Mark Featured"}
                    </button>
                    <select
                      aria-label={`Publication status for ${p.title}`}
                      value={p.status}
                      onChange={(e) =>
                        patchProject(p.id, {
                          status: e.target.value as ProjectRecord["status"],
                        })
                      }
                      className="border border-rk-border bg-rk-black px-3 py-1.5 font-mono text-[10px] text-rk-white uppercase"
                    >
                      <option value="published">Published</option>
                      <option value="pending_approval">Pending Approval</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* TAB 2 — GOOGLE DRIVE AUTOMATION */}
        {tab === "drive" ? (
          <section className="mt-8 space-y-6">
            <div className="flex flex-col justify-between gap-4 border border-rk-border bg-rk-charcoal p-6 sm:flex-row sm:items-center">
              <div>
                <p className="slate-label text-rk-yellow">Google Drive API Integration</p>
                <h2 className="mt-1 font-display text-3xl font-bold text-rk-white">
                  Root Folder: <code className="text-xl text-rk-white/90">{syncState.rootFolderId}</code>
                </h2>
                <p className="mt-2 text-xs text-rk-grey">
                  Status:{" "}
                  <span className="font-mono uppercase text-rk-yellow">
                    {syncState.lastStatus.replace("_", " ")}
                  </span>{" "}
                  • Last Sync: {syncState.lastSyncAt ? new Date(syncState.lastSyncAt).toLocaleString() : "Never"}
                </p>
              </div>
              <button
                type="button"
                onClick={handleSyncNow}
                disabled={syncing}
                className="inline-flex shrink-0 items-center justify-center gap-2 bg-rk-yellow px-5 py-3 font-mono text-xs font-semibold tracking-[0.12em] text-rk-black uppercase disabled:opacity-60"
              >
                {syncing ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                )}
                Sync Now
              </button>
            </div>

            {!syncState.configured ? (
              <div className="border border-rk-yellow/50 bg-rk-yellow/5 p-6 text-sm">
                <p className="font-mono text-xs font-semibold tracking-[0.12em] text-rk-yellow uppercase">
                  Setup Required to Connect Shared Drive Folder
                </p>
                <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-rk-white/85">
                  <li>Create a Google Cloud Service Account with Google Drive API enabled.</li>
                  <li>
                    Share the Google Drive folder <code>1_qPPlXMTr2M_IGJt52b4U4WLJDM-fhC-</code>{" "}
                    (currently under <em>Shared with me &gt; Portfolio</em>) as Viewer with that
                    service account email.
                  </li>
                  <li>
                    Add <code>GOOGLE_SERVICE_ACCOUNT_EMAIL</code> and{" "}
                    <code>GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY</code> into <code>.env.local</code>.
                  </li>
                  <li>
                    Click <strong>Sync Now</strong> — newly detected items enter{" "}
                    <em>Pending Approval</em> until you approve them.
                  </li>
                </ol>
              </div>
            ) : null}

            <div className="border border-rk-border bg-rk-charcoal p-6">
              <h3 className="slate-label text-rk-grey">Sync Logs</h3>
              <ul className="mt-4 space-y-2 font-mono text-xs">
                {syncState.logs.map((log) => (
                  <li
                    key={log.id}
                    className="border-b border-rk-border/60 pb-2 text-rk-white/80"
                  >
                    <span
                      className={
                        log.level === "error"
                          ? "text-rk-red"
                          : log.level === "warn"
                            ? "text-rk-yellow"
                            : "text-rk-grey"
                      }
                    >
                      [{log.level.toUpperCase()}]
                    </span>{" "}
                    {log.message}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        {/* TAB 3 — PRICING (Independent INR & USD) */}
        {tab === "pricing" ? (
          <section className="mt-8 space-y-6">
            <p className="text-xs text-rk-grey">
              India (INR) and Global (USD) values are stored independently — changing one
              never auto-converts the other.
            </p>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {pricing.map((pkg) => (
                <div
                  key={pkg.id}
                  className="border border-rk-border bg-rk-charcoal p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="slate-label text-rk-yellow">
                      {pkg.region} • {pkg.currency}
                    </span>
                    <span className="font-mono text-xs text-rk-white">
                      {formatCurrency(pkg.priceAmount, pkg.currency)}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-rk-white">
                    {pkg.name}
                  </h3>
                  <label className="block">
                    <span className="slate-label text-rk-grey">
                      Price ({pkg.currency})
                    </span>
                    <input
                      type="number"
                      defaultValue={pkg.priceAmount}
                      onBlur={(e) =>
                        patchPricing(pkg.id, { priceAmount: Number(e.target.value) })
                      }
                      className="mt-1 w-full border border-rk-border bg-rk-black px-3 py-2 text-sm text-rk-white"
                    />
                  </label>
                  <label className="block">
                    <span className="slate-label text-rk-grey">Revisions Note</span>
                    <input
                      type="text"
                      defaultValue={pkg.revisions}
                      onBlur={(e) => patchPricing(pkg.id, { revisions: e.target.value })}
                      className="mt-1 w-full border border-rk-border bg-rk-black px-3 py-2 text-sm text-rk-white"
                    />
                  </label>
                  <label className="block">
                    <span className="slate-label text-rk-grey">Turnaround Note</span>
                    <input
                      type="text"
                      defaultValue={pkg.turnaround}
                      onBlur={(e) => patchPricing(pkg.id, { turnaround: e.target.value })}
                      className="mt-1 w-full border border-rk-border bg-rk-black px-3 py-2 text-sm text-rk-white"
                    />
                  </label>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* TAB 4 — ENQUIRIES */}
        {tab === "enquiries" ? (
          <section className="mt-8 space-y-4">
            {enquiries.length === 0 ? (
              <div className="border border-rk-border bg-rk-charcoal p-12 text-center">
                <p className="font-display text-2xl text-rk-white">No Enquiries Yet</p>
                <p className="mt-2 text-xs text-rk-grey">
                  Submissions from the website&apos;s Start a Project modal appear here automatically.
                </p>
              </div>
            ) : (
              enquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="border border-rk-border bg-rk-charcoal p-5"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <p className="slate-label text-rk-yellow">
                        {enq.region} • {enq.projectType} • {enq.budget}
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-bold text-rk-white">
                        {enq.name}{" "}
                        <span className="font-mono text-xs font-normal text-rk-grey">
                          ({enq.country})
                        </span>
                      </h3>
                      <p className="mt-1 text-xs text-rk-white/80">
                        {enq.email} {enq.phone ? `• ${enq.phone}` : ""}
                      </p>
                      <p className="mt-3 text-sm text-rk-grey">{enq.message}</p>
                    </div>
                    <select
                      aria-label={`Status for enquiry from ${enq.name}`}
                      value={enq.status}
                      onChange={(e) =>
                        patchEnquiry(enq.id, e.target.value as EnquiryStatus)
                      }
                      className="border border-rk-border bg-rk-black px-3 py-2 font-mono text-[11px] text-rk-white uppercase"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="quoted">Quoted</option>
                      <option value="booked">Booked</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </section>
        ) : null}

        {/* TAB 5 — SETTINGS */}
        {tab === "settings" ? (
          <form
            onSubmit={saveSettings}
            className="mt-8 max-w-2xl space-y-4 border border-rk-border bg-rk-charcoal p-6"
          >
            <h2 className="font-display text-3xl font-bold text-rk-white">
              Studio Contact &amp; Sync Settings
            </h2>
            <label className="block">
              <span className="slate-label text-rk-grey">Contact Email</span>
              <input
                type="email"
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                placeholder="studio@yourdomain.com"
                className="mt-1.5 w-full border border-rk-border bg-rk-black px-3.5 py-2.5 text-sm text-rk-white"
              />
            </label>
            <label className="block">
              <span className="slate-label text-rk-grey">WhatsApp Number</span>
              <input
                type="text"
                value={settings.whatsapp}
                onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
                placeholder="+91XXXXXXXXXX"
                className="mt-1.5 w-full border border-rk-border bg-rk-black px-3.5 py-2.5 text-sm text-rk-white"
              />
            </label>
            <label className="block">
              <span className="slate-label text-rk-grey">Instagram URL</span>
              <input
                type="url"
                value={settings.instagram}
                onChange={(e) => setSettings({ ...settings, instagram: e.target.value })}
                placeholder="https://instagram.com/..."
                className="mt-1.5 w-full border border-rk-border bg-rk-black px-3.5 py-2.5 text-sm text-rk-white"
              />
            </label>
            <label className="block">
              <span className="slate-label text-rk-grey">YouTube URL</span>
              <input
                type="url"
                value={settings.youtube}
                onChange={(e) => setSettings({ ...settings, youtube: e.target.value })}
                placeholder="https://youtube.com/..."
                className="mt-1.5 w-full border border-rk-border bg-rk-black px-3.5 py-2.5 text-sm text-rk-white"
              />
            </label>
            <label className="flex items-center gap-3 pt-2 text-sm text-rk-white/85">
              <input
                type="checkbox"
                checked={settings.autoPublishDrive}
                onChange={(e) =>
                  setSettings({ ...settings, autoPublishDrive: e.target.checked })
                }
                className="h-4 w-4 accent-[#ffd000]"
              />
              Auto-publish newly synced Google Drive files (off recommended)
            </label>
            <button
              type="submit"
              className="mt-2 bg-rk-yellow px-6 py-3 font-mono text-xs font-semibold tracking-[0.14em] text-rk-black uppercase"
            >
              Save Settings
            </button>
          </form>
        ) : null}
      </main>
    </div>
  );
}
