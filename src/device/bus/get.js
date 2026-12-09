// Requirements
import { z } from 'zod';
import {
    hasOnce, nodeAt, optionsOf, valueOnce,
} from '../../helpers/values.js';
import { parameterRead } from '../../helpers/read.js';
import { guarded, reply } from '../../helpers/reply.js';
import { deskGet } from '../../connection/device.js';
import { busSummary } from './summary.js';


// Internal
const membershipsRead = async (bus, path, busId, groups) => {
    const node = nodeAt(bus, path);
    const ids = await Promise.all(groups.map(async ({ id }) => {
        if (!await hasOnce(node, [busId, id])) return undefined;
        return (await valueOnce(node, [busId, id])) ? id : undefined;
    }));
    return ids.filter(id => id !== undefined);
};


const sendRead = async (bus, busId, { id, type, number }) => ({
    busId: id,
    type,
    number,
    on: await parameterRead(bus, 'to.on', [busId, id]),
    level: await parameterRead(bus, 'to.level', [busId, id]),
    pan: await parameterRead(bus, 'to.pan', [busId, id]),
    tap: await parameterRead(bus, 'to.tap', [busId, id]),
    tapOptions: optionsOf(nodeAt(bus, 'to.tap'), [busId, id]),
});


const busDetail = async (busId) => {
    const { features } = deskGet();
    const { bus, dca, mg } = features;
    const option = bus.options.find(b => b.id === busId);
    if (!option) throw new Error(`This desk has no bus ${busId}`);

    return {
        ...await busSummary(features, option),
        sourceId: await parameterRead(bus, 'source.id', [busId]),
        sourceOptions: optionsOf(nodeAt(bus, 'source.id'), [busId]),
        level: await parameterRead(bus, 'level', [busId]),
        mute: await parameterRead(bus, 'mute', [busId]),
        pan: await parameterRead(bus, 'pan', [busId]),
        gateOn: await parameterRead(bus, 'gate.on', [busId]),
        compressorOn: await parameterRead(bus, 'compressor.on', [busId]),
        equalizerOn: await parameterRead(bus, 'equalizer.on', [busId]),
        lowCut: {
            on: await parameterRead(bus, 'lowCut.on', [busId]),
            frequency: await parameterRead(bus, 'lowCut.frequency', [busId]),
        },
        muteGroups: await membershipsRead(bus, 'mg.on', busId, mg.options),
        dcas: await membershipsRead(bus, 'dca.on', busId, dca.options),
        sends: await Promise.all(optionsOf(bus.to, [busId]).map(t => sendRead(bus, busId, t))),
    };
};


// Exported
export const get = server => server.registerTool('bus_get', {
    title: 'Read a bus',
    description: [
        'Reads one bus in detail: name, color, source options, level, mute, pan, low cut, whether gate,',
        'compressor and equalizer are on, the mute groups and DCAs it belongs to, and its sends to other',
        'buses with level in dB, pan, tap and on. For gate, compressor or equalizer settings use values_get.',
    ].join(' '),
    inputSchema: {
        busId: z.number().int().describe('Bus id, as desk_describe lists it'),
    },
}, guarded(async ({ busId }) => reply(await busDetail(busId))));
