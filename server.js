const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const webPush = require('web-push');
require('dotenv').config();
const app = express();
app.use(cors());
app.use(bodyParser.json());

// ใส่คีย์ของคุณตรงนี้
const VAPID_PUBLIC = process.env.PUBLIC;
const VAPID_PRIVATE = process.env.PRIVATE;
const HostDN = process.env.HOST
webPush.setVapidDetails('mailto:you@example.com', VAPID_PUBLIC, VAPID_PRIVATE);

// เก็บ subscription ในหน่วยความจำ (เดโม)
const subs = new Set();

app.post('/subscribe', (req, res) => {
  subs.add(req.body);
  res.json({ ok: true });
});

// ยิงแจ้งเตือนถึงทุก subscription
app.post('/send', async (req, res) => {
  const payload = req.body?.payload || {
    // วิธี 1: ให้เบราว์เซอร์เด้งแจ้งเตือน “อัตโนมัติ”
    notification: {
      title: 'ทดสอบ Push จากเซิร์ฟเวอร์',
      body: 'สวัสดีจาก server.js',
      icon: 'assets/icons/icon-192x192.png',
      data: { url: '/' },
      actions: [{ action: 'open', title: 'เปิดแอป' }]
    }

    // วิธี 2 (data-only): ส่ง data ไปให้แอป อ่านใน SwPush.messages
    // data: { hello: 'world', ts: Date.now() }
  };

  const results = [];
  await Promise.all(
    Array.from(subs).map(async (sub) => {
      try {
        await webPush.sendNotification(sub, JSON.stringify(payload));
        results.push({ ok: true });
      } catch (e) {
        results.push({ ok: false, error: e.message });
      }
    })
  );

  res.json({ sent: results.length, results });
});

app.listen(3310, () => console.log('Push server running at http://localhost:3310'));