import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/sign-out-button";
import { auth } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.email || session.user.email.toLowerCase() !== process.env.ADMIN_EMAIL?.toLowerCase()) redirect("/admin/login");
  return <div className="admin-shell"><aside><Link className="admin-logo" href="/admin">RA<span>ADMIN</span></Link><nav><Link href="/admin">Overview</Link><Link href="/admin/projects">Proyek</Link><Link href="/admin/profile">Profil & Hero</Link><Link href="/admin/media">Media</Link><Link href="/">Lihat situs ↗</Link></nav><SignOutButton /></aside><main>{children}</main></div>;
}
