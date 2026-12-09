// Requirements
import { z } from 'zod';
import { nodeAt, optionsOf, valuesEqual } from '../../helpers/values.js';
import { guarded, replyError, replyText } from '../../helpers/reply.js';
import { deskGet } from '../../connection/device.js';
import { deskRead } from './read.js';
import { snapshotGet, snapshotNames } from './store.js';


// Constants
const SHOWN = 300;


// Internal
const labelOf = (features, key, value) => {
    if (value === undefined) return '(none)';
    const [path, ...args] = key.split(' ');
    try {
        const option = optionsOf(nodeAt(features, path), args.map(Number)).find(o => o.id === value);
        if (option?.name !== undefined) return `${option.name} (${value})`;
    } catch {
        // No options for these ids: the raw value is the label
    }
    return typeof value === 'number' ? String(Math.round(value * 100) / 100) : JSON.stringify(value);
};


const differencesList = (before, after, prefix) => [...new Set([...Object.keys(before), ...Object.keys(after)])]
    .filter(key => key.startsWith(prefix) && !valuesEqual(before[key], after[key]))
    .sort();


// Exported
export const compare = server => server.registerTool('desk_compare', {
    title: 'Compare the desk with a snapshot',
    description: [
        'Lists what differs between a snapshot taken with desk_snapshot and the desk now, or another',
        'snapshot. One line per parameter: path ids: before → after. The same path and ids, with the',
        'before value, go back into setup_preview to undo a change.',
    ].join(' '),
    inputSchema: {
        from: z.string().describe('Snapshot name'),
        to: z.string().optional().describe('Another snapshot name; the desk now when left out'),
        prefix: z.string().default('').describe('Only paths that start with this, such as bus.equalizer'),
    },
}, guarded(async ({ from, to, prefix }) => {
    const { features } = deskGet();
    const missing = [from, to].filter(n => n !== undefined && !snapshotGet(n));
    if (missing.length) {
        return replyError(`No snapshot named ${missing.join(', ')}. Kept: ${snapshotNames().join(', ') || 'none'}`);
    }
    const before = snapshotGet(from);
    const after = to === undefined ? await deskRead(features) : snapshotGet(to);
    const keys = differencesList(before, after, prefix);
    const lines = keys.slice(0, SHOWN)
        .map(k => `${k}: ${labelOf(features, k, before[k])} → ${labelOf(features, k, after[k])}`);
    const more = keys.length > SHOWN ? [`… ${keys.length - SHOWN} more: narrow with prefix`] : [];
    return replyText([`${keys.length} differences, ${from} → ${to ?? 'now'}`, ...lines, ...more].join('\n'));
}));
