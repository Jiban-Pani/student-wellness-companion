import { createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/lib/models";
import { fail } from "@/lib/server";

const Input = z.object({ token: z.string().regex(/^[a-f0-9]{64}$/), password: z.string().min(8).max(72) });

export async function POST(req: Request) {
  const parsed = Input.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail("The reset link or new password is invalid.", 400);
  try {
    await connectDB();
    const hash = createHash("sha256").update(parsed.data.token).digest("hex");
    const user = await User.findOne({ resetTokenHash: hash, resetTokenExpiresAt: { $gt: new Date() } }).select("+resetTokenHash +resetTokenExpiresAt +passwordHash");
    if (!user) return fail("This password-reset link is invalid or has expired. Request a new one.", 400);
    user.passwordHash = await bcrypt.hash(parsed.data.password, 12);
    user.resetTokenHash = null;
    user.resetTokenExpiresAt = null;
    await user.save();
    return Response.json({ ok: true });
  } catch {
    return fail("Could not reset your password. Please try again.", 503);
  }
}
