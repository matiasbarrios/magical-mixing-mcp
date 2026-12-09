// Requirements
import { hasOnce, valueOnce } from '../../helpers/values.js';


// Internal
const settingRead = async (setting) => {
    if (!await hasOnce(setting, [])) return undefined;
    const value = await valueOnce(setting, []);
    const option = setting.options?.find?.(o => o.value === value);
    return {
        name: setting.name,
        value,
        label: option?.name,
        options: setting.options?.map?.(o => `${o.value} ${o.name}`),
        minimum: setting.minimum,
        maximum: setting.maximum,
        unit: setting.unit,
    };
};


// Exported
export const configurationRead = async (configuration, categoryId) => {
    const options = configuration.options.filter(o => !categoryId || o.categoryId === categoryId);
    const read = await Promise.all(options.map(o => settingRead(configuration[o.categoryId][o.categoryOptionId])));
    const out = {};
    options.forEach((o, i) => {
        if (!read[i]) return;
        out[o.categoryId] ??= {};
        out[o.categoryId][o.categoryOptionId] = read[i];
    });
    return out;
};
