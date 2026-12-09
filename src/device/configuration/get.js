// Requirements
import { z } from 'zod';
import { hasOnce } from '../../helpers/values.js';
import { guarded, reply, replyError } from '../../helpers/reply.js';
import { deskGet } from '../../connection/device.js';
import { configurationRead } from './read.js';


// Exported
export const get = server => server.registerTool('configuration_get', {
    title: 'Read the desk configuration',
    description: [
        'Reads the desk\'s own settings (audio, network, MIDI and the rest) by category, with what each',
        'takes. A setting is written through setup_preview as configuration.<category>.<setting> with no',
        'ids. Leave the category out to list the categories.',
    ].join(' '),
    inputSchema: {
        category: z.string().optional().describe('Category id, such as audio'),
    },
}, guarded(async ({ category }) => {
    const { configuration } = deskGet().features;
    if (!await hasOnce(configuration, [])) return replyError('This desk has no configuration');
    if (!category) return reply({ categories: configuration.categories });
    if (!configuration.categories.some(c => c.id === category)) {
        return replyError(`No category ${category}. Categories: ${configuration.categories.map(c => c.id).join(', ')}`);
    }
    return reply(await configurationRead(configuration, category));
}));
