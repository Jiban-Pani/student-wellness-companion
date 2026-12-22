import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/lib/models";
import { createSession } from "@/lib/auth";
import { fail } from "@/lib/server";

const Input = z.object({ email: z.email().trim().toLowerCase(), password: z.string().min(1).max(72) });

export async function POST(req: Request) {
  const parsed = Input.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail("Enter your email and password.", 400);
  try {
    await connectDB();
    const user = await User.findOne({ email: parsed.data.email }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
      return fail("Email or password is incorrect.", 401);
    }
    await createSession(String(user._id));
    return Response.json({ ok: true });
  } catch {
    return fail("Sign in is temporarily unavailable. Please try again.", 503);
  }
}
