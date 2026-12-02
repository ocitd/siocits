import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { media } from "@/db/schema";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user.email || session.user.email.toLowerCase() !== process.env.ADMIN_EMAIL?.toLowerCase()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await db.select().from(media).orderBy(desc(media.createdAt)));
}
