/** Plays many games at once, one per processor core. */
import { availableParallelism } from 'node:os';
import { Worker } from 'node:worker_threads';
import { SEEDS, summarize, type Player, type SimResult, type Summary } from './players.ts';

interface Job {
  player: Player;
  seed: number;
  start: string;
  levelId: string;
}

function playInWorker(job: Job): Promise<SimResult> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./worker.ts', import.meta.url), { workerData: job });
    worker.once('message', resolve);
    worker.once('error', reject);
  });
}

/** One summary per player and start, each the average of all seeds. */
export async function simulate(players: Player[], starts: string[], levelId = 'earth'): Promise<Summary[]> {
  const jobs: Job[] = players.flatMap((player) => starts.flatMap((start) => SEEDS.map((seed) => ({ player, seed, start, levelId }))));
  const results: SimResult[] = Array(jobs.length);
  let next = 0;
  const lane = async (): Promise<void> => {
    while (next < jobs.length) {
      const job = next++;
      results[job] = await playInWorker(jobs[job]);
    }
  };
  await Promise.all(Array.from({ length: availableParallelism() }, lane));
  return Array.from({ length: jobs.length / SEEDS.length }, (_, i) =>
    summarize(results.slice(i * SEEDS.length, (i + 1) * SEEDS.length)));
}
