# Module 7: Advanced Security and Trust

## Learning Objectives

By the end of this module, you will:
- Implement cryptographic identity verification
- Understand reputation systems
- Implement opaque execution
- Handle privacy and data protection
- Understand trust models

## Cryptographic Identity

Agents can have cryptographic identities for verification:

### Digital Signatures

```javascript
import crypto from 'crypto';

// Agent signs its Agent Card
const privateKey = crypto.createPrivateKey(privateKeyPem);
const sign = crypto.createSign('SHA256');
sign.update(JSON.stringify(agentCard));
const signature = sign.sign(privateKey, 'base64');

// Client verifies signature
const publicKey = crypto.createPublicKey(publicKeyPem);
const verify = crypto.createVerify('SHA256');
verify.update(JSON.stringify(agentCard));
const isValid = verify.verify(publicKey, signature, 'base64');
```

### Certificate-Based Identity

Agents can use X.509 certificates for identity:

```javascript
import tls from 'tls';

// Agent presents certificate
const certificate = fs.readFileSync('cert.pem');

// Client verifies certificate chain
const options = {
  host: 'agent.example.com',
  port: 443,
  rejectUnauthorized: true  // Verify certificate
};
```

## Reputation Systems

Track agent performance and reliability:

### Reputation Metrics

- **Success rate**: Percentage of successful tasks
- **Response time**: Average response time
- **Uptime**: Availability percentage
- **User ratings**: Feedback from clients

### Reputation Storage

```javascript
const reputation = {
    agent_id: 'weather-agent',
    success_rate: 0.95,
    avg_response_time: 1.2,
    uptime: 0.99,
    total_tasks: 1000,
    rating: 4.5
};
```

## Opaque Execution

Agents can execute tasks without exposing internal logic:

### Benefits

- **Privacy**: Internal algorithms stay private
- **Security**: Reduces attack surface
- **IP Protection**: Protects proprietary logic

### Implementation

```javascript
// Client only sees inputs and outputs
const task = await client.createTask({
  capability: 'analyze_data',
  input: { data: '...' }  // Input only
});

// Server processes internally (opaque)
const result = await processOpaque(task.input);

// Client receives output only
const output = task.output;  // Output only, no internal details
```

## Privacy and Data Protection

### Data Minimization

Only collect necessary data:

```javascript
// Good: Only collect what's needed
const input = { location: 'San Francisco' };  // Minimal data

// Bad: Collecting too much
const input = {
    location: 'San Francisco',
    user_id: '...',
    ip_address: '...',
    browser: '...'  // Not needed for weather
};
```

### Data Encryption

Encrypt sensitive data:

```javascript
import crypto from 'crypto';

const algorithm = 'aes-256-gcm';
const key = crypto.randomBytes(32);
const iv = crypto.randomBytes(16);

// Encrypt
const cipher = crypto.createCipheriv(algorithm, key, iv);
let encrypted = cipher.update(sensitiveData, 'utf8', 'hex');
encrypted += cipher.final('hex');

// Decrypt
const decipher = crypto.createDecipheriv(algorithm, key, iv);
let decrypted = decipher.update(encrypted, 'hex', 'utf8');
decrypted += decipher.final('utf8');
```

### Data Retention

Implement data retention policies:

```javascript
// Delete old tasks
async function cleanupOldTasks() {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 30);
  await deleteTasksBefore(cutoff);
}
```

## Trust Models

### Direct Trust

Client trusts server directly (API key, certificate).

### Reputation-Based Trust

Client trusts based on reputation score.

### Third-Party Attestation

Trusted third party verifies agent capabilities.

### Decentralized Trust

Blockchain or distributed ledger for trust.

## Code Examples

Use Node.js crypto module and utilities:
- `crypto.createSign()` / `crypto.createVerify()` - Digital signatures
- `crypto.createCipheriv()` / `crypto.createDecipheriv()` - Data encryption
- Reputation tracking with JavaScript objects
- Opaque execution patterns

## Exercises

### Exercise 7.1: Digital Signatures
Implement:
- Agent signs Agent Card
- Client verifies signature
- Handle signature failures

### Exercise 7.2: Reputation Tracker
Build a system that:
- Tracks task success/failure
- Calculates reputation scores
- Exposes reputation via Agent Card metadata

### Exercise 7.3: Data Encryption
Add encryption for:
- Sensitive task inputs
- Artifact storage
- Message content

## Next Steps

Proceed to Module 8 for the end-to-end project!
