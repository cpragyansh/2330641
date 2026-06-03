// src/config/constants.ts
export const BASE_URL = 'http://4.224.186.213/evaluation-service';

export const NOTIFICATION_TYPES = {
  PLACEMENT: 'Placement',
  RESULT: 'Result',
  EVENT: 'Event',
} as const;

export type NotificationType = typeof NOTIFICATION_TYPES[keyof typeof NOTIFICATION_TYPES];

export const PRIORITY_MAP: Record<string, number> = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

export const TOP_N_OPTIONS = [10, 15, 20] as const;
export type TopNOption = typeof TOP_N_OPTIONS[number];

export const STORAGE_KEYS = {
  CLIENT_ID: 'cns_client_id',
  CLIENT_SECRET: 'cns_client_secret',
  ACCESS_TOKEN: 'cns_access_token',
  USER_EMAIL: 'cns_user_email',
  USER_NAME: 'cns_user_name',
  ROLL_NO: 'cns_roll_no',
} as const;

export const ROLL_NUMBER = '2330641';

export const AUTH_CREDENTIALS = {
  email: 'cpragyansh@gmail.com',
  name: 'Pragyansh Chauhan',
  rollNo: '2330641',
  accessCode: 'nwwsKx',
  clientID: '33f06175-45d9-413e-8b39-03772f138eb4',
  clientSecret: 'FgrDvmmNzqzvUqyD',
};
