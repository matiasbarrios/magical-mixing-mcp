// Internal
const rounded = (_key, v) => (typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 100) / 100 : v);


// Exported
export const reply = data => ({
    content: [{ type: 'text', text: JSON.stringify(data, rounded, 2) }],
});


export const replyText = text => ({
    content: [{ type: 'text', text }],
});


export const replyError = message => ({
    isError: true,
    content: [{ type: 'text', text: message }],
});


export const guarded = handler => async (args) => {
    try {
        return await handler(args);
    } catch (error) {
        return replyError(error.message);
    }
};
