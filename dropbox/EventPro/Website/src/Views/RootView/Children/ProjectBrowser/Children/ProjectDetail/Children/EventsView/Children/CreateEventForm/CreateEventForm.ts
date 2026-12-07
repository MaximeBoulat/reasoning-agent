import type { EventCreationDetails } from '/Shared/Models';
import { button, element } from '/Website/src/Common/DOM';

export class CreateEventForm {

    element: HTMLFormElement;
    private name: HTMLInputElement;
    private date: HTMLInputElement;

    constructor() {

        // Build the view

        const name = element('input');
        name.name = 'eventName';
        name.placeholder = 'Event name';
        name.setAttribute('aria-label', 'Event name');
        name.required = true;
        name.maxLength = 100;

        const date = element('input');
        date.type = 'date';
        date.name = 'eventDate';
        date.setAttribute('aria-label', 'Event date');
        date.required = true;

        const create = button('Create');
        create.type = 'submit';

        this.element = element('form', 'modalForm createEventForm');
        this.element.append(name, date, create);
        this.name = name;
        this.date = date;

    }

    details(): EventCreationDetails {
        return { name: this.name.value, date: this.date.value };
    }
}
