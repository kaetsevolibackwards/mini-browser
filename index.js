const express = require("express");
const puppeteer = require("puppeteer");

const app = express();
const PORT = 3000;

let browser;
let page;

// 🚀 start browser
(async () => {
  browser = await puppeteer.launch({
    headless: false, // 👈 IMPORTANT: real visible browser
    args: ["--start-maximized"],
  });

  page = await browser.newPage();

  await page.setViewport({ width: 1366, height: 768 });

  console.log("🚀 Real browser mode ready");
})();

// 🟢 UI (controls real browser)
app.get("/", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
<title>Real Browser</title>
<style>
body { font-family: Arial; background:#111; color:white; margin:0; }
#bar { display:flex; gap:5px; padding:10px; background:#222; }
input { flex:1; padding:6px; }
button { padding:6px 10px; }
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

<h3 style="padding:10px;">Check your REAL Chrome window 👇</h3>

<script>
async function go() {
  let url = document.getElementById("url").value.trim();
  if (!url) return;

  if (!url.startsWith("http")) {
    url = "https://" + url;
  }

  await fetch("/go?url=" + encodeURIComponent(url));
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

// 🌐 NAVIGATION (REAL BROWSER CONTROL)
app.get("/go", async (req, res) => {
  const url = req.query.url;
  await page.goto(url, { waitUntil: "networkidle2" });
  res.send("ok");
});

app.get("/back", async (req, res) => {
  await page.goBack();
  res.send("ok");
});

app.get("/forward", async (req, res) => {
  await page.goForward();
  res.send("ok");
});

app.get("/reload", async (req, res) => {
  await page.reload();
  res.send("ok");
});

// 🚀 start server
app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});