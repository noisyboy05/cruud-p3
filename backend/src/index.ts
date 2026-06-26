import 'dotenv/config';

import { createServer } from './infrastructure/http/server';

const port = Number(process.env.PORT ?? 3000);

const app = createServer();

app.listen(port, () => {
  console.log(`[pharmadash-api] listening on http://localhost:${port}`);
});
