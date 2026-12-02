import Link from "next/link";
import { count } from "drizzle-orm";
import { db } from "@/db";
import { messages, projects } from "@/db/schema";
export const dynamic = "force-dynamic";
export default async function AdminOverview() { const [[projectCount], [messageCount]] = await Promise.all([db.select({ value: count() }).from(projects), db.select({ value: count() }).from(messages)]); return <><p className="admin-kicker">DASHBOARD / RASYID ABQARI</p><h1 className="admin-title">HEY, RASYID.</h1><div className="admin-stats"><div><b>{projectCount.value}</b><span>total proyek</span></div><div><b>{messageCount.value}</b><span>pesan masuk</span></div></div><div className="admin-quick"><Link href="/admin/projects">+ Tambah proyek</Link><Link href="/admin/profile">Edit hero & profil</Link></div></>; }
