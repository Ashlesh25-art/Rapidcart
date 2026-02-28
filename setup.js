#!/usr/bin/env node

/**
 * InstaMart Project Setup Script
 * This script automatically sets up the InstaMart React application with all required dependencies
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// ANSI color codes for better console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logStep(step, message) {
  log(`\n[${step}] ${message}`, 'cyan');
}

function logSuccess(message) {
  log(`✅ ${message}`, 'green');
}

function logError(message) {
  log(`❌ ${message}`, 'red');
}

function logWarning(message) {
  log(`⚠️  ${message}`, 'yellow');
}

function runCommand(command, description) {
  try {
    log(`Running: ${command}`, 'blue');
    execSync(command, { stdio: 'inherit' });
    logSuccess(`${description} completed successfully`);
  } catch (error) {
    logError(`Failed to ${description.toLowerCase()}`);
    logError(`Error: ${error.message}`);
    process.exit(1);
  }
}

function createPackageJson() {
  const packageJson = {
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
  };

  fs.writeFileSync('package.json', JSON.stringify(packageJson, null, 2));
  logSuccess('package.json created');
}

function createTailwindConfig() {
  const tailwindConfig = `/** @type {import('tailwindcss').Config} */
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
};`;

  fs.writeFileSync('tailwind.config.js', tailwindConfig);
  logSuccess('tailwind.config.js created');
}

function createPostcssConfig() {
  const postcssConfig = `module.exports = {
  plugins: [
    require('tailwindcss'),
    require('autoprefixer'),
  ]
};`;

  fs.writeFileSync('postcss.config.js', postcssConfig);
  logSuccess('postcss.config.js created');
}

function createGitignore() {
  const gitignore = `# See https://help.github.com/articles/ignoring-files/ for more about ignoring files.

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
.DS_Store`;

  fs.writeFileSync('.gitignore', gitignore);
  logSuccess('.gitignore created');
}

function createREADME() {
  const readme = `# InstaMart - Express Grocery Delivery App

A modern React-based grocery delivery application with real-time features and responsive design.

## Features

- 🛒 Shopping cart with real-time updates
- 📱 Responsive mobile-first design
- 🔍 Advanced product search
- 👤 User authentication and profiles
- 📍 Location-based delivery
- ❤️ Wishlist functionality
- 📋 Order management
- 🎨 Modern UI with Tailwind CSS

## Quick Setup

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn

### Installation

1. **Automatic Setup (Recommended)**
   \`\`\`bash
   npm run setup
   \`\`\`

2. **Manual Setup**
   \`\`\`bash
   npm install
   npm start
   \`\`\`

### Available Scripts

- \`npm start\` - Start development server
- \`npm run build\` - Build for production
- \`npm test\` - Run tests
- \`npm run setup\` - Complete project setup

## Project Structure

\`\`\`
src/
├── components/     # Reusable UI components
├── pages/         # Page components
├── context/       # React context providers
├── hooks/         # Custom React hooks
├── data/          # Mock data and constants
├── utils/         # Utility functions
└── styles/        # Global styles
\`\`\`

## Technology Stack

- **Frontend**: React 18, React Router
- **Styling**: Tailwind CSS
- **Icons**: Heroicons
- **Animations**: Framer Motion
- **State Management**: React Context API
- **Notifications**: React Hot Toast

## Development

1. Clone the repository
2. Copy \`src\` and \`public\` folders to your project directory
3. Run \`npm run setup\` for automatic configuration
4. Start development with \`npm start\`

## Deployment

1. Build the project: \`npm run build\`
2. Deploy the \`build\` folder to your hosting service

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License - see LICENSE file for details
`;

  fs.writeFileSync('README.md', readme);
  logSuccess('README.md created');
}

async function main() {
  log('\n🚀 InstaMart Project Setup', 'bright');
  log('===============================', 'cyan');
  
  // Check if Node.js is installed
  try {
    execSync('node --version', { stdio: 'pipe' });
  } catch (error) {
    logError('Node.js is not installed. Please install Node.js first.');
    process.exit(1);
  }

  // Check if npm is installed
  try {
    execSync('npm --version', { stdio: 'pipe' });
  } catch (error) {
    logError('npm is not installed. Please install npm first.');
    process.exit(1);
  }

  logStep('1/8', 'Creating package.json');
  createPackageJson();

  logStep('2/8', 'Creating Tailwind CSS configuration');
  createTailwindConfig();

  logStep('3/8', 'Creating PostCSS configuration');
  createPostcssConfig();

  logStep('4/8', 'Creating .gitignore');
  createGitignore();

  logStep('5/8', 'Creating README.md');
  createREADME();

  logStep('6/8', 'Installing dependencies');
  runCommand('npm install', 'Dependencies installation');

  logStep('7/8', 'Verifying installation');
  try {
    if (fs.existsSync('./src') && fs.existsSync('./public')) {
      logSuccess('Source files found');
    } else {
      logWarning('src or public folders not found. Please copy them from the original project.');
    }
  } catch (error) {
    logWarning('Could not verify source files');
  }

  logStep('8/8', 'Setup complete!');
  
  log('\n🎉 InstaMart setup completed successfully!', 'green');
  log('\nNext steps:', 'bright');
  log('1. Make sure src/ and public/ folders are in the project directory');
  log('2. Run: npm start');
  log('3. Open: http://localhost:3000');
  
  log('\n📝 Project structure should look like:', 'cyan');
  log('your-project/');
  log('├── src/                 # React source code');
  log('├── public/              # Public assets');
  log('├── package.json         # Dependencies');
  log('├── tailwind.config.js   # Tailwind configuration');
  log('├── postcss.config.js    # PostCSS configuration');
  log('└── README.md            # Project documentation');
}

// Run setup if called directly
if (require.main === module) {
  main().catch(console.error);
}

module.exports = { createPackageJson, createTailwindConfig, createPostcssConfig, createGitignore, createREADME };