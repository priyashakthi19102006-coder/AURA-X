import API from "./api";

export async function explainProcedureStep(

    experiment,

    step

){

    const response = await API.post(

        "/virtual-lab/explain-step",

        {

            experiment,

            step

        }

    );

    return response.data.explanation;

}


export async function getProcedureMentorStep(
    experiment,
    step,
    stepNumber,
    totalSteps,
    action = "explain",
    observedExpectedOutput = null
) {

    const response = await API.post(
        "/virtual-lab/mentor-step",
        {
            experiment,
            step,
            step_number: stepNumber,
            total_steps: totalSteps,
            action,
            observed_expected_output: observedExpectedOutput,
        }
    );

    return response.data;
}


export async function fetchVivaQuestion(
    experiment,
    questionNumber,
    askedQuestions
) {

    const response = await API.post(
        "/virtual-lab/viva/question",
        {
            experiment,
            question_number: questionNumber,
            asked_questions: askedQuestions,
        }
    );

    return response.data;
}


export async function evaluateVivaAnswer(
    question,
    answer
) {

    const response = await API.post(
        "/virtual-lab/viva/evaluate",
        {
            question,
            answer,
        }
    );

    return response.data;
}


export async function getInstructorExperiments() {
    const response = await API.get("/virtual-lab/instructor/experiments");

    return response.data;
}


export async function createInstructorExperiment(payload) {
    const response = await API.post(
        "/virtual-lab/instructor/experiments",
        payload
    );

    return response.data;
}


export async function updateInstructorExperiment(experimentId, payload) {
    const response = await API.put(
        `/virtual-lab/instructor/experiments/${experimentId}`,
        payload
    );

    return response.data;
}


export async function deleteInstructorExperiment(experimentId) {
    const response = await API.delete(
        `/virtual-lab/instructor/experiments/${experimentId}`
    );

    return response.data;
}


export async function getInstructorReports() {
    const response = await API.get("/virtual-lab/instructor/reports");

    return response.data;
}


export async function getStudentAnalytics(userId) {
    const query = userId ? `?user_id=${userId}` : "";
    const response = await API.get(`/virtual-lab/student/analytics${query}`);

    return response.data;
}
