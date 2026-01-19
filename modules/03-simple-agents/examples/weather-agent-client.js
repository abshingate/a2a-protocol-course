/**
 * Example: Weather Agent Client (Node.js)
 * 
 * This client discovers and communicates with the weather agent server.
 * It demonstrates:
 * - Agent discovery
 * - Task creation
 * - Polling for task status
 */

import { A2AClient } from '../../../common/transport.js';
import { discoverAgent } from '../../../common/auth.js';
import { createTaskRequest } from '../../../common/a2a-types.js';

async function getWeather(client, location, units = 'celsius') {
  // Create task request
  const taskRequest = createTaskRequest({
    capability: 'get_weather',
    input: {
      location: location,
      units: units
    }
  });

  // Create task
  const response = await client.createTask(taskRequest);
  const taskId = response.task.id;
  console.log(`Created task: ${taskId}`);

  // Poll for completion
  const maxAttempts = 10;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    await new Promise(resolve => setTimeout(resolve, 500));
    const task = await client.getTask(taskId);

    console.log(`Task status: ${task.status}`);

    if (task.status === 'completed') {
      console.log(`Weather in ${location}:`);
      console.log(`  Temperature: ${task.output.temperature}° ${units}`);
      console.log(`  Condition: ${task.output.condition}`);
      console.log(`  Humidity: ${task.output.humidity}%`);
      return task.output;
    } else if (task.status === 'failed') {
      const error = task.error || {};
      console.log(`Task failed: ${error.message || 'Unknown error'}`);
      return null;
    } else if (task.status === 'pending' || task.status === 'running') {
      continue;
    }
  }

  console.log('Task timed out');
  return null;
}

async function main() {
  const agentUrl = 'http://localhost:3001';

  console.log(`Discovering agent at ${agentUrl}...`);
  try {
    const agentCard = await discoverAgent(agentUrl);
    console.log(`Discovered agent: ${agentCard.name} v${agentCard.version}`);
    console.log(`Description: ${agentCard.description}`);
    console.log(`Capabilities: ${agentCard.capabilities.map(c => c.name).join(', ')}`);
  } catch (error) {
    console.error(`Failed to discover agent: ${error.message}`);
    return;
  }

  // Create client
  const client = new A2AClient(agentUrl);

  try {
    // Get weather for multiple locations
    const locations = ['San Francisco', 'New York', 'London'];

    for (const location of locations) {
      console.log(`\n${'='.repeat(50)}`);
      await getWeather(client, location);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  } catch (error) {
    console.error(`Error: ${error.message}`);
  }
}

main().catch(console.error);
