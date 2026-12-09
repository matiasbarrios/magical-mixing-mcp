// Requirements
import { searchNew } from 'magical-mixers';


// Constants
const PORT_XAIR = 10024;


// Variables
let device = null;


// Internal
const publicData = ({
    ip, port, name, model, brand, family, firmware,
}) => ({
    ip, port, name, model, brand, family, firmware,
});


const wait = ms => new Promise((resolve) => { setTimeout(resolve, ms); });


// Exported
export const deskSearch = async (seconds) => {
    const search = searchNew();
    let found = [];
    let blocked = [];
    search.onUpdate((list) => { found = list; });
    search.onBlocked((list) => { blocked = list; });
    await search.start();
    await wait(seconds * 1000);
    await search.stop();
    return { found: found.map(publicData), blocked };
};


export const deskConnect = async (ip, port = PORT_XAIR) => {
    await deskDisconnect();
    const search = searchNew();
    let connected = null;
    await search.inIPPort(ip, port, async (data) => {
        connected = await search.getFound(data.ip, data.port);
        await connected.connect();
    }, async () => {});
    if (!connected) return null;
    device = connected;
    return publicData(device);
};


export const deskDisconnect = async () => {
    if (!device) return;
    const d = device;
    device = null;
    await d.dispose();
};


export const deskGet = () => {
    if (!device) throw new Error('No desk connected. Search for one or connect by IP first.');
    return device;
};


export const deskInfo = () => publicData(deskGet());
