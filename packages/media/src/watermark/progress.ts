import type { WorkerStage } from './types.js';

export interface ProgressReport {
  stage: WorkerStage;
  progress: number;
  heartbeatAt: Date;
  detail?: string | undefined;
}

/**
 * Tracks watermark job progress and emits a throttled heartbeat. Workers must
 * persist progress every few seconds and check cancellation between stages.
 */
export class ProgressTracker {
  private lastEmittedAt = 0;
  private current: ProgressReport;

  constructor(
    private readonly onProgress: (report: ProgressReport) => Promise<void> | void,
    private readonly minEmitIntervalMs = 2000,
  ) {
    this.current = {
      stage: 'VALIDATING',
      progress: 0,
      heartbeatAt: new Date(),
    };
  }

  get stage(): WorkerStage {
    return this.current.stage;
  }

  get progress(): number {
    return this.current.progress;
  }

  async setStage(stage: WorkerStage, detail?: string): Promise<void> {
    this.current = { stage, progress: this.stageProgress(stage), heartbeatAt: new Date(), detail };
    await this.emit(true);
  }

  async setProgress(progress: number, detail?: string): Promise<void> {
    this.current = {
      ...this.current,
      progress: Math.max(0, Math.min(100, progress)),
      detail,
      heartbeatAt: new Date(),
    };
    await this.emit(false);
  }

  private stageProgress(stage: WorkerStage): number {
    const order: WorkerStage[] = [
      'VALIDATING',
      'DOWNLOADING',
      'PROBING',
      'REMOVING_WATERMARK',
      'DETECTING',
      'WAITING_FOR_MASK_CONFIRMATION',
      'PROCESSING',
      'VALIDATING_OUTPUT',
      'UPLOADING',
      'FINALIZING',
      'COMPLETED',
    ];
    return Math.round((order.indexOf(stage) / (order.length - 1)) * 100);
  }

  private async emit(force: boolean): Promise<void> {
    const now = Date.now();
    if (force || now - this.lastEmittedAt >= this.minEmitIntervalMs) {
      this.lastEmittedAt = now;
      await this.onProgress({ ...this.current });
    }
  }
}

export class CancellationError extends Error {
  constructor() {
    super('job cancelled');
    this.name = 'CancellationError';
    Object.assign(this, { code: 'cancelled' });
  }
}

/**
 * Cancellation token checked between stages and inside long loops. Throws
 * CancellationError when the job's cancelRequestedAt has been set.
 */
export class CancellationToken {
  private cancelledFlag = false;

  constructor(private readonly checkCancelled: () => boolean | Promise<boolean>) {}

  async throwIfCancelled(): Promise<void> {
    const value = await this.checkCancelled();
    if (value) {
      this.cancelledFlag = true;
      throw new CancellationError();
    }
  }

  get isCancelled(): boolean {
    return this.cancelledFlag;
  }
}
