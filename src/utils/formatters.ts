import { Transaction } from '../types/wallet';

export function formatPKR(amount: number, showDecimals = true): string {
  const formatted = new Intl.NumberFormat('en-PK', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(amount);
  return `Rs. ${formatted}`;
}

export function formatTxDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function generateTxRef(): string {
  const num = Math.floor(100000 + Math.random() * 899999);
  return `AQC-${num}`;
}

/**
 * Generates and downloads a branded PNG receipt image with the AlQamar Cash crescent moon logo
 */
export function downloadTransactionReceipt(tx: Transaction, userName: string): void {
  const canvas = document.createElement('canvas');
  const width = 760;
  const height = 980;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Clean off-white paper canvas
  ctx.fillStyle = '#F7F9F8';
  ctx.fillRect(0, 0, width, height);

  // Emerald header band
  ctx.fillStyle = '#0B3D2E';
  ctx.fillRect(0, 0, width, 240);

  // Subtle gold hairline border at bottom of header
  ctx.fillStyle = '#C9A227';
  ctx.fillRect(0, 236, width, 4);

  // Gold Circle + Crescent Moon + Star emblem
  const cx = 110;
  const cy = 115;
  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  ctx.fillStyle = '#C9A227';
  ctx.fill();

  // Crescent cutout in deep emerald
  ctx.beginPath();
  ctx.arc(cx - 3, cy, 24, 0, Math.PI * 2);
  ctx.fillStyle = '#0B3D2E';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx + 8, cy - 3, 21, 0, Math.PI * 2);
  ctx.fillStyle = '#C9A227';
  ctx.fill();

  //Wait—invert so crescent itself is emerald or cream inside gold circle:
  // Redraw crisp white/emerald crescent inside gold ring:
  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  ctx.fillStyle = '#C9A227';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, 36, 0, Math.PI * 2);
  ctx.fillStyle = '#0B3D2E';
  ctx.fill();

  // White/Gold crescent moon
  ctx.beginPath();
  ctx.arc(cx - 2, cy, 20, 0, Math.PI * 2);
  ctx.fillStyle = '#FBF6E6';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx + 7, cy - 4, 17, 0, Math.PI * 2);
  ctx.fillStyle = '#0B3D2E';
  ctx.fill();

  // Small gold star
  ctx.beginPath();
  ctx.arc(cx + 12, cy - 6, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = '#C9A227';
  ctx.fill();

  // Brand Title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('AlQamar Cash', 175, 108);

  ctx.fillStyle = '#E2C04D';
  ctx.font = '600 20px "Noto Sans Arabic", sans-serif';
  ctx.fillText('القمر کیش  ·  Official Digital Receipt', 175, 144);

  // Main white receipt card
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#DCE5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(48, 195, width - 96, 720, 20);
  ctx.fill();
  ctx.stroke();

  // Status text
  ctx.fillStyle = tx.status === 'Success' ? '#0B3D2E' : tx.status === 'Pending' ? '#B45309' : '#B91C1C';
  ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    tx.status === 'Success' ? '✓ TRANSACTION CONFIRMED' : tx.status.toUpperCase(),
    width / 2,
    252
  );

  // Big Amount
  ctx.fillStyle = '#0E241C';
  ctx.font = 'bold 46px "JetBrains Mono", monospace';
  ctx.fillText(formatPKR(tx.amount), width / 2, 316);

  ctx.fillStyle = '#52665E';
  ctx.font = '500 18px "DM Sans", sans-serif';
  ctx.fillText(tx.title, width / 2, 354);

  // Divider
  ctx.strokeStyle = '#E5EBE8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(88, 388);
  ctx.lineTo(width - 88, 388);
  ctx.stroke();

  // Key-value rows
  const rows: [string, string][] = [
    ['Transaction ID', tx.txRef],
    ['Date & Time', formatTxDate(tx.dateISO)],
    ['Account Holder', userName],
    ['Counterparty', tx.counterparty],
    ['Account / Number', tx.accountOrNumber],
    ['Method', tx.method || 'AlQamar Wallet'],
    ['Purpose', tx.purpose || 'Payment'],
    ['Transaction Fee', tx.fee === 0 ? 'Rs. 0.00 (Free)' : formatPKR(tx.fee)],
    ['Total Debited', formatPKR(tx.amount + tx.fee)],
  ];

  ctx.textAlign = 'left';
  let y = 438;
  rows.forEach(([label, val]) => {
    ctx.fillStyle = '#5D726A';
    ctx.font = '500 18px "DM Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, 88, y);

    ctx.fillStyle = '#0E241C';
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(val, width - 88, y);
    y += 48;
  });

  // Footer note
  ctx.textAlign = 'center';
  ctx.fillStyle = '#6A7D76';
  ctx.font = '500 15px "DM Sans", sans-serif';
  ctx.fillText('AlQamar Cash - القمر کیش · اپنا پیسہ، اپنی حفاظت', width / 2, 948);

  const link = document.createElement('a');
  link.download = `${tx.txRef}-AlQamarCash-Receipt.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
