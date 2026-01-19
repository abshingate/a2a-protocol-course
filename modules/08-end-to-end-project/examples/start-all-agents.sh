#!/bin/bash

# Script to start all agents for the trip planner demo
# This makes it easy to run the complete end-to-end example

echo "🚀 Starting all agents for Trip Planner Demo..."
echo ""

# Start Weather Agent (from Module 3)
echo "Starting Weather Agent (port 3001)..."
cd ../../03-simple-agents/examples
node weather-agent-server.js &
WEATHER_PID=$!
sleep 1

# Start Flight Agent
echo "Starting Flight Agent (port 3005)..."
cd ../../../08-end-to-end-project/examples
node flight-agent.js &
FLIGHT_PID=$!
sleep 1

# Start Hotel Agent
echo "Starting Hotel Agent (port 3006)..."
node hotel-agent.js &
HOTEL_PID=$!
sleep 1

# Start Currency Agent
echo "Starting Currency Agent (port 3007)..."
node currency-agent.js &
CURRENCY_PID=$!
sleep 2

echo ""
echo "✅ All agents started!"
echo ""
echo "Agent URLs:"
echo "  Weather:  http://localhost:3001"
echo "  Flight:   http://localhost:3005"
echo "  Hotel:    http://localhost:3006"
echo "  Currency: http://localhost:3007"
echo ""
echo "Now run the orchestrator:"
echo "  node trip-planner-orchestrator.js"
echo ""
echo "Press Ctrl+C to stop all agents"

# Wait for interrupt
trap "echo ''; echo 'Stopping all agents...'; kill $WEATHER_PID $FLIGHT_PID $HOTEL_PID $CURRENCY_PID 2>/dev/null; exit" INT
wait
