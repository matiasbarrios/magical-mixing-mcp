// Requirements
import { z } from 'zod';


// Exported
export const changesSchema = {
    lines: z.string().optional().describe([
        'One change per line: path, the ids it takes, = and the value. For example',
        '`bus.name 0 = "Bombo"`, `bus.to.level 9 24 = -10`, `input.phantom 2 = true`.',
        'Values are JSON: text in quotes, numbers, true or false. Lines starting with # are skipped.',
    ].join(' ')),
    file: z.string().optional().describe([
        'Absolute path of a file with the changes, in the same line format, or a .json file with an',
        'array of { path, args, value }. Best for long lists: write the file with a script and pass the path.',
    ].join(' ')),
    changes: z.array(z.object({
        path: z.string(),
        args: z.array(z.number().int()).default([]),
        value: z.union([z.string(), z.number(), z.boolean()]),
    })).optional().describe('The same changes as objects'),
};
