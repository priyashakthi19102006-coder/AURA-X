import { loadVirtualLabExperiment } from "../data/virtualLab/virtualLabCatalog";

export function loadExperiment(department, experimentId) {
  return loadVirtualLabExperiment(department, experimentId);
}
