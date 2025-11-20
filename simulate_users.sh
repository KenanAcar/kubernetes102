#!/bin/bash

# Default values
USERS=10
URL="http://localhost"
DURATION=30

# Function to display usage
usage() {
    echo "Usage: $0 [-n users] [-u url] [-d duration]"
    echo "  -n  Number of concurrent users (default: 10)"
    echo "  -u  Target URL (default: http://localhost)"
    echo "  -d  Duration in seconds (default: 30)"
    exit 1
}

# Parse arguments
while getopts "n:u:d:h" opt; do
    case $opt in
        n) USERS=$OPTARG ;;
        u) URL=$OPTARG ;;
        d) DURATION=$OPTARG ;;
        h) usage ;;
        *) usage ;;
    esac
done

echo "Simulating $USERS users hitting $URL for $DURATION seconds..."

# Function to simulate a single user
simulate_user() {
    local end_time=$((SECONDS + DURATION))
    local requests=0
    while [ $SECONDS -lt $end_time ]; do
        curl -s -o /dev/null "$URL"
        requests=$((requests + 1))
        sleep 1 # Simulate some think time
    done
    echo "User finished. Total requests: $requests"
}

# Spawn concurrent users
pids=""
for ((i=1; i<=USERS; i++)); do
    simulate_user &
    pids="$pids $!"
done

# Wait for all background processes to finish
for pid in $pids; do
    wait $pid
done

echo "Simulation complete."
