import { LogoView } from '/Website/src/Common/CommonViews/LogoView';
import { element } from '/Website/src/Common/DOM';
import { ProjectBrowser } from './Children/ProjectBrowser/ProjectBrowser';

export class RootView {

    private browser: ProjectBrowser;

    constructor() {

        // Build the view

        const browser = new ProjectBrowser();
        const root = element('div', 'rootView');
        root.append(browser.element, new LogoView().element);
        this.browser = browser;
        document.body.append(root);


    }
}
