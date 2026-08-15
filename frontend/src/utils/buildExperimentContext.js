export function buildExperimentContext(experiment) {
    if (!experiment) {
        return {};
    }

    return {
        department: experiment.department,
        experiment: experiment.title,
        objective: experiment.objective,
        theory: experiment.theory,
        equipment: experiment.equipment || [],
        procedure: experiment.procedure || [],
        safetyPrecautions: experiment.safetyPrecautions || [],
        aiPracticalGuide: experiment.aiPracticalGuide || [],
        expectedOutput: experiment.expectedOutput,
        references: experiment.references || []
    };
}
