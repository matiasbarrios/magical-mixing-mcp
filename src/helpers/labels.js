// Requirements
import { hasOnce, valueOnce } from './values.js';


// Exported
export const optionLabel = o => o.name ?? [o.type, o.number, o.side].filter(Boolean).join(' ');


export const entityLabel = async (feature, id) => {
    const option = feature.options.find(o => o.id === id);
    if (!option) return String(id);
    const name = await hasOnce(feature.name, [id]) ? await valueOnce(feature.name, [id]) : undefined;
    return `${[option.type, option.number].filter(Boolean).join(' ')}${name ? ` "${name}"` : ''}`;
};
