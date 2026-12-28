"use client";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { API_ORIGIN } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/gif"];

interface Props {
  value: string[];
  onChange: (urls: string[]) => void;
  multiple?: boolean;
  max?: number;
  label?: string;
}

async function uploadOne(file: File, onProgress: (pct: number) => void): Promise<string> {
  let token: string | null = null;
  try {
    const t = await authClient.token({ fetchOptions: { credentials: "include" } });
    token = t.data?.token ?? null;
  } catch { /* cookie auth still applies */ }
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const fd = new FormData();
    fd.append("image", file);
    xhr.open("POST", `${API_ORIGIN}/api/uploads/image`);
    xhr.withCredentials = true;
    if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      try {
        const body = JSON.parse(xhr.responseText || "{}");
        if (xhr.status >= 200 && xhr.status < 300 && body?.data?.url) {
          onProgress(100);
          resolve(body.data.url);
        } else {
          reject(new Error(body?.message || `Upload failed (${xhr.status})`));
        }
      } catch {
        reject(new Error(`Upload failed (${xhr.status})`));
      }
    };
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.onabort = () => reject(new Error("Upload cancelled"));
    xhr.send(fd);
  });
}

export default function ImageUpload({ value, onChange, multiple = false, max = 6, label }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [currentName, setCurrentName] = useState("");
  const [error, setError] = useState("");

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError("");
    const list = Array.from(files);
    const room = multiple ? max - value.length : 1 - value.length;
    if (room <= 0) { setError(`You can add up to ${multiple ? max : 1} image(s)`); return; }
    const selected = multiple ? list.slice(0, room) : list.slice(0, 1);

    for (const file of selected) {
      if (!ACCEPTED.includes(file.type)) {
        setError(`"${file.name}" is not a supported image type (JPEG, PNG, WebP or GIF)`);
        return;
      }
      if (file.size > MAX_BYTES) {
        setError(`"${file.name}" is larger than 5 MB`);
        return;
      }
    }

    setBusy(true);
    const uploaded: string[] = [];
    try {
      for (const file of selected) {
        setCurrentName(file.name);
        setProgress(0);
        const url = await uploadOne(file, setProgress);
        uploaded.push(url);
      }
      onChange(multiple ? [...value, ...uploaded] : uploaded.slice(0, 1));
      toast.success(uploaded.length === 1 ? "Image uploaded" : `${uploaded.length} images uploaded`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Upload failed";
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
      setProgress(null);
      setCurrentName("");
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function remove(url: string) {
    onChange(value.filter((u) => u !== url));
  }

  return (
    <div>
      {label && <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>}
      <div className="flex flex-wrap gap-3">
        {value.map((url, i) => (
          <div key={`${url}-${i}`} className="group relative h-24 w-32 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={`Uploaded image ${i + 1}`} className="h-full w-full object-cover" />
            {i === 0 && multiple && (
              <span className="absolute bottom-1 left-1 rounded bg-slate-900/70 px-1.5 py-0.5 text-[10px] font-semibold text-white">Cover</span>
            )}
            <button
              type="button"
              onClick={() => remove(url)}
              aria-label="Remove image"
              className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/70 text-white opacity-0 transition hover:bg-red-600 focus:opacity-100 group-hover:opacity-100 max-lg:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        <button
          type="button"
          disabled={busy || (!multiple && value.length >= 1) || (multiple && value.length >= max)}
          onClick={() => inputRef.current?.click()}
          className="flex h-24 w-32 flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-slate-300 bg-white text-xs font-medium text-slate-500 transition hover:border-teal-600 hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-6 w-6 animate-spin text-teal-700" /> : <ImagePlus className="h-6 w-6" />}
          {busy ? "Uploading…" : multiple ? "Add images" : "Upload image"}
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        multiple={multiple}
        className="hidden"
        aria-label={label || "Upload image"}
        onChange={(e) => handleFiles(e.target.files)}
      />
      {busy && progress !== null && (
        <div className="mt-2 max-w-sm" role="status" aria-live="polite">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="truncate">Uploading {currentName}</span>
            <span>{progress}%</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-teal-600 transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}
      {error && <p role="alert" className={cn("mt-2 text-xs text-red-600")}>{error}</p>}
      <p className="mt-1.5 text-xs text-slate-400">JPEG, PNG, WebP or GIF · max 5 MB{multiple ? " · first image is the cover" : ""}</p>
    </div>
  );
}
