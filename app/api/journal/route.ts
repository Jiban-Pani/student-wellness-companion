import { z } from "zod";
import { Types } from "mongoose";
import { connectDB, fail, getCurrentUser } from "@/lib/server";
import { JournalEntry } from "@/lib/models";
import { isDistress } from "@/lib/safety";

const Entry = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i).optional(),
  title: z.string().trim().min(1).max(120),
  body: z.string().trim().min(1).max(5000),
  mood: z.number().int().min(1).max(5),
  stress: z.number().int().min(1).max(10),
  entry_date: z.iso.date(),
});

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return fail("Please sign in.", 401);
    await connectDB();
    const entries = await JournalEntry.find({ userId: user._id }).sort({ entry_date: -1, createdAt: -1 }).limit(365).lean();
    return Response.json({
      name: user.name, email: user.email,
      entries: entries.map((e: any) => ({ ...e, id: String(e._id), distress: isDistress(e.title + " " + e.body) })),
    });
  } catch {
    return fail("Could not load your journal.", 500);
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return fail("Please sign in.", 401);
    const parsed = Entry.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return fail("Check the title, entry, date and ratings.", 400);
    await connectDB();
    const { id, ...row } = parsed.data;
    if (id) {
      const updated = await JournalEntry.findOneAndUpdate(
        { _id: new Types.ObjectId(id), userId: user._id },
        { ...row, ai: null }, { new: true },
      );
      if (!updated) return fail("Entry not found.", 404);
    } else {
      await JournalEntry.create({ ...row, userId: user._id });
    }
    return Response.json({ distress: isDistress(row.title + " " + row.body) });
  } catch {
    return fail("Could not save. Try again.", 500);
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return fail("Please sign in.", 401);
    const id = z.string().regex(/^[a-f\d]{24}$/i).safeParse(new URL(req.url).searchParams.get("id"));
    if (!id.success) return fail("Invalid entry.", 400);
    await connectDB();
    const deleted = await JournalEntry.findOneAndDelete({ _id: id.data, userId: user._id });
    return deleted ? Response.json({ ok: true }) : fail("Entry not found.", 404);
  } catch {
    return fail("Could not delete.", 500);
  }
}
