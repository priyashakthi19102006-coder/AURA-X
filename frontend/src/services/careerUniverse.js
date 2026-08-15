import API from "./api";

export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null") || {};
  } catch {
    return {};
  }
}

export async function fetchCareerSummary(userId) {
  const response = await API.get(`/career/summary?user_id=${userId}`);
  return response.data?.summary;
}

export async function fetchXpProfile(userId) {
  const response = await API.get(`/career/xp/${userId}`);
  return response.data?.profile;
}

export async function fetchAptitudeDashboard(userId) {
  const response = await API.get(`/career/aptitude/dashboard/${userId}`);
  return response.data?.dashboard;
}

export async function fetchAptitudeQuestions(topic, difficulty) {
  const response = await API.get("/career/aptitude/questions", {
    params: { topic, difficulty, limit: 6 },
  });
  return response.data?.questions || [];
}

export async function submitAptitudeAttempt(payload) {
  const response = await API.post("/career/aptitude/submit", payload);
  return response.data?.result;
}

export async function saveHackathonProfile(payload) {
  const response = await API.post("/career/hackathon/profile", payload);
  return response.data;
}

export async function fetchHackathonMatches(userId) {
  const response = await API.get(`/career/hackathon/matches/${userId}`);
  return response.data?.matches || [];
}

export async function fetchHackathonProjects(userId) {
  const response = await API.get(`/career/hackathon/projects?user_id=${userId}`);
  return response.data?.projects || [];
}

export async function createHackathonProject(payload) {
  const response = await API.post("/career/hackathon/projects", payload);
  return response.data;
}

export async function scanProjectCredibility(payload) {
  const response = await API.post("/career/project-scanner/scan", payload);
  return response.data;
}

export async function saveStudyProfile(payload) {
  const response = await API.post("/career/study/profile", payload);
  return response.data;
}

export async function fetchStudyMatches(userId) {
  const response = await API.get(`/career/study/matches/${userId}`);
  return response.data?.matches || [];
}

export async function sendStudyConnection(payload) {
  const response = await API.post("/career/study/connect", payload);
  return response.data;
}
