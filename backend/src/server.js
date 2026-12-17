import app from './app.js';
import { connectDb } from './config/db.js';
import { getConfig } from './config/env.js';

await connectDb();
app.listen(getConfig().port, () => console.log('API escuchando'));
