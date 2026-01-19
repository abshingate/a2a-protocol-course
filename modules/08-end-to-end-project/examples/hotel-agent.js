/**
 * Hotel Agent - Server Agent
 * 
 * Provides hotel search and booking capabilities
 */

import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { createAgentCard, createTaskCapability, createTask, TaskStatus } from '../../../common/a2a-types.js';
import { A2AServer } from '../../../common/transport.js';

const app = express();
app.use(express.json());

const tasks = {};

// Mock hotel data
const HOTELS = {
  'London': [
    { id: 'HT001', name: 'Grand London Hotel', price_per_night: 150, rating: 4.5, location: 'Central' },
    { id: 'HT002', name: 'Riverside Inn', price_per_night: 120, rating: 4.2, location: 'Riverside' },
    { id: 'HT003', name: 'Budget Stay', price_per_night: 80, rating: 3.8, location: 'Outskirts' }
  ],
  'Paris': [
    { id: 'HT004', name: 'Champs Elysees Hotel', price_per_night: 180, rating: 4.7, location: 'Central' },
    { id: 'HT005', name: 'Seine View Hotel', price_per_night: 140, rating: 4.3, location: 'Riverside' }
  ],
  'Tokyo': [
    { id: 'HT006', name: 'Sakura Hotel', price_per_night: 200, rating: 4.6, location: 'Shibuya' },
    { id: 'HT007', name: 'Traditional Ryokan', price_per_night: 250, rating: 4.8, location: 'Traditional' }
  ]
};

function getAgentCard() {
  return createAgentCard({
    name: 'hotel-agent',
    version: '1.0.0',
    organization: 'Travel Services Inc',
    description: 'Provides hotel search and booking services',
    capabilities: [
      createTaskCapability({
        name: 'search_hotels',
        description: 'Search for available hotels',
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
            hotels: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  name: { type: 'string' },
                  price_per_night: { type: 'number' },
                  rating: { type: 'number' },
                  location: { type: 'string' }
                }
              }
            }
          }
        }
      })
    ],
    endpoints: {
      rpc: 'http://localhost:3006/rpc'
    },
    metadata: {}
  });
}

async function searchHotels(task) {
  const { destination, max_price } = task.input;
  
  let hotels = HOTELS[destination] || [];
  
  // Filter by max price if provided
  if (max_price) {
    hotels = hotels.filter(h => h.price_per_night <= max_price);
  }
  
  // Sort by rating (highest first)
  hotels.sort((a, b) => b.rating - a.rating);
  
  return { hotels };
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
    await new Promise(resolve => setTimeout(resolve, 600)); // Simulate search time

    const output = await searchHotels(task);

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

const PORT = 3006;
app.listen(PORT, () => {
  console.log(`🏨 Hotel Agent running on http://localhost:${PORT}`);
  console.log(`   Agent Card: http://localhost:${PORT}/agent-card`);
});
