
import {create} from 'zustand';

export const useStore = create((set) => ({
  projects: [],
  addProject: (project) => set((state) => ({ projects: [...state.projects, project] })),
  updatePersonName: (projectId, oldName, newName) => set((state) => {
    const projects = state.projects.map(project => {
      if (project.id === projectId) {
        const newPeople = project.people.map(person => person === oldName ? newName : person);
        const newItems = project.items.map(item => {
          if (item.paidBy === oldName) {
            return { ...item, paidBy: newName };
          }
          return item;
        });
        return { ...project, people: newPeople, items: newItems };
      }
      return project;
    });
    return { projects };
  }),
  updateProjectPeople: (projectId, newPeople) => set((state) => ({
    projects: state.projects.map(project =>
      project.id === projectId ? { ...project, people: newPeople } : project
    ),
  })),
  updateItem: (projectId, itemId, updatedItem) => set((state) => ({
    projects: state.projects.map(project =>
      project.id === projectId
        ? {
            ...project,
            items: project.items.map(item =>
              item.id === itemId ? { ...item, ...updatedItem } : item
            ),
          }
        : project
    ),
  })),
  deleteItem: (projectId, itemId) => set((state) => ({
    projects: state.projects.map(project =>
      project.id === projectId
        ? { ...project, items: project.items.filter(item => item.id !== itemId) }
        : project
    ),
  })),
}));
