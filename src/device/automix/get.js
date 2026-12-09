// Requirements
import { hasOnce, valueOnce } from '../../helpers/values.js';
import { entityLabel } from '../../helpers/labels.js';
import { guarded, reply, replyError } from '../../helpers/reply.js';
import { deskGet } from '../../connection/device.js';


// Internal
const membersRead = async (bus) => {
    const assignable = await Promise.all(bus.options.map(b => hasOnce(bus.automix?.id, [b.id])));
    const buses = bus.options.filter((_, i) => assignable[i]);
    const groups = await Promise.all(buses.map(b => valueOnce(bus.automix.id, [b.id])));
    return Promise.all(buses.filter((_, i) => groups[i]).map(async b => ({
        busId: b.id,
        bus: await entityLabel(bus, b.id),
        automixId: groups[buses.indexOf(b)],
        weight: await valueOnce(bus.automix.weight, [b.id]),
    })));
};


// Exported
export const get = server => server.registerTool('automix_get', {
    title: 'Read the automix',
    description: [
        'Reads the automix groups (on, lock) and the channels assigned to each, with their weight.',
        'Written through setup_preview: automix.on with the automixId, bus.automix.id and',
        'bus.automix.weight with the busId.',
    ].join(' '),
    inputSchema: {},
}, guarded(async () => {
    const { automix, bus } = deskGet().features;
    if (!await hasOnce(automix, [])) return replyError('This desk has no automix');
    const groups = await Promise.all(automix.options.filter(o => o.id).map(async ({ id, name }) => ({
        automixId: id,
        name,
        on: await valueOnce(automix.on, [id]),
        lock: await hasOnce(automix.lock, [id]) ? await valueOnce(automix.lock, [id]) : undefined,
    })));
    return reply({ groups, members: await membersRead(bus) });
}));
