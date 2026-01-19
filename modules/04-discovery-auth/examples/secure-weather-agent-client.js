/**
 * Example: Secure Weather Agent Client
 * 
 * This client demonstrates:
 * - Agent discovery
 * - API key authentication
 * - Bearer token authentication
 */

import { A2AClient } from '../../../common/transport.js';
import { discoverAgent } from '../../../common/auth.js';
import { createTaskRequest } from '../../../common/a2a-types.js';

async function getWeatherWithApiKey(client, location, units = 'celsius') {
  const taskRequest = createTaskRequest({
    capability: 'get_weather',
    input: {
      location: location,
      units: units
    }
  });

  const response = await client.createTask(taskRequest);
  const taskId = response.task.id;
  console.log(`Created task: ${taskId}`);

  // Poll for completion
  const maxAttempts = 10;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    await new Promise(resolve => setTimeout(resolve, 500));
    const task = await client.getTask(taskId);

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
    }
  }

  console.log('Task timed out');
  return null;
}

async function main() {
  const agentUrl = 'http://localhost:3002';

  console.log(`Discovering agent at ${agentUrl}...`);
  try {
    const agentCard = await discoverAgent(agentUrl);
    console.log(`✓ Discovered agent: ${agentCard.name} v${agentCard.version}`);
    console.log(`  Description: ${agentCard.description}`);
    console.log(`  Security schemes: ${Object.keys(agentCard.security_schemes || {}).join(', ')}`);
  } catch (error) {
    console.error(`✗ Failed to discover agent: ${error.message}`);
    return;
  }

  console.log('\n=== Testing with API Key ===');
  // Create client with API key
  const apiKeyClient = new A2AClient(agentUrl, 'api-key-12345');
  
  try {
    await getWeatherWithApiKey(apiKeyClient, 'San Francisco');
  } catch (error) {
    console.error(`Error: ${error.message}`);
  } finally {
    // Note: A2AClient doesn't have a close method in current implementation
  }

  console.log('\n=== Testing with Bearer Token ===');
  // For bearer token, you would need to generate a token first
  // This is a placeholder - in production, get token from auth server
  console.log('Note: Bearer token authentication requires a valid JWT token');
  console.log('Generate a token using: node generate-token.js');
}

main().catch(console.error);
