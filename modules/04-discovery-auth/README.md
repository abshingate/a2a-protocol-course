# Module 4: Discovery and Authentication

## Learning Objectives

By the end of this module, you will:
- Implement agent discovery via Agent Cards
- Set up authentication with API keys
- Implement Bearer token authentication
- Understand OAuth2 flow (conceptual)
- Verify TLS certificates
- Implement authorization checks

## Agent Discovery

Discovery is the process of finding and learning about other agents.

### Discovery Methods

1. **Well-Known URLs**: Standard locations for Agent Cards
   - `/.well-known/agent-card`
   - `/agent-card`

2. **Agent Registry**: Centralized registry of agents (advanced)

3. **Direct URL**: Known agent URL

### Discovery Flow

```
Client                    Server
  │                         │
  │── GET /agent-card ──────▶│
  │                         │
  │◀── Agent Card JSON ──────│
  │                         │
```

## Authentication

A2A supports multiple authentication schemes:

### 1. API Key

Simple authentication using an API key in headers or query parameters.

```javascript
headers = {
    "X-API-Key": "your-api-key-here"
}
```

### 2. Bearer Token

JWT or OAuth2 bearer tokens.

```javascript
headers = {
    "Authorization": "Bearer <token>"
}
```

### 3. OAuth2

Full OAuth2 flow (more complex, for production).

## Security Best Practices

1. **Always use HTTPS** in production
2. **Verify TLS certificates** - don't disable certificate verification
3. **Store secrets securely** - use environment variables or secret managers
4. **Rotate keys regularly**
5. **Use least privilege** - only grant necessary permissions

## Implementation

### Server-Side Authentication

```javascript
import { createAuthMiddleware } from '../../common/auth.js';

// Use Express middleware
app.use('/rpc', createAuthMiddleware(agentCard.security_schemes, 'bearer'));

// Or manual verification
function verifyAuth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!isValidToken(token)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.auth = { user_id: '...' };
  next();
}
```

### Client-Side Authentication

```javascript
const client = new A2AClient(
  'https://agent.example.com',
  'your-api-key'  // API key for authentication
);
```

## Code Examples

Ready-to-run examples in `examples/`:
- `secure-weather-agent-server.js` - Server with API key and Bearer token auth
- `secure-weather-agent-client.js` - Client demonstrating both auth methods
- `generate-token.js` - Utility to generate JWT tokens

### Running the Examples

```bash
# Terminal 1: Start the secure server
cd modules/04-discovery-auth/examples
node secure-weather-agent-server.js

# Terminal 2: Run the client
node secure-weather-agent-client.js

# Terminal 3: Generate a bearer token (optional)
node generate-token.js
```

The server runs on port 3002 and requires authentication.

## Exercises

### Exercise 4.1: Implement Discovery
Create a function that:
- Tries multiple well-known URLs
- Handles errors gracefully
- Returns Agent Card or raises exception

### Exercise 4.2: Add API Key Auth
Modify the weather agent to:
- Require API key authentication
- Validate API keys
- Return 401 for invalid keys

### Exercise 4.3: Bearer Token Auth
Implement bearer token authentication:
- Generate JWT tokens
- Verify tokens on server
- Use tokens in client requests

## Next Steps

Proceed to Module 5 to learn about advanced features like streaming and long-running tasks!
