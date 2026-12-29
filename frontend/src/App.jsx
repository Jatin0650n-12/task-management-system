import Planner from "./Planner";
import { useState } from "react";
import { Toaster } from "react-hot-toast";
import { CheckCheck, Mail, LockKeyhole, Eye, EyeOff, User } from "lucide-react";
import { api, session } from "./api";
import Dashboard from "./Dashboard";
import "./App.css";
import { Moon, Sun } from "lucide-react";
export function Logo() {
  return (
    <strong className="logo">
      <span>
        <CheckCheck />
      </span>
      Taskflow
    </strong>
  );
}
function validate(field, value, signup) {
  if (field === "name" && !value.trim()) return "Enter your name.";
  if (field === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))
    return "Enter a valid email address.";
  if (field === "password") {
    if (!value) return "Enter your password.";
    if (signup && value.length < 8) return "Use at least 8 characters.";
    if (signup && new TextEncoder().encode(value).length > 72)
      return "Shorten your password to 72 bytes or less.";
  }
  return "";
}
function Auth({ enter, theme }) {
  const [signup, toggle] = useState(false),
    [visible, show] = useState(false),
    [busy, setBusy] = useState(false),
    [error, warn] = useState("");
  const [emailDraft, keepEmail] = useState("");
  const [issues, setIssues] = useState({});
  function check(input) {
    const { name, value } = input;
    setIssues((prev) => ({ ...prev, [name]: validate(name, value, signup) }));
  }
  function field(name, label, placeholder, autoComplete, Icon) {
    const password = name === "password";
    return (
      <div key={name} className="entry">
        <label htmlFor={name}>{label}</label>
        <div className="field">
          <Icon aria-hidden="true" />
          <input
            type={
              password
                ? visible
                  ? "text"
                  : "password"
                : name === "email"
                  ? "email"
                  : "text"
            }
            id={name}
            name={name}
            defaultValue={name === "email" ? emailDraft : undefined}
            autoComplete={autoComplete}
            placeholder={placeholder}
            required
            disabled={busy}
            aria-invalid={!!issues[name]}
            aria-describedby={issues[name] ? name + "-error" : undefined}
            onBlur={(e) => check(e.target)}
            onChange={(e) => {
              if (name === "email") keepEmail(e.target.value);
              warn("");
              if (issues[name]) check(e.target);
            }}
          />
          {password && (
            <button
              type="button"
              aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => show(!visible)}
            >
              {visible ? <EyeOff /> : <Eye />}
            </button>
          )}
        </div>
        {issues[name] && (
          <small role="alert" id={name + "-error"}>
            {issues[name]}
          </small>
        )}
      </div>
    );
  }
  async function submit(e) {
    e.preventDefault();
    const { name, email, password } = Object.fromEntries(
      new FormData(e.currentTarget),
    );
    const errors = {};
    for (const input of e.currentTarget.querySelectorAll("input")) {
      const issue = validate(input.name, input.value, signup);
      if (issue) errors[input.name] = issue;
    }
    setIssues(errors);
    const first = Object.keys(errors)[0];
    if (first) {
      e.currentTarget.elements.namedItem(first).focus();
      return;
    }
    setBusy(true);
    warn("");
    let created = false;
    try {
      if (signup) {
        await api.post("/auth/register", { name, email, password });
        created = true;
      }
      const data = await api.post("/auth/login", { email, password });
      if (!data.token) throw Error("Missing login token. Check the API URL.");
      sessionStorage.setItem("taskflow", JSON.stringify(data));
      enter(data);
    } catch (err) {
      if (created) toggle(false);
      warn((created ? "Account created. Please sign in. " : "") + err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth">
      <div className="mast">
        <Logo />
        {theme}
      </div>
      <Planner />
      <section>
        <form key={signup ? "signup" : "login"} noValidate onSubmit={submit}>
          <h1>{signup ? "Create your account" : "Welcome back"}</h1>
          <p>
            {signup
              ? "Get started with Taskflow."
              : "Sign in to your workspace."}
          </p>
          {signup && field("name", "Full name", "Your name", "name", User)}
          {field("email", "Email address", "you@example.com", "email", Mail)}
          {field(
            "password",
            "Password",
            signup ? "At least 8 characters" : "Enter your password",
            signup ? "new-password" : "current-password",
            LockKeyhole,
          )}
          {error && <p role="alert">{error}</p>}
          <button className="primary" disabled={busy}>
            {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}
          </button>
          <footer>
            {signup ? "Already have an account?" : "New to Taskflow?"}{" "}
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                toggle(!signup);
                setIssues({});
                warn("");
                show(false);
              }}
            >
              {signup ? "Sign in" : "Create account"}
            </button>
          </footer>
        </form>
      </section>
    </main>
  );
}
export default function App() {
  const [dark, setDark] = useState(
    () => localStorage.getItem("theme") === "dark",
  );
  const theme = (
    <button
      className="theme"
      aria-label={dark ? "Use light mode" : "Use dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      onClick={() => {
        localStorage.setItem("theme", dark ? "light" : "dark");
        setDark(!dark);
      }}
    >
      {dark ? <Sun /> : <Moon />}
    </button>
  );
  const [account, enter] = useState(session);
  return (
    <div className={dark ? "app dark" : "app"}>
      <Toaster />
      {account ? (
        <Dashboard
          theme={theme}
          user={account.user}
          logout={() => {
            sessionStorage.removeItem("taskflow");
            enter(null);
          }}
        />
      ) : (
        <Auth theme={theme} enter={enter} />
      )}
    </div>
  );
}
