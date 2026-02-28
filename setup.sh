#!/bin/bash

# InstaMart Project Setup Script for macOS/Linux
# This script automatically sets up the InstaMart React application

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Helper functions
log_step() {
    echo -e "\n${CYAN}[$1] $2${NC}"
}

log_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

log_error() {
    echo -e "${RED}❌ $1${NC}"
}

log_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# Check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

echo -e "\n🚀 InstaMart Project Setup"
echo -e "==============================="

# Check prerequisites
if ! command_exists node; then
    log_error "Node.js is not installed. Please install Node.js first."
    echo -e "${YELLOW}Download from: https://nodejs.org/${NC}"
    exit 1
fi

if ! command_exists npm; then
    log_error "npm is not installed. Please install npm first."
    exit 1
fi

log_step "1/6" "Creating package.json"
cat > package.json << 'EOF'
{
  "name": "instamart-app",
  "version": "0.1.0",
  "private": true,
  "dependencies": {
    "@heroicons/react": "^2.2.0",
    "@testing-library/jest-dom": "^5.16.4",
    "@testing-library/react": "^13.3.0",
    "@testing-library/user-event": "^13.5.0",
    "framer-motion": "^10.18.0",
    "postcss-flexbugs-fixes": "^4.2.1",
    "postcss-preset-env": "^6.7.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-hot-toast": "^2.6.0",
    "react-router-dom": "^6.15.0",
    "react-scripts": "5.0.1",
    "web-vitals": "^2.1.4"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject",
    "setup": "node setup.js"
  },
  "eslintConfig": {
    "extends": [
      "react-app",
      "react-app/jest"
    ]
  },
  "browserslist": {
    "production": [
      ">0.2%",
      "not dead",
      "not op_mini all"
    ],
    "development": [
      "last 1 chrome version",
      "last 1 firefox version",
      "last 1 safari version"
    ]
  },
  "devDependencies": {
    "autoprefixer": "^9.8.8",
    "postcss": "^7.0.39",
    "tailwindcss": "npm:@tailwindcss/postcss7-compat@^2.2.17"
  }
}
EOF
log_success "package.json created"

log_step "2/6" "Creating Tailwind CSS configuration"
cat > tailwind.config.js << 'EOF'
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,jsx,ts,tsx}',
    './public/index.html',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
          light: '#fb923c',
          DEFAULT: '#f97316',
          dark: '#ea580c',
        },
      },
    },
  },
  plugins: [],
};
EOF
log_success "tailwind.config.js created"

log_step "3/6" "Creating PostCSS configuration"
cat > postcss.config.js << 'EOF'
module.exports = {
  plugins: [
    require('tailwindcss'),
    require('autoprefixer'),
  ]
};
EOF
log_success "postcss.config.js created"

log_step "4/6" "Creating .gitignore"
cat > .gitignore << 'EOF'
# See https://help.github.com/articles/ignoring-files/ for more about ignoring files.

# dependencies
/node_modules
/.pnp
.pnp.js

# testing
/coverage

# production
/build

# misc
.DS_Store
.env.local
.env.development.local
.env.test.local
.env.production.local

npm-debug.log*
yarn-debug.log*
yarn-error.log*

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
Thumbs.db
.DS_Store
EOF
log_success ".gitignore created"

log_step "5/6" "Installing dependencies (this may take a few minutes)"
if npm install; then
    log_success "Dependencies installed successfully"
else
    log_error "Failed to install dependencies"
    log_warning "You can manually run 'npm install' later"
fi

log_step "6/6" "Verifying setup"
if [[ -d "./src" && -d "./public" ]]; then
    log_success "Source files found"
else
    log_warning "src or public folders not found. Please copy them from the original project."
fi

echo -e "\n${GREEN}🎉 InstaMart setup completed successfully!${NC}"
echo -e "\nNext steps:"
echo -e "1. Make sure src/ and public/ folders are in the project directory"
echo -e "2. Run: npm start"
echo -e "3. Open: http://localhost:3000"

echo -e "\n${CYAN}📝 Project structure should look like:${NC}"
echo -e "your-project/"
echo -e "├── src/                 # React source code"
echo -e "├── public/              # Public assets"
echo -e "├── package.json         # Dependencies"
echo -e "├── tailwind.config.js   # Tailwind configuration"
echo -e "├── postcss.config.js    # PostCSS configuration"
echo -e "└── README.md            # Project documentation"
echo