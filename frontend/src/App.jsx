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
import DepartmentExperiments from "./pages/virtualLab/DepartmentExperiments";
import ExperimentWorkspace from "./pages/virtualLab/ExperimentWorkspace";
import InstructorDashboard from "./pages/virtualLab/InstructorDashboard";
import StudentAnalytics from "./pages/virtualLab/StudentAnalytics";
import CertificateVerification from "./pages/virtualLab/CertificateVerification";
import CareerUniverse from "./pages/CareerUniverse";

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

        <Route path="/resume" element={<ResumeBuilder />} />
        <Route
          path="/virtual-lab/experiment/:department/:experimentId"
          element={<ExperimentWorkspace />}
        />

        <Route path="/resume-history" element={<ResumeHistory />} />

        <Route path="/resume/:id" element={<ViewResume />} />

        <Route path="/interview" element={<MockInterview />} />

        <Route path="/interview-history" element={<InterviewHistory />} />

        <Route path="/job-match" element={<JobMatch />} />
        <Route path="/cover-letter" element={<CoverLetter />} />
        <Route path="/virtual-lab" element={<VirtualLab />} />
        <Route path="/aura-xp" element={<CareerUniverse mode="xp" />} />
        <Route path="/aptitude" element={<CareerUniverse mode="aptitude" />} />
        <Route path="/hackathon" element={<CareerUniverse mode="hackathon" />} />
        <Route path="/project-scanner" element={<CareerUniverse mode="scanner" />} />
        <Route path="/study-buddy" element={<CareerUniverse mode="study" />} />
        <Route path="/virtual-lab/instructor" element={<InstructorDashboard />} />
        <Route path="/virtual-lab/analytics" element={<StudentAnalytics />} />
        <Route path="/virtual-lab/:department" element={<DepartmentExperiments />} />
        <Route path="/verify/certificate/:certificateId" element={<CertificateVerification />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
