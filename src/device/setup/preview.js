// Requirements
import { guarded, replyError, replyText } from '../../helpers/reply.js';
import { changesCheck } from './check.js';
import { changesFromFile, changesFromLines } from './lines.js';
import { planKeep } from './plans.js';
import { previewReport } from './report.js';
import { changesSchema } from './schema.js';


// Internal
const changesRead = async ({ lines, file, changes }) => {
    if ([lines, file, changes].filter(v => v !== undefined).length !== 1) return null;
    if (file !== undefined) return changesFromFile(file);
    if (lines !== undefined) return changesFromLines(lines);
    return changes;
};


const changesPreview = async (changes) => {
    const checks = await changesCheck(changes);
    return previewReport(planKeep(changes), checks);
};


// Exported
export const preview = server => server.registerTool('setup_preview', {
    title: 'Preview a setup',
    description: [
        'Checks a list of changes against the desk without writing anything, and keeps it as a plan.',
        'Each change is a path and its ids, as parameters_list gives them, and a value. Give the list in',
        'exactly one of lines, file or changes. The answer has the planId, the counts, one line per change',
        'that would change something, and what is unavailable or invalid with the reason. Changes that would',
        'leave a value as it is are only counted. Show the user what would change, then call setup_apply',
        'with the planId.',
    ].join(' '),
    inputSchema: changesSchema,
}, guarded(async (input) => {
    const changes = await changesRead(input);
    if (!changes?.length) return replyError('Give the changes in exactly one of lines, file or changes.');
    return replyText(await changesPreview(changes));
}));
