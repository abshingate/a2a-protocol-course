/**
 * Flight Agent - Server Agent
 * 
 * Provides flight search and booking capabilities
 */

import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { createAgentCard, createTaskCapability, createTask, TaskStatus } from '../../../common/a2a-types.js';
import { A2AServer } from '../../../common/transport.js';

const app = express();
app.use(express.json());

const tasks = {};

// Mock flight data
const FLIGHTS = {
  'London': [
    { id: 'FL001', airline: 'Airline A', price: 650, duration: '8h 30m', stops: 0 },
    { id: 'FL002', airline: 'Airline B', price: 580, duration: '10h 15m', stops: 1 },
    { id: 'FL003', airline: 'Airline C', price: 720, duration: '7h 45m', stops: 0 }
  ],
  'Paris': [
    { id: 'FL004', airline: 'Airline A', price: 550, duration: '9h 20m', stops: 0 },
    { id: 'FL005', airline: 'Airline B', price: 490, duration: '11h 00m', stops: 1 }
  ],
  'Tokyo': [
    { id: 'FL006', airline: 'Airline A', price: 1200, duration: '14h 30m', stops: 0 },
    { id: 'FL007', airline: 'Airline B', price: 1100, duration: '16h 00m', stops: 1 }
  ]
};

function getAgentCard() {
  return createAgentCard({
    name: 'flight-agent',
    version: '1.0.0',
    organization: 'Travel Services Inc',
    description: 'Provides flight search and booking services',
    capabilities: [
      createTaskCapability({
        name: 'search_flights',
        description: 'Search for available flights',
        input_schema: {
          type: 'object',
          properties: {
            destination: { type: 'string' },
            start_date: { type: 'string' },
            end_date: { type: 'string' },
            max_price: { type: 'number' }
          },
          required: ['destination']
        },
        output_schema: {
          type: 'object',
          properties: {
            flights: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  airline: { type: 'string' },
                  price: { type: 'number' },
                  duration: { type: 'string' },
                  stops: { type: 'number' }
                }
              }
            }
          }
        }
      })
    ],
    endpoints: {
      rpc: 'http://localhost:3005/rpc'
    },
    metadata: {}
  });
}

async function searchFlights(task) {
  const { destination, max_price } = task.input;
  
  let flights = FLIGHTS[destination] || [];
  
  // Filter by max price if provided
  if (max_price) {
    flights = flights.filter(f => f.price <= max_price);
  }
  
  // Sort by price
  flights.sort((a, b) => a.price - b.price);
  
  return { flights };
}

// Serve Agent Card
app.get('/agent-card', (req, res) => {
  res.json(getAgentCard());
});

app.get('/.well-known/agent-card', (req, res) => {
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
      executeTaskAsync(task.id);

      res.json(A2AServer.createJSONRPCResponse({ task }, id));
    } else if (method === 'a2a.task.get') {
      const taskId = params.task_id;
      if (!taskId || !tasks[taskId]) {
        return res.json(A2AServer.createJSONRPCError(-32602, 'Task not found', null, id));
      }
      res.json(A2AServer.createJSONRPCResponse(tasks[taskId], id));
    } else {
      res.json(A2AServer.createJSONRPCError(-32601, `Method not found: ${method}`, null, id));
    }
  } catch (error) {
    res.json(A2AServer.createJSONRPCError(-32603, `Internal error: ${error.message}`, null, id));
  }
});

async function executeTaskAsync(taskId) {
  const task = tasks[taskId];
  task.status = TaskStatus.RUNNING;
  task.updated_at = new Date().toISOString();

  try {
    await new Promise(resolve => setTimeout(resolve, 800)); // Simulate search time

    const output = await searchFlights(task);

    task.status = TaskStatus.COMPLETED;
    task.output = output;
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

const PORT = 3005;
app.listen(PORT, () => {
  console.log(`✈️  Flight Agent running on http://localhost:${PORT}`);
  console.log(`   Agent Card: http://localhost:${PORT}/agent-card`);
});
