import type { CreationProject } from '@/src/domain/models/creationProject';

const projects = new Map<string, CreationProject>();
export function setCreationProject(project: CreationProject) {
  projects.set(project.id, project);
}
export function getCreationProject(id: string | undefined): CreationProject | null {
  return id ? (projects.get(id) ?? null) : null;
}
