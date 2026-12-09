// Requirements
import { changeLine } from './lines.js';


// Constants
const ORDER = ['change', 'applied', 'not held', 'same', 'unavailable', 'invalid'];


// Internal
const shown = v => (typeof v === 'number' && !Number.isInteger(v)
    ? String(Math.round(v * 100) / 100)
    : JSON.stringify(v));


const countsLine = (checks) => {
    const counts = checks.reduce((acc, { status }) => ({ ...acc, [status]: (acc[status] || 0) + 1 }), {});
    return ORDER.filter(s => counts[s]).map(s => `${s} ${counts[s]}`).join(' · ');
};


const groupedByReason = (checks, status) => {
    const groups = new Map();
    checks.filter(c => c.status === status).forEach((c) => {
        const item = c.change.line ?? `${changeLine(c.change)} = ${shown(c.change.value)}`;
        groups.set(c.reason, [...(groups.get(c.reason) || []), item]);
    });
    return [...groups].map(([reason, items]) => `${reason}: ${items.join(', ')}`);
};


const writtenTwice = (checks) => {
    const seen = new Map();
    checks.forEach(({ change }) => {
        const key = changeLine(change);
        seen.set(key, [...(seen.get(key) || []), shown(change.value)]);
    });
    return [...seen].filter(([, values]) => values.length > 1)
        .map(([key, values]) => `${key}: ${values.join(', then ')}`);
};


const section = (title, lines) => (lines.length ? ['', `${title}:`, ...lines] : []);


// Exported
export const previewReport = (planId, checks) => [
    `planId: ${planId}`,
    countsLine(checks),
    ...section('Changes', checks.filter(c => c.status === 'change')
        .map(c => `${changeLine(c.change)}: ${shown(c.current)} → ${shown(c.next)}`)),
    ...section('Written more than once, the last one stays', writtenTwice(checks)),
    ...section('Unavailable', groupedByReason(checks, 'unavailable')),
    ...section('Invalid', groupedByReason(checks, 'invalid')),
].join('\n');


export const applyReport = checks => [
    countsLine(checks),
    ...section('Not held, another change or the desk left a different value', checks
        .filter(c => c.status === 'not held')
        .map(c => `${changeLine(c.change)}: wanted ${shown(c.next)}, desk has ${shown(c.current)}`)),
    ...section('Unavailable', groupedByReason(checks, 'unavailable')),
    ...section('Invalid', groupedByReason(checks, 'invalid')),
].join('\n');
