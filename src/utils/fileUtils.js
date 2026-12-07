// fileUtils.js
// Small helper functions for working with files in the browser.

// Read a file the user selected and return its bytes (Uint8Array).
export async function readFileAsBytes(file) {
  const arrayBuffer = await file.arrayBuffer();
  return new Uint8Array(arrayBuffer);
}

// Read a file the user selected and return its content as text.
export async function readFileAsText(file) {
  return await file.text();
}

// Make the browser download some data as a file.
export function downloadFile(data, fileName) {
  const blob = new Blob([data]);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

// Show a size in bytes as a readable text, like "1.50 MB".
export function formatSize(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}
