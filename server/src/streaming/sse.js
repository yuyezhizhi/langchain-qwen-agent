// SSE streaming utilities
export class SSEStreamer {
  constructor(res) {
    this.res = res;
    this.closed = false;
  }

  emit(event, data) {
    if (this.closed) return;
    this.res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    this.res.write('event: close\ndata: {}\n\n');
    this.res.end();
  }
}
