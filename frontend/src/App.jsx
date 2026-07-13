import { BrowserRouter, Routes, Route } from "react-router-dom";
import Chat from "./pages/Chat";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import CreatorDashboard from "./pages/CreatorDashboard";
import ProfileSelection from "./pages/ProfileSelection";
import NotFound from "./pages/NotFound";
import ResumeBuilder from "./pages/ResumeBuilder";

function App() {
  return (
    <BrowserRouter>

      <Routes>

        <Route path="/" element={<Landing />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/chat" element={<Chat />} />

        <Route path="/creator" element={<CreatorDashboard />} />

        <Route path="/profile" element={<ProfileSelection />} />

        <Route path="*" element={<NotFound />} />

        <Route
          path="/resume"
          element={<ResumeBuilder />}
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;