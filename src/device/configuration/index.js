// Requirements
import { get } from './get.js';
import { reset } from './reset.js';


// Exported
export const configuration = (server) => {
    get(server);
    reset(server);
};
