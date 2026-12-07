import { element } from '/Website/src/Common/DOM';
import logo from '/Website/src/Common/Resources/Logo.png';

export class LogoView {

    element: HTMLDivElement;

    constructor() {

        // Build the view

        const image = element('img', 'logoIcon');
        image.src = logo;
        image.alt = 'BCM';
        const text = element('div', 'logoTextContainer');
        text.append(element('div', 'logoText', 'BCM'), element('div', 'logoText', 'Software'));
        const container = element('div', 'logoContainer');
        container.append(image, text);
        this.element = element('div', 'logoBox');
        this.element.append(element('div', 'poweredBy', 'Powered by'), container);

    }
}
