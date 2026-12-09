// Requirements
import { z } from 'zod';
import { hasOnce } from '../../helpers/values.js';
import { guarded, reply, replyError } from '../../helpers/reply.js';
import { deskGet } from '../../connection/device.js';
import { cuesRead } from './cues.js';


// Internal
const cueSummary = c => [
    `cue ${c.order}${c.name ? ` "${c.name}"` : ''}`,
    c.scene !== undefined ? `loads scene ${c.scene}` : '',
    c.snippet !== undefined ? `loads snippet ${c.snippet}` : '',
].filter(Boolean).join(', ');


// Exported
export const cue = server => server.registerTool('show_cue', {
    title: 'Fire a cue of the show',
    description: [
        'Fires a cue of the show, as its order shows it (1.0.0): the desk recalls the scene and snippet',
        'the cue points at. First tell the user the cue and what it loads, and wait for them to confirm;',
        'then pass the same order as firing. Never set firing without that confirmation in this',
        'conversation.',
    ].join(' '),
    inputSchema: {
        order: z.string().describe('Cue order, as the desk shows it, such as 1.2.0'),
        firing: z.string().optional().describe('The cue order the user confirmed to fire'),
    },
}, guarded(async ({ order, firing }) => {
    const { features } = deskGet();
    if (!await hasOnce(features.show, [])) return replyError('This desk has no show');
    const cues = await cuesRead(features);
    const found = cues.find(c => c.order === order);
    if (!found) return replyError(`The show has no cue ${order}. It has: ${cues.map(c => c.order).join(', ') || 'none'}`);
    if (firing !== order) {
        return replyError(`Tell the user: ${cueSummary(found)}. Only if they confirm, call again with firing set to "${order}".`);
    }
    features.show.cue.load(found.cueId);
    return reply({ fired: true, ...found });
}));
