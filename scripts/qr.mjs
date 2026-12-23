// Usage: npm run qr -- https://your-domain.pl   → qr/skinmood-qr.svg and .png for printing
import { mkdir } from 'node:fs/promises';
import QRCode from 'qrcode';

const url = process.argv[2];
if (!url?.startsWith('https://')) {
  console.error('Usage: npm run qr -- https://your-domain.pl');
  process.exit(1);
}
await mkdir('qr', { recursive: true });
const options = { errorCorrectionLevel: 'Q', margin: 4, color: { dark: '#231f21', light: '#ffffff' } };
await QRCode.toFile('qr/skinmood-qr.svg', url, options);
await QRCode.toFile('qr/skinmood-qr.png', url, { ...options, width: 2000 });
console.log(`QR code for ${url} saved in qr/`);
