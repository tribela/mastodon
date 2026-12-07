//
// Tools for performance debugging, only enabled in development mode.
// Open up Chrome Dev Tools, then Timeline, then User Timing to see output.

import { isDevelopment } from './environment';

export function start(name: string) {
  if (isDevelopment()) {
    performance.mark(name);
  }
}

export function stop(name: string) {
  if (isDevelopment()) {
    performance.measure(name, name);
  }
}
