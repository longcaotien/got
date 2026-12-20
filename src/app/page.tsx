"use client";
import { useEffect, useState, useRef } from "react";
import {
  GraduationCap,
  LayoutGrid,
  BookOpen,
  Bookmark,
  ChartColumn,
  Flame,
  ChevronDown,
  ArrowRight,
  Play,
  Sparkles,
  Layers,
  RotateCcw,
  Shuffle,
  ChevronRight,
  Zap,
  ArrowLeft,
  Target,
  Check,
  Trash2,
  ShieldCheck,
  CircleHelp,
} from "lucide-react";
import bank from "@/questionBank.json";
import { RichText, QuestionFigure } from "@/render";
import { load, record, clear } from "./actions";
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const names: Record<string, string> = {
  biology: "Sinh học",
  physics: "Vật lý",
  chemistry: "Hóa học",
};
const kinds: Record<string, string> = {
  mcq: "Trắc nghiệm",
  truefalse: "Đúng / Sai",
  short: "Trả lời ngắn",
};
const subjects = Object.keys(names),
  all = bank.questions;
type Q = (typeof all)[number];
type Data = Record<
  string,
  { correct?: boolean | null; saved?: boolean; updated?: Date | null }
>;
const nav = [
  "Tổng quan",
  "Luyện tập",
  "Đã lưu",
  "Thống kê",
  "Câu sai",
  "Hồ sơ",
  "Làm bài",
];
const icons = [LayoutGrid, BookOpen, Bookmark, ChartColumn];
function shuffle(list: Q[]) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export default function Home() {
  const run = useRef(0);
  const [data, set] = useState<Data>({}),
    [page, show] = useState(0),
    [subject, sub] = useState(""),
    [topic, top] = useState(""),
    [kind, type] = useState(""),
    [count, num] = useState(10),
    [random, mix] = useState(true),
    [queue, put] = useState<Q[]>([]),
    [index, step] = useState(0),
    [results, mark] = useState<boolean[]>([]),
    [origin, from] = useState(0),
    [error, fail] = useState(false),
    [ready, init] = useState(false);
  useEffect(() => {
    load()
      .then((rows) => {
        set(Object.fromEntries(rows.map((r) => [r.id, r])));
        init(true);
      })
      .catch(() => fail(true));
  }, []);
  function go(p: number) {
    show(p);
    window.scrollTo(0, 0);
  }
  function setup(s = "") {
    sub(s);
    top("");
    type("");
    go(1);
  }
  function start(list: Q[], back = page) {
    if (!list.length) return;
    run.current++;
    put(list);
    step(0);
    mark([]);
    from(back);
    go(6);
  }
  function smart() {
    const priority = (q: Q) =>
      data[q.id]?.correct === false ? 0 : data[q.id]?.correct == null ? 1 : 2;
    start(
      shuffle(all)
        .sort((a, b) => priority(a) - priority(b))
        .slice(0, 10),
    );
  }
  async function update(
    q: Q,
    mode: "save" | "answer",
    v: boolean | number | boolean[],
  ) {
    const current = run.current;
    try {
      const patch = await record(q.id, mode, v);
      set((d) => ({ ...d, [q.id]: { ...d[q.id], ...patch } }));
      if (mode === "answer" && current === run.current)
        mark((r) => [...r, !!patch.correct]);
      fail(false);
    } catch {
      fail(true);
    }
  }
  const done = (q: Q) => data[q.id]?.correct != null,
    right = (q: Q) => data[q.id]?.correct === true;
  const answered = all.filter(done),
    wrong = answered.filter((q) => !right(q)),
    saved = all.filter((q) => data[q.id]?.saved),
    today = answered.filter(
      (q) => data[q.id]?.updated?.toDateString() === new Date().toDateString(),
    );
  const pool = all.filter((q) => !subject || q.subject === subject),
    filtered = pool.filter(
      (q) => (!topic || q.topic === topic) && (!kind || q.type === kind),
    );
  const list = page === 2 ? saved : wrong,
    q = queue[index];
  const tools = [
    {
      name: "Ôn câu sai",
      icon: RotateCcw,
      desc: `${wrong.length} câu cần ôn lại`,
      action: () => go(4),
    },
    {
      name: "Câu đã lưu",
      icon: Bookmark,
      desc: `${saved.length} câu đã đánh dấu`,
      action: () => go(2),
    },
    {
      name: "Trộn đề",
      icon: Shuffle,
      desc: "20 câu hỏi ngẫu nhiên",
      action: () => start(shuffle(all).slice(0, 20)),
    },
  ];
  const cards = (
    <div className="grid3">
      {subjects.map((s, i) => {
        const qs = all.filter((x) => x.subject === s),
          n = qs.filter(done).length,
          pct = Math.round((n / qs.length) * 100);
        return (
          <button key={s} className={"course c" + i} onClick={() => setup(s)}>
            <div className="cover">
              <img src={`${base}/${i}.webp`} alt="" />
              <h3>{names[s]}</h3>
              <span>
                <Layers size={17} />
                {qs.length} câu hỏi
              </span>
            </div>
            <div className="lower">
              <div className="row">
                <span>Tiến độ</span>
                <b>{pct}%</b>
              </div>
              <div className="track">
                <div style={{ width: pct + "%" }} />
              </div>
              {page === 3 && (
                <p>
                  {n}/{qs.length} đã làm · {qs.filter(right).length} đúng
                </p>
              )}
              <div className="cta">
                {n ? "Tiếp tục" : "Luyện tập"} <ArrowRight size={19} />
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
  return (
    <>
      <header>
        <div className="wrap bar">
          <button className="logo" onClick={() => go(0)}>
            <i>
              <GraduationCap size={29} strokeWidth={2.3} />
            </i>
            Góc Ôn Tập
          </button>
          <nav>
            {icons.map((Icon, i) => (
              <button
                className={(page === 6 ? 1 : page) === i ? "active" : ""}
                key={i}
                onClick={() => (i === 1 ? setup() : go(i))}
              >
                <Icon size={19} />
                {nav[i]}
              </button>
            ))}
          </nav>
          <div className="account">
            <button title="Số câu đã học hôm nay" onClick={() => go(3)}>
              <Flame size={23} fill="#ffae30" color="#ff8c18" />
              {today.length}
            </button>
            <button onClick={() => go(5)} aria-label="Hồ sơ">
              <img src={`${base}/avatar.webp`} alt="" />
              <ChevronDown size={16} />
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {error && (
          <div role="alert">
            Không thể đồng bộ tiến độ.{" "}
            <button onClick={() => location.reload()}>Tải lại trang</button>
          </div>
        )}
        {page === 0 ? (
          <>
            <section className="hero">
              <div className="art" />
              <div className="intro">
                <span className="badge">
                  <Sparkles size={16} fill="currentColor" /> Ôn tập thông minh
                </span>
                <h1>
                  Sẵn sàng <em>ôn tập?</em>
                </h1>
                <p>Củng cố kiến thức lớp 11 với 266 câu hỏi chọn lọc.</p>
                <button className="primary" onClick={smart}>
                  <Play size={18} fill="white" />
                  Luyện tập nhanh
                </button>
              </div>
            </section>
            <div className="heading">
              <h2>
                <BookOpen />
                Môn học của bạn
              </h2>
              <button onClick={() => go(3)}>
                Xem thống kê <ArrowRight size={16} />
              </button>
            </div>
            {cards}
            <div className="heading">
              <h2>
                <Zap />
                Truy cập nhanh
              </h2>
            </div>
            <div className="grid3">
              {tools.map(({ name, icon: Icon, desc, action }, i) => (
                <button
                  className={"shortcut c" + (i + 3)}
                  key={name}
                  onClick={action}
                >
                  <i>
                    <Icon />
                  </i>
                  <div>
                    {name}
                    <small>{desc}</small>
                  </div>
                  <ChevronRight size={19} />
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <button
              className="back"
              onClick={() => go(page === 6 ? origin : 0)}
            >
              <ArrowLeft size={18} />
              {page === 6 ? "Thoát bài tập" : "Tổng quan"}
            </button>
            {page !== 6 && <h2 className="title">{nav[page]}</h2>}
            {page === 1 && (
              <section className="panel">
                <h3>Tùy chỉnh bài luyện tập</h3>
                <div className="fields">
                  {" "}
                  <label>
                    Môn học
                    <select
                      value={subject}
                      onChange={(e) => {
                        sub(e.target.value);
                        top("");
                        type("");
                      }}
                    >
                      <option value="">Tất cả môn</option>
                      {subjects.map((s) => (
                        <option key={s} value={s}>
                          {names[s]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Chuyên đề
                    <select
                      value={topic}
                      onChange={(e) => {
                        top(e.target.value);
                        type("");
                      }}
                    >
                      <option value="">Tất cả chuyên đề</option>
                      {[...new Set(pool.map((x) => x.topic))].map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Dạng câu hỏi
                    <select value={kind} onChange={(e) => type(e.target.value)}>
                      <option value="">Tất cả dạng</option>
                      {Object.keys(kinds)
                        .filter((k) =>
                          pool.some(
                            (x) =>
                              x.type === k && (!topic || x.topic === topic),
                          ),
                        )
                        .map((k) => (
                          <option key={k} value={k}>
                            {kinds[k]}
                          </option>
                        ))}
                    </select>
                  </label>
                  <label>
                    Số câu
                    <select
                      value={count}
                      onChange={(e) => num(+e.target.value)}
                    >
                      {[5, 10, 20, 40, 266].map((n) => (
                        <option key={n} value={n}>
                          {n === 266 ? "Tất cả" : n + " câu"}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="check">
                  <input
                    type="checkbox"
                    checked={random}
                    onChange={(e) => mix(e.target.checked)}
                  />
                  Trộn câu hỏi
                </label>
                <p>
                  Có {filtered.length} câu phù hợp. Bài luyện tập gồm{" "}
                  {Math.min(count, filtered.length)} câu.
                </p>
                <button
                  className="primary"
                  onClick={() =>
                    start(
                      (random ? shuffle(filtered) : filtered).slice(0, count),
                    )
                  }
                >
                  Bắt đầu <ArrowRight />
                </button>
              </section>
            )}
            {(page === 2 || page === 4) && (
              <section className="panel">
                {list.length ? (
                  <>
                    <button className="primary" onClick={() => start(list)}>
                      Ôn tập {list.length} câu <Play size={16} />
                    </button>
                    {list.map((x) => (
                      <div key={x.id} className="item">
                        <button onClick={() => start([x])}>
                          <small>
                            {names[x.subject]} · {x.topic}
                          </small>
                          <RichText value={x.prompt} raw={x.rawHtml} />
                        </button>
                        {page === 2 && (
                          <button
                            aria-label="Bỏ lưu"
                            onClick={() => update(x, "save", false)}
                          >
                            <Bookmark fill="currentColor" />
                          </button>
                        )}
                      </div>
                    ))}
                  </>
                ) : (
                  <div className="empty">
                    <CircleHelp />
                    <h3>
                      {page === 2
                        ? "Chưa có câu hỏi đã lưu"
                        : "Chưa có câu nào cần ôn lại"}
                    </h3>
                    <p>
                      {page === 2
                        ? "Nhấn biểu tượng dấu trang khi làm bài để lưu câu hỏi."
                        : "Câu trả lời sai sẽ xuất hiện ở đây cho đến khi bạn làm đúng."}
                    </p>
                    <button className="primary" onClick={() => setup()}>
                      Luyện tập
                    </button>
                  </div>
                )}
              </section>
            )}
            {page === 3 && (
              <>
                <section className="panel metrics">
                  {[
                    ["Câu đã làm", answered.length],
                    [
                      "Tỉ lệ đúng",
                      (answered.length
                        ? Math.round(
                            (answered.filter(right).length * 100) /
                              answered.length,
                          )
                        : 0) + "%",
                    ],
                    ["Cần ôn lại", wrong.length],
                    ["Hôm nay", today.length],
                  ].map(([a, b]) => (
                    <div key={a}>
                      {a}
                      <strong>{b}</strong>
                    </div>
                  ))}
                </section>
                <div className="heading">
                  <h2>Tiến độ từng môn</h2>
                </div>
                {cards}
                <p>Thống kê theo lần làm gần nhất của từng câu hỏi.</p>
                <button className="primary" onClick={smart}>
                  <Sparkles />
                  Ôn 10 câu ưu tiên
                </button>
                <p>Ưu tiên câu sai, sau đó đến câu chưa làm.</p>
              </>
            )}
            {page === 5 && (
              <section className="panel">
                <h3>
                  <ShieldCheck /> Hồ sơ học tập · Lớp 11
                </h3>
                <p>
                  Tiến độ và câu đã lưu gắn với cookie riêng trên trình duyệt
                  này. Không cần cung cấp thông tin cá nhân. Nếu xóa cookie, bạn
                  sẽ mất quyền truy cập vào tiến độ cũ.
                </p>
                <p>
                  Nguồn câu hỏi:{" "}
                  <a href="https://github.com/longcaotien/on_tap">
                    longcaotien/on_tap
                  </a>
                </p>
                <button
                  className="danger"
                  onClick={async () => {
                    if (
                      confirm(
                        "Xóa toàn bộ tiến độ và câu đã lưu trên trình duyệt này?",
                      )
                    ) {
                      try {
                        await clear();
                        location.reload();
                      } catch {
                        fail(true);
                      }
                    }
                  }}
                >
                  <Trash2 size={18} />
                  Xóa dữ liệu học tập
                </button>
              </section>
            )}
            {page === 6 &&
              (q ? (
                <Quiz
                  key={q.id + index}
                  {...{ q, index, ready }}
                  size={queue.length}
                  saved={!!data[q.id]?.saved}
                  save={() => update(q, "save", !data[q.id]?.saved)}
                  submit={(v) => update(q, "answer", v)}
                  result={results[index]}
                  next={() => {
                    step(index + 1);
                    window.scrollTo(0, 0);
                  }}
                />
              ) : (
                <section className="panel empty">
                  <Target />
                  <h2>Hoàn thành bài tập!</h2>
                  <p>
                    Bạn đã trả lời đúng {results.filter(Boolean).length}/
                    {queue.length} câu.
                  </p>
                  {results.includes(false) && (
                    <button
                      className="primary"
                      onClick={() =>
                        start(
                          queue.filter((_, i) => !results[i]),
                          origin,
                        )
                      }
                    >
                      Ôn lại câu sai
                    </button>
                  )}
                  <button className="back" onClick={() => go(3)}>
                    Xem thống kê <ArrowRight />
                  </button>
                </section>
              ))}
          </>
        )}
      </main>
    </>
  );
}
function Quiz({
  q,
  index,
  size,
  save,
  saved,
  submit,
  result,
  next,
  ready,
}: {
  q: Q;
  index: number;
  size: number;
  save: () => void;
  saved: boolean;
  submit: (v: number | boolean | boolean[]) => Promise<void>;
  result?: boolean;
  next: () => void;
  ready: boolean;
}) {
  const [choice, pick] = useState(-1),
    [tf, toggle] = useState<Record<number, boolean>>({}),
    [text, write] = useState(""),
    [reveal, open] = useState(false),
    [busy, wait] = useState(false);
  const checked = result !== undefined,
    locked = checked || busy || !ready;
  async function send(v: boolean | number | boolean[]) {
    wait(true);
    await submit(v);
    wait(false);
  }
  const rich = (value?: string) => <RichText value={value} raw={q.rawHtml} />;
  return (
    <section className="panel quiz">
      <div className="row">
        <b>
          Câu {index + 1}/{size} · {names[q.subject]}
        </b>
        <button
          disabled={!ready}
          aria-label={saved ? "Bỏ lưu" : "Lưu câu hỏi"}
          onClick={save}
        >
          <Bookmark fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="track">
        <div
          style={{ width: ((index + Number(checked)) / size) * 100 + "%" }}
        />
      </div>
      <small>
        {q.topic} · {kinds[q.type]}
      </small>
      <div className="prompt">{rich(q.prompt)}</div>
      <QuestionFigure figure={q.figure} />
      {q.options?.map((o, i) => (
        <button
          key={i}
          className={
            "option " +
            (checked
              ? i === q.answer
                ? "yes"
                : choice === i
                  ? "no"
                  : ""
              : choice === i
                ? "chosen"
                : "")
          }
          disabled={locked}
          onClick={() => pick(i)}
        >
          <b>{"ABCDEF"[i]}</b>
          <div>
            {o.startsWith("@") ? (
              <QuestionFigure figure={{ kind: "chemistry", id: o.slice(1) }} />
            ) : (
              rich(o)
            )}
          </div>
        </button>
      ))}
      {q.statements?.map((s, i) => (
        <div className="statement" key={i}>
          {rich(s.text)}
          <div className="choices">
            {[true, false].map((v) => (
              <button
                className={tf[i] === v ? "chosen" : ""}
                key={+v}
                disabled={locked}
                onClick={() => toggle({ ...tf, [i]: v })}
              >
                {v ? "Đúng" : "Sai"}
              </button>
            ))}
          </div>
          {checked && (
            <div className={tf[i] === s.answer ? "yes" : "no"}>
              {s.answer ? "Đúng" : "Sai"} · {rich(s.explanation)}
            </div>
          )}
        </div>
      ))}
      {q.items?.map((s, i) => (
        <div key={i} className="statement">
          {rich(s.text)}
          {checked && (
            <small>
              {s.isTarget ? "Tính vào đáp án" : "Không tính"} · {s.note}
            </small>
          )}
        </div>
      ))}
      {q.type === "short" && (
        <input
          disabled={locked || reveal}
          type={q.items ? "number" : "text"}
          value={text}
          onChange={(e) => write(e.target.value)}
          placeholder="Nhập câu trả lời"
        />
      )}
      {q.sampleAnswer ? (
        reveal ? (
          <>
            <div className="statement">{rich(q.sampleAnswer)}</div>
            {!checked && (
              <div className="choices">
                <button disabled={locked} onClick={() => send(false)}>
                  Cần ôn lại
                </button>
                <button disabled={locked} onClick={() => send(true)}>
                  Đã nắm vững
                </button>
              </div>
            )}
          </>
        ) : (
          <button className="primary" onClick={() => open(true)}>
            Xem đáp án tham khảo
          </button>
        )
      ) : (
        !checked && (
          <button
            className="primary"
            disabled={
              locked ||
              (q.options
                ? choice < 0
                : q.statements
                  ? Object.keys(tf).length !== q.statements.length
                  : !text)
            }
            onClick={() =>
              send(
                q.options
                  ? choice
                  : q.statements
                    ? q.statements.map((_, i) => tf[i])
                    : Number(text),
              )
            }
          >
            <Check />
            Kiểm tra
          </button>
        )
      )}
      {checked && (
        <>
          <div className={"feedback " + (result ? "yes" : "no")}>
            <b>
              {result ? "Chính xác!" : "Cần ôn lại"}{" "}
              {q.items && `Đáp án: ${q.answer}`}
            </b>
            {rich(q.explanation)}
            <QuestionFigure figure={q.explanationFigure} />
          </div>
          <button className="primary" onClick={next}>
            {index + 1 === size ? "Xem kết quả" : "Câu tiếp theo"}{" "}
            <ArrowRight />
          </button>
        </>
      )}
    </section>
  );
}
