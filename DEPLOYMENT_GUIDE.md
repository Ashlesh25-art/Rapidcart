# InstaMart Project - Deployment Guide

## Quick Setup for Any Device

This guide will help you set up the InstaMart project on any device quickly and easily.

## What You Need to Copy

When moving the project to another device, you only need to copy these folders:
- `src/` - Contains all the React source code
- `public/` - Contains public assets (favicon, manifest, etc.)

Plus the setup files provided in this package:
- `setup.js` (Node.js script)
- `setup.ps1` (PowerShell script)
- `setup.bat` (Windows Command Prompt script)
- `setup.sh` (macOS/Linux Bash script)

## Prerequisites

Before running any setup script, make sure you have:

1. **Node.js** (version 14 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

2. **npm** (usually comes with Node.js)
   - Verify installation: `npm --version`

## Setup Methods

### Method 1: Automatic Setup (Recommended)

1. Copy the `src` and `public` folders to your new project directory
2. Copy the setup files to the same directory
3. Choose your platform and run the appropriate setup script:

#### For Windows (PowerShell):
```powershell
# Run PowerShell as Administrator (recommended)
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
.\setup.ps1
```

#### For Windows (Command Prompt):
```cmd
setup.bat
```

#### For macOS/Linux:
```bash
chmod +x setup.sh
./setup.sh
```

#### For any platform (Node.js):
```bash
node setup.js
```

### Method 2: Manual Setup

If you prefer to set up manually:

1. Create a new directory for your project
2. Copy the `src` and `public` folders
3. Create `package.json` with the dependencies (see setup scripts for content)
4. Create `tailwind.config.js` and `postcss.config.js`
5. Run `npm install`
6. Run `npm start`

## Project Structure After Setup

```
your-project-name/
├── node_modules/        # Dependencies (created after npm install)
├── public/              # Public assets (copy from original)
│   ├── favicon.ico
│   ├── index.html
│   ├── manifest.json
│   └── ...
├── src/                 # Source code (copy from original)
│   ├── components/
│   ├── pages/
│   ├── context/
│   ├── hooks/
│   ├── data/
│   ├── utils/
│   └── ...
├── package.json         # Dependencies and scripts (created by setup)
├── tailwind.config.js   # Tailwind CSS configuration (created by setup)
├── postcss.config.js    # PostCSS configuration (created by setup)
├── .gitignore          # Git ignore rules (created by setup)
└── README.md           # Project documentation (created by setup)
```

## Dependencies Installed

The setup scripts will install these dependencies:

### Main Dependencies:
- React 18.2.0
- React Router DOM 6.15.0
- React Scripts 5.0.1
- Heroicons React 2.2.0
- Framer Motion 10.18.0
- React Hot Toast 2.6.0

### Development Dependencies:
- Tailwind CSS (PostCSS7 compatible)
- Autoprefixer
- PostCSS

## Available Scripts

After setup, you can run:

- `npm start` - Start development server (http://localhost:3000)
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App (not recommended)

## Troubleshooting

### Common Issues:

1. **"Node.js not found"**
   - Install Node.js from https://nodejs.org/
   - Restart your terminal/command prompt

2. **"npm install fails"**
   - Try clearing npm cache: `npm cache clean --force`
   - Delete `node_modules` and `package-lock.json`, then run `npm install` again

3. **"Permission denied" on macOS/Linux**
   - Run: `chmod +x setup.sh` before executing
   - Use `sudo` if necessary: `sudo ./setup.sh`

4. **PowerShell execution policy error**
   - Run PowerShell as Administrator
   - Execute: `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`

5. **Port 3000 is already in use**
   - The development server will automatically suggest using port 3001
   - Or manually specify a port: `npm start -- --port 3001`

### If Setup Fails:

1. Manually create `package.json` (copy content from any setup script)
2. Run `npm install`
3. Copy the Tailwind and PostCSS configurations
4. Run `npm start`

## Features Included

The InstaMart app includes:
- 🛒 Shopping cart functionality
- 👤 User authentication and profiles
- 🔍 Product search
- 📍 Location-based services
- ❤️ Wishlist management
- 📋 Order tracking
- 📱 Responsive design
- 🎨 Modern UI with Tailwind CSS

## Development Tips

1. **Hot Reload**: The development server supports hot reload for fast development
2. **Component Structure**: All components are organized in the `src/components/` directory
3. **State Management**: Uses React Context API for state management
4. **Styling**: Uses Tailwind CSS with custom theme colors
5. **Routing**: React Router DOM handles navigation

## Deployment

For production deployment:

1. Run `npm run build`
2. Deploy the contents of the `build/` folder to your hosting service
3. Configure your server to serve `index.html` for all routes (for client-side routing)

## Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Ensure all prerequisites are installed
3. Verify that the `src` and `public` folders are copied correctly
4. Check the browser console for any error messages

## License

MIT License - Feel free to use this project for personal or commercial purposes.