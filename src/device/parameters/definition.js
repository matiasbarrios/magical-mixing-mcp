// Requirements
import { createRequire } from 'module';
import { nodeAt } from '../../helpers/values.js';


// Constants
const require = createRequire(import.meta.url);


// Internal
const definitionLoad = () => {
    try {
        return require('magical-mixers/definition.json');
    } catch {
        return null;
    }
};


const definition = definitionLoad();


const signatureArgs = signature => (/^\(([^)]*)\)/.exec(signature)?.[1] || '')
    .split(',').map(a => a.trim()).filter(Boolean);


// Exported
export const setterArgs = (path, setter) => {
    const signature = nodeAt(definition?.features, path)?.set;
    if (signature) {
        const args = signatureArgs(signature);
        // A setter the definition lists with no value is not one the driver offers
        return args.length ? args.slice(0, -1) : null;
    }
    if (setter.length === 0) return undefined;
    return Array.from({ length: setter.length - 1 }, (_, i) => `id${i + 1}`);
};
