// Requirements
import { z } from 'zod';
import { valueOnce } from '../../helpers/values.js';
import { guarded, reply } from '../../helpers/reply.js';
import { deskGet } from '../../connection/device.js';


// Internal
const fxDetail = async (fxId) => {
    const { fx } = deskGet().features;
    const option = fx.options.find(o => o.id === fxId);
    if (!option) throw new Error(`This desk has no FX ${fxId}`);

    const typeId = await valueOnce(fx.type, [fxId]);
    const types = fx.type.options(fxId).map(({ id, name }) => ({ id, name }));
    const parameters = typeId === undefined ? [] : fx.parameters.options(fxId, typeId);

    return {
        fxId,
        name: option.name,
        busIds: option.busIds,
        type: types.find(t => t.id === typeId) ?? typeId,
        parameters: await Promise.all(parameters.map(async p => ({
            parameterId: p.id,
            name: p.name,
            value: await valueOnce(fx.parameters.parameter, [fxId, typeId, p.id]),
            minimum: p.minimum,
            maximum: p.maximum,
            options: p.options,
        }))),
        typeOptions: types,
    };
};


// Exported
export const get = server => server.registerTool('fx_get', {
    title: 'Read an FX',
    description: [
        'Reads one FX: the type loaded, each of its parameters with value, range or options, and the',
        'types it can load. To change it, write fx.type with [fxId] and fx.parameters.parameter with',
        '[fxId, typeId, parameterId] in the same list.',
    ].join(' '),
    inputSchema: {
        fxId: z.number().int().describe('FX id, as desk_describe lists it'),
    },
}, guarded(async ({ fxId }) => reply(await fxDetail(fxId))));
