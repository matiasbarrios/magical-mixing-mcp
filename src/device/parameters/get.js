// Requirements
import { z } from 'zod';
import { valueOnce } from '../../helpers/values.js';
import { guarded, reply } from '../../helpers/reply.js';
import { deskGet } from '../../connection/device.js';
import { parameterAvailable, parameterDescribe, readableGet } from './settable.js';


// Internal
const valuesRead = async (reads) => {
    const { features } = deskGet();
    return Promise.all(reads.map(async ({ path, args = [] }) => {
        const readable = readableGet(features, path);
        if (!readable) return { path, args, status: 'invalid', reason: `Nothing to read at ${path}` };
        if (!await parameterAvailable(readable.node, args)) return { path, args, status: 'unavailable' };
        return {
            path,
            args,
            value: await valueOnce(readable.node, args),
            ...await parameterDescribe(readable, args),
        };
    }));
};


// Exported
export const get = server => server.registerTool('values_get', {
    title: 'Read values',
    description: [
        'Reads parameters by path and ids, as parameters_list names them, and says what each one takes:',
        'its options, its range, true or false, or text. Use it to see the dynamics, equalizer or output',
        'patch before planning changes.',
    ].join(' '),
    inputSchema: {
        reads: z.array(z.object({
            path: z.string(),
            args: z.array(z.number().int()).default([]),
        })).min(1),
    },
}, guarded(async ({ reads }) => reply(await valuesRead(reads))));
