const { spawn } = require('child_process');
const path = require('path');

console.log('🍕 Starting Pizza Delivery Full-Stack Application...\n');

// Function to start backend
function startBackend() {
  console.log('📡 Starting Backend Server...');
  return new Promise((resolve, reject) => {
    const backend = spawn('node', ['start.js'], {
      cwd: path.join(__dirname, 'backend'),
      stdio: 'inherit',
      shell: true
    });

    backend.on('error', (error) => {
      console.error('❌ Backend error:', error);
      reject(error);
    });

    // Wait a bit for backend to start
    setTimeout(() => {
      console.log('✅ Backend should be running on http://localhost:5000');
      resolve();
    }, 5000);
  });
}

// Function to start frontend
function startFrontend() {
  console.log('🎨 Starting Frontend Application...');
  return new Promise((resolve, reject) => {
    const frontend = spawn('npm', ['start'], {
      cwd: path.join(__dirname, 'frontend'),
      stdio: 'inherit',
      shell: true
    });

    frontend.on('error', (error) => {
      console.error('❌ Frontend error:', error);
      reject(error);
    });

    frontend.on('close', (code) => {
      console.log(`Frontend process exited with code ${code}`);
    });

    // Wait a bit for frontend to start
    setTimeout(() => {
      console.log('✅ Frontend should be running on http://localhost:3000');
      resolve();
    }, 8000);
  });
}

// Main startup sequence
async function startProject() {
  try {
    // Install frontend dependencies first
    console.log('📦 Installing Frontend Dependencies...');
    await new Promise((resolve, reject) => {
      const install = spawn('npm', ['install'], {
        cwd: path.join(__dirname, 'frontend'),
        stdio: 'inherit',
        shell: true
      });

      install.on('close', (code) => {
        if (code === 0) {
          console.log('✅ Frontend dependencies installed');
          resolve();
        } else {
          reject(new Error('Failed to install frontend dependencies'));
        }
      });
    });

    // Start backend
    await startBackend();

    // Start frontend
    await startFrontend();

    console.log('\n🎉 Pizza Delivery App is starting up!');
    console.log('📱 Frontend: http://localhost:3000');
    console.log('🔧 Backend: http://localhost:5000');
    console.log('\n⏳ Please wait for both services to fully start...');

  } catch (error) {
    console.error('❌ Failed to start project:', error);
    process.exit(1);
  }
}

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down Pizza Delivery App...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down Pizza Delivery App...');
  process.exit(0);
});

// Start the project
startProject(); 