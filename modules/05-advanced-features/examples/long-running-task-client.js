/**
 * Example: Long-Running Task Client with SSE Streaming
 * 
 * This client demonstrates:
 * - Creating long-running tasks
 * - Streaming progress updates via SSE
 * - Task cancellation
 */

import { A2AClient } from '../../../common/transport.js';
import { discoverAgent } from '../../../common/auth.js';
import { createTaskRequest } from '../../../common/a2a-types.js';

async function processItemsWithProgress(client, items) {
  const taskRequest = createTaskRequest({
    capability: 'process_items',
    input: { items: items }
  });

  console.log(`Creating task to process ${items.length} items...`);
  const response = await client.createTask(taskRequest);
  const taskId = response.task.id;
  const streamUrl = response.stream_url;

  console.log(`Task created: ${taskId}`);
  console.log(`Stream URL: ${streamUrl}`);
  console.log('\nStreaming progress updates...\n');

  // Stream updates
  try {
    for await (const update of client.streamTaskUpdates(taskId)) {
      const progress = update.progress ? Math.round(update.progress * 100) : 0;
      console.log(`[${update.status.toUpperCase()}] ${progress}% - ${update.message || ''}`);

      if (update.status === 'completed') {
        console.log('\n✓ Task completed!');
        console.log(`Results: ${update.output?.results?.length || 0} items processed`);
        return update.output;
      } else if (update.status === 'failed') {
        console.log('\n✗ Task failed:', update.error?.message || 'Unknown error');
        return null;
      } else if (update.status === 'cancelled') {
        console.log('\n⚠ Task cancelled');
        return null;
      }
    }
  } catch (error) {
    console.error('Streaming error:', error.message);
  }

  return null;
}

async function main() {
  const agentUrl = 'http://localhost:3003';

  console.log(`Discovering agent at ${agentUrl}...`);
  try {
    const agentCard = await discoverAgent(agentUrl);
    console.log(`✓ Discovered: ${agentCard.name}\n`);
  } catch (error) {
    console.error(`✗ Failed to discover agent: ${error.message}`);
    return;
  }

  const client = new A2AClient(agentUrl);

  try {
    const items = ['item1', 'item2', 'item3', 'item4', 'item5'];
    await processItemsWithProgress(client, items);
  } catch (error) {
    console.error(`Error: ${error.message}`);
  }
}

main().catch(console.error);
