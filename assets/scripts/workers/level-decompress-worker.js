importScripts("../libs/pako.min.js");

self.onmessage = (event) => {
  const { id, buffer } = event.data || {};
  try {
    const inflated = self.pako.inflate(new Uint8Array(buffer));
    const text = new TextDecoder().decode(inflated);
    self.postMessage({ id, text });
  } catch (error) {
    self.postMessage({
      id,
      error: error instanceof Error ? error.message : String(error)
    });
  }
};
