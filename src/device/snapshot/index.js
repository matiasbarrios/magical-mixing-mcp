// Requirements
import { compare } from './compare.js';
import { take } from './take.js';


// Exported
export const snapshot = (server) => {
    take(server);
    compare(server);
};
