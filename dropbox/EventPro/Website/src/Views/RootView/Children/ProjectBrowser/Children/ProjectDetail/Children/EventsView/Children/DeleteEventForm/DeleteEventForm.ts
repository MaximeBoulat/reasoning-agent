import { button, element } from '/Website/src/Common/DOM';

export class DeleteEventForm {

    element: HTMLFormElement;

    constructor(name: string) {

        // Build the view

        const submit = button('Delete event', 'actionButton destructive');
        submit.type = 'submit';
        this.element = element('form', 'modalForm');
        this.element.append(element('p', '', 'Are you sure you want to delete “' + name + '”? This cannot be undone.'), submit);

    }
}
