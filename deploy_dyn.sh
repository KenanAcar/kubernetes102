#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
NC='\033[0m' # No Color

echo -e "${GREEN}Starting deployment process...${NC}"

# 1. Build Docker Image
echo -e "${GREEN}Building Docker image...${NC}"
docker build -t daily-quotes:latest .

# 2. Load into Cluster (Optional - checks for Kind/Minikube)
if command -v kind &> /dev/null; then
    echo -e "${GREEN}Kind detected. Loading image into Kind cluster...${NC}"
    kind load docker-image daily-quotes:latest
elif command -v minikube &> /dev/null; then
    echo -e "${GREEN}Minikube detected. Loading image into Minikube cluster...${NC}"
    minikube image load daily-quotes:latest
else
    echo "Neither Kind nor Minikube found in PATH. Skipping image load (assuming remote registry or local Docker)."
fi

# 3. Apply Kubernetes Configuration
echo -e "${GREEN}Applying Kubernetes configuration...${NC}"
kubectl apply -f k8s/deployment_dyn.yaml

echo -e "${GREEN}Deployment complete!${NC}"
echo "Check status with: kubectl get pods"
echo "Get service URL with: kubectl get svc daily-quotes-service"
