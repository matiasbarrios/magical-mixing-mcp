// Requirements
import { parameterRead } from '../../helpers/read.js';


// Exported
export const inputSummary = async (input, { id, type, number }) => {
    const gain = await parameterRead(input, 'gain', [id]);
    if (gain === undefined) return undefined;
    return {
        id,
        type,
        number,
        gain,
        phantom: await parameterRead(input, 'phantom', [id]),
    };
};
