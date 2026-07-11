import { Link } from "react-router-dom";
function Navbar() {
  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">

      <div className="max-w-7xl mx-auto flex justify-between items-center px-8 py-5">

        <h1 className="text-3xl font-bold text-violet-500 cursor-pointer">
          AURA X
        </h1>

        <div className="flex items-center gap-8 text-slate-300">

          <a href="#" className="hover:text-violet-400 transition">
            Home
          </a>

          <a href="#" className="hover:text-violet-400 transition">
            Features
          </a>

          <a href="#" className="hover:text-violet-400 transition">
            About
          </a>

          <a href="#" className="hover:text-violet-400 transition">
            Contact
          </a>

        </div>

        <Link to="/login" className="bg-violet-600 hover:bg-violet-700 px-5 py-2 rounded-xl transition text-white">
          Login
        </Link>

      </div>

    </nav>
  );
}

export default Navbar;