// Requirements
import { z } from 'zod';
import { guarded, replyError, replyText } from '../../helpers/reply.js';
import { changesCheck } from './check.js';
import { planTake } from './plans.js';
import { applyReport } from './report.js';


// Internal
// Options go first: a tap, type, mode or source decides what the values after it address, so
// those are checked again once the options are written. Last, every change is read back.
const changesApply = async (planId) => {
    const changes = planTake(planId);
    if (!changes) return null;

    const checks = await changesCheck(changes);
    const optionsFirst = checks.filter(c => c.status === 'change' && c.kind === 'option');
    optionsFirst.forEach(c => c.apply());

    const rest = changes.filter((_, i) => !optionsFirst.includes(checks[i]));
    const restChecks = await changesCheck(rest);
    restChecks.filter(c => c.status === 'change').forEach(c => c.apply());

    const written = new Set([...optionsFirst.map(c => c.change), ...restChecks
        .filter(c => c.status === 'change').map(c => c.change)]);
    const after = await changesCheck(changes);
    const final = after.map((c) => {
        if (c.status === 'change') return { ...c, status: 'not held' };
        if (c.status === 'same' && written.has(c.change)) return { ...c, status: 'applied' };
        return c;
    });
    return applyReport(final);
};


// Exported
export const apply = server => server.registerTool('setup_apply', {
    title: 'Apply a setup',
    description: [
        'Writes a plan setup_preview checked, by its planId, once. Options (types, taps, modes, sources)',
        'are written first, then the rest, checked again against the desk. Every change is read back: the',
        'answer has the counts, and lists any change that did not hold, usually because another change in',
        'the plan writes the same control. Call it only after the user saw the preview and agreed.',
    ].join(' '),
    inputSchema: {
        planId: z.string().describe('The planId setup_preview returned'),
    },
}, guarded(async ({ planId }) => {
    const result = await changesApply(planId);
    if (result === null) return replyError(`No plan ${planId}: it was applied already or is too old. Preview again.`);
    return replyText(result);
}));
