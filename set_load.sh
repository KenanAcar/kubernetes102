#!/bin/bash

BASE_URL="http://localhost"

if [ -z "$1" ]; then
    echo "Usage: $0 <user_count>"
    echo "Example: $0 50  (Sets active users to 50)"
    echo "Example: $0 -1  (Resets to auto mode)"
    exit 1
fi

COUNT=$1

echo "Setting load to $COUNT active users..."
curl -s "$BASE_URL/set-load/$COUNT"
echo ""
echo "Done."
