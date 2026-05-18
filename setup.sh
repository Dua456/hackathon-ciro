#!/bin/bash

# CrisisIQ Urban Command Platform Orchestration Setup Script
# Automatically configures env variables, installs node/python dependencies, seeds databases, and boots servers.

echo "================================================================="
echo "🚨 STARTING CRISISIQ COMMAND PLATFORM SETUP ORCHESTRATOR"
echo "================================================================="

# 1. Check Python installation
if ! command -v python &> /dev/null
then
    echo "[ERROR] Python 3 is required but not installed. Aborting."
    exit 1
fi

# 2. Check Node installation
if ! command -v node &> /dev/null
then
    echo "[ERROR] Node.js is required but not installed. Aborting."
    exit 1
fi

# 3. Setup Python Backend Environment
echo ""
echo "🔌 1/4 setting up Python FastAPI virtual environments..."
cd crisisiq-backend
python -m venv venv
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
cd ..

# 4. Setup React Dashboard Frontend
echo ""
echo "🌐 2/4 Installing React Command Room Node modules..."
cd crisisiq-dashboard
npm install
cd ..

# 5. Setup React Native Mobile App
echo ""
echo "📱 3/4 Installing Expo Mobile Node modules..."
cd crisisiq-mobile
npm install
cd ..

# 6. Seed Demonstration Datasets
echo ""
echo "📈 4/4 Seeding EOC Incident Databases and traces..."
python seed_demo.py

echo ""
echo "================================================================="
echo "🎉 SETUP COMPLETED SUCCESSFULLY!"
echo "To boot the platform, run these commands in separate terminals:"
echo "  1. Backend:  cd crisisiq-backend && source venv/bin/activate && python main.py"
echo "  2. Web Room: cd crisisiq-dashboard && npm run dev"
echo "  3. Mobile:   cd crisisiq-mobile && npx expo start"
echo "================================================================="
