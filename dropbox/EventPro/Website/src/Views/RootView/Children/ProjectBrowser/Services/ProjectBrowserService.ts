import type { Project, ProjectCreationDetails } from '/Shared/Models';
import { request } from '/Website/src/Common/Services/HttpClient';
import { projectStore } from '/Website/src/Common/Store/ProjectStore';
import { errorMessage, UIState, UIStateType } from '/Website/src/Common/Store/UIState';

export class ProjectBrowserService {
    async getProjects(background = false): Promise<void> {
        if (!background) projectStore.getState().setList(UIState.loading());
        try {
            const projects = await request<Project[]>('/t1/Projects');
            const current = projectStore.getState().list;
            if (current.stateType != UIStateType.READY || JSON.stringify(current.data) != JSON.stringify(projects)) {
                projectStore.getState().setList(UIState.ready(projects));
            }
        } catch (error) {
            if (!background) projectStore.getState().setList(UIState.error(errorMessage(error)));
        }
    }

    async createProject(details: ProjectCreationDetails): Promise<void> {
        const project = await request<Project>('/t1/Projects', 'POST', details);
        await this.getProjects(true);
        projectStore.getState().selectProject(project.id);
    }

    async deleteProject(id: string): Promise<void> {
        await request('/t1/Projects/' + encodeURIComponent(id), 'DELETE');
        await this.getProjects(true);
    }
}
