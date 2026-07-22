import { toNextJsHandler } from 'better-auth/next-js';

import { auth } from '@iss/auth';

export const { GET, POST } = toNextJsHandler(auth.handler);
