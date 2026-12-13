/* Kahel blog: video player, copy link and topic filter. No need to edit. */
(function () {
  // Load the YouTube player only when the visitor taps play (keeps pages fast)
  document.querySelectorAll(".yt").forEach(function (box) {
    var btn = box.querySelector(".yt-play");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var id = box.getAttribute("data-yt");
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0&modestbranding=1";
      f.title = btn.getAttribute("aria-label") || "YouTube video";
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      f.allowFullscreen = true;
      box.innerHTML = "";
      box.appendChild(f);
    });
  });

  // Copy link button
  document.querySelectorAll("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var url = b.getAttribute("data-copy"), label = b.textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject())
        .then(function () { b.textContent = "Link copied ✓"; })
        .catch(function () { window.prompt("Copy this link:", url); })
        .finally(function () { setTimeout(function () { b.textContent = label; }, 2000); });
    });
  });

  // Topic filter on the blog home page
  var filter = document.querySelector("[data-filter]");
  if (filter) {
    filter.addEventListener("click", function (e) {
      var b = e.target.closest("[data-cat]"); if (!b) return;
      var cat = b.getAttribute("data-cat");
      filter.querySelectorAll("[data-cat]").forEach(function (x) { x.classList.toggle("is-on", x === b); });
      document.querySelectorAll("[data-posts] .post-card").forEach(function (c) {
        c.hidden = !!cat && c.getAttribute("data-category") !== cat;
      });
    });
  }
})();
