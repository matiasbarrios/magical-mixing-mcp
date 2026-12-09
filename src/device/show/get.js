// Requirements
import { hasOnce, valueOnce } from '../../helpers/values.js';
import { scopeRead } from '../../helpers/stored.js';
import { guarded, reply, replyError } from '../../helpers/reply.js';
import { deskGet } from '../../connection/device.js';
import { cuesRead } from './cues.js';


// Exported
export const get = server => server.registerTool('show_get', {
    title: 'Read the show',
    description: [
        'Reads the show loaded on the desk: its name, the cue, scene or snippet its GO fires next',
        '(position), its cues in running order with the scene and snippet slot each recalls, and its',
        'scope, the parts of the desk any recall may change (covered) or not (left). Cues are written',
        'through setup_preview as show.cue.* with the cueId; the scope as show.scope.on with the scopeId.',
    ].join(' '),
    inputSchema: {},
}, guarded(async () => {
    const { features } = deskGet();
    const { show } = features;
    if (!await hasOnce(show, [])) return replyError('This desk has no show');
    const [name, position, cues, scope] = await Promise.all([
        valueOnce(show.name, []),
        valueOnce(show.position, []),
        cuesRead(features),
        scopeRead(show.scope, []),
    ]);
    if (!scope.unknown.length) delete scope.unknown;
    return reply({
        name, position, cues, scope,
    });
}));
