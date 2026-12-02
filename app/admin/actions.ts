"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { media, profile, projects } from "@/db/schema";
import { auth } from "@/lib/auth";
import { utapi } from "@/lib/uploadthing/server";

async function requireAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.email || session.user.email.toLowerCase() !== process.env.ADMIN_EMAIL?.toLowerCase()) redirect("/admin/login");
}
const text = (data: FormData, key: string) => String(data.get(key) ?? "").trim();
const slugify = (value: string) => value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export async function createProject(data: FormData) {
  await requireAdmin();
  const title = text(data, "title"); if (!title) return;
  await db.insert(projects).values({ title, slug: slugify(title), description: text(data, "description") || "Deskripsi segera hadir.", tech: text(data, "tech").split(",").map(x => x.trim()).filter(Boolean), coverUrl: text(data, "coverUrl") || null, demoUrl: text(data, "demoUrl") || null, repoUrl: text(data, "repoUrl") || null, sortOrder: Number(data.get("sortOrder") ?? 0) || 0 });
  revalidatePath("/"); revalidatePath("/admin/projects");
}

export async function updateProject(data: FormData) {
  await requireAdmin(); const id = text(data, "id"); if (!id) return;
  const title = text(data, "title");
  await db.update(projects).set({ title, slug: slugify(text(data, "slug") || title), description: text(data, "description"), tech: text(data, "tech").split(",").map(x => x.trim()).filter(Boolean), coverUrl: text(data, "coverUrl") || null, demoUrl: text(data, "demoUrl") || null, repoUrl: text(data, "repoUrl") || null, sortOrder: Number(data.get("sortOrder") ?? 0) || 0, updatedAt: new Date() }).where(eq(projects.id, id));
  revalidatePath("/"); revalidatePath("/admin/projects");
}

export async function toggleProjectStatus(data: FormData) {
  await requireAdmin(); const id = text(data, "id"); const published = data.get("status") === "published";
  await db.update(projects).set({ status: published ? "draft" : "published", updatedAt: new Date() }).where(eq(projects.id, id));
  revalidatePath("/"); revalidatePath("/admin/projects");
}

export async function deleteProject(data: FormData) {
  await requireAdmin(); await db.delete(projects).where(eq(projects.id, text(data, "id")));
  revalidatePath("/"); revalidatePath("/admin/projects");
}

export async function saveProfile(data: FormData) {
  await requireAdmin();
  await db.insert(profile).values({ id: "portfolio", name: text(data, "name"), tagline: text(data, "tagline"), bio: text(data, "bio"), photoUrl: text(data, "photoUrl") || null }).onConflictDoUpdate({ target: profile.id, set: { name: text(data, "name"), tagline: text(data, "tagline"), bio: text(data, "bio"), photoUrl: text(data, "photoUrl") || null, updatedAt: new Date() } });
  revalidatePath("/"); revalidatePath("/admin/profile");
}

export async function deleteMedia(data: FormData) {
  await requireAdmin();
  const id = text(data, "id"); const fileKey = text(data, "fileKey");
  if (!id || !fileKey) return;
  await utapi.deleteFiles(fileKey);
  await db.delete(media).where(eq(media.id, id));
  revalidatePath("/admin/media");
}
