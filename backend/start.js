const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting Pizza Delivery Backend...');

// Install dependencies if node_modules doesn't exist
const installDeps = spawn('npm', ['install'], {
  cwd: path.join(__dirname),
  stdio: 'inherit',
  shell: true
});

installDeps.on('close', (code) => {
  if (code === 0) {
    console.log('✅ Dependencies installed successfully');
    
    // Start the server
    const startServer = spawn('npm', ['run', 'dev'], {
      cwd: path.join(__dirname),
      stdio: 'inherit',
      shell: true
    });

    startServer.on('error', (error) => {
      console.error('❌ Error starting server:', error);
    });

    startServer.on('close', (code) => {
      console.log(`Server process exited with code ${code}`);
    });
  } else {
    console.error('❌ Failed to install dependencies');
  }
});

installDeps.on('error', (error) => {
  console.error('❌ Error installing dependencies:', error);
}); 