import { Meta, moduleMetadata, StoryObj } from '@storybook/angular';
import { SegmentedFieldsFixture } from './segmented-fields.fixture';
import { tailwindDemoDecorator } from './tailwind-demo';

export default {
    title: 'Test fixtures/Segmented Fields',
    tags: ['!dev', '!autodocs', '!visual'],
    decorators: [moduleMetadata({ imports: [SegmentedFieldsFixture] }), tailwindDemoDecorator()]
} as Meta;

export const Wrapped: StoryObj = {
    render: () => ({ template: '<test-segmented-fields />' })
};

export const Projected: StoryObj = {
    render: () => ({ template: '<test-segmented-fields [projected]="true" />' })
};
