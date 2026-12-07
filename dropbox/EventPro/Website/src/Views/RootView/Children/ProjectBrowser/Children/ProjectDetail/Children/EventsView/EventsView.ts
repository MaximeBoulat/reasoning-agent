import type { Event } from '/Shared/Models';
import { Modal } from 'bootstrap';
import { button, element } from '/Website/src/Common/DOM';
import { ModalForm } from '/Website/src/Common/CommonViews/ModalForm';
import { eventStore } from '/Website/src/Common/Store/EventStore';
import { errorMessage, UIState, UIStateType } from '/Website/src/Common/Store/UIState';
import { EventsService } from './Services/EventsService';
import { CreateEventForm } from './Children/CreateEventForm/CreateEventForm';
import { DeleteEventForm } from './Children/DeleteEventForm/DeleteEventForm';
import { EventCard } from './Children/EventCard/EventCard';
import './EventsView.css';

export class EventsView {

    element: HTMLDivElement;
    private grid: HTMLDivElement;
    private addTile: HTMLDivElement;
    private errorStateContainer: HTMLDivElement;
    private loadingStateContainer: HTMLDivElement;
    private errorText: HTMLParagraphElement;
    private service: EventsService;
    private projectId: string;
    private unsubscribe: () => void;

    constructor(projectId: string) {

        // Build the view

        const addTile = element('div', 'addEventTile');
        addTile.tabIndex = 0;
        addTile.setAttribute('role', 'button');
        addTile.setAttribute('aria-label', 'Create event');
        addTile.append(element('div', 'addEventIcon', '+'));

        const grid = element('div', 'eventsGrid');
        grid.append(addTile);

        const errorText = element('p', 'errorText');
        const retry = button('Retry');
        const errorStateContainer = element('div', 'genericStateContainer');
        errorStateContainer.append(errorText, retry);

        const loadingStateContainer = element('div', 'genericStateContainer');
        loadingStateContainer.append(element('p', 'emptyState', 'Loading events…'));

        this.element = element('div', 'eventsView');
        this.element.append(grid, errorStateContainer, loadingStateContainer);

        this.grid = grid;
        this.addTile = addTile;
        this.errorStateContainer = errorStateContainer;
        this.loadingStateContainer = loadingStateContainer;
        this.errorText = errorText;
        this.service = new EventsService();
        this.projectId = projectId;

        // Configure the buttons

        addTile.addEventListener('click', () => this.createEvent());
        retry.addEventListener('click', () => { void this.service.getEvents(projectId); });

        // Subscribe to state updates

        this.unsubscribe = eventStore.subscribe(state => this.updateState(state.list));

        // Set initial state

        this.updateState(eventStore.getState().list);

        // Kickoff data operations

        void this.service.getEvents(projectId);

    }

    private updateState(state: UIState<Event[]>): void {

        Array.from(this.grid.children).forEach(child => {
            if (child != this.addTile) {
                child.remove();
            }
        });

        switch (state.stateType) {

            case UIStateType.LOADING:

                this.grid.style.display = 'none';
                this.errorStateContainer.style.display = 'none';
                this.loadingStateContainer.style.display = 'flex';

                break;

            case UIStateType.READY:

                this.grid.style.display = 'flex';
                this.errorStateContainer.style.display = 'none';
                this.loadingStateContainer.style.display = 'none';

                for (const event of state.data!) {
                    const card = new EventCard(event.name, () => this.deleteEvent(event));
                    this.grid.append(card.element);
                }

                break;

            case UIStateType.ERROR:

                this.grid.style.display = 'none';
                this.errorStateContainer.style.display = 'flex';
                this.loadingStateContainer.style.display = 'none';

                this.errorText.textContent = state.message!;
                break;

        }

    }

    private createEvent(): void {

        const form = new CreateEventForm();
        const modal = new ModalForm(form.element, 'Create event');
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

            this.service.createEvent(this.projectId, details).then(() => {

                modal.updateState(UIState.ready(undefined));
                bootstrapModal.hide();

            }).catch(error => {

                modal.updateState(UIState.error(errorMessage(error)));

            });

        });

        this.element.appendChild(modal.element);
        bootstrapModal.show();

    }

    private deleteEvent(event: Event): void {

        const form = new DeleteEventForm(event.name);
        const modal = new ModalForm(form.element, 'Delete event');
        const bootstrapModal = new Modal(modal.element, { keyboard: false });

        modal.element.addEventListener('hidden.bs.modal', () => {
            this.element.removeChild(modal.element);
        });
        modal.closeButton.addEventListener('click', () => {
            bootstrapModal.hide();
        });

        form.element.addEventListener('submit', submitEvent => {

            submitEvent.preventDefault();
            modal.updateState(UIState.loading<undefined>());

            this.service.deleteEvent(this.projectId, event.id).then(() => {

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
    }
}
