const { spawn } = require('child_process');

const mcpServer = spawn('node', ['dist/index.js'], {
  cwd: '/home/abauruel/www/evolutionAPI/mcp-avolution-api'
});

let responseBuffer = '';

mcpServer.stdout.on('data', (data) => {
  responseBuffer += data.toString();
  
  try {
    const lines = responseBuffer.split('\n');
    responseBuffer = lines.pop() || '';
    
    lines.forEach(line => {
      if (line.trim()) {
        const response = JSON.parse(line);
        console.log('Response:', JSON.stringify(response, null, 2));
      }
    });
  } catch (e) {
    // Continue buffering
  }
});

mcpServer.stderr.on('data', (data) => {
  console.error('Error:', data.toString());
});

// Initialize
setTimeout(() => {
  console.log('Sending initialize request...');
  const initRequest = {
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: {
      protocolVersion: "2024-11-05",
      capabilities: {},
      clientInfo: {
        name: "test-client",
        version: "1.0.0"
      }
    }
  };
  mcpServer.stdin.write(JSON.stringify(initRequest) + '\n');
}, 100);

// List tools
setTimeout(() => {
  console.log('Sending tools/list request...');
  const listToolsRequest = {
    jsonrpc: "2.0",
    id: 2,
    method: "tools/list",
    params: {}
  };
  mcpServer.stdin.write(JSON.stringify(listToolsRequest) + '\n');
}, 500);

// Call list_instances tool
setTimeout(() => {
  console.log('Calling list_instances tool...');
  const callToolRequest = {
    jsonrpc: "2.0",
    id: 3,
    method: "tools/call",
    params: {
      name: "list_instances",
      arguments: {}
    }
  };
  mcpServer.stdin.write(JSON.stringify(callToolRequest) + '\n');
}, 1000);

// Exit after results
setTimeout(() => {
  mcpServer.kill();
  process.exit(0);
}, 3000);
