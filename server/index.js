import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import multer from 'multer';
import { create } from 'ipfs-http-client';
import { JsonRpcProvider, Ed25519Keypair, RawSigner, Connection } from '@mysten/sui.js';
import fs from 'fs';
import path from 'path';
import cors from 'cors';

const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB Limit
});
const app = express();
app.use(cors());
app.use(express.json());

// Serve uploads statically for download
app.use('/uploads', express.static('uploads'));

const ipfs = create({
  host: 'ipfs.infura.io',
  port: 5001,
  protocol: 'https',
  headers: {
    authorization: 'Basic ' + Buffer.from((process.env.IPFS_PROJECT_ID || '') + ':' + (process.env.IPFS_PROJECT_SECRET || '')).toString('base64')
  }
});

const connection = new Connection({ fullnode: process.env.SUI_RPC });
const provider = new JsonRpcProvider(connection);

// In-memory Academician Store
let academicians = [
  { name: "Prof. Dr. Ahmet Yılmaz", days: "Pazartesi, Çarşamba", email: "ahmetyilmaz@uni.edu.tr", id: "aca_1" },
  { name: "Doç. Dr. Ayşe Demir", days: "Salı, Perşembe", email: "aysedemir@uni.edu.tr", id: "aca_2" },
  { name: "Dr. Öğr. Üyesi Mehmet Öz", days: "Cuma", email: "mehmetoz@uni.edu.tr", id: "aca_3" }
];

app.get('/api/academicians', (req, res) => {
  res.json(academicians);
});

app.post('/api/update-academician', (req, res) => {
  const { name, days, email } = req.body;
  const idx = academicians.findIndex(a => a.name === name);
  if (idx !== -1) {
    academicians[idx] = { ...academicians[idx], days, email };
    res.json({ ok: true });
  } else {
    // Create new if not exists
    academicians.push({ name, days, email, id: "aca_" + Date.now() });
    res.json({ ok: true });
  }
});

async function loadAdminSigner() {
  const pk = process.env.ADMIN_PRIVATE_KEY;
  if (!pk) throw new Error("ADMIN_PRIVATE_KEY not set in .env");
  const keypair = Ed25519Keypair.fromSecretKey(Uint8Array.from(JSON.parse(pk)));
  return new RawSigner(keypair, provider);
}

// Upload file to IPFS and return CID (and local URL if mock)
async function uploadToIPFS(reqFile) {
  try {
    if (!process.env.IPFS_PROJECT_ID || !process.env.IPFS_PROJECT_SECRET) {
      throw new Error("Missing IPFS keys");
    }
    const fileStream = fs.createReadStream(reqFile.path);
    const result = await ipfs.add({ content: fileStream });
    // Remove file if real upload success
    fs.unlinkSync(reqFile.path);
    return { cid: result.cid.toString(), url: `https://ipfs.io/ipfs/${result.cid.toString()}` };
  } catch (error) {
    console.warn("Using MOCK mode. File saved locally.");
    // MOCK: Keep file, return local URL
    return {
      cid: "Qm_MOCK_" + Date.now(),
      url: `http://localhost:4000/uploads/${reqFile.filename}`
    };
  }
}

// Store { cid, url, course, credits, uploader, likes: 0, likedBy: [], isVerified: false, verifiedBy: null, isFlagged: false, uploader_role: 'student'|'academician' }
let notes = [];

// Endpoint: upload note
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    const { course, credits, uploader_address, uploader_role } = req.body;
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'file required' });

    // SPAM PROTECTION: Max 5 uploads per day per user
    const today = new Date().toDateString();
    const userUploadsToday = notes.filter(n =>
      n.uploader_address === uploader_address &&
      new Date(n.timestamp).toDateString() === today
    ).length;

    if (userUploadsToday >= 5) {
      // Delete the uploaded temp file since we are rejecting
      fs.unlinkSync(file.path);
      return res.status(429).json({ error: "Günlük limite ulaştınız" });
    }

    const result = await uploadToIPFS(file);

    res.json({
      cid: result.cid,
      url: result.url,
      course,
      credits,
      uploader_address,
      uploader_role,
      timestamp: Date.now()
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Error handling middleware (Multer)
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: "Dosya boyutu sınırına ulaştınız (Max 50MB)." });
  }
  if (err) {
    return res.status(500).json({ error: err.message });
  }
  next();
});


app.post('/api/register-metadata', (req, res) => {
  const note = {
    ...req.body,
    likes: 0,
    likedBy: [],
    isVerified: false,
    verifiedBy: null,
    isFlagged: false,
    uploader_role: req.body.uploader_role || 'student',
    uploader_id: req.body.uploader_id,
    downloads: 0
  };
  notes.push(note);

  res.json({ ok: true, note });
});

app.get('/api/notes', (req, res) => {
  res.json(notes);
});

// Verify endpoint
app.post('/api/verify', (req, res) => {
  const { index, verifierName } = req.body;
  if (notes[index]) {
    if (notes[index].isFlagged) {
      return res.json({ ok: false, error: "Raporlanmış (Flagged) bir not doğrulanamaz! Önce raporu kaldırın veya dikkate almayın." });
    }
    notes[index].isVerified = true;
    notes[index].verifiedBy = verifierName;
    console.log(`>>> VERIFIED: Note ${index} verified by ${verifierName} <<<`);

    res.json({ ok: true, note: notes[index] });
  } else {
    res.status(404).json({ error: "Note not found" });
  }
});

// Flag/Penalty endpoint
app.post('/api/flag', (req, res) => {
  const { index, flaggerName } = req.body;
  if (notes[index]) {
    if (notes[index].isVerified) {
      return res.json({ ok: false, error: "Doğrulanmış bir not raporlanamaz! Önce doğrulamanın iptal edilmesi gerekir." });
    }
    notes[index].isFlagged = true;
    console.log(`>>> FLAGGED: Note ${index} flagged by ${flaggerName}. Penalty will apply. <<<`);
    res.json({ ok: true, note: notes[index] });
  } else {
    res.status(404).json({ error: "Note not found" });
  }
});

// Like endpoint
app.post('/api/like', (req, res) => {
  const { index, userId } = req.body;
  if (notes[index]) {
    // Check already liked
    if (notes[index].likedBy && notes[index].likedBy.includes(userId)) {
      return res.json({ ok: false, error: "Already liked" });
    }

    notes[index].likes = (notes[index].likes || 0) + 1;
    if (!notes[index].likedBy) notes[index].likedBy = [];
    notes[index].likedBy.push(userId);

    const currentLikes = notes[index].likes;

    res.json({ ok: true, likes: currentLikes });
  } else {
    res.status(404).json({ error: "Note not found" });
  }
});

// Download endpoint
app.post('/api/download', (req, res) => {
  const { index } = req.body;
  if (notes[index]) {
    notes[index].downloads = (notes[index].downloads || 0) + 1;
    const currentDownloads = notes[index].downloads;

    res.json({ ok: true, downloads: currentDownloads });
  } else {
    res.status(404).json({ error: "Note not found" });
  }
});

// In-memory User Store: userId -> { balance: 18, purchasedNotes: [], purchasedDiscounts: [] }
let users = {};
let announcements = [
  { title: "Gezi Kulübü", content: "Bu hafta sonu Kapadokya gezimiz var! Kayıtlar kantinde." },
  { title: "Müzik Kulübü", content: "Yıl sonu konseri için provalar başlıyor." }
];

// Initialize or Get User
app.post('/api/init-user', (req, res) => {
  const { userId } = req.body;
  if (!users[userId]) {
    users[userId] = {
      balance: 18,
      purchasedNotes: [],
      purchasedDiscounts: [],
      claimedStats: { uploadTokens: 0, likeTokens: 0, downloadTokens: 0, verifyTokens: 0 }
    };
  }
  res.json(users[userId]);
});

// Buy Note
app.post('/api/buy-note', (req, res) => {
  const { userId, noteIndex, cost } = req.body;
  const user = users[userId];
  if (!user) return res.status(404).json({ error: "User not found" });

  if (user.purchasedNotes.includes(noteIndex)) {
    return res.json({ ok: true, balance: user.balance, purchased: true }); // Already bought
  }

  if (user.balance < cost) {
    return res.status(400).json({ error: "Yetersiz Bakiye!" });
  }

  user.balance -= cost;
  user.purchasedNotes.push(noteIndex);
  res.json({ ok: true, balance: user.balance });
});

// Buy Discount
app.post('/api/buy-discount', (req, res) => {
  const { userId, cost, name } = req.body;
  const user = users[userId];
  if (!user) return res.status(404).json({ error: "User not found" });

  if (user.balance < cost) {
    return res.status(400).json({ error: "Yetersiz Bakiye!" });
  }

  user.balance -= cost;
  // Generate random code: 8 chars alphanumeric
  const code = Math.random().toString(36).substring(2, 10).toUpperCase();
  const discountItem = { name, code, date: Date.now() };
  user.purchasedDiscounts.push(discountItem);

  res.json({ ok: true, balance: user.balance, code, discountItem });
});

// Claim Tokens
app.post('/api/claim-tokens', (req, res) => {
  const { userId } = req.body;
  const user = users[userId];
  if (!user) return res.status(404).json({ error: "User not found" });

  // Ensure claimedStats exists for backward compatibility
  if (!user.claimedStats) {
    user.claimedStats = { uploadTokens: 0, likeTokens: 0, downloadTokens: 0, verifyTokens: 0 };
  }

  // Calculate current earned tokens from notes (matching statsCalculator.js logic)  
  const myNotes = notes.filter(n => n.uploader_address && n.uploader_address.includes(userId));

  // Current stats
  let currentUploadTokens = 0;
  myNotes.forEach(n => {
    if (Number(n.credits) >= 4) currentUploadTokens += 10;
    else if (Number(n.credits) >= 2) currentUploadTokens += 5;
    else currentUploadTokens += 2;
  });

  const totalLikes = myNotes.reduce((acc, curr) => acc + (curr.likes || 0), 0);
  const currentLikeTokens = Math.floor(totalLikes / 10) * 0.5;

  const totalDownloads = myNotes.reduce((acc, curr) => acc + (curr.downloads || 0), 0);
  const currentDownloadTokens = Math.floor(totalDownloads / 10) * 1.0;

  const verifiedCount = myNotes.filter(n => n.isVerified).length;
  const currentVerifyTokens = verifiedCount * 1.0;

  // Calculate NEW tokens (not yet claimed)
  const newUploadTokens = currentUploadTokens - user.claimedStats.uploadTokens;
  const newLikeTokens = currentLikeTokens - user.claimedStats.likeTokens;
  const newDownloadTokens = currentDownloadTokens - user.claimedStats.downloadTokens;
  const newVerifyTokens = currentVerifyTokens - user.claimedStats.verifyTokens;

  let totalNewTokens = newUploadTokens + newLikeTokens + newVerifyTokens + newDownloadTokens;

  // Apply penalty if there are flagged notes
  const flaggedCount = myNotes.filter(n => n.isFlagged).length;
  if (flaggedCount > 0) totalNewTokens = totalNewTokens * 0.8;

  if (totalNewTokens <= 0) {
    return res.json({ ok: false, error: "Henüz talep edilebilir Token yok!" });
  }

  // Add claimed tokens to balance
  user.balance += totalNewTokens;

  // Update claimed stats
  user.claimedStats.uploadTokens = currentUploadTokens;
  user.claimedStats.likeTokens = currentLikeTokens;
  user.claimedStats.downloadTokens = currentDownloadTokens;
  user.claimedStats.verifyTokens = currentVerifyTokens;

  console.log(`>>> CLAIM: User ${userId} claimed ${totalNewTokens.toFixed(2)} tokens! New Balance: ${user.balance} <<<`);

  res.json({ ok: true, claimed: totalNewTokens, newBalance: user.balance });
});

// Announcements
app.get('/api/announcements', (req, res) => res.json(announcements));

app.post('/api/announcement', (req, res) => {
  const { title, content } = req.body;
  announcements.unshift({ title, content }); // Add to top
  res.json({ ok: true });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
