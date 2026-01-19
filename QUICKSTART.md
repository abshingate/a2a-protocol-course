# Quick Start Guide

Get started with the A2A Protocol training course in minutes!

## Prerequisites

- Node.js 18 or higher
- npm (comes with Node.js)

## Setup

1. **Navigate to the course directory**
   ```bash
   cd a2a-protocol-course
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

## Your First Agent

Let's build a simple echo agent that echoes back messages.

### Step 1: Create the Server

Create `echo-server.js`:

```javascript
import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { createAgentCard, createTaskCapability, createTask, TaskStatus } from '../../common/a2a-types.js';
import { A2AServer } from '../../common/transport.js';

const app = express();
app.use(express.json());

const tasks = {};

app.get('/agent-card', (req, res) => {
  res.json(createAgentCard({
    name: 'echo-agent',
    version: '1.0.0',
    description: 'Echoes back messages',
    capabilities: [
      createTaskCapability({
        name: 'echo',
        description: 'Echo a message',
        input_schema: {
          type: 'object',
          properties: {
            message: { type: 'string' }
          },
          required: ['message']
        }
      })
    ],
    endpoints: { rpc: 'http://localhost:3001/rpc' }
  }));
});

app.post('/rpc', (req, res) => {
  const { method, params = {}, id = 1 } = req.body;
  
  if (method === 'a2a.task.create') {
    const task = createTask({
      id: uuidv4(),
      capability: params.capability,
      status: TaskStatus.COMPLETED,
      input: params.input,
      output: { echo: params.input?.message || '' }
    });
    tasks[task.id] = task;
    res.json(A2AServer.createJSONRPCResponse({ task }, id));
  } else if (method === 'a2a.task.get') {
    const task = tasks[params.task_id];
    if (!task) {
      return res.json(A2AServer.createJSONRPCError(-32602, 'Task not found', null, id));
    }
    res.json(A2AServer.createJSONRPCResponse(task, id));
  } else {
    res.json(A2AServer.createJSONRPCError(-32601, `Method not found: ${method}`, null, id));
  }
});

app.listen(3001, () => {
  console.log('Echo Agent Server running on http://localhost:3001');
});
```

### Step 2: Create the Client

Create `echo-client.js`:

```javascript
import { A2AClient } from '../../common/transport.js';
import { discoverAgent } from '../../common/auth.js';
import { createTaskRequest } from '../../common/a2a-types.js';

async function main() {
  // Discover agent
  const agentCard = await discoverAgent('http://localhost:3001');
  console.log(`Discovered: ${agentCard.name}`);
  
  // Create client
  const client = new A2AClient('http://localhost:3001');
  
  // Create task
  const taskRequest = createTaskRequest({
    capability: 'echo',
    input: { message: 'Hello, A2A!' }
  });
  
  const response = await client.createTask(taskRequest);
  const task = await client.getTask(response.task.id);
  console.log(`Echo: ${task.output.echo}`);
}

main().catch(console.error);
```

### Step 3: Run It!

**Terminal 1 - Start the server:**
```bash
node echo-server.js
```

**Terminal 2 - Run the client:**
```bash
node echo-client.js
```

You should see:
```
Discovered: echo-agent
Echo: Hello, A2A!
```

## Using the Provided Examples

The course includes examples in `modules/03-simple-agents/examples/`:

### Weather Agent Example

**Terminal 1 - Start server:**
```bash
node modules/03-simple-agents/examples/weather-agent-server.js
```

**Terminal 2 - Run client:**
```bash
node modules/03-simple-agents/examples/weather-agent-client.js
```

### Simple Echo Agent

```bash
node modules/03-simple-agents/examples/simple-echo-agent.js
```

## Next Steps

1. **Read Module 1**: Understand the foundations
2. **Complete Module 2**: Learn about data structures
3. **Build Module 3**: Create more complex agents
4. **Continue through all modules**: Progress from simple to advanced

## Getting Help

- Check the README in each module
- Review the examples in each module's `examples/` directory
- Refer to the [official A2A specification](https://a2a-protocol.org/dev/specification/)

## Common Issues

### Module Import Errors
Make sure you're using ES modules. The examples use `import` syntax, so ensure your `package.json` has `"type": "module"`.

### Port Already in Use
If port 3001 is in use, change it in your server code:
```javascript
app.listen(3002, () => { ... });
```

### Connection Refused
Make sure the server is running before starting the client.

Happy learning! 🚀
