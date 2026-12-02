import { config } from "dotenv";
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";

async function main() {
  config({ path: ".env.local" });

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!email) throw new Error("ADMIN_EMAIL belum diatur di .env.local.");

  const prompt = readline.createInterface({ input: stdin, output: stdout });
  const password = await prompt.question(`Password untuk ${email}: `);
  const confirmation = await prompt.question("Ulangi password: ");
  prompt.close();

  if (password.length < 8 || password !== confirmation) {
    throw new Error("Password minimal 8 karakter dan kedua input harus sama.");
  }

  const { auth } = await import("../lib/auth");
  const result = await auth.api.signUpEmail({ body: { name: "Rasyid Admin", email, password } });
  if (!result.user) throw new Error("Akun admin gagal dibuat. Jika akun sudah ada, gunakan halaman login.");
  console.log(`Akun Better Auth untuk ${email} berhasil dibuat.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
