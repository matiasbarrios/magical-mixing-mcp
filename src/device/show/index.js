// Requirements
import { cue } from './cue.js';
import { get } from './get.js';


// Exported
export const show = (server) => {
    get(server);
    cue(server);
};
