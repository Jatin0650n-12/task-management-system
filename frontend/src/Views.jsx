import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Trash2 } from "lucide-react";
const day = (t) => t.dueDate.slice(0, 10);
const iso = (d) => d.toISOString().slice(0, 10);
const label = (d) =>
  new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
const open = (t) => t.status !== "Completed";
function Agenda({ tasks, edit, busy, empty }) {
  return tasks.length ? (
    tasks.map((t) => (
      <button
        className="agenda"
        key={t._id}
        disabled={busy}
        onClick={() => edit(t)}
      >
        <span>{t.title}</span>
        <small>{label(day(t))}</small>
      </button>
    ))
  ) : (
    <p>{empty}</p>
  );
}
export function Insights({ tasks, today, edit, busy }) {
  const pending = tasks
    .filter(open)
    .sort((a, b) => day(a).localeCompare(day(b)));
  const upcoming = pending.filter((t) => day(t) >= iso(today));
  const percent = tasks.length
    ? Math.round((100 * (tasks.length - pending.length)) / tasks.length)
    : 0;
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setUTCDate(d.getUTCDate() + i);
    return { key: iso(d), n: upcoming.filter((t) => day(t) === iso(d)).length };
  });
  const max = Math.max(1, ...days.map((d) => d.n));
  const [selected, choose] = useState("");
  return (
    <section className="insights">
      <div>
        <h2>Completion</h2>
        <div className="donut" style={{ "--percent": percent + "%" }}>
          <b>{percent}%</b>
        </div>
        <p>
          {tasks.length - pending.length} of {tasks.length} tasks complete
        </p>
      </div>
      <div>
        <h2>Workload</h2>
        <p>Open tasks due in the next 7 days</p>
        <div className="bars">
          {days.map(({ key, n }) => (
            <button
              key={key}
              aria-pressed={selected === key}
              onClick={() => choose(selected === key ? "" : key)}
              title={label(key)}
            >
              {n}
              <i style={{ height: Math.max(2, (76 * n) / max) }} />
              {new Date(key).toLocaleDateString("en", {
                weekday: "short",
                timeZone: "UTC",
              })}
            </button>
          ))}
        </div>
      </div>
      <div>
        <h2>{selected ? "Due " + label(selected) : "Upcoming deadlines"}</h2>
        <Agenda
          tasks={
            selected
              ? upcoming.filter((t) => day(t) === selected)
              : upcoming.slice(0, 4)
          }
          edit={edit}
          busy={busy}
          empty="No open tasks due."
        />
      </div>
    </section>
  );
}
export function Calendar({ tasks, today, edit, busy }) {
  const [selected, pick] = useState(iso(today));
  const start = new Date(selected);
  start.setUTCDate(1);
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1, 0);
  function move(delta) {
    const d = new Date(start);
    d.setUTCMonth(d.getUTCMonth() + delta);
    pick(iso(d));
  }
  return (
    <section className="calendar">
      <div className="row">
        <button aria-label="Previous month" onClick={() => move(-1)}>
          <ChevronLeft />
        </button>
        <h2>
          {start.toLocaleDateString("en", {
            month: "long",
            year: "numeric",
            timeZone: "UTC",
          })}
        </h2>
        <button aria-label="Next month" onClick={() => move(1)}>
          <ChevronRight />
        </button>
      </div>
      <div className="month">
        {"Mon Tue Wed Thu Fri Sat Sun".split(" ").map((w) => (
          <small key={w}>{w}</small>
        ))}
        {Array.from({ length: end.getUTCDate() }, (_, i) => {
          const d = selected.slice(0, 8) + String(i + 1).padStart(2, "0");
          const count = tasks.filter((t) => day(t) === d).length;
          return (
            <button
              key={d}
              style={{
                gridColumn:
                  i === 0 ? ((start.getUTCDay() + 6) % 7) + 1 : undefined,
              }}
              aria-pressed={selected === d}
              onClick={() => pick(d)}
            >
              {i + 1}
              {count > 0 && <b>{count}</b>}
            </button>
          );
        })}
      </div>
      <div className="row">
        <h2>Due {label(selected)}</h2>
        <button onClick={() => pick(iso(today))}>Today</button>
        <button disabled={busy} onClick={() => edit({ dueDate: selected })}>
          <Plus /> Add task
        </button>
      </div>
      <Agenda
        tasks={tasks.filter((t) => day(t) === selected)}
        busy={busy}
        edit={edit}
        empty="No matching tasks on this date."
      />
    </section>
  );
}
export function Board({ tasks, states, edit, save, busy }) {
  return (
    <div className="board">
      {states.map((status) => (
        <section
          key={status}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const t = tasks.find(
              (t) => t._id === e.dataTransfer.getData("text/plain"),
            );
            if (t && !busy && t.status !== status) save({ status }, t);
          }}
        >
          <div className="row">
            <h3>{status}</h3>
            <button
              aria-label={"Add " + status + " task"}
              disabled={busy}
              onClick={() => edit({ status })}
            >
              <Plus />
            </button>
          </div>
          {tasks
            .filter((t) => t.status === status)
            .map((t) => (
              <article
                key={t._id}
                draggable={!busy}
                onDragStart={(e) => e.dataTransfer.setData("text/plain", t._id)}
              >
                <div className="row">
                  <span className={"tag " + t.priority}>{t.priority}</span>
                  <button
                    aria-label={"Delete " + t.title}
                    disabled={busy}
                    onClick={() => edit({ ...t, remove: true })}
                  >
                    <Trash2 />
                  </button>
                </div>
                <button
                  className="cardTitle"
                  disabled={busy}
                  onClick={() => edit(t)}
                >
                  {t.title}
                  <small>{t.description}</small>
                </button>
                <div className="row">
                  <small>{label(day(t))}</small>
                  <select
                    aria-label={"Status of " + t.title}
                    disabled={busy}
                    value={status}
                    onChange={(e) => save({ status: e.target.value }, t)}
                  >
                    {states.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </article>
            ))}
        </section>
      ))}
    </div>
  );
}
