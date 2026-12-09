// Requirements
import { hasOnce, optionsOf, valueOnce } from '../../helpers/values.js';


// Internal
const entryOf = (node, args, value) => optionsOf(node, args).find(o => o.id === value);


// Exported
export const busInput = async ({ bus, patchbay }, busId) => {
    if (!await hasOnce(bus.source?.id, [busId])) return undefined;
    const value = await valueOnce(bus.source.id, [busId]);
    const entry = entryOf(bus.source.id, [busId], value);
    if (!entry) return { value };
    if (entry.inputId !== undefined && entry.inputId !== null) return { entry, inputId: entry.inputId };
    if (entry.patchInOutId === undefined) return { entry };
    // A Source picks a PatchInOut: which Input sits behind it is the Patchbay's choice
    const inputId = await valueOnce(patchbay.patchInOut.input, [entry.patchInOutId]);
    return { entry, inputId: inputId ?? undefined };
};


export const outputFeed = async ({ output, patchbay }, outputId) => {
    if (!await hasOnce(output.source, [outputId])) return undefined;
    const entry = entryOf(output.source, [outputId], await valueOnce(output.source, [outputId]));
    if (entry?.patchOutInId === undefined) return entry;
    const { patchOutInId } = entry;
    const source = entryOf(patchbay.patchOutIn.source, [patchOutInId], await valueOnce(patchbay.patchOutIn.source, [patchOutInId]));
    return { ...source, patchOutInId };
};
