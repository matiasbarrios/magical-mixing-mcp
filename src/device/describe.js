// Requirements
import { hasOnce, optionsOf } from '../helpers/values.js';
import { storedSummary } from '../helpers/stored.js';
import { identityRead } from '../helpers/read.js';
import { guarded, reply } from '../helpers/reply.js';
import { deskGet, deskInfo } from '../connection/device.js';
import { busSummary } from './bus/summary.js';
import { inputSummary } from './input/summary.js';
import { outputSummary } from './output/summary.js';
import { fxSummary } from './fx/summary.js';
import { cardSummary } from './card/summary.js';
import { aes50Summary } from './aes50/summary.js';


// Internal
const deskDescribe = async () => {
    const {
        bus, input, dca, mg, scene, snippet, output, fx, card, aes50,
    } = deskGet().features;
    const snippets = await hasOnce(snippet, []) ? await storedSummary(snippet, 'snippet') : {};

    return {
        desk: deskInfo(),
        buses: await Promise.all(bus.options.map(b => busSummary(deskGet().features, b))),
        inputs: (await Promise.all(input.options.map(i => inputSummary(input, i)))).filter(Boolean),
        dcas: await Promise.all(dca.options.map(d => identityRead(dca, d))),
        muteGroups: await Promise.all(mg.options.map(m => identityRead(mg, m))),
        outputs: await Promise.all(output.options.map(o => outputSummary(output, o))),
        fxs: await Promise.all(fx.options.map(f => fxSummary(fx, f))),
        ...await storedSummary(scene, 'scene'),
        ...snippets,
        card: await cardSummary(card),
        aes50: await aes50Summary(aes50),
        colorOptions: optionsOf(bus.color, [0]),
        outputSourceOptions: output.options.length ? optionsOf(output.source, [output.options[0].id]) : [],
    };
};


// Exported
export const describe = server => server.registerTool('desk_describe', {
    title: 'Describe the desk',
    description: [
        'Lists what the connected desk has and how it is set now: buses with their name, color and the input',
        'that feeds them, inputs with gain and phantom power, DCAs, mute groups, outputs and what feeds them,',
        'the FX and the type each one has loaded, which scene and snippet slots hold one, the expansion card and',
        'the AES50 ports, and the color and output source options. A field that is missing means this desk does not have it.',
        'Read this before planning a setup: ids here are the ids the other tools take.',
    ].join(' '),
}, guarded(async () => reply(await deskDescribe())));
