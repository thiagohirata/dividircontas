
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';

const updateTimestamp = (project) => ({
    ...project,
    lastUpdated: new Date().toISOString(),
});

export const useStore = create(
  persist(
    (set, get) => ({
        projects: [],
        addProject: (project) => {
            const newProject = {
                ...project,
                id: uuidv4(),
                families: project.families || [],
                items: project.items || [],
                payments: project.payments || [],
                lastUpdated: new Date().toISOString(),
            };
            set((state) => ({ projects: [...state.projects, newProject] }));
            return newProject;
        },

        addProjectFromState: (serializedState) => {
            const projectData = JSON.parse(serializedState);
            if (!projectData.name || !projectData.families || !projectData.items || !projectData.payments) {
                throw new Error("Invalid project state");
            }
            const newProject = {
                ...projectData,
                id: uuidv4(), // Assign a new ID
                lastUpdated: new Date().toISOString(),
            };
            set((state) => ({ projects: [...state.projects, newProject] }));
            return newProject;
        },

        getProjectAsState: (projectId) => {
            const project = get().projects.find(p => p.id === projectId);
            if (!project) return null;
            return JSON.stringify(project);
        },

        updateProject: (projectId, updatedProject) => set((state) => ({
            projects: state.projects.map(p => p.id === projectId ? updateTimestamp({ ...p, ...updatedProject }) : p)
        })),

        updateFamily: (projectId, familyId, updatedFamily) => set((state) => ({
            projects: state.projects.map(project =>
                project.id === projectId
                    ? updateTimestamp({
                        ...project,
                        families: project.families.map(family =>
                            family.id === familyId ? { ...family, ...updatedFamily } : family
                        ),
                      })
                    : project
            ),
        })),

        addFamily: (projectId, familyName) => set((state) => ({
            projects: state.projects.map(project =>
                project.id === projectId
                    ? updateTimestamp({
                        ...project,
                        families: [...project.families, { id: uuidv4(), name: familyName, members: 1 }],
                      })
                    : project
            ),
        })),

        removeFamily: (projectId, familyId) => set((state) => ({
            projects: state.projects.map(project =>
                project.id === projectId
                    ? updateTimestamp({
                        ...project,
                        families: project.families.filter(f => f.id !== familyId),
                        items: project.items.map(item => item.paidBy === familyId ? {...item, paidBy: null} : item),
                        payments: project.payments.filter(p => p.from !== familyId && p.to !== familyId),
                      })
                    : project
            ),
        })),
        
        addItem: (projectId, item) => set((state) => ({
            projects: state.projects.map(project =>
                project.id === projectId
                    ? updateTimestamp({
                        ...project,
                        items: [...project.items, { ...item, id: uuidv4() }],
                      })
                    : project
            ),
        })),

        updateItem: (projectId, itemId, updatedItem) => set((state) => ({
            projects: state.projects.map(project =>
                project.id === projectId
                    ? updateTimestamp({
                        ...project,
                        items: project.items.map(item =>
                            item.id === itemId ? { ...item, ...updatedItem } : item
                        ),
                      })
                    : project
            ),
        })),

        deleteItem: (projectId, itemId) => set((state) => ({
            projects: state.projects.map(project =>
                project.id === projectId
                    ? updateTimestamp({ ...project, items: project.items.filter(item => item.id !== itemId) })
                    : project
            ),
        })),

        addPayment: (projectId, payment) => set((state) => ({
            projects: state.projects.map(project =>
                project.id === projectId
                    ? updateTimestamp({
                        ...project,
                        payments: [...project.payments, { ...payment, id: uuidv4() }],
                      })
                    : project
            ),
        })),

        updatePayment: (projectId, paymentId, updatedPayment) => set((state) => ({
            projects: state.projects.map(project =>
                project.id === projectId
                    ? updateTimestamp({
                        ...project,
                        payments: project.payments.map(payment =>
                            payment.id === paymentId ? { ...payment, ...updatedPayment } : payment
                        ),
                      })
                    : project
            ),
        })),

        deletePayment: (projectId, paymentId) => set((state) => ({
            projects: state.projects.map(project =>
                project.id === projectId
                    ? updateTimestamp({ ...project, payments: project.payments.filter(payment => payment.id !== paymentId) })
                    : project
            ),
        })),

        clearPayments: (projectId) => set((state) => ({
            projects: state.projects.map(project =>
                project.id === projectId
                    ? updateTimestamp({ ...project, payments: [] })
                    : project
            ),
        })),
    }),
    {
      name: 'bill-splitting-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
