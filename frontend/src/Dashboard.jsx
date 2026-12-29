import { Insights, Calendar, Board } from "./Views";
import { PanelLeft, LayoutDashboard, Columns3, List } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import toast from "react-hot-toast";
import {
  ListChecks,
  Clock3,
  CircleDashed,
  CircleCheck,
  TriangleAlert,
  Search,
  Plus,
  LogOut,
  Pencil,
  Trash2,
  CalendarDays,
  Quote,
  Check,
  X,
} from "lucide-react";
import { Logo } from "./App";
import { api } from "./api";
const states = ["Pending", "In Progress", "Completed"],
  priorities = ["High", "Medium", "Low"];
const stats = [
  ["Total tasks", "totalTasks", ListChecks],
  ["Pending", "pendingTasks", Clock3],
  ["In Progress", "inProgressTasks", CircleDashed],
  ["Completed", "completedTasks", CircleCheck],
  ["Overdue", "overdueTasks", TriangleAlert],
];
const date = (s) =>
  new Date(s).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
const late = (t) =>
  t.status !== "Completed" &&
  t.dueDate.slice(0, 10) < new Date().toISOString().slice(0, 10);
function DailyQuote() {
  const [quote, set] = useState(null),
    [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8500);
    let active = true;
    const day = Math.floor(Date.now() / 86400000);
    fetch("https://dummyjson.com/quotes/" + ((day % 100) + 1), {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((q) => {
        if (!q.quote) throw Error();
        if (active) set(q);
      })
      .catch(() => {
        if (active) set(false);
      });
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [attempt]);
  return (
    <section className="banner">
      <strong>
        <Quote /> Quote of the day
      </strong>
      {quote ? (
        <>
          <div>“{quote.quote}”</div>
          <small>— {quote.author}</small>
        </>
      ) : quote === null ? (
        "Loading quote…"
      ) : (
        <div>
          Quote unavailable.{" "}
          <button
            onClick={() => {
              set(null);
              retry(attempt + 1);
            }}
          >
            Retry
          </button>
        </div>
      )}
    </section>
  );
}
function Options({ items }) {
  return items.map((i) => <option key={i}>{i}</option>);
}
function Editor({ task, close, save, busy, error }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  const title = task.remove
    ? "Delete task"
    : task._id
      ? "Edit task"
      : "New task";
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = Object.fromEntries(new FormData(e.currentTarget));
          if (!task.remove && !data.title.trim()) return;
          save(data);
        }}
      >
        <div className="row">
          <h2>{title}</h2>
          <button
            type="button"
            disabled={busy}
            onClick={close}
            aria-label="Close"
          >
            <X />
          </button>
        </div>
        {task.remove ? (
          <p>Delete “{task.title}”? This cannot be undone.</p>
        ) : (
          <>
            <label>
              Task title
              <input
                name="title"
                defaultValue={task.title}
                required
                pattern=".*\S.*"
                placeholder="What needs doing?"
              />
            </label>
            <label>
              Description
              <textarea
                rows="3"
                name="description"
                defaultValue={task.description}
                placeholder="Add details (optional)"
              />
            </label>
            <div className="row">
              <label>
                Priority
                <select
                  name="priority"
                  defaultValue={task.priority || "Medium"}
                >
                  <Options items={priorities} />
                </select>
              </label>
              <label>
                Status
                <select name="status" defaultValue={task.status}>
                  <Options items={states} />
                </select>
              </label>
            </div>
            <label>
              Due date
              <input
                name="dueDate"
                required
                type="date"
                defaultValue={task.dueDate?.slice(0, 10)}
              />
            </label>
            {task.createdAt && <p>Created {date(task.createdAt)}</p>}
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <footer>
          <button type="button" disabled={busy} onClick={close}>
            Cancel
          </button>
          <button
            className={"primary " + (task.remove ? "danger" : "")}
            disabled={busy}
          >
            {busy
              ? "Saving…"
              : task.remove
                ? "Delete"
                : task._id
                  ? "Save changes"
                  : "Create task"}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
export default function Dashboard({ user, logout, theme }) {
  const [page, go] = useState("Dashboard"),
    [compact, collapse] = useState(false);
  const views = [
    ["Dashboard", LayoutDashboard],
    ["Task list", List],
    ["Kanban", Columns3],
    ["Calendar", CalendarDays],
  ];

  const [data, set] = useState(null),
    [error, warn] = useState(""),
    [task, edit] = useState(null),
    [busy, lock] = useState(false),
    [status, filter] = useState(""),
    [priority, rank] = useState(""),
    [query, search] = useState("");
  const [today] = useState(() => new Date());
  const sequence = useRef(0);
  async function refresh() {
    const id = ++sequence.current;
    try {
      const [{ tasks }, counts] = await Promise.all([
        api.get("/tasks"),
        api.get("/dashboard"),
      ]);
      if (!Array.isArray(tasks) || counts.totalTasks === undefined)
        throw Error("Check your API URL.");
      if (sequence.current === id) {
        warn("");
        set({ tasks, counts });
      }
    } catch (e) {
      if (sequence.current === id) warn(e.message);
    }
  }
  useEffect(() => {
    const timer = setTimeout(refresh, 0);
    return () => clearTimeout(timer);
  }, []);
  function reset() {
    filter("");
    rank("");
    search("");
  }
  async function save(body, target = task) {
    lock(true);
    warn("");
    try {
      const url = "/tasks/" + target._id;
      if (target.remove) await api.delete(url);
      else if (target._id) await api.put(url, body);
      else {
        await api.post("/tasks", body);
        reset();
      }
      edit(null);
      toast.success(
        target.remove
          ? "Task deleted"
          : target._id
            ? "Task updated"
            : "Task created",
      );
      await refresh();
    } catch (e) {
      warn(e.message);
    } finally {
      lock(false);
    }
  }
  const shown = data?.tasks.filter(
    (t) =>
      (!status || (status === "Overdue" ? late(t) : t.status === status)) &&
      (!priority || priority === t.priority) &&
      t.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <div className={compact ? "workspace compact" : "workspace"}>
      <nav>
        <div className="row">
          <Logo />
          <button
            className="collapse"
            aria-label="Toggle sidebar"
            aria-expanded={!compact}
            onClick={() => collapse(!compact)}
          >
            <PanelLeft />
          </button>
        </div>
        {views.map(([name, Icon]) => (
          <button
            key={name}
            title={name}
            aria-label={name}
            aria-current={page === name ? "page" : undefined}
            onClick={() => {
              go(name);
              reset();
            }}
          >
            <Icon />
            <span>{name}</span>
          </button>
        ))}
        <div className="account">
          <span className="avatar">{user.name[0].toUpperCase()}</span>
          <b>{user.name}</b>
          <button
            disabled={busy}
            aria-label="Sign out"
            title="Sign out"
            onClick={logout}
          >
            <LogOut />
          </button>
        </div>
      </nav>
      <main className="dash">
        <div className="row">
          <div>
            <p>
              {today.toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </p>
            <h1>{page}</h1>
          </div>
          <div className="row">
            {theme}
            <button
              className="primary"
              onClick={() => edit({})}
              disabled={busy}
            >
              <Plus />
              New task
            </button>
          </div>
        </div>

        {page === "Dashboard" && (
          <>
            <section className="stats">
              {stats.map(([label, key, Icon], i) => (
                <button
                  key={key}
                  aria-pressed={i ? status === label : !status}
                  onClick={() => {
                    reset();
                    if (i && status !== label) filter(label);
                  }}
                >
                  <span>
                    <Icon />
                  </span>
                  <div>
                    {label}
                    <strong>{data?.counts[key] ?? "—"}</strong>
                  </div>
                </button>
              ))}
            </section>
            {data && (
              <Insights
                tasks={data.tasks}
                today={today}
                edit={edit}
                busy={busy}
              />
            )}
          </>
        )}
        <section className="panel">
          <div className="tools">
            <h2>{page === "Dashboard" ? "My tasks" : "Filters"}</h2>
            <div className="field">
              <Search />
              <input
                type="search"
                placeholder="Search tasks…"
                aria-label="Search tasks"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </div>
            <select
              aria-label="Filter status"
              value={status}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">All statuses</option>
              <Options items={[...states, "Overdue"]} />
            </select>
            <select
              aria-label="Filter priority"
              value={priority}
              onChange={(e) => rank(e.target.value)}
            >
              <option value="">All priorities</option>
              <Options items={priorities} />
            </select>
          </div>
          {error && !task && (
            <p role="alert">
              {error} <button onClick={refresh}>Retry</button>
            </p>
          )}
          {!data && !error && <p className="empty">Loading tasks…</p>}
          {shown && page === "Calendar" ? (
            <Calendar tasks={shown} today={today} edit={edit} busy={busy} />
          ) : shown && page === "Kanban" ? (
            <Board
              tasks={shown}
              states={states}
              edit={edit}
              save={save}
              busy={busy}
            />
          ) : (
            <>
              {shown?.length === 0 && (
                <div className="empty">
                  <ListChecks />
                  <h3>
                    {data.tasks.length ? "No matching tasks" : "No tasks yet"}
                  </h3>
                  {data.tasks.length ? (
                    <button onClick={reset}>Clear filters</button>
                  ) : (
                    <button onClick={() => edit({})}>
                      Create your first task
                    </button>
                  )}
                </div>
              )}
              {!!shown?.length && (
                <div className="item heading">
                  <span>Task</span>
                  <span>Priority</span>
                  <span>Status</span>
                  <span>Due date</span>
                  <span>Actions</span>
                </div>
              )}
              {shown?.map((t) => (
                <article key={t._id} className="item">
                  <div className="name">
                    <button
                      className={"box " + t.status}
                      aria-label={"Toggle completion for " + t.title}
                      aria-pressed={t.status === "Completed"}
                      disabled={busy}
                      onClick={() =>
                        save(
                          {
                            status:
                              t.status === "Completed"
                                ? "Pending"
                                : "Completed",
                          },
                          t,
                        )
                      }
                    >
                      {t.status === "Completed" && <Check />}
                    </button>
                    <button disabled={busy} onClick={() => edit(t)}>
                      {t.title}
                      <small>{t.description}</small>
                    </button>
                  </div>
                  <span className={"tag " + t.priority}>{t.priority}</span>
                  <span className={"tag " + t.status}>{t.status}</span>
                  <span className={late(t) ? "late" : ""}>
                    <CalendarDays />
                    {date(t.dueDate)}
                  </span>
                  <span>
                    <button
                      disabled={busy}
                      aria-label="Edit task"
                      onClick={() => edit(t)}
                    >
                      <Pencil />
                    </button>
                    <button
                      disabled={busy}
                      aria-label="Delete task"
                      onClick={() => edit({ ...t, remove: true })}
                    >
                      <Trash2 />
                    </button>
                  </span>
                </article>
              ))}
            </>
          )}
        </section>
        {page === "Dashboard" && <DailyQuote />}
      </main>
      {task && (
        <Editor
          task={task}
          busy={busy}
          close={() => {
            edit(null);
            warn("");
          }}
          save={save}
          error={error}
        />
      )}
    </div>
  );
}
