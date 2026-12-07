import type { Project } from '/Shared/Models';
import { Modal } from 'bootstrap';
import { element } from '/Website/src/Common/DOM';
import { ModalForm } from '/Website/src/Common/CommonViews/ModalForm';
import { UIState, errorMessage } from '/Website/src/Common/Store/UIState';
import { projectStore, selectedProject, type ProjectState } from '/Website/src/Common/Store/ProjectStore';
import { ProjectList } from './Children/ProjectList/ProjectList';
import { ResizableDivider } from './Children/ResizableDivider/ResizableDivider';
import { CreateProjectForm } from './Children/CreateProjectForm/CreateProjectForm';
import { DeleteProjectForm } from './Children/DeleteProjectForm/DeleteProjectForm';
import { ProjectDetail } from './Children/ProjectDetail/ProjectDetail';
import { ProjectBrowserService } from './Services/ProjectBrowserService';

export class ProjectBrowser {

    element: HTMLDivElement;
    private list: ProjectList;
    private detailPane: HTMLDivElement;
    private detail: ProjectDetail | undefined;
    private selectedId: string | undefined;
    private service: ProjectBrowserService;
    private unsubscribe: () => void;
    private timer: number | undefined;

    constructor() {

        // Build the view

        const list = new ProjectList(id => projectStore.getState().selectProject(id), () => this.createProject(), () => this.service.getProjects());
        const pane = element('div', 'detailPane');
        const container = element('div', 'projectBrowser');
        const divider = new ResizableDivider(list.element, container);
        container.append(list.element, divider.element, pane);
        this.element = container;
        this.list = list;
        this.detailPane = pane;
        this.detail = undefined;
        this.selectedId = undefined;
        this.service = new ProjectBrowserService();
        this.timer = undefined;

        // Subscribe to state updates

        this.unsubscribe = projectStore.subscribe(state => this.updateState(state));

        // Set initial state

        this.updateState(projectStore.getState());

        // kickoff data operations
        this.service.getProjects();

    }


    private updateState(state: ProjectState): void {

        this.list.updateState(state.list, state.selectedId);

        const project = selectedProject(state);

        if (project?.id != this.selectedId || this.detailPane.childElementCount == 0) {
            this.detail?.cleanup();
            this.detail = undefined;
            this.detailPane.replaceChildren();
            this.selectedId = project?.id;
            if (project) {
                this.detail = new ProjectDetail(project, () => this.deleteProject(project));
                this.detailPane.append(this.detail.element);
            } else {
                this.detailPane.append(element('div', 'emptyStateText', 'Select a project or create a new one to get started'));
            }
        }

    }

    private createProject(): void {

        const form = new CreateProjectForm();
        const modal = new ModalForm(form.element, 'Create project');
        const bootstrapModal = new Modal(modal.element, { keyboard: false });

        modal.element.addEventListener('hidden.bs.modal', () => {
            this.element.removeChild(modal.element);
        });
        modal.closeButton.addEventListener('click', () => {
            bootstrapModal.hide();
        });

        form.element.addEventListener('submit', event => {

            event.preventDefault();
            modal.updateState(UIState.loading<undefined>());

            const details = form.details();

            this.service.createProject(details).then(() => {

                modal.updateState(UIState.ready(undefined));
                bootstrapModal.hide();

            }).catch(error => {

                modal.updateState(UIState.error(errorMessage(error)));

            });

        });

        this.element.appendChild(modal.element);
        bootstrapModal.show();

    }

    private deleteProject(project: Project): void {

        const form = new DeleteProjectForm(project.name);
        const modal = new ModalForm(form.element, 'Delete project');
        const bootstrapModal = new Modal(modal.element, { keyboard: false });

        modal.element.addEventListener('hidden.bs.modal', () => {
            this.element.removeChild(modal.element);
        });
        modal.closeButton.addEventListener('click', () => {
            bootstrapModal.hide();
        });

        form.element.addEventListener('submit', event => {

            event.preventDefault();
            modal.updateState(UIState.loading<undefined>());

            this.service.deleteProject(project.id).then(() => {

                modal.updateState(UIState.ready(undefined));
                bootstrapModal.hide();

            }).catch(error => {

                modal.updateState(UIState.error(errorMessage(error)));

            });

        });

        this.element.appendChild(modal.element);
        bootstrapModal.show();

    }

    cleanup(): void {
        this.unsubscribe();
        this.detail?.cleanup();
        window.clearInterval(this.timer);
    }
}
