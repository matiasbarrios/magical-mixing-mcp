// Requirements
import { describe } from './describe.js';
import { parameters } from './parameters/index.js';
import { setup } from './setup/index.js';
import { snapshot } from './snapshot/index.js';
import { bus } from './bus/index.js';
import { signal } from './signal/index.js';
import { fx } from './fx/index.js';
import { scene } from './scene/index.js';
import { snippet } from './snippet/index.js';
import { show } from './show/index.js';
import { configuration } from './configuration/index.js';
import { patchbay } from './patchbay/index.js';
import { talkback } from './talkback/index.js';
import { automix } from './automix/index.js';


// Exported
export const device = (server) => {
    describe(server);
    parameters(server);
    setup(server);
    snapshot(server);
    bus(server);
    signal(server);
    fx(server);
    scene(server);
    snippet(server);
    show(server);
    configuration(server);
    patchbay(server);
    talkback(server);
    automix(server);
};
