import { Link } from "react-router-dom";
function Hero() {
  return (
    <section className="flex flex-col justify-center items-center min-h-screen pt-24 px-4">
      {/* Heading */}
      <h1 className="text-6xl md:text-8xl font-black text-center leading-tight text-slate-950 dark:text-white">
        One Companion.
        <br />
        <span className="text-violet-500">Every Generation.</span>
      </h1>

      {/* Description */}
      <p className="text-xl text-slate-500 dark:text-slate-400 text-center max-w-2xl mt-8">
        AURA X is an intelligent AI platform that supports children, students,
        professionals, parents, and senior citizens through one powerful digital
        companion.
      </p>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 mt-10 w-full justify-center items-center">
        <Link to="/register" className="w-full sm:w-auto bg-violet-600 hover:bg-violet-700 text-white font-medium px-8 py-4 rounded-xl transition-colors text-center">
          Get Started
        </Link>

        <Link to="/login" className="w-full sm:w-auto border border-violet-500 hover:bg-violet-500/10 text-violet-400 font-medium px-8 py-4 rounded-xl transition-colors text-center">
          Login
        </Link>
      </div>
    </section>
  );
}

export default Hero;