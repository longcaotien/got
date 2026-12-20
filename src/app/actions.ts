"use server";
import { cookies, headers } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { progress } from "@/db/schema";
import bank from "@/questionBank.json";
async function session() {
  const jar = await cookies();
  let id = jar.get("study")?.value;
  if (!id || !/^([a-f0-9]{8}-[a-f0-9-]{27})$/.test(id)) {
    id = crypto.randomUUID();
    jar.set("study", id, {
      httpOnly: true,
      sameSite: "lax",
      secure: (await headers()).get("x-forwarded-proto") === "https",
      maxAge: 31536000,
      path: "/",
    });
  }
  return id;
}
export async function load() {
  return db
    .select({
      id: progress.question,
      saved: progress.saved,
      correct: progress.correct,
      updated: progress.updated,
    })
    .from(progress)
    .where(eq(progress.session, await session()));
}
export async function clear() {
  await db.delete(progress).where(eq(progress.session, await session()));
  (await cookies()).delete("study");
}
export async function record(
  id: string,
  mode: "save" | "answer",
  value: number | boolean | boolean[],
) {
  const q = bank.questions.find((x) => x.id === id);
  if (!q) throw Error("Invalid question");
  let patch: { saved?: boolean; correct?: boolean; updated?: Date };
  if (mode === "save" && typeof value === "boolean") patch = { saved: value };
  else if (mode === "answer") {
    let correct: boolean;
    if (
      q.statements &&
      Array.isArray(value) &&
      value.length === q.statements.length &&
      value.every((v) => typeof v === "boolean")
    )
      correct = q.statements.every((s, i) => s.answer === value[i]);
    else if (q.sampleAnswer && typeof value === "boolean") correct = value;
    else if (
      typeof q.answer === "number" &&
      typeof value === "number" &&
      Number.isFinite(value)
    )
      correct = q.answer === value;
    else throw Error("Invalid answer");
    patch = { correct, updated: new Date() };
  } else throw Error("Invalid request");
  await db
    .insert(progress)
    .values({ session: await session(), question: id, ...patch })
    .onConflictDoUpdate({
      target: [progress.session, progress.question],
      set: patch,
    });
  return patch;
}
