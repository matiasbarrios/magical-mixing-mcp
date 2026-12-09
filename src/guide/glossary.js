// Requirements
import { readFileSync } from 'fs';


// Constants
const URI = 'magical-mixing://glossary';

const TEXT = readFileSync(new URL('./glossary.md', import.meta.url), 'utf8');


// Exported
export const glossary = server => server.registerResource('glossary', URI, {
    title: 'Mixer glossary',
    description: 'The mixer domain model the tools speak: Bus, Input, Source, Patchbay, Output, Fx, Dca, MuteGroup, Scene, Show and the rest.',
    mimeType: 'text/markdown',
}, async uri => ({
    contents: [{ uri: uri.href, mimeType: 'text/markdown', text: TEXT }],
}));
