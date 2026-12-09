// Requirements
import { z } from 'zod';
import { hasOnce, optionsOf, valueOnce } from '../../helpers/values.js';
import { entityLabel, optionLabel } from '../../helpers/labels.js';
import { guarded, reply, replyError } from '../../helpers/reply.js';
import { deskGet } from '../../connection/device.js';


// Internal
const chosen = async (node, args) => {
    const value = await valueOnce(node, args);
    const option = optionsOf(node, args).find(o => o.id === value);
    return option ? `${value} ${optionLabel(option)}` : value;
};


const pointLabel = p => [p.type, p.number, p.playback ? 'playback' : '', `(${p.direction})`].filter(Boolean).join(' ');


const pointsRead = ({ patchbay }) => Promise.all(patchbay.options.map(async p => ({
    pointId: p.id,
    point: pointLabel(p),
    source: await chosen(patchbay.source, [p.id]),
})));


const inRead = async ({ patchbay, input }) => Promise.all(patchbay.patchInOut.options.map(async (p) => {
    const inputId = await valueOnce(patchbay.patchInOut.input, [p.id]);
    const talkback = await valueOnce(patchbay.patchInOut.talkback, [p.id]);
    let from = 'nothing';
    if (inputId !== null && inputId !== undefined) from = `Input ${await entityLabel(input, inputId)}`;
    else if (talkback) from = `talkback ${talkback}`;
    return { patchInOutId: p.id, patchInOut: `${p.type} ${p.number}`, from };
}));


const outRead = async ({ patchbay, output }) => Promise.all(patchbay.patchOutIn.options.map(async (p) => {
    const outputs = await valueOnce(patchbay.patchOutIn.outputs, [p.id]) || [];
    return {
        patchOutInId: p.id,
        patchOutIn: `${p.type} ${p.number}`,
        source: await chosen(patchbay.patchOutIn.source, [p.id]),
        tap: await chosen(patchbay.patchOutIn.tap, [p.id]),
        outputs: await Promise.all(outputs.map(id => entityLabel(output, id))),
    };
}));


const SECTIONS = { points: pointsRead, in: inRead, out: outRead };


// Exported
export const get = server => server.registerTool('patchbay_get', {
    title: 'Read the patchbay',
    description: [
        'Reads one section of the patchbay. points: each patch point and the run it carries (written as',
        'patchbay.source with the pointId). in: which Input sits behind each PatchInOut, what a channel\'s',
        'Source picks. out: each PatchOutIn, the signal and tap it takes (patchbay.patchOutIn.source and',
        '.tap) and the Outputs it reaches. Also says whether the playback patch feeds the desk.',
    ].join(' '),
    inputSchema: {
        section: z.enum(['points', 'in', 'out']).describe('Which section to read'),
    },
}, guarded(async ({ section }) => {
    const { features } = deskGet();
    if (!await hasOnce(features.patchbay, [])) return replyError('This desk has no patchbay');
    return reply({
        playback: await valueOnce(features.patchbay.playback, []),
        [section]: await SECTIONS[section](features),
    });
}));
