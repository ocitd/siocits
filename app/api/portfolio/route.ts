import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { profile, projects } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  const [profileRow, projectRows] = await Promise.all([
    db.select().from(profile).where(eq(profile.id, "portfolio")).limit(1),
    db.select().from(projects).where(eq(projects.status, "published")).orderBy(asc(projects.sortOrder)),
  ]);
  return NextResponse.json({ profile: profileRow[0] ?? null, projects: projectRows });
}
