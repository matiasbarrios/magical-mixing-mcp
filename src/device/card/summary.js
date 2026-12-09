// Requirements
import { hasOnce, valueOnce } from '../../helpers/values.js';


// Exported
export const cardSummary = async (card) => {
    if (!await hasOnce(card, [])) return undefined;
    const [name, inputs, outputs] = await Promise.all(['name', 'inputs', 'outputs'].map(k => valueOnce(card[k], [])));
    return { name: name || 'none', inputs, outputs };
};
