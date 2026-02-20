import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { searchApolloContacts } from './services/apolloService.js';
import { dedupeAndFilterEligible } from './utils/normalize.js';
import { exportContacts } from './services/exportService.js';
import { pushContactsToAffinityList } from './services/affinityService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.post('/api/prospects/run', async (req, res) => {
  try {
    const criteria = req.body?.criteria || {};
    const limit = Number(req.body?.limit || 300);

    const rawContacts = await searchApolloContacts({ criteria, maxResults: limit });
    const eligibleContacts = dedupeAndFilterEligible(rawContacts);

    const exports = await exportContacts(eligibleContacts);
    const affinity = await pushContactsToAffinityList(eligibleContacts);

    res.json({
      inputCount: rawContacts.length,
      eligibleCount: eligibleContacts.length,
      affinity,
      files: {
        csv: `/api/exports/${exports.csvName}`,
        xlsx: `/api/exports/${exports.xlsxName}`
      }
    });
  } catch (error) {
    res.status(500).json({
      message: 'Pipeline run failed.',
      detail: error.message
    });
  }
});

app.get('/api/exports/:name', (req, res) => {
  const filePath = path.resolve(process.cwd(), 'server/exports', req.params.name);
  res.download(filePath);
});

const clientDist = path.resolve(__dirname, '../../client/dist/client/browser');
app.use(express.static(clientDist));
app.get('*', (req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'));
});

app.listen(port, () => {
  console.log(`Prospect pipeline server listening on port ${port}`);
});
