// Requirements
import { valueOnce, valuesEqual } from '../../helpers/values.js';
import { optionLabel } from '../../helpers/labels.js';
import { deskGet } from '../../connection/device.js';
import { parameterAvailable, parameterDescribe, settableGet } from '../parameters/settable.js';
import { fxTypesCheck } from '../fx/typeCheck.js';


// Internal
const valueNormalize = (described, value) => {
    const { kind } = described;

    if (kind === 'boolean') {
        if (typeof value !== 'boolean') return { error: 'Expects true or false' };
        return { value };
    }

    if (kind === 'text') {
        const text = String(value ?? '');
        if (described.maxLength && text.length > described.maxLength) {
            return { error: `Longer than ${described.maxLength} characters` };
        }
        return { value: text };
    }

    if (kind === 'number') {
        const n = Number(value);
        if (typeof value === 'boolean' || !Number.isFinite(n)) return { error: 'Expects a number' };
        const { minimum, maximum } = described;
        if ((minimum !== undefined && n < minimum) || (maximum !== undefined && n > maximum)) {
            return { error: `Out of range, ${minimum} to ${maximum}` };
        }
        return { value: n };
    }

    if (kind === 'option') {
        const wanted = String(value).toLowerCase();
        const option = described.options.find(o => o.id === value
            || optionLabel(o).toLowerCase() === wanted
            || (typeof value === 'string' && value.trim() !== '' && Number(optionLabel(o)) === Number(value)));
        if (!option) {
            const list = described.options.map(o => `${o.id} (${optionLabel(o)})`).join(', ');
            return { error: `Not an option. Options: ${list}` };
        }
        return { value: option.id };
    }

    return { value };
};


const changeCheck = async (features, change) => {
    const { path, args = [], value } = change;
    const result = (status, extra = {}) => ({ change, status, ...extra });

    if (change.error) return result('invalid', { reason: change.error });

    const settable = settableGet(features, path);
    if (!settable) return result('invalid', { reason: `Nothing to write at ${path}` });
    if (settable.args && args.length !== settable.args.length) {
        return result('invalid', { reason: `Takes ${settable.args.length} ids: ${settable.args.join(', ') || 'none'}` });
    }

    if (!await parameterAvailable(settable.node, args)) {
        return result('unavailable', { reason: 'This desk does not have it' });
    }

    const described = await parameterDescribe(settable, args);
    const next = valueNormalize(described, value);
    if (next.error) return result('invalid', { reason: next.error });

    const current = await valueOnce(settable.node, args);
    return result(valuesEqual(current, next.value) ? 'same' : 'change', {
        kind: described.kind, current, next: next.value, apply: () => settable.node.set(...args, next.value),
    });
};


// Exported
export const changesCheck = async (changes) => {
    const { features } = deskGet();
    const checks = await Promise.all(changes.map(c => changeCheck(features, c)));
    await fxTypesCheck(features, changes, checks);
    return checks;
};
