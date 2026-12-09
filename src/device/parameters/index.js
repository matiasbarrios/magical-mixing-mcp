// Requirements
import { list } from './list.js';
import { get } from './get.js';


// Exported
export const parameters = (server) => {
    list(server);
    get(server);
};
