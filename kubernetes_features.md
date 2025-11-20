# Kubernetes Features Used in Daily Quotes App

This document explains the Kubernetes concepts and features utilized in the deployment of the Daily Quotes application.

## 1. Deployment (`apps/v1`)
The **Deployment** resource manages the stateless application pods. It ensures that a specified number of replicas are running and handles rolling updates.

- **Replicas**: We started with `replicas: 2` to ensure high availability. If one pod fails, the other continues to serve traffic.
- **Selector**: Uses `matchLabels` to identify which pods belong to this deployment.
- **Template**: Defines the pod specification (containers, volumes, etc.) for new pods.

## 2. Service (`v1`)
The **Service** resource exposes the application to the outside world or other services within the cluster.

- **Type: LoadBalancer**: This provisions an external IP address (using a cloud provider's load balancer or Minikube's tunnel) to allow external traffic to reach the pods on port 80.
- **Port Mapping**: Maps incoming traffic on port 80 to the container's port 80.

## 3. Horizontal Pod Autoscaler (HPA) (`autoscaling/v2`)
The **HPA** automatically scales the number of pods based on observed CPU utilization.

- **ScaleTargetRef**: Points to our `daily-quotes-deployment`.
- **Min/Max Replicas**: Configured to scale between 2 and 10 pods.
- **Metrics**:
    - **CPU Utilization**: We set a target of `5%` (lowered for demonstration purposes). When the average CPU usage across all pods exceeds this target, Kubernetes spins up new pods to handle the load.

## 4. Container Configuration
Within the Deployment, we configured several key container features:

### Resources (Requests & Limits)
- **Requests**: The amount of CPU/Memory guaranteed to the container.
    - `cpu: "10m"`: 10 millicores (1/100th of a core).
    - `memory: "64Mi"`: 64 Megabytes.
- **Limits**: The maximum amount of CPU/Memory the container is allowed to use.
    - `cpu: "500m"`: 500 millicores (half a core).
    - `memory: "128Mi"`: 128 Megabytes.
*Why it matters*: Requests are used for scheduling (finding a node with enough space), while limits prevent a single container from starving the node.

### Probes (Health Checks)
- **Liveness Probe**: Checks if the application is running. If this fails, Kubernetes restarts the container.
    - `httpGet`: Pings `/` on port 80.
- **Readiness Probe**: Checks if the application is ready to receive traffic. If this fails, the pod is removed from the Service load balancer.
    - `httpGet`: Pings `/` on port 80.

## 5. Docker & Node.js
- **Multi-stage Build**: We used a multi-stage Dockerfile to build the Angular app in one stage and copy the artifacts to a lightweight Node.js runtime image.
- **Node.js Backend**: Replaced Nginx with a custom Node.js server to handle real-time features (Socket.io) while still serving the static Angular files.
