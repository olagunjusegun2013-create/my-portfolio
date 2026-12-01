const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const DATA_DIR = path.join(__dirname, 'data');
const PROJECTS_FILE = path.join(DATA_DIR, 'projects.json');
const allowedFiles = new Set(['/index.html', '/styles.css', '/script.js']);
const VALID_ACCENTS = new Set(['c1', 'c2', 'c3', 'c4', 'c5']);

app.use(express.json({ limit: '1mb' }));
app.use('/src/assets/images', express.static(path.join(__dirname, 'src', 'assets', 'images')));
app.use('/assets/aistudio', express.static(path.join(__dirname, 'public', 'assets', 'aistudio')));

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(PROJECTS_FILE)) {
    fs.writeFileSync(PROJECTS_FILE, '[]\n', 'utf8');
  }
}

function readProjects() {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(PROJECTS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function writeProjects(list) {
  ensureDataFile();
  fs.writeFileSync(PROJECTS_FILE, JSON.stringify(list, null, 2) + '\n', 'utf8');
}

function cleanText(val, maxLen) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function cleanSafeUrl(val, allowDataImage) {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim().slice(0, allowDataImage ? 450000 : 500);
  if (!trimmed) return '';
  if (allowDataImage && /^\/src\/assets\/images\/[A-Za-z0-9_./-]+\.(png|jpe?g|webp|gif)$/i.test(trimmed) && !trimmed.includes('..')) {
    return trimmed;
  }
  if (allowDataImage && /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch (err) {
    return '';
  }
  return '';
}

function cleanTools(val) {
  const arr = Array.isArray(val)
    ? val
    : typeof val === 'string'
      ? val.split(',')
      : [];
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    const t = cleanText(String(item || ''), 40);
    if (t && !seen.has(t.toLowerCase())) {
      seen.add(t.toLowerCase());
      out.push(t);
    }
    if (out.length >= 10) break;
  }
  return out;
}

function validateProjectPayload(body) {
  if (!body || typeof body !== 'object') {
    return { error: 'Invalid project payload.' };
  }
  const title = cleanText(body.title, 120);
  const summary = cleanText(body.summary, 1000);
  if (!title) return { error: 'Project title is required.' };
  if (!summary) return { error: 'Project summary is required.' };

  const category = cleanText(body.category, 48) || 'Web Development';
  const completedAt = cleanText(body.completedAt, 32) || new Date().toISOString().slice(0, 7);
  const notes = cleanText(body.notes, 2000);
  const tools = cleanTools(body.tools);
  const liveUrl = cleanSafeUrl(body.liveUrl, false);
  const repoUrl = cleanSafeUrl(body.repoUrl, false);
  const coverImage = cleanSafeUrl(body.coverImage, true);
  const accent = VALID_ACCENTS.has(body.accent) ? body.accent : 'c1';

  return {
    data: {
      title,
      category,
      completedAt,
      summary,
      notes,
      tools,
      liveUrl,
      repoUrl,
      coverImage,
      accent
    }
  };
}

app.get('/api/projects', (req, res) => {
  res.json({ projects: readProjects() });
});

app.post('/api/projects', (req, res) => {
  const result = validateProjectPayload(req.body);
  if (result.error) {
    return res.status(400).json({ error: result.error });
  }
  const projects = readProjects();
  const project = {
    id: 'proj-' + crypto.randomBytes(6).toString('hex'),
    ...result.data,
    createdAt: new Date().toISOString()
  };
  projects.unshift(project);
  writeProjects(projects);
  return res.status(201).json({ project });
});

app.put('/api/projects/:id', (req, res) => {
  const id = cleanText(req.params.id, 64);
  if (!id) return res.status(400).json({ error: 'Invalid project ID.' });
  const result = validateProjectPayload(req.body);
  if (result.error) {
    return res.status(400).json({ error: result.error });
  }
  const projects = readProjects();
  const idx = projects.findIndex((p) => p.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Project not found.' });
  }
  const updated = {
    ...projects[idx],
    ...result.data,
    updatedAt: new Date().toISOString()
  };
  projects[idx] = updated;
  writeProjects(projects);
  return res.json({ project: updated });
});

app.delete('/api/projects/:id', (req, res) => {
  const id = cleanText(req.params.id, 64);
  if (!id) return res.status(400).json({ error: 'Invalid project ID.' });
  const projects = readProjects();
  const next = projects.filter((p) => p.id !== id);
  if (next.length === projects.length) {
    return res.status(404).json({ error: 'Project not found.' });
  }
  writeProjects(next);
  return res.json({ deleted: id });
});

app.use((req, res, next) => {
  if (req.path === '/' || allowedFiles.has(req.path)) {
    const fileName = req.path === '/' ? 'index.html' : req.path.slice(1);
    return res.sendFile(path.join(__dirname, fileName));
  }
  if (req.path === '/favicon.ico') {
    return res.status(204).end();
  }
  next();
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
