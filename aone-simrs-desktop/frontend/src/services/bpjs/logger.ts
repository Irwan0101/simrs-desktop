declare global {
  interface Window {
    go?: { main?: { App?: Record<string, (...args: any[]) => Promise<any>> } };
  }
}

export interface BpjsLogEntry {
  serviceName: string;
  endpoint: string;
  requestPayload: string;
  responsePayload: string;
  status: 'success' | 'failed';
  errorMessage?: string;
}

export class BpjsLogger {
  private buffer: BpjsLogEntry[] = [];
  private flushing = false;
  private maxBuffer = 20;

  async log(entry: BpjsLogEntry): Promise<void> {
    this.buffer.push(entry);
    if (this.buffer.length >= this.maxBuffer) {
      await this.flush();
    }
  }

  async flush(): Promise<void> {
    if (this.flushing || this.buffer.length === 0) return;
    this.flushing = true;
    const batch = this.buffer.splice(0, this.maxBuffer);
    try {
      if (window.go?.main?.App?.LogBpjsSyncBatch) {
        await window.go.main.App.LogBpjsSyncBatch(batch);
      }
    } catch {
      this.buffer.unshift(...batch);
    } finally {
      this.flushing = false;
    }
  }

  async findLogs(
    serviceName: string,
    limit: number = 50,
  ): Promise<any[]> {
    try {
      if (window.go?.main?.App?.FindBpjsLogs) {
        const res = await window.go.main.App.FindBpjsLogs(serviceName, limit);
        return res || [];
      }
    } catch {
      // fallback
    }
    return [];
  }

  async countFailed(): Promise<number> {
    try {
      if (window.go?.main?.App?.CountFailedBpjsLogs) {
        return (await window.go.main.App.CountFailedBpjsLogs()) || 0;
      }
    } catch {
      // fallback
    }
    return 0;
  }

  async retryLog(id: number): Promise<void> {
    try {
      if (window.go?.main?.App?.RetryBpjsLog) {
        await window.go.main.App.RetryBpjsLog(id);
      }
    } catch {
      // fallback
    }
  }
}

export const bpjsLog = new BpjsLogger();
