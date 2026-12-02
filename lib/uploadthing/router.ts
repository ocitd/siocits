import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { db } from "@/db";
import { media } from "@/db/schema";
import { auth } from "@/lib/auth";

const f = createUploadthing();

async function requireAdmin(req: Request) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session?.user.email || session.user.email.toLowerCase() !== process.env.ADMIN_EMAIL?.toLowerCase()) throw new UploadThingError("Unauthorized");
  return { email: session.user.email };
}

export const uploadRouter = {
  mediaUploader: f({ image: { maxFileSize: "8MB", maxFileCount: 12 } })
    .middleware(async ({ req }) => requireAdmin(req))
    .onUploadComplete(async ({ file }) => {
      await db.insert(media).values({ fileKey: file.key, url: file.ufsUrl, name: file.name, size: file.size, type: file.type }).onConflictDoNothing();
      return { fileKey: file.key, url: file.ufsUrl };
    }),
} satisfies FileRouter;

export type UploadRouter = typeof uploadRouter;
