/**
 * Notices when tracking has gone silent.
 *
 * When the browser restarts its graphics process (heavy load, waking from
 * sleep), camera frames stop coming, without any error. The page then looked
 * alive but never saw the dancer again.
 */

const SILENT_CHECKS = 3;

export class StallWatch {
  #onStalled;
  #silentChecks = 0;
  #stalls = 0; // in a row, without an answer in between

  constructor(onStalled) {
    this.#onStalled = onStalled;
  }

  /** Tracking works. */
  answered() {
    this.#silentChecks = 0;
    this.#stalls = 0;
  }

  /** Starts counting afresh, for example after a pause. */
  restart() {
    this.#silentChecks = 0;
  }

  /** Call once a second. Hidden pages get no camera frames, so they don't count. */
  check(pageHidden) {
    this.#silentChecks = pageHidden ? 0 : this.#silentChecks + 1;
    if (this.#silentChecks < SILENT_CHECKS) return;
    this.#silentChecks = 0;
    this.#stalls += 1;
    this.#onStalled(this.#stalls);
  }
}
