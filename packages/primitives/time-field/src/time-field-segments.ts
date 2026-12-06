import { createDateTimeSegmentRegistry } from '@radix-ng/primitives/core';

export const timeFieldSegments: ReturnType<typeof createDateTimeSegmentRegistry> =
    createDateTimeSegmentRegistry('Time Field segment registry');
