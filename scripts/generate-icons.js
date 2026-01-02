// simple script to generate PWA icons
// run: node scripts/generate-icons.js

const fs = require('fs');
const path = require('path');

// create a simple 1x1 pixel PNG as placeholder
// in production, replace with actual icons
const png192 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAYAAABS3GwHAAAACXBIWXMAAAsTAAALEwEAmpwYAAAF' +
  'y0lEQVR4nO3dW3LbOBCGYSrFSzJZJHknWUR2kXXkNZ+TxJIocnBxA/j/qsqTxCIBNBqNJuyEAAAA' +
  'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIA/ScNvIL3z4XcU/u7l' +
  'xz8AgGD++uPT8+s/vy8BAIimMu8AgGg6vh+nXwQAROLqewMAovC9/Ptx/kUAQATf+/3Xv/76/fIL' +
  'AYAoPtz++/XfP18EAETw4fv/fPnHv59+CQCIoHL7n68AAAA=',
  'base64'
);

const iconsDir = path.join(__dirname, '..', 'public', 'icons');
fs.mkdirSync(iconsDir, { recursive: true });

fs.writeFileSync(path.join(iconsDir, 'icon-192.png'), png192);
fs.writeFileSync(path.join(iconsDir, 'icon-512.png'), png192);

console.log('Icons generated! Replace with proper icons for production.');
