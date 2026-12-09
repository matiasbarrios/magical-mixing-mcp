// Requirements
import { z } from 'zod';
import {
    hasOnce, limitOf, nodeAt, optionsOf, valueOnce,
} from '../../helpers/values.js';
import { entityLabel, optionLabel } from '../../helpers/labels.js';
import { guarded, replyText } from '../../helpers/reply.js';
import { deskGet } from '../../connection/device.js';
import { busInput, outputFeed } from './resolve.js';


// Constants
const AT_BOTTOM = 0.01;

const NOT_TRACED = ['monitor'];


// Internal
const readIf = async (node, args) => (await hasOnce(node, args) ? valueOnce(node, args) : undefined);


const atBottom = (node, args, value) => {
    const minimum = limitOf(node?.minimum, args);
    return typeof value === 'number' && minimum !== undefined && value <= minimum + AT_BOTTOM;
};


const groupsMuted = async (
    bus, group, groupName, kind, busId
) => {
    const ids = optionsOf(bus[kind], [busId]).map(o => o.id);
    const on = await Promise.all(ids.map(id => readIf(bus[kind]?.on, [busId, id])));
    const assigned = ids.filter((_, i) => on[i]);
    const muted = await Promise.all(assigned.map(id => readIf(group.mute, [id])));
    return Promise.all(assigned.filter((_, i) => muted[i])
        .map(async id => `${groupName} ${await entityLabel(group, id)} is muted`));
};


const busStops = async ({ bus, mg, dca }, busId) => {
    const [mute, level] = await Promise.all([readIf(bus.mute, [busId]), readIf(bus.level, [busId])]);
    return [
        mute ? 'muted' : '',
        atBottom(bus.level, [busId], level) ? 'fader all the way down' : '',
        ...await groupsMuted(
            bus, mg, 'MuteGroup', 'mg', busId
        ),
        ...await groupsMuted(
            bus, dca, 'Dca', 'dca', busId
        ),
    ].filter(Boolean);
};


const outputsByBus = async (features) => {
    const { output } = features;
    const feeds = await Promise.all(output.options.map(o => outputFeed(features, o.id)));
    const map = new Map();
    await Promise.all(output.options.map(async (o, i) => {
        const busId = feeds[i]?.busId;
        if (busId === undefined) return;
        const via = feeds[i].patchOutInId !== undefined ? ` via PatchOutIn ${feeds[i].patchOutInId}` : '';
        const label = `${await entityLabel(output, o.id)}${feeds[i].side ? ` ${feeds[i].side}` : ''}${via}`;
        map.set(busId, [...(map.get(busId) || []), label]);
    }));
    return map;
};


const sendTrace = async (features, busId, toId, outputs) => {
    const { bus } = features;
    const args = [busId, toId];
    const [on, level, tap] = await Promise.all(['to.on', 'to.level', 'to.tap']
        .map(path => readIf(nodeAt(bus, path), args)));
    const tapOption = optionsOf(bus.to.tap, args).find(o => o.id === tap);
    const label = await entityLabel(bus, toId);
    const stops = [
        on === false ? 'send is off' : '',
        atBottom(bus.to.level, args, level) ? 'send level all the way down' : '',
        ...(await busStops(features, toId)).map(s => `${label} ${s}`),
    ].filter(Boolean);
    const reached = outputs.get(toId) || [];
    const facts = [
        typeof level === 'number' ? `level ${Math.round(level * 10) / 10}` : '',
        tapOption ? `tap ${optionLabel(tapOption)}` : '',
        reached.length ? `outputs: ${reached.join(', ')}` : 'no output takes it',
    ].filter(Boolean).join(' · ');
    return stops.length ? `→ ${label}: stops: ${stops.join('; ')} (${facts})` : `→ ${label}: reaches · ${facts}`;
};


const busTrace = async (features, busId) => {
    const { bus, input } = features;
    if (!bus.options.some(o => o.id === busId)) throw new Error(`This desk has no bus ${busId}`);
    const [source, stops, outputs] = await Promise.all([
        busInput(features, busId),
        busStops(features, busId),
        outputsByBus(features),
    ]);
    const label = await entityLabel(bus, busId);

    let from = '';
    if (source?.inputId !== undefined) from = ` ← Input ${await entityLabel(input, source.inputId)}`;
    else if (source?.entry) from = ` ← ${optionLabel(source.entry)}`;
    const lines = [`${label}${from}`];
    if (source?.entry?.type === 'off') lines.push('Its Source is off: nothing enters it.');
    lines.push(stops.length ? `At the bus: stops: ${stops.join('; ')}` : 'At the bus: passes');
    const direct = outputs.get(busId) || [];
    if (direct.length) lines.push(`Outputs: ${direct.join(', ')}`);

    const destinations = optionsOf(bus.to, [busId]).filter(o => !NOT_TRACED.includes(o.type));
    lines.push(...await Promise.all(destinations.map(o => sendTrace(features, busId, o.id, outputs))));
    return lines.join('\n');
};


// Exported
export const trace = server => server.registerTool('signal_trace', {
    title: 'Trace where a bus\'s signal goes',
    description: [
        'Follows one bus\'s signal: the Input behind its Source, whether it passes the bus (mute, fader,',
        'MuteGroups, Dcas), then each send: on, level, tap, the destination bus and the outputs that take',
        'it. Says where the signal stops. Use it to check a setup: a vocal reaching its wedge and the main.',
    ].join(' '),
    inputSchema: {
        busIds: z.array(z.number().int()).min(1).describe('Bus ids, as desk_describe lists them'),
    },
}, guarded(async ({ busIds }) => {
    const { features } = deskGet();
    return replyText((await Promise.all(busIds.map(id => busTrace(features, id)))).join('\n\n'));
}));
