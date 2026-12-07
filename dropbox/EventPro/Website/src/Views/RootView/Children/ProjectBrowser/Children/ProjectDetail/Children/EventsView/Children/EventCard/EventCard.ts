import { button, element } from '/Website/src/Common/DOM';
import './EventCard.css';

export class EventCard {

    element: HTMLDivElement;

    constructor(name: string, onDelete: () => void) {

        // Build the view

        const trash = button('🗑', 'trashButton');
        trash.setAttribute('aria-label', 'Delete event');
        const card = element('div', 'eventCard');
        card.append(trash);
        const label = element('div', 'eventCardName', name);
        this.element = element('div', 'eventTile');
        this.element.append(card, label);

        // Configure the buttons

        trash.addEventListener('click', event => {
            event.stopPropagation();
            onDelete();
        });

    }
}
