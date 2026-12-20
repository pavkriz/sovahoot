import QRCode from 'qrcode'

/** SVG markup of a QR code for the given URL (black on white, one-module quiet zone). */
export function qrSvg(url: string): Promise<string> {
  return QRCode.toString(url, { type: 'svg', margin: 1, errorCorrectionLevel: 'M' })
}
