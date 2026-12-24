/** One fake player on one processor core. */
import { parentPort, workerData } from 'node:worker_threads';
import { play, type Player } from './players.ts';

const { player, seed, start, levelId } = workerData as { player: Player; seed: number; start: string; levelId: string };
parentPort!.postMessage(play(player, seed, start, levelId));
