// Requirements
import { optionsOf } from '../../helpers/values.js';
import { parameterRead } from '../../helpers/read.js';


// Exported
export const fxSummary = async (fx, { id, name, busIds }) => {
    const typeId = await parameterRead(fx, 'type', [id]);
    return {
        id,
        name,
        busIds,
        type: optionsOf(fx.type, [id]).find(t => t.id === typeId)?.name ?? typeId,
    };
};
