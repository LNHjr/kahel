/* =========================================================
   Kahel blog engine
   Turns a post (title, text, YouTube link, picture) into a finished,
   SEO-ready web page. Used by /blog/write.html in your browser.
   You don't need to edit this file.
   ========================================================= */
(function (root) {
  "use strict";

  const SITE = {
    domain: "https://librongkahel.online",
    name: "Kahel",
    blogName: "Kahel Blog",
    blogDescription: "Plain-language guides to bookkeeping, payroll and BIR compliance for Philippine small businesses, with Kahel video tutorials.",
    defaultImage: "/assets/img/og-image.jpg",
    author: "Leo, Kahel"
  };

  const CATEGORIES = ["BIR & tax", "Bookkeeping basics", "Payroll", "Kahel how-to", "Business tips"];

  /* ---------- small helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function slugify(t) {
    return String(t || "").toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/₱/g, "php").replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70).replace(/-+$/, "");
  }
  function abs(path) { return /^https?:\/\//.test(path) ? path : SITE.domain + path; }
  function niceDate(iso) {
    const d = new Date(iso + "T00:00:00+08:00");
    if (isNaN(d)) return iso;
    return d.toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Manila" });
  }
  function words(md) { return (String(md || "").match(/\S+/g) || []).length; }
  function readingTime(md) { return Math.max(1, Math.round(words(md) / 200)); }

  /* ---------- YouTube ---------- */
  function youTubeId(url) {
    if (!url) return "";
    const s = String(url).trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
    const m = s.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : "";
  }
  function videoBlock(id, title) {
    if (!id) return "";
    const t = esc(title || "Video");
    return `<div class="yt" data-yt="${id}">
          <button type="button" class="yt-play" aria-label="Play video: ${t}">
            <img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" width="480" height="360" loading="lazy">
            <span class="yt-icon" aria-hidden="true"></span>
          </button>
          <noscript><a href="https://www.youtube.com/watch?v=${id}">Watch on YouTube: ${t}</a></noscript>
        </div>`;
  }

  /* ---------- simple writing format → HTML ----------
     ## Heading        ### Smaller heading
     - list item       1. numbered item
     **bold**          [link text](https://...)
     > Tip: ...        (a highlighted note)
     [video](YouTube link)  (a video inside the article)
     Blank line = new paragraph                                    */
  function inline(s) {
    let h = esc(s);
    h = h.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    h = h.replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, "$1<em>$2</em>");
    h = h.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, text, url) {
      const u = url.replace(/&amp;/g, "&");
      const external = /^https?:\/\//.test(u) && u.indexOf(SITE.domain) !== 0;
      return `<a href="${esc(u)}"${external ? ' target="_blank" rel="noopener"' : ""}>${text}</a>`;
    });
    return h;
  }
  function md(text) {
    const lines = String(text || "").replace(/\r/g, "").split("\n");
    const out = []; let para = []; let list = null;
    function flushPara() { if (para.length) { out.push(`<p>${inline(para.join(" "))}</p>`); para = []; } }
    function flushList() { if (list) { out.push(`<${list.tag}>${list.items.map(i => `<li>${inline(i)}</li>`).join("")}</${list.tag}>`); list = null; } }
    lines.forEach(function (raw) {
      const line = raw.trim();
      let m;
      if (!line) { flushPara(); flushList(); return; }
      if ((m = line.match(/^\[video\]\(([^)]+)\)$/i))) { flushPara(); flushList(); out.push(videoBlock(youTubeId(m[1]), "Video")); return; }
      if ((m = line.match(/^###\s+(.+)/))) { flushPara(); flushList(); out.push(`<h3>${inline(m[1])}</h3>`); return; }
      if ((m = line.match(/^##\s+(.+)/))) { flushPara(); flushList(); out.push(`<h2>${inline(m[1])}</h2>`); return; }
      if ((m = line.match(/^>\s*(.+)/))) { flushPara(); flushList(); out.push(`<p class="note">${inline(m[1])}</p>`); return; }
      if ((m = line.match(/^[-*]\s+(.+)/))) { flushPara(); if (!list || list.tag !== "ul") { flushList(); list = { tag: "ul", items: [] }; } list.items.push(m[1]); return; }
      if ((m = line.match(/^\d+[.)]\s+(.+)/))) { flushPara(); if (!list || list.tag !== "ol") { flushList(); list = { tag: "ol", items: [] }; } list.items.push(m[1]); return; }
      flushList(); para.push(line);
    });
    flushPara(); flushList();
    return out.join("\n        ");
  }

  /* ---------- shared page parts ---------- */
  function head(o) {
    return `<!doctype html>
<html lang="en-PH">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(o.title)}</title>
  <meta name="description" content="${esc(o.description)}">
  <link rel="canonical" href="${o.url}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta property="og:site_name" content="${SITE.name}">
  <meta property="og:type" content="${o.ogType || "website"}">
  <meta property="og:title" content="${esc(o.ogTitle || o.title)}">
  <meta property="og:description" content="${esc(o.description)}">
  <meta property="og:url" content="${o.url}">
  <meta property="og:image" content="${o.image}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:locale" content="en_PH">${o.extraMeta || ""}
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#E3711B">
  <link rel="icon" href="/assets/img/favicon.png" type="image/png">
  <link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
  <link rel="alternate" type="application/rss+xml" title="${SITE.blogName}" href="/blog/feed.xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/assets/css/styles.css">
  <script type="application/ld+json">${JSON.stringify(o.jsonld)}</script>
</head>`;
  }
  const LOGO = `<img class="logo" src="/assets/img/logo.png" alt="Kahel" width="102" height="36" onerror="this.replaceWith('Kahel')">`;
  function header() {
    return `<a class="skip" href="#main">Skip to content</a>

<header class="site-header">
  <div class="wrap">
    <a class="wordmark" href="/" aria-label="Kahel home">${LOGO}</a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">Menu</button>
    <nav class="nav" id="site-nav" aria-label="Main">
      <a href="/">Home</a>
      <a href="/#features">Features</a>
      <a href="/blog/" aria-current="page">Blog</a>
      <a href="/tutorials.html">Tutorials</a>
      <a href="/#faq">FAQs</a>
      <a class="btn btn--secondary" href="#" data-signin>Login</a>
    </nav>
  </div>
</header>`;
  }
  function footer() {
    return `<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <div>
        <a class="wordmark" href="/" aria-label="Kahel home">${LOGO}</a>
        <p>Your business financial organizer: bookkeeping, payroll and BIR compliance for Philippine small businesses.</p>
      </div>
      <div>
        <h2>Product</h2>
        <ul>
          <li><a href="/#features">Features</a></li>
          <li><a href="/#pricing">Pricing</a></li>
          <li><a href="/tour.html">Product tour</a></li>
          <li><a href="/blog/">Blog</a></li>
          <li><a href="/tutorials.html">Tutorials</a></li>
          <li><a href="#" data-signin>Login</a></li>
        </ul>
      </div>
      <div>
        <h2>Contact</h2>
        <ul>
          <li><a href="#" data-getaccess>Message us on Telegram</a></li>
          <li><a href="https://www.facebook.com/1599409729912227" target="_blank" rel="noopener">Kahel on Facebook</a></li><li><a href="https://www.youtube.com/@librongkahel" target="_blank" rel="noopener">Kahel on YouTube</a></li>
          <li><a href="#" data-email></a></li>
          <li><a href="/privacy.html">Privacy notice</a></li>
        </ul>
      </div>
    </div>
    <p class="footer-base">© <span data-year>2026</span> Kahel. Made in the Philippines.</p>
  </div>
</footer>

<script src="/assets/js/site.js"></script>
<script src="/assets/js/blog.js"></script>
</body>
</html>
`;
  }
  function postUrl(p) { return `${SITE.domain}/blog/${p.slug}.html`; }
  function postImage(p) {
    if (p.image) return abs(p.image);
    const id = youTubeId(p.video);
    if (id) return `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
    return abs(SITE.defaultImage);
  }
  function sortPosts(posts) {
    return posts.slice().sort((a, b) => (b.date || "").localeCompare(a.date || "") || a.title.localeCompare(b.title));
  }
  function card(p) {
    return `<article class="post-card">
        <a class="post-card-link" href="/blog/${p.slug}.html">
          <img src="${esc(postImage(p).replace(SITE.domain, ""))}" alt="" width="600" height="315" loading="lazy">
          <div class="post-card-body">
            <p class="post-meta"><span class="chip">${esc(p.category || "Guide")}</span> <time datetime="${p.date}">${niceDate(p.date)}</time>${youTubeId(p.video) ? ' · <span class="has-video">▶ Video</span>' : ""}</p>
            <h3>${esc(p.title)}</h3>
            <p>${esc(p.description)}</p>
          </div>
        </a>
      </article>`;
  }

  /* ---------- a blog post page ---------- */
  function renderPost(p, allPosts) {
    const url = postUrl(p);
    const img = postImage(p);
    const vid = youTubeId(p.video);
    const updated = p.updated || p.date;
    const others = sortPosts((allPosts || []).filter(x => x.slug !== p.slug));
    const related = others.filter(x => x.category === p.category).concat(others.filter(x => x.category !== p.category)).slice(0, 3);
    const graph = [
      {
        "@type": "BlogPosting",
        "headline": p.title.slice(0, 110),
        "description": p.description,
        "image": [img],
        "datePublished": p.date + "T08:00:00+08:00",
        "dateModified": updated + "T08:00:00+08:00",
        "author": { "@type": "Person", "name": SITE.author },
        "publisher": { "@type": "Organization", "name": SITE.name, "logo": { "@type": "ImageObject", "url": SITE.domain + "/assets/img/icon-512.png" } },
        "mainEntityOfPage": url,
        "articleSection": p.category || "Guide",
        "keywords": p.keywords || "",
        "inLanguage": "en-PH",
        "wordCount": words(p.body)
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE.domain + "/" },
          { "@type": "ListItem", "position": 2, "name": "Blog", "item": SITE.domain + "/blog/" },
          { "@type": "ListItem", "position": 3, "name": p.title, "item": url }
        ]
      }
    ];
    if (vid) {
      graph.push({
        "@type": "VideoObject",
        "name": p.videoTitle || p.title,
        "description": p.description,
        "thumbnailUrl": [`https://i.ytimg.com/vi/${vid}/maxresdefault.jpg`, `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`],
        "uploadDate": (p.videoDate || p.date) + "T08:00:00+08:00",
        "embedUrl": `https://www.youtube-nocookie.com/embed/${vid}`,
        "contentUrl": `https://www.youtube.com/watch?v=${vid}`
      });
    }
    const share = encodeURIComponent(url);
    return head({
      title: p.seoTitle ? `${p.seoTitle} | ${SITE.name}` : `${p.title} | ${SITE.blogName}`,
      ogTitle: p.title,
      description: p.description,
      url, image: img, ogType: "article",
      extraMeta: `\n  <meta property="article:published_time" content="${p.date}T08:00:00+08:00">\n  <meta property="article:modified_time" content="${updated}T08:00:00+08:00">\n  <meta property="article:section" content="${esc(p.category || "Guide")}">`,
      jsonld: { "@context": "https://schema.org", "@graph": graph }
    }) + `
<body>
${header()}

<main id="main">
  <article class="post">
    <div class="wrap post-wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">›</span> <a href="/blog/">Blog</a> <span aria-hidden="true">›</span> <span>${esc(p.category || "Guide")}</span></nav>
      <header class="post-head">
        <h1>${esc(p.title)}</h1>
        <p class="post-lede">${esc(p.description)}</p>
        <p class="post-meta">By ${esc(SITE.author)} · <time datetime="${p.date}">${niceDate(p.date)}</time>${p.updated && p.updated !== p.date ? ` · Updated <time datetime="${p.updated}">${niceDate(p.updated)}</time>` : ""} · ${readingTime(p.body)} min read</p>
      </header>
      ${vid ? videoBlock(vid, p.videoTitle || p.title) : (p.image ? `<img class="post-cover" src="${esc(p.image)}" alt="${esc(p.imageAlt || p.title)}" width="1200" height="630">` : "")}
      <div class="post-body">
        ${md(p.body)}
      </div>

      <aside class="post-cta" aria-label="Try Kahel">
        <h2>Keep your books and BIR deadlines in one place</h2>
        <p>Kahel records your sales, expenses and payroll as balanced entries and shows every BIR, SSS, PhilHealth and Pag-IBIG deadline in one calendar.</p>
        <div class="hero-actions">
          <a class="btn btn--primary" href="#" data-getaccess data-plan="blog">Get access</a>
          <a class="btn btn--secondary" href="/tour.html">Take the product tour</a>
        </div>
      </aside>

      <div class="share">
        <span>Share this article:</span>
        <a class="btn btn--secondary" href="https://www.facebook.com/sharer/sharer.php?u=${share}" target="_blank" rel="noopener">Facebook</a>
        <a class="btn btn--secondary" href="https://www.messenger.com/share/?link=${share}" target="_blank" rel="noopener">Messenger</a>
        <button class="btn btn--secondary" type="button" data-copy="${url}">Copy link</button>
      </div>
    </div>
  </article>
${related.length ? `
  <section class="section section--mist" aria-labelledby="more-title">
    <div class="wrap">
      <h2 id="more-title">Keep reading</h2>
      <div class="post-grid">
      ${related.map(card).join("\n      ")}
      </div>
    </div>
  </section>` : ""}
</main>

${footer()}`;
  }

  /* ---------- the blog home page ---------- */
  function renderIndex(posts) {
    const list = sortPosts(posts);
    const url = SITE.domain + "/blog/";
    const cats = CATEGORIES.filter(c => list.some(p => p.category === c));
    return head({
      title: `BIR, Bookkeeping and Payroll Guides | ${SITE.blogName}`,
      description: SITE.blogDescription,
      url, image: abs(SITE.defaultImage),
      jsonld: {
        "@context": "https://schema.org",
        "@type": "Blog",
        "name": SITE.blogName,
        "description": SITE.blogDescription,
        "url": url,
        "publisher": { "@type": "Organization", "name": SITE.name, "logo": { "@type": "ImageObject", "url": SITE.domain + "/assets/img/icon-512.png" } },
        "blogPost": list.map(p => ({ "@type": "BlogPosting", "headline": p.title, "url": postUrl(p), "datePublished": p.date }))
      }
    }) + `
<body>
${header()}

<main id="main">
  <section class="hero tour-hero">
    <div class="wrap hero-solo">
      <h1>${SITE.blogName}</h1>
      <p class="hero-lede">${esc(SITE.blogDescription)}</p>
      ${cats.length > 1 ? `<nav class="tour-nav" aria-label="Topics"><ul class="chips" data-filter>
        <li><button type="button" class="chip is-on" data-cat="">All</button></li>
        ${cats.map(c => `<li><button type="button" class="chip" data-cat="${esc(c)}">${esc(c)}</button></li>`).join("\n        ")}
      </ul></nav>` : ""}
    </div>
  </section>

  <section class="section section--mist" aria-label="Articles">
    <div class="wrap">
      <div class="post-grid" data-posts>
      ${list.map(p => card(p).replace('<article class="post-card">', `<article class="post-card" data-category="${esc(p.category || "")}">`)).join("\n      ")}
      </div>
      ${list.length ? "" : "<p>New articles are coming soon.</p>"}
    </div>
  </section>
</main>

${footer()}`;
  }

  /* ---------- sitemap and RSS feed ---------- */
  function renderSitemap(posts) {
    const today = new Date().toISOString().slice(0, 10);
    const statics = ["/", "/tour.html", "/blog/", "/privacy.html"];
    const urls = statics.map(u => `  <url><loc>${SITE.domain}${u}</loc><lastmod>${today}</lastmod></url>`)
      .concat(sortPosts(posts).map(p => `  <url><loc>${postUrl(p)}</loc><lastmod>${p.updated || p.date}</lastmod></url>`));
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
  }
  function renderFeed(posts) {
    const items = sortPosts(posts).slice(0, 20).map(p => `    <item>
      <title>${esc(p.title)}</title>
      <link>${postUrl(p)}</link>
      <guid>${postUrl(p)}</guid>
      <pubDate>${new Date(p.date + "T08:00:00+08:00").toUTCString()}</pubDate>
      <description>${esc(p.description)}</description>
    </item>`).join("\n");
    return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${SITE.blogName}</title>
    <link>${SITE.domain}/blog/</link>
    <description>${esc(SITE.blogDescription)}</description>
    <language>en-PH</language>
${items}
  </channel>
</rss>
`;
  }

  const api = { SITE, CATEGORIES, esc, slugify, md, youTubeId, readingTime, renderPost, renderIndex, renderSitemap, renderFeed, postUrl, postImage, sortPosts };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.KahelBlog = api;
})(this);
