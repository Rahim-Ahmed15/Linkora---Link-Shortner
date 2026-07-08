const form = document.getElementById("shortener-form");
const resultBox = document.getElementById("result-box");
const shortLink = document.getElementById("short-link");
const qrCode = document.getElementById("qr-code");
const copyBtn = document.getElementById("copy-btn");
const openBtn = document.getElementById("open-btn");
const recentLinks = document.getElementById("recent-links");
const toast = document.getElementById("toast");
const statsTotal = document.getElementById("stats-total");
const statsClicks = document.getElementById("stats-clicks");

let currentShortUrl = "";

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove("show"), 2200);
}

async function loadRecentLinks() {
  try {
    const response = await fetch("/api/url/?limit=5");
    const data = await response.json();
    if (!data.success) throw new Error(data.message || "Unable to load links");

    const urls = data.data?.urls || [];
    recentLinks.innerHTML = "";

    if (!urls.length) {
      recentLinks.innerHTML = '<div class="feature-card"><p>No links created yet. Be the first.</p></div>';
      return;
    }

    let totalClicks = 0;
    urls.forEach((item) => {
      totalClicks += item.clicks || 0;
      const itemEl = document.createElement("article");
      itemEl.className = "recent-item";
      itemEl.innerHTML = `
        <div class="link-meta">
          <a href="/${item.shortCode}" target="_blank">/${item.shortCode}</a>
          <span>${item.originalUrl}</span>
        </div>
        <div>
          <p>${item.clicks || 0} clicks</p>
        </div>
      `;
      recentLinks.appendChild(itemEl);
    });

    statsTotal.textContent = data.data?.totalUrls || 0;
    statsClicks.textContent = totalClicks;
  } catch (error) {
    console.error(error);
    showToast(error.message);
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const originalUrl = document.getElementById("originalUrl").value.trim();
  const customAlias = document.getElementById("customAlias").value.trim();

  try {
    const response = await fetch("/api/url/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ originalUrl, customAlias }),
    });

    const data = await response.json();
    if (!data.success) throw new Error(data.message || "Unable to create link");

    const { shortUrl, qrCode: qrData } = data.data;
    currentShortUrl = shortUrl;
    shortLink.textContent = shortUrl;
    shortLink.href = shortUrl;
    qrCode.src = qrData;

    resultBox.classList.remove("hidden");
    showToast("Link created beautifully");
    form.reset();
    await loadRecentLinks();
  } catch (error) {
    console.error(error);
    showToast(error.message);
  }
});

copyBtn.addEventListener("click", async () => {
  if (!currentShortUrl) return;
  try {
    await navigator.clipboard.writeText(currentShortUrl);
    showToast("Copied to clipboard");
  } catch (error) {
    showToast("Copy failed");
  }
});

openBtn.addEventListener("click", () => {
  if (currentShortUrl) window.open(currentShortUrl, "_blank", "noopener,noreferrer");
});

loadRecentLinks();
