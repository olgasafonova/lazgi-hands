/**
 * Perform-mode sound: Gulsanam Mamazoitova's Lazgi over a low drone.
 *
 * The music plays through a hidden <video> element on purpose: Descript
 * records audio from <video> but not from <audio>.
 */

import { Drone } from './drone.js';

const MUSIC_VOLUME = 0.5;

export class Sound {
  #musicUrl;
  #player = null;
  #drone = new Drone();

  constructor(musicUrl) {
    this.#musicUrl = musicUrl;
  }

  /** Call from a click or key press: browsers block sound otherwise. */
  setPlaying(playing) {
    if (playing) this.#play();
    else this.#stop();
  }

  #play() {
    this.#player ??= this.#createPlayer();
    this.#player.play().catch((err) => console.warn('Music did not start:', err.message));
    this.#drone.start();
  }

  #stop() {
    this.#drone.stop();
    if (!this.#player) return;
    this.#player.pause();
    this.#player.currentTime = 0;
  }

  #createPlayer() {
    const player = document.createElement('video');
    player.src = this.#musicUrl;
    player.loop = true;
    player.volume = MUSIC_VOLUME;
    player.playsInline = true;
    player.hidden = true;
    document.body.append(player);
    return player;
  }
}
