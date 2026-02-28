# InstaMart Project Setup Script for Windows PowerShell
# This script automatically sets up the InstaMart React application

param(
    [switch]$SkipInstall = $false
)

# Color functions for better output
function Write-ColorOutput {
    param(
        [string]$Message,
        [string]$Color = "White"
    )
    Write-Host $Message -ForegroundColor $Color
}

function Write-Step {
    param(
        [string]$Step,
        [string]$Message
    )
    Write-Host ""
    Write-ColorOutput "[$Step] $Message" "Cyan"
}

function Write-Success {
    param([string]$Message)
    Write-ColorOutput "✅ $Message" "Green"
}

function Write-Error {
    param([string]$Message)
    Write-ColorOutput "❌ $Message" "Red"
}

function Write-Warning {
    param([string]$Message)
    Write-ColorOutput "⚠️  $Message" "Yellow"
}

function Test-Command {
    param([string]$Command)
    try {
        Get-Command $Command -ErrorAction Stop | Out-Null
        return $true
    }
    catch {
        return $false
    }
}

function New-PackageJson {
    $packageJson = @{
        name = "instamart-app"
        version = "0.1.0"
        private = $true
        dependencies = @{
            "@heroicons/react" = "^2.2.0"
            "@testing-library/jest-dom" = "^5.16.4"
            "@testing-library/react" = "^13.3.0"
            "@testing-library/user-event" = "^13.5.0"
            "framer-motion" = "^10.18.0"
            "postcss-flexbugs-fixes" = "^4.2.1"
            "postcss-preset-env" = "^6.7.0"
            "react" = "^18.2.0"
            "react-dom" = "^18.2.0"
            "react-hot-toast" = "^2.6.0"
            "react-router-dom" = "^6.15.0"
            "react-scripts" = "5.0.1"
            "web-vitals" = "^2.1.4"
        }
        scripts = @{
            start = "react-scripts start"
            build = "react-scripts build"
            test = "react-scripts test"
            eject = "react-scripts eject"
            setup = "node setup.js"
        }
        eslintConfig = @{
            extends = @("react-app", "react-app/jest")
        }
        browserslist = @{
            production = @(">0.2%", "not dead", "not op_mini all")
            development = @("last 1 chrome version", "last 1 firefox version", "last 1 safari version")
        }
        devDependencies = @{
            autoprefixer = "^9.8.8"
            postcss = "^7.0.39"
            tailwindcss = "npm:@tailwindcss/postcss7-compat@^2.2.17"
        }
    }
    
    $packageJson | ConvertTo-Json -Depth 10 | Out-File -FilePath "package.json" -Encoding UTF8
    Write-Success "package.json created"
}

function New-TailwindConfig {
    $tailwindConfig = @"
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
"@
    
    $tailwindConfig | Out-File -FilePath "tailwind.config.js" -Encoding UTF8
    Write-Success "tailwind.config.js created"
}

function New-PostcssConfig {
    $postcssConfig = @"
module.exports = {
  plugins: [
    require('tailwindcss'),
    require('autoprefixer'),
  ]
};
"@
    
    $postcssConfig | Out-File -FilePath "postcss.config.js" -Encoding UTF8
    Write-Success "postcss.config.js created"
}

function New-GitIgnore {
    $gitignore = @"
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
"@
    
    $gitignore | Out-File -FilePath ".gitignore" -Encoding UTF8
    Write-Success ".gitignore created"
}

# Main setup function
function Start-Setup {
    Write-Host ""
    Write-ColorOutput "🚀 InstaMart Project Setup" "White"
    Write-ColorOutput "===============================" "Cyan"
    
    # Check prerequisites
    if (-not (Test-Command "node")) {
        Write-Error "Node.js is not installed. Please install Node.js first."
        Write-ColorOutput "Download from: https://nodejs.org/" "Yellow"
        exit 1
    }
    
    if (-not (Test-Command "npm")) {
        Write-Error "npm is not installed. Please install npm first."
        exit 1
    }
    
    Write-Step "1/6" "Creating package.json"
    New-PackageJson
    
    Write-Step "2/6" "Creating Tailwind CSS configuration"
    New-TailwindConfig
    
    Write-Step "3/6" "Creating PostCSS configuration"
    New-PostcssConfig
    
    Write-Step "4/6" "Creating .gitignore"
    New-GitIgnore
    
    if (-not $SkipInstall) {
        Write-Step "5/6" "Installing dependencies (this may take a few minutes)"
        try {
            npm install
            Write-Success "Dependencies installed successfully"
        }
        catch {
            Write-Error "Failed to install dependencies"
            Write-Warning "You can manually run 'npm install' later"
        }
    } else {
        Write-Step "5/6" "Skipping dependency installation"
        Write-Warning "Remember to run 'npm install' before starting the project"
    }
    
    Write-Step "6/6" "Verifying setup"
    if (Test-Path "./src" -and Test-Path "./public") {
        Write-Success "Source files found"
    } else {
        Write-Warning "src or public folders not found. Please copy them from the original project."
    }
    
    Write-Host ""
    Write-ColorOutput "🎉 InstaMart setup completed successfully!" "Green"
    Write-Host ""
    Write-ColorOutput "Next steps:" "White"
    Write-ColorOutput "1. Make sure src/ and public/ folders are in the project directory" "Gray"
    Write-ColorOutput "2. Run: npm start" "Gray"
    Write-ColorOutput "3. Open: http://localhost:3000" "Gray"
    
    Write-Host ""
    Write-ColorOutput "📝 Project structure should look like:" "Cyan"
    Write-ColorOutput "your-project/" "Gray"
    Write-ColorOutput "├── src/                 # React source code" "Gray"
    Write-ColorOutput "├── public/              # Public assets" "Gray"
    Write-ColorOutput "├── package.json         # Dependencies" "Gray"
    Write-ColorOutput "├── tailwind.config.js   # Tailwind configuration" "Gray"
    Write-ColorOutput "├── postcss.config.js    # PostCSS configuration" "Gray"
    Write-ColorOutput "└── README.md            # Project documentation" "Gray"
}

# Run setup
Start-Setup