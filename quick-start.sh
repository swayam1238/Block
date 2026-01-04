#!/bin/bash

echo "🚀 QUICK START - Decentralized Question Paper System"
echo "=================================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v18+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Function to install dependencies
install_deps() {
    local dir=$1
    echo "📦 Installing dependencies in $dir..."
    cd "$dir"
    if [ -f "package.json" ]; then
        npm install
        echo "✅ Dependencies installed in $dir"
    else
        echo "⚠️  No package.json found in $dir"
    fi
    cd ..
}

# Function to build project
build_project() {
    local dir=$1
    echo "🔨 Building $dir..."
    cd "$dir"
    if [ -f "package.json" ] && grep -q "build" package.json; then
        npm run build
        echo "✅ $dir built successfully"
    else
        echo "⚠️  No build script found in $dir"
    fi
    cd ..
}

# Install dependencies for all projects
echo ""
echo "📦 Installing dependencies..."
install_deps "smart-contracts"
install_deps "backend"
install_deps "ai-services"
install_deps "frontend"

# Build projects
echo ""
echo "🔨 Building projects..."
build_project "backend"
build_project "ai-services"

echo ""
echo "🎯 SETUP COMPLETE!"
echo "=================="
echo ""
echo "Next steps:"
echo "1. Configure environment variables:"
echo "   - Copy env.example to .env in each directory"
echo "   - Update with your API keys and configuration"
echo ""
echo "2. Deploy smart contracts:"
echo "   cd smart-contracts"
echo "   npx hardhat node  # In new terminal"
echo "   npm run deploy    # In another terminal"
echo ""
echo "3. Start services:"
echo "   # Terminal 1 - Backend"
echo "   cd backend && npm run dev"
echo ""
echo "   # Terminal 2 - AI Services"
echo "   cd ai-services && npm run dev"
echo ""
echo "   # Terminal 3 - Frontend"
echo "   cd frontend && npm start"
echo ""
echo "4. Follow the complete guide: INTEGRATION_GUIDE.md"
echo ""
echo "🚀 Happy coding!"


