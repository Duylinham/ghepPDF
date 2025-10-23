
export interface AppFile {
  id: string;
  file: File;
}

// Extend the Window interface to include PDFLib loaded from a CDN
// We use 'any' as we don't have the types from the CDN script at compile time.
declare global {
  interface Window {
    PDFLib: any;
  }
}
