// Constants
const KEPT = 10;


// Variables
const plans = new Map();

let nextId = 1;


// Exported
export const planKeep = (changes) => {
    const planId = `plan-${nextId}`;
    nextId += 1;
    plans.set(planId, changes);
    if (plans.size > KEPT) plans.delete(plans.keys().next().value);
    return planId;
};


export const planTake = (planId) => {
    const changes = plans.get(planId);
    plans.delete(planId);
    return changes;
};
