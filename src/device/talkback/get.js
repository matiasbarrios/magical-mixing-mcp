// Requirements
import { hasOnce, optionsOf, valueOnce } from '../../helpers/values.js';
import { entityLabel, optionLabel } from '../../helpers/labels.js';
import { guarded, reply, replyError } from '../../helpers/reply.js';
import { deskGet } from '../../connection/device.js';


// Internal
const pathRead = async ({ talkback, bus }, { id, name }) => {
    const [on, latch, dim, level] = await Promise.all(['on', 'latch', 'dim', 'level']
        .map(key => valueOnce(talkback[key], [id])));
    const buses = optionsOf(talkback.to, [id]);
    const reaches = await Promise.all(buses.map(b => valueOnce(talkback.to.on, [id, b.id])));
    return {
        talkbackId: id,
        name,
        on,
        latch,
        dim,
        level,
        to: await Promise.all(buses.filter((_, i) => reaches[i]).map(b => entityLabel(bus, b.id))),
    };
};


// Exported
export const get = server => server.registerTool('talkback_get', {
    title: 'Read the talkback',
    description: [
        'Reads the talkback: whether it is enabled, which microphone it uses, and for each path (A, B)',
        'its talk switch, latch, dim, level and the buses it reaches. Written through setup_preview as',
        'talkback.* with the talkbackId, and talkback.to.on with [talkbackId, busId].',
    ].join(' '),
    inputSchema: {},
}, guarded(async () => {
    const { features } = deskGet();
    const { talkback } = features;
    if (!await hasOnce(talkback, [])) return replyError('This desk has no talkback');
    const source = await valueOnce(talkback.source, []);
    const sourceOption = optionsOf(talkback.source, []).find(o => o.id === source);
    return reply({
        enabled: await valueOnce(talkback.enabled, []),
        source: sourceOption ? optionLabel(sourceOption) : source,
        paths: await Promise.all(talkback.options.map(o => pathRead(features, o))),
    });
}));
