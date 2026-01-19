# Module 3: Simple Agent Implementation

## Learning Objectives

By the end of this module, you will:
- Build a basic **Server Agent** (provides services) that exposes tasks
- Build a basic **Client Agent** (requests services) that discovers and calls tasks
- Understand JSON-RPC communication
- Implement simple request/response flow

> **Note**: See `TERMINOLOGY.md` in the root directory for clarification on Agent vs Server vs Client terminology.

## Architecture

```
┌──────────────┐                    ┌──────────────┐
│ Client Agent │                    │ Server Agent │
│              │                    │              │
│ 1. Discover  │───────────────────▶│ Agent Card   │
│              │                    │              │
│ 2. Create    │───────────────────▶│ JSON-RPC     │
│    Task      │                    │ /rpc         │
│              │                    │              │
│ 3. Get Task  │───────────────────▶│ Task Store   │
│    Status    │                    │              │
└──────────────┘                    └──────────────┘
```

## Server Agent (Provider Agent)

A **Server Agent** is an agent that **provides services** to other agents. It:
- Runs as an HTTP server (e.g., using Express.js)
- Serves an Agent Card at `/.well-known/agent-card` or `/agent-card`
- Exposes a JSON-RPC endpoint at `/rpc`
- Handles task creation and execution
- Returns task status

**Think of it as**: A service provider (like a restaurant that serves food)

### Key Components

1. **Agent Card Endpoint**: Returns the agent's capabilities
2. **JSON-RPC Handler**: Processes `a2a.task.create` and `a2a.task.get` methods
3. **Task Executor**: Executes tasks and updates status

## Client Agent (Consumer Agent)

A **Client Agent** is an agent that **requests services** from other agents. It:
- Uses an HTTP client to make requests
- Discovers Server Agents via Agent Cards
- Authenticates if required
- Creates tasks via JSON-RPC
- Polls for task status

**Think of it as**: A service consumer (like a customer ordering food)

### Key Components

1. **Discovery**: Fetches Agent Card
2. **HTTP Client**: Makes JSON-RPC requests
3. **Task Manager**: Tracks task lifecycle

## Implementation Steps

### Step 1: Create Server Agent (Service Provider)

See `examples/weather-agent-server.js` for a complete example.

This is a **Server Agent** because it:
- **Provides** weather information service
- Runs as an **HTTP server** (Express.js)
- Waits for requests from other agents

Key parts:
- Express HTTP server
- Agent Card endpoint
- JSON-RPC endpoint
- Task execution logic

### Step 2: Create Client Agent (Service Consumer)

See `examples/weather-agent-client.js` for a complete example.

This is a **Client Agent** because it:
- **Requests** weather information
- Uses an **HTTP client** (axios) to make requests
- Initiates communication with Server Agents

Key parts:
- Agent discovery
- HTTP client for JSON-RPC requests
- Task creation and polling

### Step 3: Test Communication

Run both agents and test the communication flow.

## Code Examples

- `examples/weather-agent-server.js` - Complete server implementation
- `examples/weather-agent-client.js` - Complete client implementation
- `examples/simple-echo-agent.js` - Minimal echo agent example

## Exercises

### Exercise 3.1: Build an Echo Agent
Create a simple server agent that:
- Accepts a text message
- Returns the same message
- No authentication required

### Exercise 3.2: Build a Calculator Agent
Create a server agent that:
- Accepts two numbers and an operation (add, subtract, multiply, divide)
- Returns the result
- Handles division by zero errors

### Exercise 3.3: Build a Client for Calculator
Create a client that:
- Discovers the calculator agent
- Sends calculation requests
- Displays results

## Running the Examples

```bash
# Terminal 1: Start server
cd modules/03-simple-agents/examples
node weather-agent-server.js

# Terminal 2: Run client
node weather-agent-client.js
```

## Next Steps

Once you have basic agents working, proceed to Module 4 to add discovery and authentication!
