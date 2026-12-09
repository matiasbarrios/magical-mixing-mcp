// Requirements
import { erase } from './erase.js';
import { load } from './load.js';
import { save } from './save.js';
import { scope } from './scope.js';


// Exported
export const scene = (server) => {
    save(server);
    load(server);
    erase(server);
    scope(server);
};
