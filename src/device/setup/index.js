// Requirements
import { preview } from './preview.js';
import { apply } from './apply.js';


// Exported
export const setup = (server) => {
    preview(server);
    apply(server);
};
