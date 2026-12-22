
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/lib/models";
import { fail } from "@/lib/server";

const Input = z.object({
  email: z.email().trim().toLowerCase(),
});

const generic =
  "If an account exists for that email, password-reset instructions will be sent.";

export async function POST(req: Request) {
  const parsed = Input.safeParse(
    await req.json().catch(() => null)
  );

  if (!parsed.success) {
    return fail("Enter a valid email address.", 400);
  }

  try {
    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.BREVO_SENDER_EMAIL;
    const senderName =
      process.env.BREVO_SENDER_NAME || "Student Wellness Companion";
    const appUrl = process.env.APP_URL;

    if (!apiKey || !senderEmail || !appUrl) {
      return fail(
        "Password reset email is not configured yet.",
        503
      );
    }

    await connectDB();

    const user = await User.findOne({
      email: parsed.data.email,
    });

    if (!user) {
      return Response.json({ message: generic });
    }

    const token = randomBytes(32).toString("hex");

    user.resetTokenHash = createHash("sha256")
      .update(token)
      .digest("hex");

    user.resetTokenExpiresAt = new Date(
      Date.now() + 30 * 60 * 1000
    );

    await user.save();

    const link = new URL("/reset-password", appUrl);
    link.searchParams.set("token", token);

    const response = await fetch(
      "https://api.brevo.com/v3/smtp/email",
      {
        method: "POST",
        headers: {
          "accept": "application/json",
          "api-key": apiKey,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          sender: {
            name: senderName,
            email: senderEmail,
          },
          to: [
            {
              email: user.email,
            },
          ],
          subject:
            "Reset your Student Wellness Companion password",
          textContent: `Hello,

We received a request to reset your Student Wellness Companion password.

Use the following link within 30 minutes to choose a new password:

${link.toString()}

If you did not request this, you can ignore this email.`,
        }),
        cache: "no-store",
      }
    );

    if (!response.ok) {
      const errorDetails = await response.text();

      console.error("BREVO EMAIL ERROR:", response.status, errorDetails);

      return fail(
        "Could not send the password-reset email. Please try again later.",
        503
      );
    }

    return Response.json({ message: generic });

  } catch (error) {
    console.error("FORGOT PASSWORD ERROR:", error);

    return fail(
      "Could not process the password-reset request. Please try again later.",
      503
    );
  }
}
