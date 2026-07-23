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
import ResumeHistory from "./pages/ResumeHistory";
import ViewResume from "./pages/ViewResume";
import MockInterview from "./pages/MockInterview";
import InterviewHistory from "./pages/InterviewHistory";
import JobMatch from "./pages/JobMatch";
import CoverLetter from "./pages/CoverLetter";
import LearningHub from "./pages/LearningHub";
import QuizPage from "./pages/QuizPage";
import VirtualLab from "./pages/VirtualLab";
import RoboticsLab from "./pages/virtualLab/RoboticsLab";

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

        <Route path="/learning" element={<LearningHub />} />

        <Route path="/quiz" element={<QuizPage />} />

        <Route path="*" element={<NotFound />} />

        <Route
          path="/resume"
          element={<ResumeBuilder />}
        />

        <Route
          path="/resume-history"
          element={<ResumeHistory />}
        />

        <Route
          path="/resume/:id"
          element={<ViewResume />}
        />

        <Route
          path="/interview"
          element={<MockInterview />}
        />

        <Route
          path="/interview-history"
          element={<InterviewHistory />}
        />

        <Route
          path="/job-match"
          element={<JobMatch />}
        />
        <Route
          path="/cover-letter"
          element={<CoverLetter />}
        />
        <Route
          path="/virtual-lab"
          element={<VirtualLab />}
        />
        <Route

          path="/virtual-lab/robotics"

          element={<RoboticsLab />}

        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;
