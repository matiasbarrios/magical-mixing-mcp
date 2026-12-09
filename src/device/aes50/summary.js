// Requirements
import { hasOnce, valueOnce } from '../../helpers/values.js';


// Exported
export const aes50Summary = async (aes50) => {
    if (!await hasOnce(aes50, [])) return undefined;
    return Promise.all(aes50.options.map(async ({ id }) => ({
        port: id,
        connected: await valueOnce(aes50.connected, [id]),
        name: await valueOnce(aes50.name, [id]) || undefined,
    })));
};
