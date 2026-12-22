
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/lib/models";
import { createSession } from "@/lib/auth";
import { fail } from "@/lib/server";

const Input = z.object({
  name: z.string().trim().min(1).max(60),
  email: z.email().trim().toLowerCase().max(254),
  password: z.string().min(8).max(72),
});

export async function POST(req: Request) {
  const parsed = Input.safeParse(
    await req.json().catch(() => null)
  );

  if (!parsed.success) {
    return fail(
      "Enter a name, valid email and password (8–72 characters).",
      400
    );
  }

  try {
    // Connect to MongoDB
    await connectDB();

    // Check whether the email already exists
    const exists = await User.exists({
      email: parsed.data.email,
    });

    if (exists) {
      return fail(
        "An account with this email already exists. Please sign in.",
        409
      );
    }

    // Hash the password
    const passwordHash = await bcrypt.hash(
      parsed.data.password,
      12
    );

    // Create the user
    const user = await User.create({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
    });

    // Create login session
    await createSession(String(user._id));

    return Response.json(
      { ok: true },
      { status: 201 }
    );

  } catch (error) {
    // Log the actual error in the development terminal
    console.error("REGISTRATION ERROR:", error);

    return fail(
      "Could not create your account. Please try again.",
      500
    );
  }
}
