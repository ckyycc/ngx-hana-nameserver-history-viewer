#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Color output functions
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

// Remove directory function
function removeDirectory(dirPath) {
  if (fs.existsSync(dirPath)) {
    log(`Removing directory: ${dirPath}`, 'yellow');
    fs.rmSync(dirPath, { recursive: true, force: true });
    log(`✓ Directory removed: ${dirPath}`, 'green');
  } else {
    log(`Directory does not exist, skipping removal: ${dirPath}`, 'cyan');
  }
}

// Copy directory function
function copyDirectory(src, dest) {
  log(`Copying ${src} to ${dest}`, 'yellow');
  
  // Ensure the parent directory of the destination exists
  const destParent = path.dirname(dest);
  if (!fs.existsSync(destParent)) {
    fs.mkdirSync(destParent, { recursive: true });
  }
  
  // Copy directory
  fs.cpSync(src, dest, { recursive: true });
  log(`✓ Copied ${src} to ${dest}`, 'green');
}

// Execute command function
function runCommand(command) {
  log(`Executing command: ${command}`, 'blue');
  try {
    execSync(command, { stdio: 'inherit' });
    log(`✓ Command executed successfully: ${command}`, 'green');
  } catch (error) {
    log(`✗ Command execution failed: ${command}`, 'red');
    log(`Error message: ${error.message}`, 'red');
    process.exit(1);
  }
}

// Main function
function main() {
  // Get environment parameter from command line arguments
  const environment = process.argv[2];
  
  if (!environment || !['qa', 'prod'].includes(environment)) {
    log('✗ Please specify environment: qa or prod', 'red');
    log('Usage: node build-and-deploy.js <environment>', 'yellow');
    log('Example: node build-and-deploy.js qa', 'yellow');
    log('Example: node build-and-deploy.js prod', 'yellow');
    process.exit(1);
  }
  
  log(`Starting build and deploy process for ${environment.toUpperCase()} environment...`, 'magenta');
  
  try {
    // Step 1: Remove dist/ngx-hana-nameserver-history-viewer directory
    const distDir = path.join(process.cwd(), 'dist', 'ngx-hana-nameserver-history-viewer');
    removeDirectory(distDir);
    
    // Step 2: Run npm run build:prd
    runCommand('npm run build:prod');
    
    // Step 3: Remove server/app/ngx-hana-nameserver-history-viewer directory
    const serverDir = path.join(process.cwd(), 'server', 'app', 'ngx-hana-nameserver-history-viewer');
    removeDirectory(serverDir);
    
    // Step 4: Copy dist/ngx-hana-nameserver-history-viewer to server/app/ngx-hana-nameserver-history-viewer
    if (!fs.existsSync(distDir)) {
      log(`✗ Build directory does not exist: ${distDir}`, 'red');
      log('Please ensure npm run build:prd command executed successfully', 'red');
      process.exit(1);
    }
    
    copyDirectory(distDir, serverDir);
    
    // Step 5: Change to server directory and run cf push with appropriate manifest
    log(`Changing to server directory and deploying to Cloud Foundry (${environment.toUpperCase()})...`, 'magenta');
    const serverPath = path.join(process.cwd(), 'server');
    
    if (!fs.existsSync(serverPath)) {
      log(`✗ Server directory does not exist: ${serverPath}`, 'red');
      process.exit(1);
    }
    
    // Select manifest file based on environment
    const manifestFile = environment === 'prod' ? '.\\manifest-prod.yaml' : '.\\manifest-qa.yaml';
    const cfCommand = `cd server && cf push nshviewer -f ${manifestFile}`;
    
    log(`Using manifest file: ${manifestFile}`, 'cyan');
    runCommand(cfCommand);
    
    log(`✓ Build and deploy process completed for ${environment.toUpperCase()} environment!`, 'green');
    
  } catch (error) {
    log(`✗ Process execution failed: ${error.message}`, 'red');
    process.exit(1);
  }
}

// Run main function
main();
