const express = require("express");
const puppeteer = require("puppeteer");

const app = express();
const PORT = process.env.PORT || 3000;

let browser;
let page;

// 🚀 Start Puppeteer safely on Render
(async () => {
  try {
    browser = await puppeteer.launch({
      headless: "new",
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
        "--single-process"
      ]
    });

    page = await browser.newPage();
    await page.setViewport({ width: 1366, height: 768 });

    console.log("✅ Puppeteer launched");
  } catch (err) {
    console.error("❌ Puppeteer failed:", err);
  }
})();

// 🌐 UI
app.get("/", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
<title>Mini Browser</title>
<style>
body { margin:0; font-family:Arial; background:#111; color:white; }
#bar { display:flex; gap:5px; padding:10px; background:#222; }
input { flex:1; padding:6px; }
button { padding:6px 10px; cursor:pointer; }
#status { padding:8px; color:#aaa; }
</style>
</head>
<body>

<div id="bar">
  <button onclick="back()">⬅</button>
  <button onclick="forward()">➡</button>
  <button onclick="reload()">🔄</button>
  <input id="url" placeholder="Enter URL..." />
  <button onclick="go()">Go</button>
</div>

<div id="status">Ready</div>

<script>
async function go() {
  let url = document.getElementById("url").value.trim();
  if (!url) return;

  if (!url.startsWith("http")) {
    url = "https://" + url;
  }

  document.getElementById("status").innerText = "Loading...";

  const res = await fetch("/go?url=" + encodeURIComponent(url));

  if (res.ok) {
    document.getElementById("status").innerText = "Loaded";
  } else {
    document.getElementById("status").innerText = "Load failed";
  }
}

async function back() {
  await fetch("/back");
}

async function forward() {
  await fetch("/forward");
}

async function reload() {
  await fetch("/reload");
}
</script>

</body>
</html>
  `);
});

// 🌍 Navigation
app.get("/go", async (req, res) => {
  try {
    const url = req.query.url;
    if (!page) return res.status(500).send("Browser not ready");

    await page.goto(url, {
      waitUntil: "networkidle2",
      timeout: 60000
    });

    res.send("ok");
  } catch (err) {
    console.error(err);
    res.status(500).send("Load failed");
  }
});

app.get("/back", async (req, res) => {
  try {
    if (page) await page.goBack();
    res.send("ok");
  } catch {
    res.send("ok");
  }
});

app.get("/forward", async (req, res) => {
  try {
    if (page) await page.goForward();
    res.send("ok");
  } catch {
    res.send("ok");
  }
});

app.get("/reload", async (req, res) => {
  try {
    if (page) await page.reload();
    res.send("ok");
  } catch {
    res.send("ok");
  }
});

// 🚀 Start server
app.listen(PORT, () => {
  console.log("🚀 Running on port " + PORT);
});
