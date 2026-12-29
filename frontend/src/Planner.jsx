import { useEffect, useState } from "react";
import { Check, Plus, X, ChevronDown } from "lucide-react";

export default function Planner() {
  const [today, setToday] = useState(() => new Date());
  const [notes, setNotes] = useState([]);
  const [expanded, expand] = useState(false);
  useEffect(() => {
    const timer = setInterval(() => setToday(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  function add(e) {
    e.preventDefault();
    const field = e.currentTarget.elements.note;
    const title = field.value.trim();
    if (!title) return field.focus();
    setNotes([...notes, { title, done: false, id: crypto.randomUUID() }]);
    field.value = "";
    field.focus();
  }
  return (
    <aside className="planner">
      <div className="desk">
        <h2>
          What’s on your <br />
          list today?
        </h2>
        <button
          className="fold"
          aria-expanded={expanded}
          onClick={() => expand(!expanded)}
        >
          Try the planner <ChevronDown />
        </button>
        <div className={"paper " + (expanded ? "opened" : "")}>
          <div className="binding" aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
          <div className="paperTitle">
            <strong>
              {today.toLocaleDateString("en-US", { weekday: "long" })}
            </strong>
            <span>
              {today.toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
              })}
            </span>
          </div>
          <div className="rules">
            {notes.map((note) => (
              <div className="note" key={note.id}>
                <button
                  type="button"
                  aria-pressed={note.done}
                  onClick={() =>
                    setNotes(
                      notes.map((n) =>
                        n === note ? { ...n, done: !n.done } : n,
                      ),
                    )
                  }
                >
                  <i>{note.done && <Check />}</i>
                  <span>{note.title}</span>
                </button>
                <button
                  aria-label={"Remove " + note.title}
                  onClick={() => setNotes(notes.filter((n) => n !== note))}
                >
                  <X />
                </button>
              </div>
            ))}
            <form onSubmit={add}>
              <input
                aria-label="Temporary task"
                placeholder="Type a task to try it…"
                name="note"
                maxLength={100}
                required
              />
              <button aria-label="Add temporary task">
                <Plus />
              </button>
            </form>
          </div>
          <div className="paperFoot">
            <span>Temporary preview</span>
            <span aria-live="polite">
              {notes.length
                ? notes.filter((n) => n.done).length +
                  " of " +
                  notes.length +
                  " done"
                : "Tasks won’t be saved"}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
