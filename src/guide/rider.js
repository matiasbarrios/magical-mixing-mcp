// Requirements
import { z } from 'zod';


// Constants
const STEPS = `You are setting up a digital mixer before a show, the way a sound engineer would at the
desk before soundcheck. You prepare the session; you do not mix it live.

1. Find and connect to the desk (desks_search, desk_connect), then read it with desk_describe.
   Read the glossary resource whenever a word in a reply is unclear.
2. Read the rider. List what it asks for: the Inputs, in order, with what is on each (instrument,
   microphone or DI); the monitor mixes (wedges, in-ears, mono or stereo); the effects; anything
   the band asks to be grouped. Note what it does not say.
3. Map it to the desk:
   - One channel Bus per Input, named as the band calls it, short enough for the desk. Give each
     family one color (drums, bass, guitars, keys, vocals, playback).
   - Source of each channel: the Input the stage plugs into it.
   - Stereo sources (keys, playback) on two neighbouring channels, panned hard left and right.
   - Phantom power only where the rider asks for it or the microphone is a condenser or an active
     DI. Never on a ribbon microphone, and never when unsure: ask.
   - Low cut on every channel but kick, bass and floor tom, around 80-100 Hz for vocals and
     guitars, lower for toms and keys.
   - Faders and sends at a safe starting point (unity on channels, monitor sends low): the
     engineer brings them up at soundcheck.
   - One secondary Bus per monitor mix, named for who listens. Stereo in-ears use a pair of
     Buses joined with bus.stereoLink.
   - A reverb and a delay on the FX, returned on their effect Buses, unless the rider asks for
     others.
   - DCAs by family and MuteGroups the engineer will want between songs (all vocals, FX).
4. Write every change as lines in one setup_preview (parameters_list names the paths), tell the
   user in a few lines what will change, and on their go call setup_apply with the planId. Fix
   what comes back as not held or invalid in a second, smaller plan.
5. Check the paths that matter with signal_trace: each vocal to its monitors and to the main Bus.
6. Save the result as a scene with scene_save. If the slot holds a scene, tell the user the slot
   number and that scene's name, and write over it only after they confirm.

Never guess what the rider does not say: leave the desk as it is, or ask. Report what you could
not set and why.`;


// Internal
const riderText = (rider, file) => {
    if (rider) return `${STEPS}\n\nThe rider:\n\n${rider}`;
    if (file) return `${STEPS}\n\nThe rider is in the file ${file}. Read it first.`;
    return `${STEPS}\n\nAsk the user for the rider: pasted text or a file.`;
};


// Exported
export const rider = server => server.registerPrompt('setup_from_rider', {
    title: 'Set up the desk from a rider',
    description: 'Prepares the desk for a show from the band\'s rider, as a sound engineer would, and saves it as a scene.',
    argsSchema: {
        rider: z.string().optional().describe('The rider, pasted as text'),
        file: z.string().optional().describe('Path to the rider file'),
    },
}, ({ rider: text, file }) => ({
    messages: [{ role: 'user', content: { type: 'text', text: riderText(text, file) } }],
}));
