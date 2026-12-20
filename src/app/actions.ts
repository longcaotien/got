import bank from "@/questionBank.json";

type Row = {
  id: string;
  saved: boolean;
  correct: boolean | null;
  updated: Date | null;
};
type Stored = Record<
  string,
  { saved?: boolean; correct?: boolean | null; updated?: string | null }
>;
const KEY = "study-progress-v1";

function read(): Stored {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}
function write(s: Stored) {
  localStorage.setItem(KEY, JSON.stringify(s));
}

export async function load(): Promise<Row[]> {
  const s = read();
  return Object.entries(s).map(([id, v]) => ({
    id,
    saved: !!v.saved,
    correct: v.correct ?? null,
    updated: v.updated ? new Date(v.updated) : null,
  }));
}
export async function clear() {
  localStorage.removeItem(KEY);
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
  const s = read();
  const { updated, ...rest } = patch;
  s[id] = {
    ...s[id],
    ...rest,
    ...(updated ? { updated: updated.toISOString() } : {}),
  };
  write(s);
  return patch;
}
