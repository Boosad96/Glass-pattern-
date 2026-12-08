/// <reference lib="webworker" />
import { createPDF } from '../lib/pdf';
const worker = self as unknown as DedicatedWorkerGlobalScope;
worker.onmessage = async (event) => {
  try {
    const { pattern, project, options } = event.data;
    const bytes = await createPDF(pattern, project, options);
    worker.postMessage({ bytes }, [bytes.buffer as ArrayBuffer]);
  } catch (error) {
    worker.postMessage({ error: error instanceof Error ? error.message : 'Unable to create PDF' });
  }
};
