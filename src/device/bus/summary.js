// Requirements
import { parameterRead } from '../../helpers/read.js';
import { busInput } from '../signal/resolve.js';


// Exported
export const busSummary = async (features, { id, type, number }) => {
    const { bus } = features;
    return {
        id,
        type,
        number,
        name: await parameterRead(bus, 'name', [id]),
        color: await parameterRead(bus, 'color', [id]),
        icon: await parameterRead(bus, 'icon', [id]),
        sourceInputId: (await busInput(features, id))?.inputId,
    };
};
