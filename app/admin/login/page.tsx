"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function AdminLoginPage() {
  const [error, setError] = useState("");
  const router = useRouter();
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    const data = new FormData(event.currentTarget);
    const { error } = await authClient.signIn.email({ email: String(data.get("email")), password: String(data.get("password")) });
    if (error) { setError("Email atau password tidak cocok."); return; }
    router.push("/admin"); router.refresh();
  }
  return <main className="admin-login"><form onSubmit={handleSubmit} className="admin-card"><p className="admin-kicker">RASYID / PRIVATE AREA</p><h1>MASUK<br />ADMIN.</h1><label>Email<input required name="email" type="email" autoComplete="email" autoFocus /></label><label>Password<input required name="password" type="password" autoComplete="current-password" /></label>{error && <p className="admin-error">{error}</p>}<button type="submit">Masuk ↗</button><Link href="/">← Kembali ke portofolio</Link></form></main>;
}
