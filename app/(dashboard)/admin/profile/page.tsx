import { desc, eq } from "drizzle-orm";
import { MediaPicker } from "@/components/media-picker";
import { db } from "@/db";
import { media, profile } from "@/db/schema";
import { saveProfile } from "@/app/admin/actions";

export const dynamic = "force-dynamic";
export default async function AdminProfilePage() {
  const [current, files] = await Promise.all([db.select().from(profile).where(eq(profile.id, "portfolio")).limit(1).then(rows => rows[0]), db.select({ id: media.id, url: media.url, name: media.name }).from(media).orderBy(desc(media.createdAt))]);
  return <><p className="admin-kicker">CONTENT / PROFILE</p><h1 className="admin-title">HERO & PROFIL.</h1><section className="admin-panel"><form action={saveProfile} className="admin-form"><label>Nama<input required name="name" defaultValue={current?.name ?? "Rasyid Abqari Hasibuan"} /></label><label>Tagline<input required name="tagline" defaultValue={current?.tagline ?? "Aku merancang dan membangun produk digital yang berguna, cepat, dan punya karakter."} /></label><label>Bio<textarea required name="bio" defaultValue={current?.bio ?? "Namaku Rasyid. Aku FullStack Developer yang suka membawa ide dari coretan pertama sampai benar-benar dipakai orang."} /></label><MediaPicker name="photoUrl" label="Foto profil" defaultValue={current?.photoUrl} files={files} /><button>Simpan perubahan ↗</button></form></section></>;
}
