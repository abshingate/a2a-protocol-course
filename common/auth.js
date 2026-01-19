/**
 * Authentication and authorization utilities for A2A protocol (Node.js)
 */

import axios from 'axios';
import jwt from 'jsonwebtoken';

export class AuthError extends Error {
  constructor(message) {
    super(message);
    this.name = 'AuthError';
  }
}

/**
 * Discover an agent by fetching its Agent Card
 */
export async function discoverAgent(agentUrl) {
  const wellKnownUrls = [
    `${agentUrl.replace(/\/$/, '')}/.well-known/agent-card`,
    `${agentUrl.replace(/\/$/, '')}/agent-card`
  ];

  for (const url of wellKnownUrls) {
    try {
      const response = await axios.get(url, { timeout: 5000 });
      if (response.status === 200) {
        return response.data;
      }
    } catch (error) {
      // Try next URL
      continue;
    }
  }

  throw new AuthError(`Could not discover agent at ${agentUrl}`);
}

/**
 * Verify API key
 */
export function verifyApiKey(providedKey, validKeys) {
  if (Array.isArray(validKeys)) {
    return validKeys.includes(providedKey);
  }
  return providedKey === validKeys;
}

/**
 * Verify bearer token
 */
export function verifyBearerToken(token, secretKey, algorithm = 'HS256') {
  try {
    const payload = jwt.verify(token, secretKey, { algorithms: [algorithm] });
    return payload;
  } catch (error) {
    throw new AuthError('Invalid token');
  }
}

/**
 * Extract token from Authorization header
 */
export function extractBearerToken(authHeader) {
  if (!authHeader) {
    return null;
  }
  
  const parts = authHeader.split(' ');
  if (parts.length === 2 && parts[0] === 'Bearer') {
    return parts[1];
  }
  
  return null;
}

/**
 * Middleware factory for Express authentication
 */
export function createAuthMiddleware(securitySchemes, schemeName) {
  return async (req, res, next) => {
    try {
      const scheme = securitySchemes[schemeName];
      if (!scheme) {
        return res.status(401).json({ error: `Security scheme '${schemeName}' not found` });
      }

      if (scheme.type === 'api_key') {
        const apiKey = req.headers[scheme.name?.toLowerCase()] || req.query[scheme.name];
        // In production, verify against stored keys
        if (!apiKey) {
          return res.status(401).json({ error: 'API key required' });
        }
        // Add verification logic here
        req.auth = { type: 'api_key' };
      } else if (scheme.type === 'bearer') {
        const authHeader = req.headers.authorization;
        const token = extractBearerToken(authHeader);
        if (!token) {
          return res.status(401).json({ error: 'Bearer token required' });
        }
        // In production, verify token
        const secret = process.env.SECRET_KEY || 'your-secret-key';
        try {
          const payload = verifyBearerToken(token, secret);
          req.auth = payload;
        } catch (error) {
          return res.status(401).json({ error: 'Invalid token' });
        }
      }

      next();
    } catch (error) {
      res.status(401).json({ error: 'Authentication failed' });
    }
  };
}
