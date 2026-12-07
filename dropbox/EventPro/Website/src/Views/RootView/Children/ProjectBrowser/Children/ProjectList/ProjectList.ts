import type { Project } from '/Shared/Models';
import { button, element } from '/Website/src/Common/DOM';
import { UIState, UIStateType } from '/Website/src/Common/Store/UIState';

export class ProjectList {

    element: HTMLDivElement;
    private scrollingContainer: HTMLDivElement;
    private emptyStateContainer: HTMLDivElement;
    private errorStateContainer: HTMLDivElement;
    private loadingStateContainer: HTMLDivElement;
    private errorText: HTMLParagraphElement;
    private onSelect: (id: string) => void;

    constructor(onSelect: (id: string) => void, onAdd: () => void, onRetry: () => void) {

        // Build the view

        const add = button('Add');
        const header = element('div', 'projectListHeader');
        header.append(element('div', 'projectListTitle', 'Projects'), add);

        const scrollingContainer = element('div', 'scrollingContainer');

        const emptyStateContainer = element('div', 'genericStateContainer');
        emptyStateContainer.append(element('p', 'emptyState', 'Create a new project to get started'));

        const errorText = element('p', 'errorText');
        const retry = button('Retry');
        const errorStateContainer = element('div', 'genericStateContainer');
        errorStateContainer.append(errorText, retry);

        const loadingStateContainer = element('div', 'genericStateContainer');
        loadingStateContainer.append(element('p', 'emptyState', 'Loading projects…'));

        this.element = element('div', 'projectList');
        this.element.append(header, scrollingContainer, emptyStateContainer, errorStateContainer, loadingStateContainer);

        this.scrollingContainer = scrollingContainer;
        this.emptyStateContainer = emptyStateContainer;
        this.errorStateContainer = errorStateContainer;
        this.loadingStateContainer = loadingStateContainer;
        this.errorText = errorText;
        this.onSelect = onSelect;

        // Configure the buttons

        add.addEventListener('click', onAdd);
        retry.addEventListener('click', onRetry);

    }

    updateState(state: UIState<Project[]>, selectedId: string | undefined): void {

        this.scrollingContainer.replaceChildren();

        switch (state.stateType) {

            case UIStateType.LOADING:

                this.scrollingContainer.style.display = 'none';
                this.emptyStateContainer.style.display = 'none';
                this.errorStateContainer.style.display = 'none';
                this.loadingStateContainer.style.display = 'flex';

                break;

            case UIStateType.READY:

                if (state.data!.length == 0) {

                    this.scrollingContainer.style.display = 'none';
                    this.emptyStateContainer.style.display = 'flex';
                    this.errorStateContainer.style.display = 'none';
                    this.loadingStateContainer.style.display = 'none';

                } else {

                    this.scrollingContainer.style.display = 'flex';
                    this.emptyStateContainer.style.display = 'none';
                    this.errorStateContainer.style.display = 'none';
                    this.loadingStateContainer.style.display = 'none';

                    for (const project of state.data!) {
                        const cell = button('', 'projectCell');
                        cell.classList.toggle('selected', project.id == selectedId);
                        cell.setAttribute('aria-pressed', String(project.id == selectedId));
                        cell.append(element('span', 'projectCellName', project.name), element('span', 'chevron', '›'));
                        cell.addEventListener('click', () => this.onSelect(project.id));
                        this.scrollingContainer.append(cell);
                    }

                }

                break;

            case UIStateType.ERROR:

                this.scrollingContainer.style.display = 'none';
                this.emptyStateContainer.style.display = 'none';
                this.errorStateContainer.style.display = 'flex';
                this.loadingStateContainer.style.display = 'none';

                this.errorText.textContent = state.message!;
                break;

        }

    }
}
