// Constants
const WAIT = 3 * 1000;

const NUMBER_TOLERANCE = 0.05;


// Internal
const once = (subscribe, accepted = () => true) => new Promise((resolve) => {
    let done = false;
    let unlisten = null;
    let timer = null;

    const finish = (v) => {
        if (done || !accepted(v)) return;
        done = true;
        clearTimeout(timer);
        if (typeof unlisten === 'function') unlisten();
        resolve(v);
    };

    timer = setTimeout(() => {
        done = true;
        if (typeof unlisten === 'function') unlisten();
        resolve(undefined);
    }, WAIT);
    unlisten = subscribe(finish);
    // The driver may answer before it hands back the unlisten
    if (done && typeof unlisten === 'function') unlisten();
});


// Exported
export const nodeAt = (root, path) => path.split('.').reduce((n, key) => n?.[key], root);


export const hasOnce = async (node, args) => {
    if (typeof node?.has !== 'function') return false;
    return (await once(c => node.has(...args, c))) === true;
};


export const valueOnce = async (node, args) => {
    const cached = typeof node?.read === 'function' ? node.read(...args) : undefined;
    if (cached !== undefined) return cached;
    if (typeof node?.get !== 'function') return undefined;
    // A value built from several addresses answers once per address, the first ones still incomplete
    return once(c => node.get(...args, c), v => v !== undefined);
};


export const optionsOf = (node, args) => {
    if (typeof node?.options === 'function') return node.options(...args) || [];
    return node?.options || [];
};


export const limitOf = (limit, args) => (typeof limit === 'function' ? limit(...args) : limit);


export const valuesEqual = (a, b) => {
    if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < NUMBER_TOLERANCE;
    return a === b;
};
