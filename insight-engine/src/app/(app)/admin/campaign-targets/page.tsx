"use client";

import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, Save, X, RefreshCw, Download } from "lucide-react";
import { downloadExcel } from "@/lib/excel";

const VEHICLE_TYPES = ["CAR", "BIKE", "THREE WHEELER", "BUS", "TRUCK", "OTHER"] as const;
type VehicleType = (typeof VEHICLE_TYPES)[number];
type MatchField = "modelSlug" | "campaign";

interface Target {
  _id: string;
  label: string;
  slugPatterns: string[];
  target: number;
  vehicleType: VehicleType;
  matchField?: MatchField;
}

const EMPTY: Omit<Target, "_id"> = {
  label: "",
  slugPatterns: [],
  target: 0,
  vehicleType: "CAR",
  matchField: "modelSlug",
};

function fmtNum(n: number) {
  return (n ?? 0).toLocaleString("en-IN");
}

function SlugInput({
  value,
  onChange,
}: {
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const [draft, setDraft] = useState(value.join(", "));
  return (
    <div>
      <input
        value={draft}
        onChange={(e) => {
          setDraft(e.target.value);
          onChange(e.target.value.split(",").map((s) => s.trim()).filter(Boolean));
        }}
        placeholder="tvs_iqube*, revolt_rv* (comma-separated)"
        className="w-full border rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
      />
      <p className="text-xs text-gray-400 mt-0.5">
        Separate patterns with commas. Use trailing * for prefix match.
      </p>
    </div>
  );
}

function MatchFieldBadge({ v }: { v?: MatchField }) {
  return v === "campaign" ? (
    <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium">
      campaign
    </span>
  ) : (
    <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
      modelSlug
    </span>
  );
}

function typeColor(t: VehicleType) {
  switch (t) {
    case "CAR": return "bg-blue-100 text-blue-700";
    case "BIKE": return "bg-purple-100 text-purple-700";
    case "THREE WHEELER": return "bg-orange-100 text-orange-700";
    case "BUS": return "bg-green-100 text-green-700";
    case "TRUCK": return "bg-red-100 text-red-700";
    default: return "bg-gray-100 text-gray-600";
  }
}

export default function CampaignTargetsPage() {
  const [targets, setTargets] = useState<Target[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Omit<Target, "_id">>(EMPTY);
  const [showAdd, setShowAdd] = useState(false);
  const [addDraft, setAddDraft] = useState<Omit<Target, "_id">>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/campaign-targets");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setTargets(await res.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const startEdit = (t: Target) => {
    setEditingId(t._id);
    setEditDraft({ label: t.label, slugPatterns: [...t.slugPatterns], target: t.target, vehicleType: t.vehicleType, matchField: t.matchField ?? "modelSlug" });
    setShowAdd(false);
  };

  const saveEdit = async () => {
    if (!editingId) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/campaign-targets?id=${editingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editDraft),
      });
      if (!res.ok) {
        const b = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(b.error ?? `HTTP ${res.status}`);
      }
      const updated = await res.json() as Target;
      setTargets((prev) => prev.map((t) => (t._id === editingId ? updated : t)));
      setEditingId(null);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/campaign-targets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addDraft),
      });
      if (!res.ok) {
        const b = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(b.error ?? `HTTP ${res.status}`);
      }
      const created = await res.json() as Target;
      setTargets((prev) => [...prev, created]);
      setShowAdd(false);
      setAddDraft(EMPTY);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Add failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, label: string) => {
    if (!confirm(`Delete target "${label}"?`)) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/admin/campaign-targets?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setTargets((prev) => prev.filter((t) => t._id !== id));
    } catch (e) {
      alert(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setDeleting(null);
    }
  };

  const totalTarget = targets.reduce((s, t) => s + t.target, 0);

  const exportExcel = () => {
    downloadExcel(
      targets.map((t) => ({
        Label: t.label,
        "Vehicle Type": t.vehicleType,
        "Slug Patterns": t.slugPatterns.join(", "),
        Target: t.target,
      })),
      "campaign-targets.xlsx",
      { sheetName: "Targets" }
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Campaign Targets</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Manage monthly delivery targets. Changes take effect immediately in the
            Campaign Delivery dashboard. Total:{" "}
            <strong>{fmtNum(totalTarget)}</strong> leads targeted across{" "}
            <strong>{targets.length}</strong> model/campaign groups.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={exportExcel}
            className="flex items-center gap-1.5 border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-1.5 rounded-lg text-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            Export Excel
          </button>
          <button
            onClick={() => void load()}
            className="flex items-center gap-1.5 border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-1.5 rounded-lg text-sm transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            onClick={() => { setShowAdd(true); setEditingId(null); setAddDraft(EMPTY); }}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Target
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Add form */}
      {showAdd && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-3">
          <h3 className="font-semibold text-blue-800">Add New Target</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-600 font-medium">Label</label>
              <input
                value={addDraft.label}
                onChange={(e) => setAddDraft((d) => ({ ...d, label: e.target.value }))}
                placeholder="e.g. TVS IQube"
                className="w-full border rounded px-2 py-1 text-sm mt-0.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div>
              <label className="text-xs text-gray-600 font-medium">Vehicle Type</label>
              <select
                value={addDraft.vehicleType}
                onChange={(e) => setAddDraft((d) => ({ ...d, vehicleType: e.target.value as VehicleType }))}
                className="w-full border rounded px-2 py-1 text-sm mt-0.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                {VEHICLE_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-600 font-medium">Monthly Target</label>
              <input
                type="number"
                min={0}
                value={addDraft.target}
                onChange={(e) => setAddDraft((d) => ({ ...d, target: Number(e.target.value) }))}
                className="w-full border rounded px-2 py-1 text-sm mt-0.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div>
              <label className="text-xs text-gray-600 font-medium">Slug Patterns</label>
              <SlugInput value={addDraft.slugPatterns} onChange={(v) => setAddDraft((d) => ({ ...d, slugPatterns: v }))} />
            </div>
            <div>
              <label className="text-xs text-gray-600 font-medium">Match Against Field</label>
              <select
                value={addDraft.matchField ?? "modelSlug"}
                onChange={(e) => setAddDraft((d) => ({ ...d, matchField: e.target.value as MatchField }))}
                className="w-full border rounded px-2 py-1 text-sm mt-0.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                <option value="modelSlug">modelSlug — vehicle model slug (default)</option>
                <option value="campaign">campaign — campaign name / dealer</option>
              </select>
              <p className="text-xs text-gray-400 mt-0.5">Use &ldquo;campaign&rdquo; for dealer campaigns like Herofincorp</p>
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <button
              onClick={() => void handleAdd()}
              disabled={saving || !addDraft.label}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-1.5 rounded-lg text-sm font-medium"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? "Saving…" : "Save"}
            </button>
            <button
              onClick={() => setShowAdd(false)}
              className="flex items-center gap-1.5 border border-gray-300 text-gray-600 hover:bg-gray-50 px-4 py-1.5 rounded-lg text-sm"
            >
              <X className="w-3.5 h-3.5" />
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Label</th>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Target</th>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Slug Patterns</th>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Match Field</th>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-28">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-gray-400 text-sm">
                    Loading…
                  </td>
                </tr>
              )}
              {!loading && targets.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-gray-400 text-sm">
                    No targets yet. Click &quot;Add Target&quot; to begin.
                  </td>
                </tr>
              )}
              {targets.map((t) =>
                editingId === t._id ? (
                  // ── Edit row ──
                  <tr key={t._id} className="bg-amber-50">
                    <td className="px-3 py-2">
                      <input
                        value={editDraft.label}
                        onChange={(e) => setEditDraft((d) => ({ ...d, label: e.target.value }))}
                        className="w-full border rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <select
                        value={editDraft.vehicleType}
                        onChange={(e) => setEditDraft((d) => ({ ...d, vehicleType: e.target.value as VehicleType }))}
                        className="border rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                      >
                        {VEHICLE_TYPES.map((vt) => <option key={vt}>{vt}</option>)}
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        min={0}
                        value={editDraft.target}
                        onChange={(e) => setEditDraft((d) => ({ ...d, target: Number(e.target.value) }))}
                        className="w-28 border rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <SlugInput
                        value={editDraft.slugPatterns}
                        onChange={(v) => setEditDraft((d) => ({ ...d, slugPatterns: v }))}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <select
                        value={editDraft.matchField ?? "modelSlug"}
                        onChange={(e) => setEditDraft((d) => ({ ...d, matchField: e.target.value as MatchField }))}
                        className="border rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-amber-400"
                      >
                        <option value="modelSlug">modelSlug</option>
                        <option value="campaign">campaign</option>
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex gap-1">
                        <button
                          onClick={() => void saveEdit()}
                          disabled={saving}
                          className="flex items-center gap-1 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white px-2.5 py-1 rounded text-xs font-medium"
                        >
                          <Save className="w-3 h-3" />
                          {saving ? "…" : "Save"}
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="flex items-center gap-1 border border-gray-300 text-gray-600 hover:bg-gray-50 px-2 py-1 rounded text-xs"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  // ── View row ──
                  <tr key={t._id} className="hover:bg-gray-50">
                    <td className="px-4 py-2.5 text-sm font-medium text-gray-800">{t.label}</td>
                    <td className="px-4 py-2.5">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColor(t.vehicleType)}`}>
                        {t.vehicleType}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-sm text-gray-900 font-semibold tabular-nums">
                      {fmtNum(t.target)}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap gap-1">
                        {t.slugPatterns.map((p, i) => (
                          <code
                            key={i}
                            className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-mono"
                          >
                            {p}
                          </code>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-2.5">
                      <MatchFieldBadge v={t.matchField} />
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex gap-1">
                        <button
                          onClick={() => startEdit(t)}
                          className="flex items-center gap-1 text-xs border border-gray-300 text-gray-600 hover:bg-gray-50 px-2 py-1 rounded transition-colors"
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </button>
                        <button
                          onClick={() => void handleDelete(t._id, t.label)}
                          disabled={deleting === t._id}
                          className="flex items-center gap-1 text-xs border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 px-2 py-1 rounded transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                          {deleting === t._id ? "…" : "Del"}
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              )}
              {/* Total row */}
              {targets.length > 0 && (
                <tr className="bg-gray-50 border-t-2 border-gray-300 font-semibold">
                  <td className="px-4 py-2.5 text-sm text-gray-800" colSpan={2}>
                    Total ({targets.length} targets)
                  </td>
                  <td className="px-4 py-2.5 text-sm text-gray-900 tabular-nums">
                    {fmtNum(totalTarget)}
                  </td>
                  <td colSpan={3} />
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
        <strong>Monthly workflow:</strong> Update target numbers here at the start of each month.
        Changes apply immediately to the Campaign Delivery dashboard. Slug patterns use{" "}
        <code className="font-mono bg-amber-100 px-1 rounded">*</code> suffix for prefix matching
        (e.g., <code className="font-mono bg-amber-100 px-1 rounded">tvs_iqube*</code> matches all IQube variants).
      </div>
    </div>
  );
}
