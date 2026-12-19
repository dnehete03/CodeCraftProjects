import QRCode from 'qrcode';

/**
 * Generates a base64 DataURL representing the QR code for a given text.
 * Contains verification URL and invoice details.
 */
export async function generateQRCode(text: string): Promise<string> {
  try {
    const dataUrl = await QRCode.toDataURL(text, {
      margin: 1,
      width: 150,
      color: {
        dark: '#1e293b', // Slate 800
        light: '#ffffff',
      },
    });
    return dataUrl;
  } catch (error) {
    console.error('[QRGenerator] Error generating QR Code:', error);
    throw new Error('Failed to generate QR Code');
  }
}
