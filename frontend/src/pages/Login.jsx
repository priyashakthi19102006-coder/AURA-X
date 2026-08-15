import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import { playSound } from "../services/soundManager";

const featureCards = [
  { label: "AI Assistant", icon: "🤖", className: "left-0 top-8" },
  { label: "Virtual Lab", icon: "🧪", className: "right-0 top-20" },
  { label: "Learning Hub", icon: "📚", className: "bottom-20 left-8" },
  { label: "Career Tools", icon: "🎯", className: "bottom-6 right-10" },
];

const techStack = [
  "Python",
  "C",
  "Java",
  "SQL",
  "Machine Learning",
  "Artificial Intelligence",
  "React",
  "Vite",
  "Tailwind CSS",
  "Flask",
  "SQLite",
  "Git",
  "GitHub",
  "Jupyter",
  "Google Colab",
  "Kaggle",
  "HackerRank",
];

const buildAreas = [
  "AURA X",
  "Virtual Lab",
  "AI-powered learning tools",
  "AI Assistant",
  "Resume intelligence",
  "Mock Interview",
  "Interactive simulations",
];

function MailIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className="h-5 w-5"
    >
      <path
        d="M4.75 6.75h14.5v10.5H4.75V6.75Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m5.25 7.25 6.75 5.2 6.75-5.2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className="h-5 w-5"
    >
      <path
        d="M7.5 10.25V8.1a4.5 4.5 0 0 1 9 0v2.15"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M6.25 10.25h11.5v8H6.25v-8Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 13.65v1.4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function EyeIcon({ open }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className="h-5 w-5"
    >
      <path
        d="M3.75 12s2.9-5.25 8.25-5.25S20.25 12 20.25 12 17.35 17.25 12 17.25 3.75 12 3.75 12Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 14.25A2.25 2.25 0 1 0 12 9.75a2.25 2.25 0 0 0 0 4.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {!open && (
        <path
          d="m5 19 14-14"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [loginSucceeded, setLoginSucceeded] = useState(false);
  const [orbOffset, setOrbOffset] = useState({ x: 0, y: 0 });
  const [activePanel, setActivePanel] = useState("aura");
  const emailHasValue = formData.email.trim().length > 0;
  const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setActivePanel("aura");
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function handleChange(event) {
    setErrorMessage("");
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  }

  function handleHeroMove(event) {
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion || window.matchMedia?.("(pointer: coarse)").matches) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 10;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 10;
    setOrbOffset({ x, y });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");
    playSound("click");

    try {
      const response = await API.post("/login", formData);

      // Save logged-in user
      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );

      setLoginSucceeded(true);
      playSound("success");

      navigate("/dashboard");

    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
        "Unable to sign in. Please check your email and password."
      );
      playSound("error");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-shell min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="absolute inset-0 aura-surface-grid opacity-70" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-40 top-16 h-80 w-80 rounded-full bg-violet-600/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-10 h-96 w-96 rounded-full bg-cyan-500/18 blur-3xl" />

      <div className="relative z-10 grid min-h-screen w-full grid-cols-1 lg:grid-cols-[1.1fr_0.9fr]">
        <section
          className="relative order-2 flex min-h-[42vh] items-center justify-center px-6 py-10 lg:order-1 lg:min-h-screen lg:px-12"
          onMouseMove={handleHeroMove}
          onMouseLeave={() => setOrbOffset({ x: 0, y: 0 })}
          aria-label="AURA X platform introduction"
        >
          <div className="mx-auto w-full max-w-2xl lg:max-w-3xl">
            <div className="mb-7 inline-flex rounded-2xl border border-white/10 bg-white/[0.06] p-1 backdrop-blur-xl">
              <button
                type="button"
                onClick={() => {
                  setActivePanel("aura");
                  playSound("click");
                }}
                className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                  activePanel === "aura"
                    ? "bg-cyan-300/15 text-cyan-100"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                AURA X
              </button>
              <button
                type="button"
                onClick={() => {
                  setActivePanel("developer");
                  playSound("navigate");
                }}
                className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                  activePanel === "developer"
                    ? "bg-violet-300/15 text-violet-100"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Meet the Developer
              </button>
            </div>

            <div className="auth-showcase relative min-h-[660px] overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.035] p-6 shadow-2xl shadow-slate-950/35 backdrop-blur-xl sm:p-8 lg:min-h-[700px]">
              <section
                className={`auth-panel ${activePanel === "aura" ? "auth-panel-active" : ""}`}
                aria-hidden={activePanel !== "aura"}
                inert={activePanel !== "aura" ? "" : undefined}
              >
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">
                    Premium AI Platform
                  </p>
                  <h1 className="mt-5 text-5xl font-black tracking-normal text-white sm:text-6xl">
                    AURA X
                  </h1>
                  <p className="mt-5 max-w-xl text-xl text-slate-200">
                    Your AI-powered learning and career companion.
                  </p>
                  <p className="mt-3 text-slate-400">
                    Learn. Build. Practice. Grow.
                  </p>
                </div>

                <div className="mt-8 rounded-3xl border border-cyan-300/15 bg-cyan-300/[0.06] p-5">
                  <h2 className="text-lg font-black text-white">Why AURA X?</h2>
                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    AURA X is designed as an AI-powered environment where students can learn,
                    practice, experiment and prepare for their careers through interactive
                    technology.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActivePanel("developer");
                    playSound("navigate");
                  }}
                  className="mt-6 rounded-2xl border border-violet-300/25 bg-violet-300/10 px-5 py-3 text-sm font-bold text-violet-100 transition hover:-translate-y-0.5 hover:border-violet-200/45 hover:bg-violet-300/15 active:scale-[0.98]"
                >
                  About AURA X →
                </button>
              </section>

              <section
                className={`auth-panel ${activePanel === "developer" ? "auth-panel-active" : ""}`}
                aria-hidden={activePanel !== "developer"}
                inert={activePanel !== "developer" ? "" : undefined}
              >
                <div className="grid gap-7">
                  <div className="developer-card rounded-3xl border border-white/10 bg-slate-950/50 p-5">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                      <div className="developer-avatar">
                        <span>P</span>
                        <span className="developer-orbit orbit-one">AI</span>
                        <span className="developer-orbit orbit-two">ML</span>
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.24em] text-violet-300">
                          Meet the Developer
                        </p>
                        <h2 className="mt-3 text-3xl font-black text-white">
                          Priya Shakthi.S
                        </h2>
                        <p className="mt-2 font-semibold text-cyan-100">
                          B.Tech Artificial Intelligence Student
                        </p>
                        <p className="mt-1 text-sm text-slate-400">
                          SRM Institute of Science and Technology
                        </p>
                      </div>
                    </div>
                    <p className="mt-5 text-slate-300">
                      Building intelligent systems that combine AI, software and creativity.
                    </p>
                    <p className="mt-3 text-sm font-bold text-cyan-200">
                      AI student • Builder • Problem Solver
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      Learning by building real systems.
                    </p>
                  </div>

                  <div>
                    <h3 className="text-sm font-black uppercase tracking-[0.22em] text-slate-300">
                      Tech Stack
                    </h3>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {techStack.map((tech) => (
                        <span key={tech} className="tech-chip">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-black uppercase tracking-[0.22em] text-slate-300">
                      What I Build
                    </h3>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {buildAreas.map((area) => (
                        <div key={area} className="build-card">
                          {area}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActivePanel("aura");
                    playSound("click");
                  }}
                  className="mt-7 rounded-2xl border border-cyan-300/25 bg-cyan-300/10 px-5 py-3 text-sm font-bold text-cyan-100 transition hover:-translate-y-0.5 hover:border-cyan-200/45 hover:bg-cyan-300/15 active:scale-[0.98]"
                >
                  Back to AURA X
                </button>
              </section>

              <div className="relative mx-auto mt-12 h-[310px] w-full max-w-[560px]">
              <div
                className="auth-orb absolute left-1/2 top-1/2 grid h-44 w-44 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-cyan-300/30 bg-gradient-to-br from-violet-600/80 via-blue-600/70 to-cyan-400/80 shadow-[0_0_70px_rgba(34,211,238,0.35)] transition-transform duration-300"
                style={{
                  transform: `translate(calc(-50% + ${orbOffset.x}px), calc(-50% + ${orbOffset.y}px))`,
                }}
                aria-hidden="true"
              >
                <span className="relative z-10 text-3xl font-black">AI</span>
                <span className="auth-orb-ring absolute inset-[-18px] rounded-full border border-cyan-200/25" />
                <span className="auth-orb-ring auth-orb-ring-reverse absolute inset-[-34px] rounded-full border border-violet-200/20" />
              </div>

              <div className="absolute left-1/2 top-1/2 h-px w-[78%] -translate-x-1/2 bg-gradient-to-r from-transparent via-cyan-300/25 to-transparent" />
              <div className="absolute left-1/2 top-1/2 h-[78%] w-px -translate-y-1/2 bg-gradient-to-b from-transparent via-violet-300/25 to-transparent" />

              {featureCards.map((item, index) => (
                <div
                  key={item.label}
                  className={`auth-float-card absolute ${item.className} rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3 shadow-2xl shadow-slate-950/30 backdrop-blur-xl transition hover:-translate-y-1 hover:border-cyan-300/35`}
                  style={{ animationDelay: `${index * 160}ms` }}
                >
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-cyan-300/10 text-lg text-cyan-200">
                      {item.icon}
                    </span>
                    <span className="text-sm font-semibold text-slate-100">
                      {item.label}
                    </span>
                  </div>
                </div>
              ))}
              </div>
            </div>
          </div>
        </section>

        <section className="order-1 flex items-center justify-center px-5 py-8 lg:order-2 lg:px-12">
          <form
            onSubmit={handleSubmit}
            className={`auth-card aura-page w-full max-w-[480px] rounded-3xl border border-white/10 bg-slate-950/72 p-7 shadow-2xl shadow-slate-950/45 backdrop-blur-xl sm:p-9 ${
              errorMessage ? "auth-shake" : ""
            }`}
          >
            <div className="mb-9">
              <div className="mb-7 flex items-center justify-between gap-4">
                <Link
                  to="/"
                  aria-label="AURA X home"
                  className="auth-logo-link inline-flex items-center rounded-2xl border border-cyan-300/20 bg-cyan-300/10 px-5 py-3 font-black tracking-[0.16em] text-cyan-100 transition hover:-translate-y-0.5 hover:border-cyan-300/45 hover:bg-cyan-300/15"
                >
                  <span className="aura-gradient-text">AURA X</span>
                </Link>
                {loginSucceeded && (
                  <span className="auth-success-pill rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 py-2 text-sm font-bold text-emerald-200">
                    Welcome back
                  </span>
                )}
              </div>

              <h2 className="flex items-center gap-2 text-3xl font-black leading-tight text-white">
                <span>Welcome back</span>
                <span className="text-[0.95em] leading-none" aria-hidden="true">👋</span>
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-400 sm:text-base">
                Continue your journey with AURA X.
              </p>
            </div>

            {errorMessage && (
              <div
                className="mb-5 rounded-2xl border border-rose-400/25 bg-rose-500/10 p-4 text-sm text-rose-100"
                role="alert"
              >
                <div className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-rose-400/15 text-xs font-black">
                    !
                  </span>
                  <span>{errorMessage}</span>
                </div>
              </div>
            )}

            <div className="space-y-6">
              <label className="block" htmlFor="email">
                <span className="mb-2.5 block text-sm font-semibold text-slate-200">
                  Email
                </span>
                <div className="group relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 flex -translate-y-1/2 items-center text-cyan-300 transition group-focus-within:text-cyan-200">
                    <MailIcon />
                  </span>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    aria-invalid={emailHasValue && !emailLooksValid}
                    className={`h-14 w-full rounded-2xl border bg-slate-900/80 pl-12 pr-12 text-white outline-none transition placeholder:text-slate-500 disabled:cursor-not-allowed disabled:opacity-70 ${
                      emailHasValue && !emailLooksValid
                        ? "border-rose-400/50 focus:border-rose-300 focus:ring-2 focus:ring-rose-300/15"
                        : "border-white/10 focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/15"
                    }`}
                  />
                  {emailHasValue && (
                    <span
                      className={`absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black ${
                        emailLooksValid ? "text-emerald-300" : "text-rose-300"
                      }`}
                      aria-hidden="true"
                    >
                      {emailLooksValid ? "OK" : "!"}
                    </span>
                  )}
                </div>
              </label>

              <label className="block" htmlFor="password">
                <span className="mb-2.5 block text-sm font-semibold text-slate-200">
                  Password
                </span>
                <div className="group relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 flex -translate-y-1/2 items-center text-violet-300 transition group-focus-within:text-cyan-200">
                    <LockIcon />
                  </span>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="h-14 w-full rounded-2xl border border-white/10 bg-slate-900/80 pl-12 pr-16 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/15 disabled:cursor-not-allowed disabled:opacity-70"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setShowPassword((visible) => !visible);
                      playSound("click");
                    }}
                    disabled={isSubmitting}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl border border-white/10 bg-white/[0.06] text-slate-200 transition hover:border-cyan-300/35 hover:bg-white/[0.1] hover:text-cyan-100 active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <EyeIcon open={showPassword} />
                  </button>
                </div>
              </label>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-8 flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 px-5 font-bold text-white shadow-xl shadow-cyan-950/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_42px_rgba(34,211,238,0.22)] active:scale-[0.98] disabled:cursor-not-allowed disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-300"
            >
              {isSubmitting && (
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              )}
              {isSubmitting ? "Signing in..." : "Sign In →"}
            </button>

            <p className="mt-7 text-center text-sm leading-6 text-slate-400">
              <span className="block">New to AURA X?</span>
              <Link
                to="/register"
                className="font-bold text-cyan-300 underline decoration-cyan-300/0 underline-offset-4 transition hover:text-cyan-100 hover:decoration-cyan-300/80 hover:drop-shadow-[0_0_10px_rgba(103,232,249,0.35)]"
              >
                Create an account
              </Link>
            </p>

            <footer className="mt-10 border-t border-white/10 pt-6 text-center text-xs leading-5 text-slate-500">
              <p className="font-bold text-slate-300">AURA X</p>
              <p className="mt-1">AI-powered learning and career platform</p>
            </footer>
          </form>
        </section>
      </div>
    </main>
  );
}

export default Login;
