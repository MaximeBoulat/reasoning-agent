import { element } from '/Website/src/Common/DOM';

export class ResizableDivider {

    element: HTMLDivElement;

    constructor(left: HTMLElement, container: HTMLElement) {

        // Build the view

        this.element = element('div', 'resizableDivider');
        this.element.tabIndex = 0;
        this.element.setAttribute('role', 'separator');
        this.element.setAttribute('aria-orientation', 'vertical');
        this.element.setAttribute('aria-label', 'Resize project list');

        // Configure the buttons

        const apply = (width: number): void => {
            const bounded = Math.max(180, Math.min(width, container.clientWidth - 280));
            left.style.flex = '0 0 ' + bounded + 'px';
            this.element.setAttribute('aria-valuenow', String(Math.round(bounded)));
        };
        this.element.addEventListener('pointerdown', event => {
            event.preventDefault();
            this.element.setPointerCapture(event.pointerId);
            this.element.classList.add('dragging');
        });
        this.element.addEventListener('pointermove', event => {
            if (this.element.hasPointerCapture(event.pointerId)) {
                apply(event.clientX - container.getBoundingClientRect().left);
            }
        });
        this.element.addEventListener('lostpointercapture', () => this.element.classList.remove('dragging'));
        this.element.addEventListener('pointerup', event => this.element.releasePointerCapture(event.pointerId));
        this.element.addEventListener('keydown', event => {
            if (event.key == 'ArrowLeft' || event.key == 'ArrowRight') {
                event.preventDefault();
                apply(left.clientWidth + (event.key == 'ArrowLeft' ? -20 : 20));
            }
        });
    }
}
