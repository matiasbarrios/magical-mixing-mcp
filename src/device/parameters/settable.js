// Requirements
import {
    hasOnce, limitOf, nodeAt, optionsOf, valueOnce,
} from '../../helpers/values.js';
import { setterArgs } from './definition.js';


// Constants
const SKIPPED = ['cacheRefetch', 'cacheClear'];

const DESCRIBED_BY_TYPE = {
    double: 'number',
    boolean: 'boolean',
    select: 'option',
};


// Internal
const parentOf = (features, path) => nodeAt(features, path.split('.').slice(0, -1).join('.'));


// A parameter whose kind depends on another id (an FX parameter, on the FX type) has no range of
// its own: its parent lists one entry per last id, and that entry says what it takes.
const describedByParent = (parent, args) => {
    if (typeof parent?.options !== 'function' || !args.length) return undefined;
    let entries;
    try {
        entries = parent.options(...args.slice(0, -1));
    } catch {
        return undefined;
    }
    const entry = entries?.find?.(e => e.id === args[args.length - 1]);
    if (!entry || !DESCRIBED_BY_TYPE[entry.type]) return undefined;
    return {
        kind: DESCRIBED_BY_TYPE[entry.type],
        name: entry.name,
        minimum: entry.minimum,
        maximum: entry.maximum,
        options: entry.options,
    };
};


const kindOfValue = (v) => {
    if (typeof v === 'boolean') return 'boolean';
    if (typeof v === 'string') return 'text';
    if (typeof v === 'number') return 'number';
    return undefined;
};


const leavesCollect = (node, path, out) => {
    Object.entries(node || {}).forEach(([key, child]) => {
        if (SKIPPED.includes(key) || !child || typeof child !== 'object' || Array.isArray(child)) return;
        const childPath = path ? `${path}.${key}` : key;
        if (typeof child.set === 'function') {
            const args = setterArgs(childPath, child.set);
            if (args !== null) out.push({ path: childPath, args });
        }
        leavesCollect(child, childPath, out);
    });
    return out;
};


// Exported
export const settableList = features => leavesCollect(features, '', []);


export const settableGet = (features, path) => {
    const node = nodeAt(features, path);
    if (typeof node?.set !== 'function') return undefined;
    const args = setterArgs(path, node.set);
    if (args === null) return undefined;
    return { node, args, parent: parentOf(features, path) };
};


export const readableGet = (features, path) => {
    const node = nodeAt(features, path);
    if (typeof node?.read !== 'function' && typeof node?.get !== 'function') return undefined;
    return { node, parent: parentOf(features, path) };
};


export const parameterDescribe = async ({ node, parent }, args) => {
    const options = optionsOf(node, args);
    if (options.length) return { kind: 'option', options };

    const minimum = limitOf(node.minimum, args);
    const maximum = limitOf(node.maximum, args);
    if (minimum !== undefined || maximum !== undefined) return { kind: 'number', minimum, maximum };

    if (node.maxLength) return { kind: 'text', maxLength: node.maxLength };

    const byParent = describedByParent(parent, args);
    if (byParent) return byParent;

    return { kind: kindOfValue(await valueOnce(node, args)) };
};


export const parameterAvailable = async (node, args) => {
    try {
        return await hasOnce(node, args);
    } catch {
        return false;
    }
};
