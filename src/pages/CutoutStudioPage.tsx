import { ArrowLeft, Check, Copy, ImagePlus, Loader2, Sparkles, Upload } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { OrganicPortrait } from "../components/OrganicPortrait";
import type { TeamMember } from "../data/teamData";

interface ProcessedPortrait {
  slug: string;
  photo: string;
  sizeKb: number;
  faceDetected?: boolean;
  seconds?: number;
  updatedAt?: number;
}

interface QueueEntry {
  id: string;
  filename: string;
  status: "queued" | "processing" | "done" | "error";
  error?: string;
  result?: ProcessedPortrait;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

function slugToDisplayName(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/**
 * DEV-ONLY BULK TEAM PORTRAIT CUTOUT STUDIO (`http://localhost:3000/#/cutout-studio`):
 * Drag and drop 1 or 60+ raw student photos at once. Each photo is automatically segmented
 * locally via `scripts/cutout-team-photos.py` (BiRefNet-Portrait, zero AI face alteration),
 * smart-cropped chest-up, color-decontaminated, saved directly to `public/photos/team/<slug>.webp`,
 * and previewed live inside the website's Old Bordeaux `<OrganicPortrait>` silhouette!
 */
export function CutoutStudioPage({ onBackHome }: { onBackHome: () => void }) {
  const [smartCrop, setSmartCrop] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [existing, setExisting] = useState<ProcessedPortrait[]>([]);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadManifest = useCallback(async () => {
    try {
      const res = await fetch("/__api/cutout-manifest");
      const data = await res.json();
      if (data.ok && Array.isArray(data.files)) {
        setExisting(data.files);
      }
    } catch {
      // ignore outside dev server
    }
  }, []);

  useEffect(() => {
    loadManifest();
  }, [loadManifest]);

  const processFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
      if (files.length === 0) return;

      const entries: QueueEntry[] = files.map((f, i) => ({
        id: `${Date.now()}-${i}-${f.name}`,
        filename: f.name,
        status: "queued",
      }));
      setQueue((prev) => [...entries, ...prev]);

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const entryId = entries[i].id;

        setQueue((prev) =>
          prev.map((item) => (item.id === entryId ? { ...item, status: "processing" } : item))
        );

        try {
          const dataBase64 = await fileToBase64(file);
          const res = await fetch("/__api/cutout-upload", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              filename: file.name,
              dataBase64,
              smartCrop,
            }),
          });
          const data = await res.json();
          if (!data.ok) {
            throw new Error(data.error || "Cutout failed");
          }
          const portrait: ProcessedPortrait = {
            slug: data.slug,
            photo: `${data.output}?t=${Date.now()}`,
            sizeKb: data.sizeKb,
            faceDetected: data.faceDetected,
            seconds: data.seconds,
            updatedAt: Date.now(),
          };
          setQueue((prev) =>
            prev.map((item) =>
              item.id === entryId ? { ...item, status: "done", result: portrait } : item
            )
          );
          await loadManifest();
        } catch (err) {
          setQueue((prev) =>
            prev.map((item) =>
              item.id === entryId
                ? {
                    ...item,
                    status: "error",
                    error: err instanceof Error ? err.message : String(err),
                  }
                : item
            )
          );
        }
      }
    },
    [smartCrop, loadManifest]
  );

  const copySnippet = (slug: string, photoPath: string) => {
    const cleanPath = photoPath.split("?")[0];
    navigator.clipboard.writeText(`photo: "${cleanPath}",`);
    setCopiedSlug(slug);
    window.setTimeout(() => setCopiedSlug(null), 1600);
  };

  const copyAllSnippets = () => {
    const lines = existing
      .map((item) => `  "${item.slug}": "${item.photo.split("?")[0]}",`)
      .join("\n");
    navigator.clipboard.writeText(`{\n${lines}\n}`);
    setCopiedSlug("__all__");
    window.setTimeout(() => setCopiedSlug(null), 1800);
  };

  const doneCount = queue.filter((q) => q.status === "done").length;
  const activeCount = queue.filter((q) => q.status === "queued" || q.status === "processing").length;

  return (
    <section
      data-nav-theme="linen"
      className="min-h-screen bg-[#e6dfd1] text-[#2a1415] pt-[88px] pb-20 px-4 sm:px-8 lg:px-12"
    >
      <div className="max-w-[1280px] mx-auto">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#4e0b0c]/15">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="editorial-link inline-flex items-center gap-1.5 font-arch font-bold text-[11px] uppercase tracking-[0.16em] text-[#6a494a] hover:text-[#4e0b0c] cursor-pointer"
            >
              <ArrowLeft size={13} />
              <span>Back</span>
            </button>
            <span className="text-[#4e0b0c]/30">/</span>
            <h1 className="font-display font-bold text-xl sm:text-2xl text-[#4e0b0c]">
              Bulk Portrait Cutout Studio
            </h1>
            <span className="rounded-full bg-[#4e0b0c]/10 px-2.5 py-0.5 font-arch font-bold text-[10px] uppercase tracking-[0.18em] text-[#4e0b0c]">
              Dev Tool · Local AI Matting
            </span>
          </div>

          <label className="inline-flex items-center gap-2.5 text-sm font-serif text-[#4e0b0c] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={smartCrop}
              onChange={(e) => setSmartCrop(e.target.checked)}
              className="accent-[#4e0b0c] w-4 h-4 cursor-pointer"
            />
            <span>Auto Chest-Up Smart Framing (Recommended for 60+ mixed photos)</span>
          </label>
        </div>

        {/* Drag & Drop Multi-File Upload Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            processFiles(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`mt-7 rounded-2xl border-2 border-dashed p-8 sm:p-12 text-center transition-all cursor-pointer ${
            isDragging
              ? "border-[#4e0b0c] bg-[#f1ede4]"
              : "border-[#4e0b0c]/30 bg-[#f1ede4]/65 hover:border-[#4e0b0c]/60 hover:bg-[#f1ede4]"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files) processFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <div className="mx-auto w-14 h-14 rounded-full bg-[#4e0b0c]/10 flex items-center justify-center text-[#4e0b0c] mb-4">
            {activeCount > 0 ? <Loader2 size={26} className="animate-spin" /> : <Upload size={26} />}
          </div>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-[#4e0b0c]">
            Drop 1 or 60+ Raw Member Photos Here
          </h2>
          <p className="mt-2 font-body text-sm sm:text-base text-[#5a3b3c] max-w-xl mx-auto">
            Name each file after the student (e.g.{" "}
            <code className="px-1.5 py-0.5 rounded bg-[#4e0b0c]/8 text-[#4e0b0c] text-xs">
              zeyan-shahid-khan.jpg
            </code>
            ). Every upload is cut out locally with zero AI face distortion, decontaminated for
            zero halo, and saved directly to{" "}
            <code className="px-1.5 py-0.5 rounded bg-[#4e0b0c]/8 text-[#4e0b0c] text-xs">
              public/photos/team/
            </code>
            .
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#4e0b0c] text-[#f1ede4] px-5 py-2.5 font-arch font-bold text-[11px] uppercase tracking-[0.18em]">
            <ImagePlus size={14} />
            <span>Select Photos</span>
          </div>
        </div>

        {/* Live Queue Status */}
        {queue.length > 0 && (
          <div className="mt-6 rounded-xl bg-[#f1ede4] border border-[#4e0b0c]/15 p-4">
            <div className="flex items-center justify-between text-xs font-arch uppercase tracking-[0.16em] text-[#4e0b0c] mb-3">
              <span className="inline-flex items-center gap-1.5 font-bold">
                <Sparkles size={13} />
                Upload Queue ({doneCount} / {queue.length} completed)
              </span>
              {activeCount > 0 && <span className="text-[#5f839e]">Processing locally…</span>}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-44 overflow-y-auto pr-1">
              {queue.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-[#e6dfd1]/75 px-3 py-2 text-xs"
                >
                  <span className="truncate font-medium text-[#2a1415]">{item.filename}</span>
                  {item.status === "queued" && (
                    <span className="text-[#6a494a] shrink-0">Queued</span>
                  )}
                  {item.status === "processing" && (
                    <span className="inline-flex items-center gap-1 text-[#5f839e] shrink-0 font-semibold">
                      <Loader2 size={12} className="animate-spin" />
                      Cutting…
                    </span>
                  )}
                  {item.status === "done" && (
                    <span className="text-emerald-800 shrink-0 font-semibold">
                      ✓ {item.result?.sizeKb} KB ({item.result?.seconds}s)
                    </span>
                  )}
                  {item.status === "error" && (
                    <span className="text-red-700 shrink-0" title={item.error}>
                      Error
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Saved Cutouts Live Preview Grid inside Actual <OrganicPortrait /> */}
        <div className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className="font-display font-bold text-lg sm:text-xl text-[#4e0b0c]">
              Ready Cutouts in{" "}
              <code className="text-sm font-normal bg-[#4e0b0c]/10 px-2 py-0.5 rounded">
                public/photos/team/
              </code>{" "}
              ({existing.length})
            </h2>
            {existing.length > 0 && (
              <button
                type="button"
                onClick={copyAllSnippets}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#4e0b0c]/30 px-4 py-1.5 font-arch font-bold text-[11px] uppercase tracking-[0.16em] text-[#4e0b0c] hover:bg-[#4e0b0c] hover:text-[#f1ede4] transition-colors cursor-pointer"
              >
                {copiedSlug === "__all__" ? <Check size={13} /> : <Copy size={13} />}
                <span>{copiedSlug === "__all__" ? "Copied JSON Map" : "Copy All Paths"}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {existing.map((item, idx) => {
              const previewMember: TeamMember = {
                id: item.slug,
                seatNo: String(idx + 1),
                name: slugToDisplayName(item.slug),
                role: "Core Committee Member",
                initials: item.slug.slice(0, 2).toUpperCase(),
                photo: `${item.photo}?v=${Math.floor(item.updatedAt ?? 1)}`,
              };
              return (
                <div
                  key={item.slug}
                  className="group flex flex-col items-center text-center rounded-2xl bg-[#f1ede4]/65 border border-[#4e0b0c]/12 p-4"
                >
                  <OrganicPortrait
                    member={previewMember}
                    shapeIndex={idx}
                    variant="bordeaux"
                    editorialDuotone={true}
                    className="w-[148px]"
                  />
                  <p className="mt-2 font-display font-bold text-sm text-[#4e0b0c] leading-tight">
                    {previewMember.name}
                  </p>
                  <p className="text-[11px] text-[#6a494a] mt-0.5">{item.sizeKb} KB · WebP</p>
                  <button
                    type="button"
                    onClick={() => copySnippet(item.slug, item.photo)}
                    className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#4e0b0c]/8 hover:bg-[#4e0b0c] text-[#4e0b0c] hover:text-[#f1ede4] px-2.5 py-1 text-[10px] font-arch font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer"
                  >
                    {copiedSlug === item.slug ? <Check size={11} /> : <Copy size={11} />}
                    <span>{copiedSlug === item.slug ? "Copied" : "Copy Path"}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
