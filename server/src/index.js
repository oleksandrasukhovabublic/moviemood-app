import app from './app.js';
import { config } from './config/index.js';

app.listen(config.port, () => {
  console.log(`MovieMood API: http://localhost:${config.port}/api`);
});
