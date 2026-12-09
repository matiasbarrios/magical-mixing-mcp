// Requirements
import { z } from 'zod';
import { guarded, reply, replyError } from '../helpers/reply.js';
import { deskConnect } from './device.js';


// Exported
export const connect = server => server.registerTool('desk_connect', {
    title: 'Connect to a desk',
    description: 'Connects to the mixer at an IP address. Every other desk tool works on this one.',
    inputSchema: {
        ip: z.string().describe('IP address of the desk'),
        port: z.number().int().optional().describe('OSC port, 10024 on X Air when left out'),
    },
}, guarded(async ({ ip, port }) => {
    const desk = await deskConnect(ip, port);
    if (!desk) return replyError(`No desk answered at ${ip}${port ? `:${port}` : ''}`);
    return reply({ connected: desk });
}));
