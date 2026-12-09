// Requirements
import { glossary } from './glossary.js';
import { rider } from './rider.js';


// Exported
export const guide = (server) => {
    glossary(server);
    rider(server);
};
