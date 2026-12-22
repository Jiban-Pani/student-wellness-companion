export const fail = (error: string, status: number) => Response.json({ error }, { status });
export { connectDB } from "@/lib/mongodb";
export { getCurrentUser } from "@/lib/auth";
