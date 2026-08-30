const el = (id) => document.getElementById(id);

const state = {
  config: null,
  movies: [],
  picked: [],
  shots: [],
  playing: -1,
  startedAt: 0,
};

const videos = [el("videoA"), el("videoB")];
let activeVideo = 0;

/* ---------- setup ---------- */

async function boot() {
  const [config, movies] = await Promise.all([
    fetch("/api/config").then((r) => r.json()),
    fetch("/api/movies").then((r) => r.json()),
  ]);
  state.config = config;
  state.movies = movies;

  el("specs").textContent = `${config.videoModel} · ${config.shotCount}×${config.shotSeconds}s · ${config.resolution}`;
  el("lengthCopy").textContent = `${config.totalSeconds} second`;
  renderGrid();
  if (!config.falConfigured) {
    setStatus("Server is missing FAL_KEY — generation is disabled.", true);
  }
  updateCta();
}

function renderGrid() {
  const grid = el("grid");
  grid.replaceChildren(
    ...state.movies.map((movie) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "card";
      card.setAttribute("aria-pressed", "false");
      card.dataset.id = movie.id;
      card.innerHTML = `
        <span class="card-pick">PICKED</span>
        <span class="card-year">${movie.year} · ${escapeHtml(movie.director)}</span>
        <h3 class="card-title">${escapeHtml(movie.title)}</h3>
        <span class="card-vibe">${escapeHtml(movie.vibe)}</span>
        <p class="card-synopsis">${escapeHtml(movie.synopsis)}</p>`;
      card.addEventListener("click", () => togglePick(movie.id));
      return card;
    }),
  );
}

function togglePick(id) {
  const index = state.picked.indexOf(id);
  if (index >= 0) state.picked.splice(index, 1);
  else if (state.picked.length < state.config.picksRequired) state.picked.push(id);
  syncCards();
  updateCta();
}

function syncCards() {
  const full = state.picked.length >= state.config.picksRequired;
  for (const card of document.querySelectorAll(".card")) {
    const picked = state.picked.includes(card.dataset.id);
    card.setAttribute("aria-pressed", String(picked));
    card.disabled = full && !picked;
  }
}

function updateCta() {
  const need = state.config.picksRequired - state.picked.length;
  const button = el("generate");
  const ready = need === 0 && state.config.falConfigured;
  button.disabled = !ready;
  el("generateLabel").textContent =
    need === 0 ? `Generate ${state.config.totalSeconds}s mashup` : `Select ${need} more`;
}

/* ---------- generation ---------- */

el("generate").addEventListener("click", start);
el("restart").addEventListener("click", () => window.location.reload());

async function start() {
  el("generate").disabled = true;
  const response = await fetch("/api/mashups", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ movieIds: state.picked }),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    setStatus(body.error ?? `Request failed (${response.status})`, true);
    el("generate").disabled = false;
    return;
  }
  const { jobId } = await response.json();

  el("picker").hidden = true;
  el("screening").hidden = false;
  el("generate").hidden = true;
  state.startedAt = Date.now();
  renderTimeline();
  listen(jobId);
}

function listen(jobId) {
  const source = new EventSource(`/api/mashups/${jobId}/events`);
  source.addEventListener("message", (event) => {
    const payload = JSON.parse(event.data);
    handle(payload);
    if (payload.type === "phase" && (payload.phase === "done" || payload.phase === "failed")) source.close();
  });
  source.addEventListener("error", () => {
    if (source.readyState === EventSource.CLOSED) return;
    setStatus("Lost connection to the render stream.", true);
  });
}

function handle(event) {
  switch (event.type) {
    case "phase":
      setStatus(event.message, event.phase === "failed");
      if (event.phase === "writing") setOverlay("Writing the scene…");
      if (event.phase === "rendering" && state.playing < 0) setOverlay("Rendering shot 1…");
      break;
    case "screenplay":
      showScreenplay(event.screenplay, event.movies);
      break;
    case "shot":
      onShot(event);
      break;
    case "error":
      setStatus(event.message, true);
      setOverlay(event.message);
      break;
  }
}

function showScreenplay(screenplay, movies) {
  el("sources").textContent = movies.map((m) => `${m.title} (${m.year})`).join("  ×  ");
  el("mashTitle").textContent = screenplay.title;
  el("logline").textContent = screenplay.logline;
  el("styleBible").textContent = screenplay.styleBible;

  state.shots = screenplay.shots.map((shot, i) => ({ ...shot, index: i, url: null }));
  el("beats").replaceChildren(
    ...state.shots.map((shot, i) => {
      const li = document.createElement("li");
      li.dataset.shot = String(i + 1).padStart(2, "0");
      li.textContent = shot.beat;
      return li;
    }),
  );
  renderTimeline();
}

function onShot(event) {
  const shot = state.shots[event.index];
  if (shot) {
    shot.status = event.status;
    if (event.url) shot.url = event.url;
    if (event.renderMs) shot.renderMs = event.renderMs;
  }
  renderTimeline();
  if (event.status === "ready") {
    preload();
    if (state.playing < 0 && event.index === 0) playShot(0);
    else if (state.playing >= 0 && waitingFor === event.index) playShot(event.index);
  }
}

/* ---------- playback ---------- */

let waitingFor = -1;

function preload() {
  const next = state.shots[state.playing + 1];
  if (!next || !next.url) return;
  const idle = videos[1 - activeVideo];
  if (idle.dataset.url !== next.url) {
    idle.dataset.url = next.url;
    idle.src = next.url;
    idle.load();
  }
}

function playShot(index) {
  const shot = state.shots[index];
  if (!shot || !shot.url) return;
  waitingFor = -1;
  const target = state.playing < 0 ? videos[activeVideo] : videos[1 - activeVideo];
  if (target.dataset.url !== shot.url) {
    target.dataset.url = shot.url;
    target.src = shot.url;
  }

  activeVideo = videos.indexOf(target);
  videos.forEach((video, i) => {
    video.hidden = i !== activeVideo;
    if (i !== activeVideo) video.pause();
  });

  state.playing = index;
  target.muted = false;
  target.onended = () => advance();
  target.play().catch(() => {
    // Autoplay with audio can be blocked; fall back to muted playback.
    target.muted = true;
    void target.play();
  });

  setOverlay(null);
  el("slate").textContent = `SHOT ${index + 1}/${state.shots.length} · ${shot.durationSeconds}s`;
  markBeat(index);
  renderTimeline();
  preload();
}

function advance() {
  const next = state.playing + 1;
  if (next >= state.shots.length) {
    setOverlay(`Mashup complete · ${state.shots.length * state.config.shotSeconds}s in ${elapsed()}s wall clock`);
    el("slate").textContent = "";
    return;
  }
  if (state.shots[next]?.url) {
    playShot(next);
    return;
  }
  waitingFor = next;
  setOverlay(`Shot ${next + 1} still rendering…`);
}

function markBeat(index) {
  [...el("beats").children].forEach((li, i) => li.classList.toggle("active", i === index));
}

function renderTimeline() {
  const shots = state.shots.length
    ? state.shots
    : Array.from({ length: state.config.shotCount }, (_, i) => ({ index: i, status: "pending" }));
  el("timeline").replaceChildren(
    ...shots.map((shot, i) => {
      const div = document.createElement("div");
      const playing = state.playing === i;
      div.className = `slot${shot.url ? " ready" : ""}${playing ? " playing" : ""}`;
      const label = playing ? "PLAYING" : (shot.status ?? "pending").toUpperCase();
      const meta = shot.renderMs
        ? `rendered in ${(shot.renderMs / 1000).toFixed(1)}s of ${state.config.shotSeconds}s`
        : `${state.config.shotSeconds}s`;
      div.innerHTML = `SHOT ${String(i + 1).padStart(2, "0")} — ${label}<span class="slot-meta">${meta}</span>`;
      return div;
    }),
  );
}

/* ---------- helpers ---------- */

function elapsed() {
  return ((Date.now() - state.startedAt) / 1000).toFixed(1);
}

function setOverlay(text) {
  const overlay = el("overlay");
  if (!text) {
    overlay.hidden = true;
    return;
  }
  overlay.hidden = false;
  el("overlayText").textContent = text;
}

function setStatus(text, isError = false) {
  const status = el("status");
  status.textContent = text;
  status.classList.toggle("error", isError);
}

function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char],
  );
}

boot().catch((error) => setStatus(`Failed to load: ${error.message}`, true));
