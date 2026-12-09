// Requirements
import { z } from 'zod';
import { hasOnce, valuesEqual } from '../../helpers/values.js';
import { guarded, reply, replyError } from '../../helpers/reply.js';
import { deskGet } from '../../connection/device.js';
import { configurationRead } from './read.js';


// Constants
const SETTLE = 1000;


// Internal
const changesList = (before, after) => Object.entries(after).flatMap(([category, settings]) => Object
    .entries(settings)
    .filter(([key, s]) => !valuesEqual(before[category]?.[key]?.value, s.value))
    .map(([key, s]) => `${category}.${key}: ${before[category]?.[key]?.label ?? before[category]?.[key]?.value} → ${s.label ?? s.value}`));


// Exported
export const reset = server => server.registerTool('configuration_reset', {
    title: 'Reset the desk configuration',
    description: [
        'Puts the desk\'s settings back to their factory values, as far as its driver knows them, and',
        'lists what changed. First tell the user their desk settings go back to factory values, and wait',
        'for them to confirm; then call with confirmed set to true. Never set it without that',
        'confirmation in this conversation.',
    ].join(' '),
    inputSchema: {
        confirmed: z.boolean().default(false).describe('The user confirmed the reset in this conversation'),
    },
}, guarded(async ({ confirmed }) => {
    const { configuration } = deskGet().features;
    if (!await hasOnce(configuration, [])) return replyError('This desk has no configuration');
    if (!confirmed) {
        return replyError('Tell the user the desk settings go back to factory values. Only if they confirm, call again with confirmed set to true.');
    }
    const before = await configurationRead(configuration);
    configuration.reset();
    await new Promise((resolve) => { setTimeout(resolve, SETTLE); });
    const changed = changesList(before, await configurationRead(configuration));
    if (!changed.length) return reply({ reset: true, changed, note: 'Nothing changed: the settings were at their factory values, or this desk\'s driver does not reset them' });
    return reply({ reset: true, changed });
}));
