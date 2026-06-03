// src/middleware/logger.ts

const LOG_ENDPOINT = 'http://4.224.186.213/evaluation-service/logs';

export type LogStack = 'frontend';
export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'fatal';
export type LogPackage =
  | 'api' | 'component' | 'hook' | 'page' | 'state' | 'style'
  | 'auth' | 'config' | 'middleware' | 'utils';

export interface LogPayload {
  stack: LogStack;
  level: LogLevel;
  package: LogPackage;
  message: string;
}

const ALLOWED_STACKS: LogStack[] = ['frontend'];
const ALLOWED_LEVELS: LogLevel[] = ['debug', 'info', 'warn', 'error', 'fatal'];
const ALLOWED_PACKAGES: LogPackage[] = [
  'api', 'component', 'hook', 'page', 'state', 'style',
  'auth', 'config', 'middleware', 'utils',
];

function validate(stack: string, level: string, pkg: string): void {
  if (!ALLOWED_STACKS.includes(stack as LogStack)) throw new Error(`Invalid stack: ${stack}`);
  if (!ALLOWED_LEVELS.includes(level as LogLevel)) throw new Error(`Invalid level: ${level}`);
  if (!ALLOWED_PACKAGES.includes(pkg as LogPackage)) throw new Error(`Invalid package: ${pkg}`);
}

export function Log(
  stack: LogStack,
  level: LogLevel,
  pkg: LogPackage,
  message: string): void {
  try {
    validate(stack, level, pkg);
    let msg = message;
    if (msg.length > 48) {
      msg = msg.substring(0, 45) + '...';
    }
    const payload: LogPayload = { stack, level, package: pkg, message: msg };
    const token = typeof window !== 'undefined' ? localStorage.getItem('cns_access_token') : null;
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    fetch(LOG_ENDPOINT, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    }).catch(() => { /* silent */ });
  } catch {
    /* validation error — silent */
  }
}

export default Log;
