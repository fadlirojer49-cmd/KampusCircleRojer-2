import "./style.css";
import { CATEGORIES, load, save, uid, initials, colorFor, timeAgo } from "./store.js";

const MAX_CHARS = 300;
const MAX_REPLY = 200;

const state = load();
const ui = {
  view: "Forum", // Beranda | Forum | Akademik | Acara
  filter: "Semua",
  draftCategory: "Akademik",
  draftText: "",
  openReplies: new Set(), // id post yang balasannya sedang dibuka
  replyDrafts: {},
};

const app = document.getElementById("app");

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const myName = () => state.profileName.trim() || "Mahasiswa";

const avatar = (name, cls = "") =>
  `<div class="avatar ${cls}" style="background:${colorFor(name)}">${esc(initials(name))}</div>`;

function visiblePosts() {
  let cat = ui.filter;
  if (ui.view === "Akademik") cat = "Akademik";
  if (ui.view === "Acara") cat = "Kegiatan";
  return state.posts
    .slice()
    .sort((a, b) => b.createdAt - a.createdAt)
    .filter((p) => cat === "Semua" || p.category === cat);
}

function renderReplies(p) {
  const list = p.replies.length
    ? p.replies
        .map(
          (r) => `
      <div class="reply">
        ${avatar(r.author, "sm")}
        <div class="bubble">
          <strong>${esc(r.author)}</strong><small>${timeAgo(r.createdAt)}</small>
          <p>${esc(r.text)}</p>
        </div>
      </div>`
        )
        .join("")
    : `<p class="reply-empty">Belum ada balasan. Jadilah yang pertama!</p>`;

  const draft = ui.replyDrafts[p.id] || "";
  return `
    <div class="replies">
      ${list}
      <div class="reply-form">
        <input data-reply-input="${p.id}" maxlength="${MAX_REPLY}"
          placeholder="Tulis balasan sebagai ${esc(myName())}..." value="${esc(draft)}" />
        <button data-reply-send="${p.id}" ${draft.trim() ? "" : "disabled"}>Kirim</button>
      </div>
      <p class="reply-hint">Tekan Enter untuk mengirim balasan.</p>
    </div>`;
}

function renderPost(p) {
  const open = ui.openReplies.has(p.id);
  return `
    <article class="card post">
      <div class="post-head">
        ${avatar(p.author)}
        <div class="who">
          <strong>${esc(p.author)}</strong>
          <small>${timeAgo(p.createdAt)}</small>
        </div>
        <span class="badge ${esc(p.category)}">${esc(p.category)}</span>
      </div>
      <div class="post-body">${esc(p.text)}</div>
      <div class="post-actions">
        <button class="action ${p.liked ? "liked" : ""}" data-like="${p.id}">
          ${p.liked ? "♥" : "♡"} ${p.likes} suka
        </button>
        <button class="action" data-toggle="${p.id}">
          💬 ${p.replies.length} balasan
        </button>
      </div>
      ${open ? renderReplies(p) : ""}
    </article>`;
}

function render() {
  const posts = visiblePosts();
  const totalReplies = state.posts.reduce((n, p) => n + p.replies.length, 0);
  const totalLikes = state.posts.reduce((n, p) => n + p.likes, 0);
  const canPost = ui.draftText.trim().length > 0 && ui.draftText.length <= MAX_CHARS;
  const activeFilter = ui.view === "Akademik" ? "Akademik" : ui.view === "Acara" ? "Kegiatan" : ui.filter;

  // simpan fokus agar tidak hilang saat render ulang
  const focused = document.activeElement;
  const focusInfo = focused && (focused.dataset?.replyInput || focused.id)
    ? { key: focused.dataset.replyInput ? "r:" + focused.dataset.replyInput : focused.id, pos: focused.selectionStart }
    : null;

  app.innerHTML = `
  <div class="layout">
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-logo">K</div>
        <div class="brand-name">Kampus <span>Circle</span> Rojer</div>
      </div>
      <nav class="nav">
        ${["Beranda", "Forum", "Akademik", "Acara"]
          .map((v) => `<button data-nav="${v}" class="${ui.view === v ? "active" : ""}">${v}</button>`)
          .join("")}
      </nav>
      <div class="me-card">
        ${avatar(myName())}
        <div><strong>${esc(myName())}</strong><small>Mahasiswa</small></div>
      </div>
    </aside>

    <main class="main">
      <div class="main-head">
        <h1>${ui.view}</h1>
        <p>Ceritakan kegiatanmu dan beri balasan di postingan teman.</p>
      </div>

      <section>
        <div class="card composer">
          <div class="composer-top">
            ${avatar(myName())}
            <textarea id="draft" maxlength="${MAX_CHARS}" placeholder="Apa yang kamu kerjakan hari ini?">${esc(ui.draftText)}</textarea>
          </div>
          <div class="composer-bottom">
            ${CATEGORIES.map(
              (c) => `<button class="chip ${ui.draftCategory === c ? "active" : ""}" data-draft-cat="${c}">${c}</button>`
            ).join("")}
            <span class="spacer"></span>
            <span class="counter">${ui.draftText.length}/${MAX_CHARS}</span>
            <button class="btn-primary" id="share" ${canPost ? "" : "disabled"}>Bagikan</button>
          </div>
        </div>

        <div class="timeline-head">
          <h2>Linimasa</h2>
          <div class="filters">
            ${["Semua", ...CATEGORIES]
              .map((c) => `<button class="chip ${activeFilter === c ? "active" : ""}" data-filter="${c}">${c}</button>`)
              .join("")}
          </div>
        </div>

        ${posts.length ? posts.map(renderPost).join("") : `<div class="card empty">Belum ada postingan di kategori ini.</div>`}
      </section>

      <aside>
        <div class="card side-card">
          <h3>Profil kamu</h3>
          <label for="profileName">Nama yang ditampilkan</label>
          <input id="profileName" maxlength="30" value="${esc(state.profileName)}" />
        </div>
        <div class="card side-card">
          <h3>Ringkasan forum</h3>
          <div class="stat"><span>Total postingan</span><b>${state.posts.length}</b></div>
          <div class="stat"><span>Total balasan</span><b>${totalReplies}</b></div>
          <div class="stat"><span>Total suka</span><b>${totalLikes}</b></div>
        </div>
      </aside>
    </main>
  </div>`;

  if (focusInfo) {
    const el = focusInfo.key.startsWith("r:")
      ? app.querySelector(`[data-reply-input="${focusInfo.key.slice(2)}"]`)
      : document.getElementById(focusInfo.key);
    if (el) {
      el.focus();
      try {
        el.setSelectionRange(focusInfo.pos, focusInfo.pos);
      } catch {
        /* abaikan */
      }
    }
  }
}

function commit() {
  save(state);
  render();
}

function sendReply(postId) {
  const text = (ui.replyDrafts[postId] || "").trim();
  if (!text) return;
  const post = state.posts.find((p) => p.id === postId);
  if (!post) return;
  post.replies.push({ id: uid(), author: myName(), text, createdAt: Date.now() });
  ui.replyDrafts[postId] = "";
  commit();
  app.querySelector(`[data-reply-input="${postId}"]`)?.focus();
}

/* ---------- Event delegation ---------- */
app.addEventListener("click", (e) => {
  const t = e.target.closest("button");
  if (!t) return;

  if (t.dataset.nav) {
    ui.view = t.dataset.nav;
    ui.filter = "Semua";
    render();
  } else if (t.dataset.filter) {
    if (ui.view === "Akademik" || ui.view === "Acara") ui.view = "Forum";
    ui.filter = t.dataset.filter;
    render();
  } else if (t.dataset.draftCat) {
    ui.draftCategory = t.dataset.draftCat;
    render();
  } else if (t.id === "share") {
    const text = ui.draftText.trim();
    if (!text) return;
    state.posts.push({
      id: uid(),
      author: myName(),
      category: ui.draftCategory,
      text,
      createdAt: Date.now(),
      likes: 0,
      liked: false,
      replies: [],
    });
    ui.draftText = "";
    commit();
  } else if (t.dataset.like) {
    const p = state.posts.find((x) => x.id === t.dataset.like);
    if (p) {
      p.liked = !p.liked;
      p.likes += p.liked ? 1 : -1;
      commit();
    }
  } else if (t.dataset.toggle) {
    const id = t.dataset.toggle;
    ui.openReplies.has(id) ? ui.openReplies.delete(id) : ui.openReplies.add(id);
    render();
    if (ui.openReplies.has(id)) app.querySelector(`[data-reply-input="${id}"]`)?.focus();
  } else if (t.dataset.replySend) {
    sendReply(t.dataset.replySend);
  }
});

app.addEventListener("input", (e) => {
  const el = e.target;
  if (el.id === "draft") {
    ui.draftText = el.value;
    render();
  } else if (el.id === "profileName") {
    state.profileName = el.value;
    commit();
  } else if (el.dataset.replyInput) {
    ui.replyDrafts[el.dataset.replyInput] = el.value;
    render();
  }
});

app.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.dataset?.replyInput) {
    e.preventDefault();
    sendReply(e.target.dataset.replyInput);
  }
});

render();
