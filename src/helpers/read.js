// Requirements
import { hasOnce, nodeAt, valueOnce } from './values.js';


// Exported
export const parameterRead = async (root, path, args) => {
    const node = nodeAt(root, path);
    if (!await hasOnce(node, args)) return undefined;
    return valueOnce(node, args);
};


export const identityRead = async (feature, { id, number }) => ({
    id,
    number,
    name: await parameterRead(feature, 'name', [id]),
    color: await parameterRead(feature, 'color', [id]),
    icon: await parameterRead(feature, 'icon', [id]),
});
