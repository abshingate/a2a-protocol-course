# Terminology Example

## Simple Analogy

Think of A2A agents like a restaurant system:

### Server Agent = Restaurant
- **Provides** food/service
- **Waits** for customers to come
- **Has** a menu (Agent Card) describing what it offers
- **Runs** in a building (HTTP server)

### Client Agent = Customer
- **Requests** food/service
- **Goes** to restaurants
- **Reads** menus (Agent Cards) to see what's available
- **Uses** a phone/car (HTTP client) to contact restaurants

## In Code

### Server Agent Example
```javascript
// weather-agent-server.js
// This is a SERVER AGENT because it PROVIDES weather service

const app = express();  // HTTP Server
app.get('/agent-card', ...);  // Shows what services it provides
app.post('/rpc', ...);  // Handles requests for weather
```

### Client Agent Example
```javascript
// weather-agent-client.js
// This is a CLIENT AGENT because it REQUESTS weather service

const client = new A2AClient(url);  // HTTP Client
await client.createTask(...);  // Requests weather information
```

## Both Roles

An agent can be **both** a Server Agent and Client Agent:

```javascript
// trip-planner-agent.js
// This agent is BOTH:

// 1. CLIENT AGENT - requests services from other agents
const weather = await weatherClient.createTask(...);
const flights = await flightClient.createTask(...);

// 2. SERVER AGENT - provides trip planning service
app.post('/rpc', (req, res) => {
  // Provides trip planning service to other agents
});
```

## Key Points

1. **Agent** = A2A protocol participant (conceptual)
2. **Server Agent** = Provides services (runs HTTP server)
3. **Client Agent** = Requests services (uses HTTP client)
4. An agent can be both!
