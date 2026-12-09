#!/usr/bin/env node

// Requirements
import { createRequire } from 'module';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { initialize } from 'magical-mixers';
import { connection } from './connection/index.js';
import { device } from './device/index.js';
import { guide } from './guide/index.js';


// Constants
const { name, version } = createRequire(import.meta.url)('../package.json');


// Main
const main = async () => {
    // stdout carries the protocol: one stray line there breaks the client
    console.log = console.error;

    initialize();
    const server = new McpServer({ name, version });
    connection(server);
    device(server);
    guide(server);
    await server.connect(new StdioServerTransport());
};


// Run
main();
