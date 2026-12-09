// Requirements
import { z } from 'zod';
import { guarded, reply } from '../../helpers/reply.js';
import { deskGet } from '../../connection/device.js';
import { settableList } from './settable.js';


// Exported
export const list = server => server.registerTool('parameters_list', {
    title: 'List what can be written',
    description: [
        'Lists every parameter the connected desk can write, as a path with the ids it takes in order,',
        'for example bus.equalizer.parametric.gain with busId and parameterId. These are the paths and',
        'args that values_get, setup_preview and setup_apply take. Filter with a prefix such as bus.gate.',
        'A channel\'s pan toward the main mix is a send: bus.to.pan with [busId, main busId].',
    ].join(' '),
    inputSchema: {
        prefix: z.string().default('').describe('Only paths that start with this'),
    },
}, guarded(async ({ prefix }) => reply(settableList(deskGet().features)
    .filter(({ path }) => path.startsWith(prefix)))));
