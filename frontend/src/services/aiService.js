import API from "./api";

export async function askExperimentAI(
  message,

  context,

  history,
) {
  const response = await API.post("/chat", {
    message,

    context,

    history,
  });

  return response.data.response;
}
