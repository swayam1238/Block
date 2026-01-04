@echo off
echo 🚀 QUICK START - Decentralized Question Paper System
echo ==================================================

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js v18+ first.
    pause
    exit /b 1
)

REM Check Node.js version
for /f "tokens=1,2 delims=." %%a in ('node --version') do set NODE_VERSION=%%a
set NODE_VERSION=%NODE_VERSION:~1%
if %NODE_VERSION% lss 18 (
    echo ❌ Node.js version 18+ is required. Current version: 
    node --version
    pause
    exit /b 1
)

echo ✅ Node.js version: 
node --version

echo.
echo 📦 Installing dependencies...

REM Install dependencies for smart-contracts
if exist "smart-contracts\package.json" (
    echo 📦 Installing dependencies in smart-contracts...
    cd smart-contracts
    call npm install
    echo ✅ Dependencies installed in smart-contracts
    cd ..
) else (
    echo ⚠️  No package.json found in smart-contracts
)

REM Install dependencies for backend
if exist "backend\package.json" (
    echo 📦 Installing dependencies in backend...
    cd backend
    call npm install
    echo ✅ Dependencies installed in backend
    cd ..
) else (
    echo ⚠️  No package.json found in backend
)

REM Install dependencies for ai-services
if exist "ai-services\package.json" (
    echo 📦 Installing dependencies in ai-services...
    cd ai-services
    call npm install
    echo ✅ Dependencies installed in ai-services
    cd ..
) else (
    echo ⚠️  No package.json found in ai-services
)

REM Install dependencies for frontend
if exist "frontend\package.json" (
    echo 📦 Installing dependencies in frontend...
    cd frontend
    call npm install
    echo ✅ Dependencies installed in frontend
    cd ..
) else (
    echo ⚠️  No package.json found in frontend
)

echo.
echo 🔨 Building projects...

REM Build backend
if exist "backend\package.json" (
    echo 🔨 Building backend...
    cd backend
    findstr /c:"build" package.json >nul 2>&1
    if %errorlevel% equ 0 (
        call npm run build
        echo ✅ backend built successfully
    ) else (
        echo ⚠️  No build script found in backend
    )
    cd ..
)

REM Build ai-services
if exist "ai-services\package.json" (
    echo 🔨 Building ai-services...
    cd ai-services
    findstr /c:"build" package.json >nul 2>&1
    if %errorlevel% equ 0 (
        call npm run build
        echo ✅ ai-services built successfully
    ) else (
        echo ⚠️  No build script found in ai-services
    )
    cd ..
)

echo.
echo 🎯 SETUP COMPLETE!
echo ==================
echo.
echo Next steps:
echo 1. Configure environment variables:
echo    - Copy env.example to .env in each directory
echo    - Update with your API keys and configuration
echo.
echo 2. Deploy smart contracts:
echo    cd smart-contracts
echo    npx hardhat node  # In new terminal
echo    npm run deploy    # In another terminal
echo.
echo 3. Start services:
echo    # Terminal 1 - Backend
echo    cd backend ^&^& npm run dev
echo.
echo    # Terminal 2 - AI Services
echo    cd ai-services ^&^& npm run dev
echo.
echo    # Terminal 3 - Frontend
echo    cd frontend ^&^& npm start
echo.
echo 4. Follow the complete guide: INTEGRATION_GUIDE.md
echo.
echo 🚀 Happy coding!
pause


