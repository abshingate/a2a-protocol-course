/**
 * Example: Long-Running Task Server with SSE Streaming
 * 
 * This example demonstrates:
 * - Long-running operations
 * - Server-Sent Events (SSE) streaming
 * - Progress updates
 * - Task cancellation
 */

import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { createAgentCard, createTaskCapability, createTask, TaskStatus, createStatusUpdate } from '../../../common/a2a-types.js';
import { A2AServer } from '../../../common/transport.js';

const app = express();
app.use(express.json());

const tasks = {};
const taskProgress = {};
const taskCancelled = {};

function getAgentCard() {
  return createAgentCard({
    name: 'long-running-task-agent',
    version: '1.0.0',
    description: 'Agent that handles long-running tasks with progress updates',
    capabilities: [
      createTaskCapability({
        name: 'process_items',
        description: 'Process a list of items with progress updates',
        input_schema: {
          type: 'object',
          properties: {
            items: {
              type: 'array',
              items: { type: 'string' },
              description: 'List of items to process'
            }
          },
          required: ['items']
        }
      })
    ],
    endpoints: {
      rpc: 'http://localhost:3003/rpc',
      stream: 'http://localhost:3003/tasks/{task_id}/stream'
    },
    metadata: {}
  });
}

async function processItems(taskId, items) {
  const total = items.length;
  taskProgress[taskId] = 0.0;
  taskCancelled[taskId] = false;

  const results = [];

  for (let i = 0; i < items.length; i++) {
    // Check if cancelled
    if (taskCancelled[taskId]) {
      tasks[taskId].status = TaskStatus.CANCELLED;
      tasks[taskId].updated_at = new Date().toISOString();
      return null;
    }

    // Simulate work
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Process item
    const result = { item: items[i], processed: true, index: i + 1 };
    results.push(result);

    // Update progress
    const progress = (i + 1) / total;
    taskProgress[taskId] = progress;
    tasks[taskId].updated_at = new Date().toISOString();
  }

  return { results, total };
}

// Serve Agent Card
app.get('/agent-card', (req, res) => {
  res.json(getAgentCard());
});

// JSON-RPC endpoint
app.post('/rpc', (req, res) => {
  const { method, params = {}, id = 1 } = req.body;

  try {
    if (method === 'a2a.task.create') {
      const task = createTask({
        id: uuidv4(),
        capability: params.capability,
        status: TaskStatus.PENDING,
        input: params.input,
        metadata: params.metadata || {}
      });

      tasks[task.id] = task;

      // Execute task asynchronously
      executeTaskAsync(task.id);

      const response = {
        task: task,
        stream_url: `http://localhost:3003/tasks/${task.id}/stream`
      };

      res.json(A2AServer.createJSONRPCResponse(response, id));
    } else if (method === 'a2a.task.get') {
      const taskId = params.task_id;
      if (!taskId || !tasks[taskId]) {
        return res.json(A2AServer.createJSONRPCError(-32602, 'Task not found', null, id));
      }
      res.json(A2AServer.createJSONRPCResponse(tasks[taskId], id));
    } else if (method === 'a2a.task.cancel') {
      const taskId = params.task_id;
      if (!taskId || !tasks[taskId]) {
        return res.json(A2AServer.createJSONRPCError(-32602, 'Task not found', null, id));
      }
      const task = tasks[taskId];
      if (task.status === TaskStatus.RUNNING || task.status === TaskStatus.PENDING) {
        taskCancelled[taskId] = true;
        task.status = TaskStatus.CANCELLED;
        task.updated_at = new Date().toISOString();
      }
      res.json(A2AServer.createJSONRPCResponse(task, id));
    } else {
      res.json(A2AServer.createJSONRPCError(-32601, `Method not found: ${method}`, null, id));
    }
  } catch (error) {
    res.json(A2AServer.createJSONRPCError(-32603, `Internal error: ${error.message}`, null, id));
  }
});

// SSE Streaming endpoint
app.get('/tasks/:task_id/stream', (req, res) => {
  const taskId = req.params.task_id;
  const task = tasks[taskId];

  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const interval = setInterval(() => {
    const progress = taskProgress[taskId] || 0;
    const status = task.status;

    const update = createStatusUpdate({
      task_id: taskId,
      status: status,
      progress: progress,
      message: `Processing... ${Math.round(progress * 100)}%`
    });

    if (status === TaskStatus.COMPLETED) {
      update.output = task.output;
      update.progress = 1.0;
    } else if (status === TaskStatus.FAILED) {
      update.error = task.error;
    }

    res.write(`event: status_update\n`);
    res.write(`data: ${JSON.stringify(update)}\n\n`);

    if (status === TaskStatus.COMPLETED || status === TaskStatus.FAILED || status === TaskStatus.CANCELLED) {
      clearInterval(interval);
      res.end();
    }
  }, 500);

  // Cleanup on client disconnect
  req.on('close', () => {
    clearInterval(interval);
  });
});

async function executeTaskAsync(taskId) {
  const task = tasks[taskId];
  task.status = TaskStatus.RUNNING;
  task.updated_at = new Date().toISOString();

  try {
    const output = await processItems(taskId, task.input.items);

    if (output) {
      task.status = TaskStatus.COMPLETED;
      task.output = output;
    } else {
      task.status = TaskStatus.CANCELLED;
    }
    task.updated_at = new Date().toISOString();
  } catch (error) {
    task.status = TaskStatus.FAILED;
    task.error = {
      code: 'EXECUTION_ERROR',
      message: error.message
    };
    task.updated_at = new Date().toISOString();
  }
}

const PORT = 3003;
app.listen(PORT, () => {
  console.log(`Long-Running Task Server running on http://localhost:${PORT}`);
  console.log(`Agent Card: http://localhost:${PORT}/agent-card`);
  console.log('\nTry it:');
  console.log('  node long-running-task-client.js');
});
