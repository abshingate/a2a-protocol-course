/**
 * Currency Agent - Server Agent
 * 
 * Provides currency exchange rate information
 */

import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { createAgentCard, createTaskCapability, createTask, TaskStatus } from '../../../common/a2a-types.js';
import { A2AServer } from '../../../common/transport.js';

const app = express();
app.use(express.json());

const tasks = {};

// Mock exchange rates (base: USD)
const EXCHANGE_RATES = {
  'USD': 1.0,
  'GBP': 0.79,
  'EUR': 0.92,
  'JPY': 150.0,
  'CAD': 1.35,
  'AUD': 1.52
};

function getAgentCard() {
  return createAgentCard({
    name: 'currency-agent',
    version: '1.0.0',
    organization: 'Financial Services Inc',
    description: 'Provides currency exchange rate information',
    capabilities: [
      createTaskCapability({
        name: 'get_rates',
        description: 'Get currency exchange rates',
        input_schema: {
          type: 'object',
          properties: {
            currency: {
              type: 'string',
              description: 'Target currency code (e.g., GBP, EUR, JPY)'
            },
            base_currency: {
              type: 'string',
              default: 'USD',
              description: 'Base currency (default: USD)'
            }
          },
          required: ['currency']
        },
        output_schema: {
          type: 'object',
          properties: {
            currency: { type: 'string' },
            base_currency: { type: 'string' },
            rate: { type: 'number' },
            last_updated: { type: 'string' }
          }
        }
      })
    ],
    endpoints: {
      rpc: 'http://localhost:3007/rpc'
    },
    metadata: {}
  });
}

async function getExchangeRate(task) {
  const { currency, base_currency = 'USD' } = task.input;
  
  const baseRate = EXCHANGE_RATES[base_currency] || 1.0;
  const targetRate = EXCHANGE_RATES[currency] || 1.0;
  
  // Calculate rate from base to target
  const rate = targetRate / baseRate;
  
  return {
    currency: currency,
    base_currency: base_currency,
    rate: rate,
    last_updated: new Date().toISOString()
  };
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
    await new Promise(resolve => setTimeout(resolve, 300)); // Simulate API call

    const output = await getExchangeRate(task);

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

const PORT = 3007;
app.listen(PORT, () => {
  console.log(`💱 Currency Agent running on http://localhost:${PORT}`);
  console.log(`   Agent Card: http://localhost:${PORT}/agent-card`);
});
