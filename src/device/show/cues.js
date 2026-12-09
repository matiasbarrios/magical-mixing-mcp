// Requirements
import { valueOnce } from '../../helpers/values.js';


// Internal
const slotNumber = (store, id) => (id === null || id === undefined
    ? undefined
    : store.options.find(o => o.id === id)?.number);


// Exported
export const cuesRead = async ({ show, scene, snippet }) => {
    const { cue } = show;
    const active = await Promise.all(cue.options.map(o => valueOnce(cue.active, [o.id])));
    const held = cue.options.filter((_, i) => active[i]);
    return Promise.all(held.map(async ({ id }) => {
        const [order, name, sceneId, snippetId, skip] = await Promise.all(['order', 'name', 'scene', 'snippet', 'skip']
            .map(key => valueOnce(cue[key], [id])));
        return {
            cueId: id,
            order,
            name,
            scene: slotNumber(scene, sceneId),
            snippet: slotNumber(snippet, snippetId),
            skip: skip || undefined,
        };
    }));
};
