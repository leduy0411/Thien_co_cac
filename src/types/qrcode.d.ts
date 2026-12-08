declare module 'qrcode' {
  export type QRCodeErrorCorrectionLevel =
    | 'low'
    | 'medium'
    | 'quartile'
    | 'high'
    | 'L'
    | 'M'
    | 'Q'
    | 'H';

  export interface QRCodeColorOptions {
    dark?: string;
    light?: string;
  }

  export interface QRCodeRenderersOptions {
    errorCorrectionLevel?: QRCodeErrorCorrectionLevel;
    margin?: number;
    scale?: number;
    width?: number;
    color?: QRCodeColorOptions;
  }

  export interface QRCodeToDataURLOptions extends QRCodeRenderersOptions {
    type?: 'image/png' | 'image/jpeg' | 'image/webp';
  }

  export interface QRCodeToStringOptions extends QRCodeRenderersOptions {
    type?: 'utf8' | 'svg' | 'terminal';
  }

  export function toDataURL(
    text: string,
    options?: QRCodeToDataURLOptions
  ): Promise<string>;

  export function toString(
    text: string,
    options?: QRCodeToStringOptions
  ): Promise<string>;

  export function toCanvas(
    canvas: HTMLCanvasElement,
    text: string,
    options?: QRCodeRenderersOptions
  ): Promise<void>;
}
