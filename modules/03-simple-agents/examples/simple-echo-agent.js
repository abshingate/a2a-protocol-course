/**
 * Simple Echo Agent - Minimal Example (Node.js)
 * 
 * This is the simplest possible A2A agent implementation.
 * Perfect for understanding the basics!
 */

import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { createAgentCard, createTaskCapability, createTask, TaskStatus } from '../../../common/a2a-types.js';
import { A2AServer } from '../../../common/transport.js';

const app = express();
app.use(express.json());

// Simple in-memory task store
const tasks = {};

// Serve Agent Card
app.get('/agent-card', (req, res) => {
  const agentCard = createAgentCard({
    name: 'echo-agent',
    version: '1.0.0',
    description: 'A simple agent that echoes back messages',
    capabilities: [
      createTaskCapability({
        name: 'echo',
        description: 'Echo a message back',
        input_schema: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              description: 'Message to echo'
            }
          },
          required: ['message']
        },
        output_schema: {
          type: 'object',
          properties: {
            echo: { type: 'string' }
          }
        }
      })
    ],
    endpoints: {
      rpc: 'http://localhost:3001/rpc'
    }
  });
  res.json(agentCard);
});

// JSON-RPC endpoint
app.post('/rpc', (req, res) => {
  const { method, params = {}, id = 1 } = req.body;

  if (method === 'a2a.task.create') {
    // Create task (echo completes immediately)
    const task = createTask({
      id: uuidv4(),
      capability: params.capability,
      status: TaskStatus.COMPLETED,
      input: params.input,
      output: { echo: params.input?.message || '' }
    });
    tasks[task.id] = task;

    res.json(A2AServer.createJSONRPCResponse({ task: task }, id));
  } else if (method === 'a2a.task.get') {
    // Get task status
    const taskId = params.task_id;
    const task = tasks[taskId];

    if (!task) {
      return res.json(A2AServer.createJSONRPCError(
        -32602,
        'Task not found',
        null,
        id
      ));
    }

    res.json(A2AServer.createJSONRPCResponse(task, id));
  } else {
    res.json(A2AServer.createJSONRPCError(
      -32601,
      `Method not found: ${method}`,
      null,
      id
    ));
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Echo Agent running on http://localhost:${PORT}`);
  console.log(`Agent Card: http://localhost:${PORT}/agent-card`);
  console.log('\nTry it:');
  console.log(`  curl http://localhost:${PORT}/agent-card`);
});
