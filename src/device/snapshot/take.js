// Requirements
import { z } from 'zod';
import { guarded, reply } from '../../helpers/reply.js';
import { deskGet } from '../../connection/device.js';
import { deskRead } from './read.js';
import { snapshotKeep } from './store.js';


// Exported
export const take = server => server.registerTool('desk_snapshot', {
    title: 'Take a snapshot of the desk',
    description: [
        'Reads every parameter the desk can write and keeps it under a name, in this server only, until',
        'it stops. Take one before loading a scene or applying a plan, and desk_compare tells what',
        'changed. Takes about 10 seconds the first time on a desk.',
    ].join(' '),
    inputSchema: {
        name: z.string().min(1).describe('Name to keep the snapshot under'),
    },
}, guarded(async ({ name }) => {
    const values = await deskRead(deskGet().features);
    snapshotKeep(name, values);
    return reply({ name, parameters: Object.keys(values).length });
}));
