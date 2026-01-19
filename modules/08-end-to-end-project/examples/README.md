# Trip Planner - Complete Implementation

This directory contains a **complete, working implementation** of a multi-agent trip planning system.

## Architecture

```
┌─────────────────────┐
│ Trip Planner        │  ← Client Agent (Orchestrator)
│ Orchestrator        │
└──────────┬──────────┘
           │
           ├──▶ Weather Agent   (port 3001) - Server Agent
           ├──▶ Flight Agent    (port 3005) - Server Agent
           ├──▶ Hotel Agent     (port 3006) - Server Agent
           └──▶ Currency Agent  (port 3007) - Server Agent
```

## Files

### Server Agents (Service Providers)

1. **`flight-agent.js`** - Provides flight search capabilities
   - Port: 3005
   - Capability: `search_flights`
   - Returns: Available flights with prices, durations, stops

2. **`hotel-agent.js`** - Provides hotel search capabilities
   - Port: 3006
   - Capability: `search_hotels`
   - Returns: Available hotels with prices, ratings, locations

3. **`currency-agent.js`** - Provides currency exchange rates
   - Port: 3007
   - Capability: `get_rates`
   - Returns: Exchange rates for different currencies

### Client Agent (Service Consumer)

4. **`trip-planner-orchestrator.js`** - Coordinates all agents
   - Discovers all Server Agents
   - Creates parallel tasks
   - Aggregates results
   - Generates complete trip plan

### Utilities

5. **`start-all-agents.sh`** - Script to start all agents at once

## Running the Complete System

### Option 1: Manual Start (Recommended for Learning)

**Terminal 1 - Weather Agent:**
```bash
cd ../../03-simple-agents/examples
node weather-agent-server.js
```

**Terminal 2 - Flight Agent:**
```bash
cd modules/08-end-to-end-project/examples
node flight-agent.js
```

**Terminal 3 - Hotel Agent:**
```bash
cd modules/08-end-to-end-project/examples
node hotel-agent.js
```

**Terminal 4 - Currency Agent:**
```bash
cd modules/08-end-to-end-project/examples
node currency-agent.js
```

**Terminal 5 - Orchestrator:**
```bash
cd modules/08-end-to-end-project/examples
node trip-planner-orchestrator.js
```

### Option 2: Automated Start (Quick Demo)

```bash
cd modules/08-end-to-end-project/examples
./start-all-agents.sh
```

Then in another terminal:
```bash
cd modules/08-end-to-end-project/examples
node trip-planner-orchestrator.js
```

## What You'll See

The orchestrator will:
1. Discover all agents
2. Create tasks in parallel
3. Wait for all tasks to complete
4. Display a complete trip plan with:
   - Weather forecast
   - Currency exchange rates
   - Best flight options
   - Best hotel options
   - Total cost calculation

## Example Output

```
🔍 Discovering agents...

✓ weather: weather-agent v1.0.0
  Provides weather information for locations
✓ flight: flight-agent v1.0.0
  Provides flight search and booking services
✓ hotel: hotel-agent v1.0.0
  Provides hotel search and booking services
✓ currency: currency-agent v1.0.0
  Provides currency exchange rate information

📋 Planning trip to London...
   Dates: 2024-06-01 to 2024-06-04
   Budget: $2000

🚀 Creating tasks in parallel...

✓ Weather: Success
✓ Currency: Success
✓ Flights: Success
✓ Hotels: Success

============================================================
📅 TRIP PLAN
============================================================
Destination: London
Dates: 2024-06-01 to 2024-06-04
Budget: $2000
Total Cost: $1190.00
Remaining: $810.00

🌤️  WEATHER
   Temperature: 15°C
   Condition: rainy
   Humidity: 85%

💱 CURRENCY
   Exchange Rate: 1 USD = 0.79 GBP

✈️  FLIGHTS
   Airline: Airline B
   Price: $580
   Duration: 10h 15m
   Stops: 1

🏨 HOTELS
   Name: Grand London Hotel
   Price per night: $150
   Rating: 4.5/5.0
   Location: Central
============================================================
```

## Key Concepts Demonstrated

1. **Multi-Agent Discovery** - Finding and connecting to multiple agents
2. **Parallel Execution** - Running multiple tasks simultaneously
3. **Result Aggregation** - Combining results from different agents
4. **Error Handling** - Graceful handling of agent failures
5. **Service Composition** - Building complex services from simple ones

## Extending the System

You can extend this by:
- Adding more agents (restaurant, activity, etc.)
- Adding authentication to agents
- Adding streaming for long-running tasks
- Adding multi-modal content (images, files)
- Adding advanced security features

## Port Reference

| Agent | Port | Purpose |
|-------|------|---------|
| Weather | 3001 | Weather information |
| Flight | 3005 | Flight search |
| Hotel | 3006 | Hotel search |
| Currency | 3007 | Exchange rates |

## Troubleshooting

**Agents not discovered?**
- Make sure all agents are running
- Check that ports are not in use
- Verify agent URLs in orchestrator

**Tasks timing out?**
- Increase `maxWait` in `waitForCompletion()`
- Check agent logs for errors
- Verify agent capabilities match requests

**Port conflicts?**
- Change ports in agent files
- Update orchestrator with new URLs
