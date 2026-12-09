// Requirements
import { storedErase } from '../../helpers/stored.js';


// Exported
export const erase = server => storedErase(server, 'snippet');
