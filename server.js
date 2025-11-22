const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'objects.json');

async function ensureDataFile(){
  try{
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.access(DATA_FILE).catch(async ()=>{
      await fs.writeFile(DATA_FILE, JSON.stringify({ objects: [], updatedAt: Date.now() }, null, 2));
    });
  }catch(err){
    console.error('Error ensuring data file:', err);
  }
}

app.get('/api/objects', async (req, res) => {
  try{
    await ensureDataFile();
    const txt = await fs.readFile(DATA_FILE, 'utf8');
    res.type('application/json').send(txt);
  }catch(err){
    console.error(err);
    res.status(500).send({error:'failed to read data'});
  }
});

// Save (replace all objects). body: { objects: [ {...} ] }
app.post('/api/objects', async (req, res) => {
  try{
    const payload = req.body || {};
    if(!Array.isArray(payload.objects)) return res.status(400).send({ error: 'objects must be an array' });

    const doc = {
      objects: payload.objects,
      updatedAt: Date.now()
    };
    await ensureDataFile();
    await fs.writeFile(DATA_FILE, JSON.stringify(doc, null, 2), 'utf8');
    res.send({ status: 'ok', updatedAt: doc.updatedAt });
  }catch(err){
    console.error(err);
    res.status(500).send({ error: 'failed to save' });
  }
});

// quick endpoint to fetch updatedAt only
app.get('/api/objects/updatedAt', async (req, res) => {
  try{
    await ensureDataFile();
    const txt = await fs.readFile(DATA_FILE, 'utf8');
    const obj = JSON.parse(txt);
    res.send({ updatedAt: obj.updatedAt || 0 });
  }catch(err){
    console.error(err);
    res.status(500).send({ error: 'failed' });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
