// Requirements
import { z } from 'zod';
import { guarded, reply } from '../helpers/reply.js';
import { deskSearch } from './device.js';


// Exported
export const search = server => server.registerTool('desks_search', {
    title: 'Search for desks',
    description: 'Searches the local network for digital mixers and lists the ones that answer.',
    inputSchema: {
        seconds: z.number().min(1).max(15).default(3)
            .describe('How long to listen for answers'),
    },
}, guarded(async ({ seconds }) => reply(await deskSearch(seconds))));
