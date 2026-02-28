@echo off
:: InstaMart Project Setup Script for Windows Command Prompt
:: This script automatically sets up the InstaMart React application

echo.
echo 🚀 InstaMart Project Setup
echo ===============================
echo.

:: Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    echo Download from: https://nodejs.org/
    pause
    exit /b 1
)

:: Check if npm is installed
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm is not installed. Please install npm first.
    pause
    exit /b 1
)

echo [1/6] Creating package.json
node -e "
const packageJson = {
  'name': 'instamart-app',
  'version': '0.1.0',
  'private': true,
  'dependencies': {
    '@heroicons/react': '^2.2.0',
    '@testing-library/jest-dom': '^5.16.4',
    '@testing-library/react': '^13.3.0',
    '@testing-library/user-event': '^13.5.0',
    'framer-motion': '^10.18.0',
    'postcss-flexbugs-fixes': '^4.2.1',
    'postcss-preset-env': '^6.7.0',
    'react': '^18.2.0',
    'react-dom': '^18.2.0',
    'react-hot-toast': '^2.6.0',
    'react-router-dom': '^6.15.0',
    'react-scripts': '5.0.1',
    'web-vitals': '^2.1.4'
  },
  'scripts': {
    'start': 'react-scripts start',
    'build': 'react-scripts build',
    'test': 'react-scripts test',
    'eject': 'react-scripts eject',
    'setup': 'node setup.js'
  },
  'eslintConfig': {
    'extends': ['react-app', 'react-app/jest']
  },
  'browserslist': {
    'production': ['>0.2%', 'not dead', 'not op_mini all'],
    'development': ['last 1 chrome version', 'last 1 firefox version', 'last 1 safari version']
  },
  'devDependencies': {
    'autoprefixer': '^9.8.8',
    'postcss': '^7.0.39',
    'tailwindcss': 'npm:@tailwindcss/postcss7-compat@^2.2.17'
  }
};
require('fs').writeFileSync('package.json', JSON.stringify(packageJson, null, 2));
console.log('✅ package.json created');
"

echo [2/6] Creating Tailwind CSS configuration
(
echo /** @type {import('tailwindcss'^).Config} */
echo module.exports = {
echo   content: [
echo     './src/**/*.{js,jsx,ts,tsx}',
echo     './public/index.html',
echo   ],
echo   theme: {
echo     extend: {
echo       colors: {
echo         primary: {
echo           50: '#fff7ed',
echo           100: '#ffedd5',
echo           200: '#fed7aa',
echo           300: '#fdba74',
echo           400: '#fb923c',
echo           500: '#f97316',
echo           600: '#ea580c',
echo           700: '#c2410c',
echo           800: '#9a3412',
echo           900: '#7c2d12',
echo           light: '#fb923c',
echo           DEFAULT: '#f97316',
echo           dark: '#ea580c',
echo         },
echo       },
echo     },
echo   },
echo   plugins: [],
echo };
) > tailwind.config.js
echo ✅ tailwind.config.js created

echo [3/6] Creating PostCSS configuration
(
echo module.exports = {
echo   plugins: [
echo     require('tailwindcss'^),
echo     require('autoprefixer'^),
echo   ]
echo };
) > postcss.config.js
echo ✅ postcss.config.js created

echo [4/6] Creating .gitignore
(
echo # See https://help.github.com/articles/ignoring-files/ for more about ignoring files.
echo.
echo # dependencies
echo /node_modules
echo /.pnp
echo .pnp.js
echo.
echo # testing
echo /coverage
echo.
echo # production
echo /build
echo.
echo # misc
echo .DS_Store
echo .env.local
echo .env.development.local
echo .env.test.local
echo .env.production.local
echo.
echo npm-debug.log*
echo yarn-debug.log*
echo yarn-error.log*
echo.
echo # IDE
echo .vscode/
echo .idea/
echo *.swp
echo *.swo
echo.
echo # OS
echo Thumbs.db
echo .DS_Store
) > .gitignore
echo ✅ .gitignore created

echo [5/6] Installing dependencies (this may take a few minutes)
npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    echo ⚠️  You can manually run 'npm install' later
) else (
    echo ✅ Dependencies installed successfully
)

echo [6/6] Verifying setup
if exist "src" if exist "public" (
    echo ✅ Source files found
) else (
    echo ⚠️  src or public folders not found. Please copy them from the original project.
)

echo.
echo 🎉 InstaMart setup completed successfully!
echo.
echo Next steps:
echo 1. Make sure src/ and public/ folders are in the project directory
echo 2. Run: npm start
echo 3. Open: http://localhost:3000
echo.
echo 📝 Project structure should look like:
echo your-project/
echo ├── src/                 # React source code
echo ├── public/              # Public assets
echo ├── package.json         # Dependencies
echo ├── tailwind.config.js   # Tailwind configuration
echo ├── postcss.config.js    # PostCSS configuration
echo └── README.md            # Project documentation
echo.
pause