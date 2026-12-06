import { createDateTimeSegmentRegistry } from '@radix-ng/primitives/core';

export const dateFieldSegments: ReturnType<typeof createDateTimeSegmentRegistry> =
    createDateTimeSegmentRegistry('Date Field segment registry');
