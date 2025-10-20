function formatArgs(args) {
  return [new Date().toISOString(), ...args];
}

export function info(...args) {
  console.log(...formatArgs(args));
}

export function warn(...args) {
  console.warn(...formatArgs(args));
}

export function error(...args) {
  console.error(...formatArgs(args));
}
