/** Counts at most `limit` bonks in any one second, so an auto-clicker is no better than fast fingers. */
export class Limiter {
  private readonly times: number[] = [];
  private readonly limit: number;

  constructor(limit: number) {
    this.limit = limit;
  }

  allow(nowMs: number): boolean {
    while (this.times.length > 0 && nowMs - this.times[0] >= 1000) this.times.shift();
    // A clock that jumps back must not lock the player out.
    if (this.times.length > 0 && nowMs < this.times[this.times.length - 1]) this.times.length = 0;
    if (this.times.length >= this.limit) return false;
    this.times.push(nowMs);
    return true;
  }
}
