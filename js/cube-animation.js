// Serialise turns and cancel stale steps whenever the user switches activities.
export class Sequencer {
  constructor(view) {
    this.view = view;
    this.jobs = [];
    this.generation = 0;
  }
  get busy() {
    return !!this.current || this.jobs.length > 0;
  }
  cancel() {
    this.generation++;
    this.jobs.length = 0;
    this.view.cancel();
    this.current = null;
  }
  queue(task) {
    if (this.jobs.length > 320) return;
    this.jobs.push(task);
    this.drain();
  }
  async drain() {
    if (this.current) return;
    const n = this.generation;
    while (n === this.generation && this.jobs.length) {
      this.current = this.jobs.shift();
      try {
        await this.current(() => this.generation === n);
      } catch (e) {
        console.error(e);
        this.onError?.(e);
      }
    }
    if (n === this.generation) this.current = null;
  }
}
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
