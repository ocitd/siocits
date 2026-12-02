"use client";

import { useState } from "react";
import { UploadButton } from "@/lib/uploadthing/client";

type MediaItem = { id: string; url: string; name: string };

export function MediaPicker({ name, label, defaultValue = "", files }: { name: string; label: string; defaultValue?: string | null; files: MediaItem[] }) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [open, setOpen] = useState(false);
  return <div className="media-picker"><span className="media-picker-label">{label}</span><input type="hidden" name={name} value={value} />
    {value ? <div className="media-selected"><img src={value} alt="Gambar terpilih" /><button type="button" onClick={() => setValue("")}>Lepaskan gambar</button></div> : <p className="admin-muted">Belum memilih gambar.</p>}
    <div className="media-picker-actions"><UploadButton endpoint="mediaUploader" onClientUploadComplete={(files) => { const first = files[0]; const url = first?.serverData?.url ?? first?.ufsUrl; if (url) setValue(url); }} onUploadError={(error) => window.alert(`Upload gagal: ${error.message}`)} appearance={{ button: "ut-inline-button" }} content={{ button: "Upload gambar baru" }} /><button type="button" className="media-library-button" onClick={() => setOpen(!open)}>{open ? "Tutup galeri" : "Pilih dari galeri"}</button></div>
    {open && <div className="media-picker-grid">{files.length ? files.map(file => <button type="button" className={value === file.url ? "is-selected" : ""} key={file.id} onClick={() => { setValue(file.url); setOpen(false); }}><img src={file.url} alt={file.name} /><span>{file.name}</span></button>) : <p className="admin-muted">Galeri masih kosong. Upload gambar baru di atas.</p>}</div>}
  </div>;
}
