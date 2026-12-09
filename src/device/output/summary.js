// Requirements
import { parameterRead } from '../../helpers/read.js';


// Exported
export const outputSummary = async (output, { id, type, number }) => ({
    id,
    type,
    number,
    name: await parameterRead(output, 'name', [id]),
    source: await parameterRead(output, 'source', [id]),
    tap: await parameterRead(output, 'tap', [id]),
});
