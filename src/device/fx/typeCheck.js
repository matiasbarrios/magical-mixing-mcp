// Requirements
import { valueOnce } from '../../helpers/values.js';


// Constants
const FX_TYPE = 'fx.type';

const FX_PARAMETER = 'fx.parameters.parameter';


// Exported
// An FX parameter is addressed by its number in the type: written under another type, it lands
// on a different control of the type loaded.
export const fxTypesCheck = async (features, changes, checks) => {
    const planned = {};
    changes.forEach((change, i) => {
        if (change.path === FX_TYPE && checks[i].next !== undefined) planned[change.args[0]] = checks[i].next;
    });
    await changes.reduce(async (previous, change, i) => {
        await previous;
        const fxId = change.args?.[0];
        if (change.path !== FX_PARAMETER || !['change', 'same'].includes(checks[i].status)) return;
        const loaded = planned[fxId] ?? await valueOnce(features.fx.type, [fxId]);
        if (loaded === change.args[1]) return;
        Object.assign(checks[i], {
            status: 'invalid',
            reason: `FX ${fxId} has type ${loaded}, not ${change.args[1]}. Set fx.type in the same list.`,
            apply: undefined,
        });
    }, Promise.resolve());
};
