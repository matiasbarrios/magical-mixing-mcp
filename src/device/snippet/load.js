// Requirements
import { storedLoad } from '../../helpers/stored.js';


// Exported
export const load = server => storedLoad(server, 'snippet', 'only the parts its scope names change, the rest stays as it is');
