// Requirements
import { z } from 'zod';
import { deskGet } from '../connection/device.js';
import { hasOnce, optionsOf, valueOnce } from './values.js';
import { guarded, reply, replyError } from './reply.js';


// Internal
const slotRead = async (store, feature, id) => {
    const [name, active] = await Promise.all([valueOnce(store.name, [id]), valueOnce(store.active, [id])]);
    if (name === undefined && active === undefined) return undefined;
    return { name: name || '', held: Boolean(active || name) };
};


const storeGet = async (feature) => {
    const store = deskGet().features[feature];
    if (!await hasOnce(store, [])) throw new Error(`This desk has no ${feature}s`);
    return store;
};


const slotFind = async (feature, slot) => {
    const store = await storeGet(feature);
    const option = store.options.find(o => Number(o.number) === slot);
    if (!option) throw new Error(`This desk has no ${feature} slot ${slot}`);
    const read = await slotRead(store, feature, option.id);
    if (!read) throw new Error(`The desk did not say what ${feature} slot ${slot} holds`);
    return { store, id: option.id, ...read };
};


const confirmAsk = (
    feature, slot, name, effect, argument
) => [
    `Slot ${slot} holds the ${feature} "${name}". Tell the user ${effect}: slot ${slot}, "${name}".`,
    `Only if they confirm, call again with ${argument} set to "${name}".`,
].join(' ');


const scopeLabel = o => [o.category, o.subcategory, o.type, o.number]
    .filter(v => v !== undefined && v !== null && v !== '')
    .filter((v, i, all) => all.indexOf(v) === i)
    .join(' ');


const slotSchema = feature => z.number().int().min(0).describe(`${feature} slot number, as the desk shows it`);


// Exported
export const storedSave = (server, feature) => server.registerTool(`${feature}_save`, {
    title: `Save a ${feature} on the desk`,
    description: [
        `Saves the desk as it is now as a ${feature} in one of its own slots. To write over a slot that`,
        `already holds one, first tell the user the slot number and the name of the ${feature} there, and`,
        'wait for them to confirm; then pass that name as replacing. Never set replacing without that',
        'confirmation in this conversation.',
    ].join(' '),
    inputSchema: {
        slot: slotSchema(feature),
        name: z.string().min(1).describe(`${feature} name`),
        replacing: z.string().optional()
            .describe(`Name of the ${feature} the user confirmed to write over in this slot`),
    },
}, guarded(async ({ slot, name, replacing }) => {
    const {
        store, id, name: current, held,
    } = await slotFind(feature, slot);
    if (held && replacing !== current) {
        return replyError(confirmAsk(
            feature, slot, current, 'it would be written over', 'replacing'
        ));
    }
    store.save(id, name);
    return reply({
        saved: true, slot, name, replaced: held ? current : undefined,
    });
}));


export const storedLoad = (server, feature, changes) => server.registerTool(`${feature}_load`, {
    title: `Load a ${feature} from the desk`,
    description: [
        `Recalls one of the desk's ${feature}s: ${changes}. First tell the user the slot number and`,
        `the name of the ${feature}, and wait for them to confirm; then pass that name as loading.`,
        'Never set loading without that confirmation in this conversation.',
    ].join(' '),
    inputSchema: {
        slot: slotSchema(feature),
        loading: z.string().optional()
            .describe(`Name of the ${feature} the user confirmed to load from this slot`),
    },
}, guarded(async ({ slot, loading }) => {
    const {
        store, id, name, held,
    } = await slotFind(feature, slot);
    if (!held) return replyError(`${feature} slot ${slot} is empty`);
    if (loading !== name) {
        return replyError(confirmAsk(
            feature, slot, name, `loading it changes the desk: ${changes}`, 'loading'
        ));
    }
    store.load(id);
    return reply({ loaded: true, slot, name });
}));


export const storedErase = (server, feature) => server.registerTool(`${feature}_erase`, {
    title: `Erase a ${feature} from the desk`,
    description: [
        `Erases one of the desk's ${feature}s, with no way back. First tell the user the slot number and`,
        `the name of the ${feature}, and wait for them to confirm; then pass that name as erasing.`,
        'Never set erasing without that confirmation in this conversation.',
    ].join(' '),
    inputSchema: {
        slot: slotSchema(feature),
        erasing: z.string().optional()
            .describe(`Name of the ${feature} the user confirmed to erase from this slot`),
    },
}, guarded(async ({ slot, erasing }) => {
    const {
        store, id, name, held,
    } = await slotFind(feature, slot);
    if (!held) return replyError(`${feature} slot ${slot} is already empty`);
    if (erasing !== name) {
        return replyError(confirmAsk(
            feature, slot, name, 'it would be erased for good', 'erasing'
        ));
    }
    store.erase(id);
    return reply({ erased: true, slot, name });
}));


export const scopeRead = async (scope, args) => {
    const entries = optionsOf(scope, args);
    const values = await Promise.all(entries.map(o => valueOnce(scope.on, [...args, o.id])));
    const pick = on => entries.filter((_, i) => values[i] === on).map(o => `${o.id} ${scopeLabel(o)}`);
    return { covered: pick(true), left: pick(false), unknown: pick(undefined) };
};


export const storedScope = (server, feature) => server.registerTool(`${feature}_scope`, {
    title: `Read what a ${feature} covers`,
    description: [
        `Says which parts of the desk the ${feature} in a slot changes when loaded (covered) and which it`,
        `leaves alone (left), each as its scope id and what it is. To change it, write`,
        `${feature}.scope.on with [${feature}Id, scopeId] through setup_preview.`,
    ].join(' '),
    inputSchema: { slot: slotSchema(feature) },
}, guarded(async ({ slot }) => {
    const {
        store, id, name, held,
    } = await slotFind(feature, slot);
    const read = await scopeRead(store.scope, [id]);
    if (!read.unknown.length) delete read.unknown;
    return reply({
        slot, [`${feature}Id`]: id, name, held, ...read,
    });
}));


export const storedSummary = async (store, feature) => {
    const slots = await Promise.all(store.options.map(async ({ id, number }) => {
        const read = await slotRead(store, feature, id);
        return { slot: Number(number), [`${feature}Id`]: id, ...read };
    }));
    return {
        [`${feature}sHeld`]: slots.filter(s => s.held).map(({ held, ...s }) => s),
        [`${feature}sFree`]: slots.filter(s => !s.held).map(s => s.slot),
    };
};
