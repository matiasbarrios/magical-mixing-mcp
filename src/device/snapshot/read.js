// Requirements
import {
    hasOnce, nodeAt, optionsOf, valueOnce,
} from '../../helpers/values.js';
import { settableList } from '../parameters/settable.js';
import { changeLine } from '../setup/lines.js';


// Constants
const STORED = /^(scene|snippet|show)\./;

const FX_PARAMETER = 'fx.parameters.parameter';

const BATCH = 1000;


// Internal
const ancestorsWithOptions = (features, path) => {
    const parts = path.split('.');
    return parts.slice(1).map((_, i) => nodeAt(features, parts.slice(0, i + 1).join('.')))
        .filter(n => n?.options !== undefined);
};


const idsOf = (node, args) => {
    try {
        return optionsOf(node, args).map(o => o.id).filter(id => id !== undefined);
    } catch {
        return [];
    }
};


const argsExpand = (ancestors) => {
    let sets = [[]];
    ancestors.forEach((node) => {
        sets = sets.flatMap(args => idsOf(node, args).map(id => [...args, id]));
    });
    return sets;
};


// An FX parameter's middle id is the FX type, and only the type loaded has values
const fxParameterArgs = async (features) => {
    const sets = await Promise.all(idsOf(features.fx, []).map(async (fxId) => {
        const typeId = await valueOnce(features.fx.type, [fxId]);
        return idsOf(features.fx.parameters, [fxId, typeId]).map(id => [fxId, typeId, id]);
    }));
    return sets.flat();
};


const readsList = async (features) => {
    const reads = await Promise.all(settableList(features).map(async ({ path, args }) => {
        if (!args || STORED.test(path)) return [];
        if (path === FX_PARAMETER) return (await fxParameterArgs(features)).map(a => ({ path, args: a }));
        const ancestors = ancestorsWithOptions(features, path);
        if (ancestors.length !== args.length) return [];
        return argsExpand(ancestors).map(a => ({ path, args: a }));
    }));
    return reads.flat();
};


const valueRead = async (features, { path, args }) => {
    const node = nodeAt(features, path);
    try {
        if (!await hasOnce(node, args)) return undefined;
        return await valueOnce(node, args);
    } catch {
        return undefined;
    }
};


const settledRead = (features, { path, args }) => {
    const node = nodeAt(features, path);
    try {
        return typeof node?.read === 'function' ? node.read(...args) : undefined;
    } catch {
        return undefined;
    }
};


// Exported
export const deskRead = async (features) => {
    const reads = await readsList(features);
    const batches = Array.from({ length: Math.ceil(reads.length / BATCH) }, (_, i) => reads.slice(i * BATCH, (i + 1) * BATCH));
    const values = {};
    // Sent all at once, thousands of reads lose answers on the way
    await batches.reduce(async (previous, batch) => {
        await previous;
        const read = await Promise.all(batch.map(r => valueRead(features, r)));
        batch.forEach((r, i) => {
            if (read[i] !== undefined) values[changeLine(r)] = read[i];
        });
    }, Promise.resolve());
    // A value built from several answers resolves on the first, before the others arrive
    reads.forEach((r) => {
        const key = changeLine(r);
        if (values[key] === undefined) return;
        const settled = settledRead(features, r);
        if (settled !== undefined) values[key] = settled;
    });
    return values;
};
