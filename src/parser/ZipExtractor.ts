// ZIP extraction layer using JSZip

import JSZip from 'jszip';

export class ZipExtractor {
  private zip: JSZip | null = null;

  async load(input: File | ArrayBuffer | Blob): Promise<void> {
    const data = input instanceof File
      ? await input.arrayBuffer()
      : input instanceof Blob
        ? await input.arrayBuffer()
        : input;
    this.zip = await JSZip.loadAsync(data);
  }

  async getFileAsText(path: string): Promise<string | null> {
    if (!this.zip) throw new Error('ZIP not loaded');
    const file = this.zip.file(path);
    if (!file) return null;
    return file.async('text');
  }

  async getFileAsBase64(path: string): Promise<string | null> {
    if (!this.zip) throw new Error('ZIP not loaded');
    const file = this.zip.file(path);
    if (!file) return null;
    return file.async('base64');
  }

  async getFileAsArrayBuffer(path: string): Promise<ArrayBuffer | null> {
    if (!this.zip) throw new Error('ZIP not loaded');
    const file = this.zip.file(path);
    if (!file) return null;
    return file.async('arraybuffer');
  }

  listFiles(): string[] {
    if (!this.zip) return [];
    const files: string[] = [];
    this.zip.forEach((relativePath, _file) => {
      if (!_file.dir) {
        files.push(relativePath);
      }
    });
    return files;
  }

  fileExists(path: string): boolean {
    if (!this.zip) return false;
    return this.zip.file(path) !== null;
  }
}
