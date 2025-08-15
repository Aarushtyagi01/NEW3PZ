const { spawn } = require('child_process');
const path = require('path');

console.log('🍕 Starting Pizza Delivery App (Simple Mode)...\n');

function startBackend() {
  return new Promise((resolve, reject) => {
    console.log('📡 Starting Backend Server...');
    const backend = spawn('node', ['backend/server.js'], {
      cwd: __dirname,
      stdio: 'inherit',
      shell: true
    });
    
    backend.on('error', (error) => {
      console.error('❌ Backend error:', error);
      reject(error);
    });
    
    // Give backend time to start
    setTimeout(() => {
      console.log('✅ Backend should be running on http://localhost:5000');
      resolve();
    }, 3000);
  });
}

function startFrontend() {
  return new Promise((resolve, reject) => {
    console.log('🎨 Starting Frontend Application...');
    const frontend = spawn('npm', ['start'], {
      cwd: path.join(__dirname, 'frontend'),
      stdio: 'inherit',
      shell: true
    });
    
    frontend.on('error', (error) => {
      console.error('❌ Frontend error:', error);
      reject(error);
    });
    
    // Give frontend time to start
    setTimeout(() => {
      console.log('✅ Frontend should be running on http://localhost:3000');
      resolve();
    }, 5000);
  });
}

async function startProject() {
  try {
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
          console.error('❌ Failed to install frontend dependencies');
          reject(new Error(`Install failed with code ${code}`));
        }
      });
    });
    
    await startBackend();
    await startFrontend();
    
    console.log('\n🎉 Pizza Delivery App is starting up!');
    console.log('📱 Frontend: http://localhost:3000');
    console.log('🔧 Backend: http://localhost:5000');
    console.log('\n💡 Note: Running in simple mode without MongoDB');
    console.log('🔑 Test Accounts:');
    console.log('   Admin: admin@pizza.com / admin123');
    console.log('   User: user@pizza.com / user123');
    console.log('\n💳 Razorpay: Using dummy test keys for testing');
    console.log('\n⏳ Please wait for both services to fully start...');
    
  } catch (error) {
    console.error('❌ Failed to start project:', error);
    process.exit(1);
  }
}

startProject(); 