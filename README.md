# GitOps Demo API

A DevOps/GitOps project with CI/CD pipeline using Docker, GitHub Actions, GHCR, and Kubernetes.

## Workflow

```
Push Code → CI Pipeline → Build & Test Docker Image → Push to GHCR → Argo CD Deploys to Kubernetes
```

## Implementation

### API
Simple Express server with:
- `GET /` - welcome message
- `GET /health` - returns `{"status": "UP"}`
- `GET /version` - returns commit SHA from `APP_VERSION` env

### Docker
Builds image with commit SHA injected as version:
```dockerfile
ARG APP_VERSION=local
ENV APP_VERSION=${APP_VERSION}
```

### CI Pipeline (.github/workflows/ci.yml)
- Runs on push/PR to main
- Builds Docker image with `APP_VERSION=${{ github.sha }}`
- Tests `/health` and `/version` in container
- Pushes to GHCR on main: `ghcr.io/minhtue1203/gitops-demo-api:<sha>`

## Next: Terraform + Argo CD

Will create separate repos for:
- **gitops-demo-infra**: Terraform to create kind cluster + install Argo CD
- **gitops-demo-gitops**: Kubernetes manifests for Argo CD to deploy

## Quick Start

```bash
npm install
npm start

# Or with Docker
docker build --build-arg APP_VERSION=$(git rev-parse HEAD) -t api .
docker run -p 3000:3000 api

curl http://localhost:3000/health
curl http://localhost:3000/version
```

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