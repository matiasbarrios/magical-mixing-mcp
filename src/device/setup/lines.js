// Requirements
import { readFile } from 'fs/promises';


// Constants
const LINE = /^(\S+)((?:\s+-?\d+)*)\s*=\s*(.*)$/;


// Internal
const valueParse = (text) => {
    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
};


const lineParse = (line, number) => {
    const match = LINE.exec(line);
    if (!match) return { line, error: `Line ${number}: expected "path id id = value"` };
    const [, path, args, value] = match;
    return {
        path,
        args: args.trim() ? args.trim().split(/\s+/).map(Number) : [],
        value: valueParse(value.trim()),
    };
};


// Exported
export const changesFromLines = text => text.split('\n')
    .map((line, i) => ({ line: line.trim(), number: i + 1 }))
    .filter(({ line }) => line && !line.startsWith('#'))
    .map(({ line, number }) => lineParse(line, number));


export const changesFromFile = async (file) => {
    const text = await readFile(file, 'utf8');
    if (file.endsWith('.json')) return JSON.parse(text);
    return changesFromLines(text);
};


export const changeLine = ({ path, args = [] }) => [path, ...args].join(' ');
