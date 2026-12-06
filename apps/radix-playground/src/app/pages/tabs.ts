import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TabsDefaultStory } from '../../../../../packages/primitives/tabs/stories/tabs-default-example';
import { DemoPage } from '../shared/demo-page';

@Component({
    selector: 'app-tabs',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DemoPage, TabsDefaultStory],
    template: `
        <demo-page
            title="Tabs"
            description="A set of layered sections of content—known as tab panels—that are displayed one at a time."
        >
            <rdx-tabs-default-example />
        </demo-page>
    `
})
export default class TabsPage {}
