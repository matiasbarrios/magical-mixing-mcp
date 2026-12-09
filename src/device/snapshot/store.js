// Constants
const KEPT = 10;


// Variables
const snapshots = new Map();


// Exported
export const snapshotKeep = (name, values) => {
    snapshots.delete(name);
    snapshots.set(name, values);
    if (snapshots.size > KEPT) snapshots.delete(snapshots.keys().next().value);
};


export const snapshotGet = name => snapshots.get(name);


export const snapshotNames = () => [...snapshots.keys()];
