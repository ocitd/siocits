import { desc } from "drizzle-orm";
import { MediaUpload } from "@/components/media-upload";
import { db } from "@/db";
import { media } from "@/db/schema";
import { deleteMedia } from "@/app/admin/actions";

export const dynamic = "force-dynamic";
const formatBytes = (bytes: number) => bytes < 1024 * 1024 ? `${Math.ceil(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
export default async function AdminMediaPage() {
  const files = await db.select().from(media).orderBy(desc(media.createdAt));
  return <><p className="admin-kicker">UPLOADTHING / MEDIA LIBRARY</p><h1 className="admin-title">GALERI.</h1><section className="admin-panel"><h2>Upload gambar</h2><p className="admin-muted">PNG, JPG, WebP atau GIF. Maks. 8 MB per file, hingga 12 gambar sekali upload.</p><MediaUpload /></section><section className="media-grid">{files.length ? files.map(file => <article className="media-item" key={file.id}><img src={file.url} alt={file.name} /><div><b title={file.name}>{file.name}</b><span>{formatBytes(file.size)} · {file.type}</span><form action={deleteMedia}><input type="hidden" name="id" value={file.id} /><input type="hidden" name="fileKey" value={file.fileKey} /><button className="danger">Hapus</button></form></div></article>) : <p className="admin-empty">Belum ada file. Upload gambar pertama untuk memulai galeri.</p>}</section></>;
}
