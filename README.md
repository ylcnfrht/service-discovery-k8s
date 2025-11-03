# Service Discovery with Kubernetes

A microservices example demonstrating service discovery using Kubernetes DNS and NestJS.

## Overview

This project consists of two microservices:

- **user-service** (Port: 3001) - Provides user data
- **order-service** (Port: 3002) - Provides order data and discovers user-service via Kubernetes service discovery

## Quick Start

### Local Development

**user-service:**

```bash
cd user-service
npm install
npm run start:dev
```

**order-service:**

```bash
cd order-service
npm install
PORT=3002 npm run start:dev
```

### Production Build

**user-service:**

```bash
cd user-service
npm install
npm run build
PORT=3001 npm run start:prod
```

**order-service:**

```bash
cd order-service
npm install
npm run build
PORT=3002 npm run start:prod
```

## Kubernetes Deployment

### Prerequisites

- Kubernetes cluster (local: minikube, kind, or Docker Desktop)
- kubectl configured
- Docker

### Build Docker Images

```bash
# Build user-service image
cd user-service
docker build -t user-service:latest .

# Build order-service image
cd ../order-service
docker build -t order-service:latest .
```

### Load Images to Kubernetes (for local clusters)

If using minikube or kind:

```bash
# For minikube
minikube image load user-service:latest
minikube image load order-service:latest

# For kind
kind load docker-image user-service:latest
kind load docker-image order-service:latest
```

### Deploy to Kubernetes

```bash
# Deploy user-service
kubectl apply -f k8s/user-service/user-deployment.yaml
kubectl apply -f k8s/user-service/user-service.yaml

# Deploy order-service
kubectl apply -f k8s/order-service/order-deployment.yaml
kubectl apply -f k8s/order-service/order-service.yaml
```

### Access Services

**Via NodePort (Docker Desktop / Direct Access):**

Services are accessible directly via NodePort on localhost:

- User Service: `http://localhost:31001`
- Order Service: `http://localhost:31002`

**Examples:**

```bash
# Health checks
curl http://localhost:31001/health
curl http://localhost:31002/health

# API endpoints
curl http://localhost:31001/users
curl http://localhost:31002/orders
```

**Via NodePort (minikube / Remote Cluster):**

If using minikube or remote cluster, you need the node IP:

```bash
# Get minikube IP
minikube ip

# Or use minikube service command
minikube service user-service --url
minikube service order-service --url
```

Then access:

- User Service: `http://<node-ip>:31001`
- Order Service: `http://<node-ip>:31002`

**Via Port Forward (Alternative method):**

```bash
# User Service
kubectl port-forward service/user-service 3001:3001

# Order Service (in another terminal)
kubectl port-forward service/order-service 3002:3002
```

Then access:

- User Service: `http://localhost:3001`
- Order Service: `http://localhost:3002`

## API Endpoints

**User Service:**

- `GET /health` - Health check
- `GET /users` - Get all users

**Order Service:**

- `GET /health` - Health check
- `GET /orders` - Get orders with user data

**Examples:**

```bash
# Local development
curl http://localhost:3001/users
curl http://localhost:3002/orders

# Kubernetes (via NodePort)
curl http://localhost:31001/users
curl http://localhost:31002/orders
curl http://localhost:31001/health
curl http://localhost:31002/health

# Kubernetes (via port-forward)
curl http://localhost:3001/users
curl http://localhost:3002/orders
```

## How It Works

1. Services are deployed as Kubernetes Deployments
2. Kubernetes Services provide DNS-based service discovery
3. Services can communicate using their service names (e.g., `user-service:3001`)
4. `order-service` discovers `user-service` via Kubernetes DNS
5. Service calls are made using Kubernetes service names and ports

### Service Discovery

In Kubernetes, services are automatically discoverable via DNS. The `order-service` calls the `user-service` using:

```
http://user-service:3001/users
```

This works because:

- Kubernetes creates a DNS entry for each Service
- Pods can resolve service names to cluster IPs
- Services provide load balancing across multiple pods

## Kubernetes Resources

### Deployments

- `k8s/user-service/user-deployment.yaml` - User service deployment
- `k8s/order-service/order-deployment.yaml` - Order service deployment

### Services

- `k8s/user-service/user-service.yaml` - User service (NodePort on 31001)
- `k8s/order-service/order-service.yaml` - Order service (NodePort on 31002)

## Environment Variables

| Variable | Description      | Default                         |
| -------- | ---------------- | ------------------------------- |
| `PORT`   | HTTP server port | `3001` (user) or `3002` (order) |

## Requirements

- Node.js 18+
- Docker
- Kubernetes cluster (for deployment)
- kubectl (for Kubernetes management)
