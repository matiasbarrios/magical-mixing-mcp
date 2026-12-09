// Requirements
import { search } from './search.js';
import { connect } from './connect.js';


// Exported
export const connection = (server) => {
    search(server);
    connect(server);
};
