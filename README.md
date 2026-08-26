# GitOps Demo API

A **DevOps/GitOps practice project** demonstrating a complete CI/CD workflow with Docker, GitHub Actions, GHCR, and Kubernetes (kind + Argo CD).

## Project Overview

This project implements a **GitOps workflow** where:
- Code changes trigger automated CI pipelines
- Docker images are built, tested, and pushed to a container registry
- A separate GitOps repository manages Kubernetes manifests
- Argo CD continuously syncs the desired state from Git to the cluster

## Architecture Flow

```
Developer Push Code
    ↓
GitHub Actions CI Pipeline
    ↓
  ┌─────────────────────────────────────┐
  │ 1. Build Docker Image                  │
  │    - Uses commit SHA as APP_VERSION   │
  │    - Tags: ghcr.io/owner/repo:SHA    │
  └─────────────┬───────────────────────┘
                ↓
  ┌─────────────────────────────────────┐
  │ 2. Run Container & Smoke Tests        │
  │    - Tests /health endpoint (200 OK) │
  │    - Verifies /version = commit SHA   │
  └─────────────┬───────────────────────┘
                ↓
  ┌─────────────────────────────────────┐
  │ 3. Push to GHCR (main branch only)   │
  │    - Image: ghcr.io/owner/repo:SHA  │
  └─────────────┬───────────────────────┘
                ↓
  ┌─────────────────────────────────────┐
  │ 4. Update GitOps Repository           │
  │    - Updates image tag in manifests   │
  └─────────────┬───────────────────────┘
                ↓
Argo CD Detects Change in GitOps Repo
    ↓
Argo CD Deploys to Kubernetes (kind cluster)
    ↓
Application Runs with New Version
```

## Current Implementation

### ✅ Completed

- **Express API** with endpoints:
  - `GET /` - Welcome message
  - `GET /health` - Health check (returns `{"status": "UP"}`)
  - `GET /version` - Version info (returns `{"version": "<APP_VERSION>"}`)
- **Dockerfile** with `APP_VERSION` build argument
- **GitHub Actions CI Pipeline** (`.github/workflows/ci.yml`):
  - Triggers on push/PR to `main`
  - Builds Docker image with commit SHA
  - Runs smoke tests on `/health` and `/version`
  - Pushes image to GHCR on `main` branch
  - Tag format: `ghcr.io/minhtue1203/gitops-demo-api:<full-commit-sha>`

### 📁 Repository Structure

```
gitops-demo-api/
├── app.js              # Express API
├── Dockerfile          # Multi-stage build with APP_VERSION
├── package.json
├── .github/
│   └── workflows/
│       └── ci.yml      # CI Pipeline
└── README.md
```

## Next Steps

### 🎯 Infrastructure as Code (Terraform)

Create a **separate repository** (`gitops-demo-infra`) for infrastructure:

```
gitops-demo-infra/
├── terraform/
│   ├── main.tf         # kind cluster provisioning
│   ├── argocd.tf       # Argo CD installation
│   └── outputs.tf      # Cluster access details
└── .github/workflows/
    └── cd.yml          # Optional: CD pipeline
```

**Terraform will:**
1. Create a local `kind` Kubernetes cluster
2. Install Argo CD into the cluster
3. Configure Argo CD to watch the GitOps repository

**Why separate repo?**
- Separation of concerns (app code vs. infrastructure)
- Different permissions (infra needs cluster admin rights)
- GitOps best practice (Argo CD manages app resources, not infra)

### 🚀 GitOps Repository

Create a **GitOps repository** (`gitops-demo-gitops`) containing:

```
gitops-demo-gitops/
├── apps/
│   └── gitops-demo-api/
│       ├── deployment.yaml
│       ├── service.yaml
│       └── ingress.yaml
├── argocd/
│   └── application.yaml  # Argo CD Application manifest
└── README.md
```

**Argo CD will:**
1. Watch this repository for changes
2. Apply Kubernetes manifests to the kind cluster
3. Continuously reconcile actual vs. desired state

### ✅ Full GitOps Flow

The complete flow:

```
Developer → Push to gitops-demo-api (main)
    ↓
GitHub Actions CI → Build → Test → Push to GHCR
    ↓
(Manual/Future) → Update gitops-demo-gitops with new image tag
    ↓
Argo CD → Detects change → Deploys to kind cluster
    ↓
Application runs with new version
```

## GitOps Principles Applied

| Principle | Implementation |
|-----------|----------------|
| **Git as Source of Truth** | All manifests stored in Git, Argo CD syncs from Git |
| **Declarative Configuration** | Kubernetes YAML defines desired state |
| **Automated Sync** | Argo CD continuously reconciles cluster state |
| **Audit Trail** | Every change tracked in Git history |
| **Rollback Capability** | Git revert = instant rollback to previous state |

## Getting Started

### Prerequisites

- Docker
- GitHub account with Package permissions
- Node.js (for local development)
- kubectl (for Kubernetes access)
- kind (for local cluster)
- Terraform (for infrastructure)

### Run Locally

```bash
# Clone the repository
git clone https://github.com/Minhtue1203/gitops-demo-api.git
cd gitops-demo-api

# Install dependencies
npm install

# Run the API
npm start

# Test endpoints
curl http://localhost:3000/health
curl http://localhost:3000/version
```

### Build Docker Image

```bash
# Build with commit SHA
docker build --build-arg APP_VERSION=$(git rev-parse HEAD) -t gitops-demo-api .

# Run container
docker run -d -p 3000:3000 gitops-demo-api

# Test
curl http://localhost:3000/version
# Returns: {"version": "<commit-sha>"}
```

## CI Pipeline Details

The workflow `.github/workflows/ci.yml`:

1. **Triggers**: Push or PR to `main` branch
2. **Permissions**: `contents: read`, `packages: write`
3. **Steps**:
   - Checkout code
   - Setup Docker Buildx
   - Login to GHCR
   - Build image with `APP_VERSION=${{ github.sha }}`
   - Start test container
   - Smoke test `/health` (expects 200)
   - Verify `/version` returns commit SHA
   - Print logs on failure
   - Always cleanup test container
   - Push to GHCR (main branch only)

## Future Improvements

- [ ] Automate GitOps repo updates from CI
- [ ] Add Terraform for kind cluster + Argo CD
- [ ] Create GitOps repository with Kubernetes manifests
- [ ] Add monitoring (Prometheus + Grafana)
- [ ] Add logging (ELK stack)
- [ ] Add Helm charts for application

## References

- [GitOps Principles](https://opengitops.dev/)
- [Argo CD Documentation](https://argo-cd.readthedocs.io/)
- [Kind (Kubernetes in Docker)](https://kind.sigs.k8s.io/)
- [Terraform Kubernetes Provider](https://registry.terraform.io/providers/hashicorp/kubernetes/latest)