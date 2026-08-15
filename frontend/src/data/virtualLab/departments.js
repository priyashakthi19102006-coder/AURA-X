import { virtualLabDepartments } from "./virtualLabCatalog";

const departments = virtualLabDepartments.map((department) => ({
  id: department.id,
  icon: department.icon,
  title: department.title,
  description: department.description,
  experiments: department.experiments,
  buttonColor: department.buttonColor,
  path: department.path,
}));

export default departments;
