#!/bin/bash

# Colors for output
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${RED}Deleting dynamic deployment...${NC}"
kubectl delete -f k8s/deployment_dyn.yaml

echo -e "${RED}Deletion complete.${NC}"
