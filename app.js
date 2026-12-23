/* ==========================================================================
   NOSSA RETROSPECTIVA 2026 — Auto-Play Engine, Teasers, Story Months, Real Quiz & Poll
   ========================================================================== */

(() => {
  const DATA = window.WRAPPED_DATA;
  const appShell = document.getElementById("appShell");
  const stage = document.getElementById("slidesStage");
  const storyHud = document.getElementById("storyHud");
  const progressBars = document.getElementById("progressBars");
  const hudLabel = document.getElementById("hudLabel");
  const btnSound = document.getElementById("btnSound");
  const sceneTimerBar = document.getElementById("sceneTimerBar");
  const sceneTimerFill = document.getElementById("sceneTimerFill");
  const fxCanvas = document.getElementById("fxCanvas");
  const fxCtx = fxCanvas.getContext("2d");

  let currentIndex = 0;
  let slides = [];
  let soundEnabled = true;
  let audioCtx = null;

  // Interactive locks (Quiz & Battle Poll require interaction)
  let quizAnswered = false;
  let battleVoted = false;

  // Auto-advance timer state
  let timerDuration = 0;
  let timerElapsed = 0;
  let timerLastFrame = 0;
  let timerRunning = false;
  let userPaused = false;
  let interactionPaused = false;

  /* ========================================================================
     RETRO WEB AUDIO SYNTH FX
     ======================================================================== */
  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration = 0.09, type = "triangle", gainPeak = 0.05, delay = 0) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function fxTap() {
    playTone(520, 0.055, "sine", 0.028);
  }

  function fxWin() {
    playTone(523.25, 0.14, "triangle", 0.055, 0);
    playTone(659.25, 0.14, "triangle", 0.055, 0.08);
    playTone(783.99, 0.16, "triangle", 0.055, 0.16);
    playTone(1046.5, 0.28, "triangle", 0.065, 0.24);
  }

  function fxGlitch() {
    playTone(180, 0.08, "sawtooth", 0.05, 0);
    playTone(140, 0.08, "sawtooth", 0.05, 0.09);
    playTone(220, 0.07, "square", 0.04, 0.18);
  }

  // Background Music Player (ready for any MP3/M4A configured in data.js)
  let bgAudio = null;
  const musicCfg = DATA.meta.music || {};

  function initBgMusic() {
    if (!musicCfg.src || bgAudio) return;
    bgAudio = new Audio(musicCfg.src);
    bgAudio.loop = true;
    bgAudio.preload = "auto";
    bgAudio.volume = 0;
    bgAudio.addEventListener(
      "loadedmetadata",
      () => {
        if (musicCfg.startTime && bgAudio.duration > musicCfg.startTime) {
          bgAudio.currentTime = musicCfg.startTime;
        }
      },
      { once: true }
    );
  }

  function fadeBgMusic(targetVol, durationMs = 900) {
    if (!bgAudio) return;
    const startVol = bgAudio.volume;
    const start = performance.now();
    function step(now) {
      const t = Math.min(1, (now - start) / durationMs);
      bgAudio.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * t));
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function startBgMusic() {
    initBgMusic();
    if (!bgAudio || !soundEnabled) return;
    if (bgAudio.paused) {
      bgAudio.play().then(() => {
        fadeBgMusic(musicCfg.volume ?? 0.45, 1100);
      }).catch(() => {});
    }
  }

  btnSound.addEventListener("click", (e) => {
    e.stopPropagation();
    soundEnabled = !soundEnabled;
    btnSound.classList.toggle("muted", !soundEnabled);
    if (bgAudio) {
      if (soundEnabled) {
        if (bgAudio.paused) bgAudio.play().catch(() => {});
        fadeBgMusic(musicCfg.volume ?? 0.45, 400);
      } else {
        fadeBgMusic(0, 300);
        setTimeout(() => {
          if (!soundEnabled && bgAudio) bgAudio.pause();
        }, 320);
      }
    }
    if (soundEnabled) fxTap();
  });

  /* ========================================================================
     NEON CONFETTI ENGINE
     ======================================================================== */
  let particles = [];
  let fxAnimating = false;

  function resizeFx() {
    const rect = fxCanvas.parentElement.getBoundingClientRect();
    fxCanvas.width = rect.width * window.devicePixelRatio;
    fxCanvas.height = rect.height * window.devicePixelRatio;
    fxCtx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
  }

  window.addEventListener("resize", resizeFx);
  resizeFx();

  function launchConfetti(count = 56) {
    const rect = fxCanvas.parentElement.getBoundingClientRect();
    const colors = ["#ff2e93", "#00f0ff", "#c8ff2e", "#ff9b3d", "#f5f0e6"];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 5.8;
      particles.push({
        x: rect.width * (0.25 + Math.random() * 0.5),
        y: rect.height * (0.28 + Math.random() * 0.22),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.2,
        size: 4 + Math.random() * 5,
        rot: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 14,
        color: colors[i % colors.length],
        life: 1,
        decay: 0.011 + Math.random() * 0.01,
      });
    }
    if (!fxAnimating) {
      fxAnimating = true;
      requestAnimationFrame(tickFx);
    }
  }

  function tickFx() {
    const rect = fxCanvas.parentElement.getBoundingClientRect();
    fxCtx.clearRect(0, 0, rect.width, rect.height);
    particles = particles.filter((p) => p.life > 0);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.16;
      p.vx *= 0.985;
      p.rot += p.vrot;
      p.life -= p.decay;

      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, p.life);
      fxCtx.translate(p.x, p.y);
      fxCtx.rotate((p.rot * Math.PI) / 180);
      fxCtx.fillStyle = p.color;
      fxCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.62);
      fxCtx.restore();
    }
    if (particles.length > 0) requestAnimationFrame(tickFx);
    else fxAnimating = false;
  }

  /* ========================================================================
     COUNTER ANIMATION
     ======================================================================== */
  function animateCounter(el, target, prefix = "", duration = 1150) {
    if (!el) return;
    const start = performance.now();
    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = `${prefix}${Math.round(eased * target).toLocaleString("pt-BR")}`;
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ========================================================================
     SLIDE FACTORY HELPERS
     ======================================================================== */
  function createTeaserSlide(id, teaser, duration = 3600) {
    const animClass = teaser.anim || "anim-split";
    return {
      id,
      isStory: false,
      autoDuration: duration,
      html: `
        <section class="slide slide-teaser ${animClass}" style="--teaser-accent: ${teaser.accent};">
          <div class="teaser-orb" aria-hidden="true"></div>
          <p class="teaser-line teaser-line-1">${teaser.line1}</p>
          <p class="teaser-line teaser-line-2">${teaser.line2}</p>
        </section>
      `,
    };
  }

  function createStorySlide(item) {
    const isVideo = item.type === "video";
    const isContain = item.fit === "contain-blur";

    const mediaHtml = isVideo
      ? `
        <div class="story-media-wrap">
          <video class="story-media-main" src="${item.media}" playsinline muted loop preload="metadata"></video>
        </div>
      `
      : `
        <div class="story-media-wrap">
          ${isContain ? `<img class="story-media-blur" src="${item.media}" alt="" aria-hidden="true">` : ""}
          <img class="story-media-main ${isContain ? "is-contain" : ""}" src="${item.media}" alt="${item.caption}" loading="lazy">
        </div>
      `;

    return {
      id: `month-${item.month.toLowerCase()}`,
      isStory: true,
      hud: item.month,
      autoDuration: isVideo ? 8500 : 5000,
      html: `
        <section class="slide slide-story" style="--story-accent: ${item.accent};">
          ${mediaHtml}
          <div class="story-scrim"></div>
          <div class="story-content">
            <span class="story-month-pill reveal">${item.month}</span>
            <h2 class="story-caption reveal reveal-d1">${item.caption}</h2>
            ${isVideo ? `<button class="video-sound-btn reveal reveal-d2" type="button" data-video-audio>🔇 Ativar som</button>` : ""}
          </div>
        </section>
      `,
    };
  }

  const slideDefs = [
    // INTRO
    {
      id: "intro",
      isStory: false,
      autoDuration: 0,
      html: `
        <section class="slide slide-intro">
          <div class="retro-grid-bg" aria-hidden="true">
            <div class="retro-sun"></div>
            <div class="retro-floor"></div>
          </div>

          <div class="intro-top">
            <div class="intro-year reveal">${DATA.meta.year}</div>
            <h1 class="display-title intro-title reveal reveal-d1">${DATA.meta.coupleTitle}</h1>
          </div>

          <div class="cassette-card reveal reveal-d2">
            <div class="cassette-label">
              <div class="cassette-label-top">
                <span>SIDE A</span>
                <span>2026</span>
              </div>
              <div class="cassette-label-title">Nossos momentos</div>
              <div class="cassette-stripe"></div>
            </div>
            <div class="cassette-window">
              <div class="reel left"></div>
              <div class="tape-bridge"></div>
              <div class="reel right"></div>
            </div>
          </div>

          <button class="btn-play-retro reveal reveal-d3" id="btnStartWrapped" type="button">
            <span>▶</span>
            <span>Começar</span>
          </button>
        </section>
      `,
    },

    // TEASER -> PHOTOS
    createTeaserSlide("teaser-photos", DATA.teasers.photos, 3600),

    // 3D PHOTO SPHERE
    {
      id: "sphere",
      isStory: false,
      autoDuration: 7500,
      onEnter(el) {
        animateCounter(el.querySelector("#sphereStatNum"), DATA.carousel.statNumber, DATA.carousel.statPrefix, 1250);
      },
      html: `
        <section class="slide slide-sphere">
          <div class="sphere-header">
            <div class="stat-big reveal" id="sphereStatNum">+1.000</div>
            <h2 class="stat-caption reveal reveal-d1">${DATA.carousel.caption}</h2>
          </div>

          <div class="sphere-stage" id="sphereStage">
            <div class="sphere-glow"></div>
            <div class="sphere-ring"></div>
          </div>

          <div class="sphere-tip reveal reveal-d2">Arraste para girar · toque na foto para ampliar</div>
        </section>
      `,
    },

    // TEASER -> SNACK QUIZ
    createTeaserSlide("teaser-snacks", DATA.teasers.snacks, 3600),

    // SNACK QUIZ
    {
      id: "quiz",
      isStory: false,
      autoDuration: 0,
      requiresInteraction: () => !quizAnswered,
      html: `
        <section class="slide slide-quiz">
          <h2 class="display-title quiz-title reveal">${DATA.snackQuiz.question}</h2>

          <div class="quiz-options reveal reveal-d1" id="snackQuizOptions">
            ${DATA.snackQuiz.options
              .map(
                (opt) => `
              <button class="quiz-opt-btn" type="button" data-snack-id="${opt.id}" data-pct="${opt.pct}" data-winner="${opt.isWinner ? "1" : "0"}">
                <span class="quiz-opt-fill"></span>
                <span class="quiz-opt-left">
                  <span class="quiz-opt-icon">${opt.icon}</span>
                  <span>${opt.label}</span>
                </span>
                <span class="quiz-opt-pct">${opt.pct}%</span>
              </button>
            `
              )
              .join("")}
          </div>

          <div class="quiz-reveal" id="snackReveal">
            <div class="pizza-winner-banner">
              <div class="pizza-winner-word">🍕 ${DATA.snackQuiz.reveal.winnerName}</div>
              <p class="pizza-winner-msg" id="snackRevealMsg"></p>
            </div>

            <div class="snack-gallery-wrap" id="snackGalleryWrap">
              <div class="snack-gallery" id="snackGallery">
                ${DATA.snackQuiz.reveal.photos
                  .map((src, i) => {
                    const rot = (i % 2 === 0 ? -1.8 : 1.8) + "deg";
                    return `
                    <div class="snack-polaroid" style="--rot: ${rot};" data-zoom-src="${src}">
                      <img src="${src}" alt="Lanche ${i + 1}" draggable="false" loading="lazy">
                    </div>
                  `;
                  })
                  .join("")}
              </div>
              <div class="snack-gallery-controls">
                <button class="snack-arrow-btn" id="btnSnackPrev" type="button" aria-label="Foto anterior">‹</button>
                <div class="snack-dots" id="snackDots">
                  ${DATA.snackQuiz.reveal.photos
                    .map((_, i) => `<button class="snack-dot ${i === 0 ? "active" : ""}" type="button" data-dot-idx="${i}" aria-label="Foto ${i + 1}"></button>`)
                    .join("")}
                </div>
                <button class="snack-arrow-btn" id="btnSnackNext" type="button" aria-label="Próxima foto">›</button>
              </div>
            </div>

            <button class="btn-continue-clean" id="btnQuizContinue" type="button">Continuar →</button>
          </div>
        </section>
      `,
    },

    // TEASER -> MOVIES
    createTeaserSlide("teaser-movies", DATA.teasers.movies, 3600),

    // MOVIES & SERIES (+60)
    {
      id: "movies",
      isStory: false,
      autoDuration: 6500,
      onEnter(el) {
        animateCounter(el.querySelector("#moviesStatNum"), DATA.movies.statNumber, DATA.movies.statPrefix, 1100);
      },
      html: `
        <section class="slide slide-movies">
          <div class="movies-header">
            <div class="movies-stat reveal" id="moviesStatNum">+60</div>
            <h2 class="display-title quiz-title reveal reveal-d1">${DATA.movies.caption}</h2>
          </div>

          <div class="filmstrip-wrap reveal reveal-d2">
            <div class="filmstrip-track">
              ${[...DATA.movies.photos, ...DATA.movies.photos]
                .map(
                  (src) => `
                <div class="film-frame">
                  <img src="${src}" alt="Filmes e séries" loading="lazy">
                </div>
              `
                )
                .join("")}
            </div>
          </div>
        </section>
      `,
    },

    // TEASER -> MONTHS
    createTeaserSlide("teaser-months", DATA.teasers.months, 3500),

    // JAN - JUN (STORY MODE!)
    ...DATA.monthsFirstHalf.map(createStorySlide),

    // BATTLE POLL (STORY MODE, PAUSED UNTIL VOTED!)
    {
      id: "battle",
      isStory: true,
      hud: "Junho · Batalha",
      autoDuration: 0,
      requiresInteraction: () => !battleVoted,
      html: `
        <section class="slide slide-story" style="--story-accent: #ff2e93;">
          <div class="story-media-wrap">
            <img class="story-media-main" src="${DATA.battle.fightMedia}" alt="A batalha" loading="lazy">
          </div>
          <div class="story-scrim"></div>
          <div class="story-content">
            <div class="battle-sticker reveal" id="battleSticker">
              <div class="battle-question">${DATA.battle.question}</div>
              <div class="poll-options">
                <button class="poll-btn me" type="button" id="pollBtnMe">
                  <span class="poll-bar-fill" id="pollFillMe"></span>
                  <span class="poll-btn-text">${DATA.battle.optionMe}</span>
                  <span class="poll-btn-pct" id="pollPctMe">100%</span>
                </button>
                <button class="poll-btn her" type="button" id="pollBtnHer">
                  <span class="poll-bar-fill" id="pollFillHer"></span>
                  <span class="poll-btn-text">${DATA.battle.optionHer}</span>
                  <span class="poll-btn-pct" id="pollPctHer">0%</span>
                </button>
              </div>
              <div class="battle-feedback" id="battleFeedback"></div>
              <button class="btn-see-proof" id="btnSeeProof" type="button">Ver resultado →</button>
            </div>
          </div>
        </section>
      `,
    },

    // BATTLE VICTORY (STORY MODE!)
    {
      id: "victory",
      isStory: true,
      hud: "Junho · Resultado",
      autoDuration: 5200,
      onEnter() {
        setTimeout(() => {
          launchConfetti(70);
          fxWin();
        }, 200);
      },
      html: `
        <section class="slide slide-story" style="--story-accent: #c8ff2e;">
          <div class="story-media-wrap">
            <img class="story-media-main" src="${DATA.battle.victoryMedia}" alt="Vitória" loading="lazy">
          </div>
          <div class="story-scrim"></div>
          <div class="story-content">
            <div class="victory-stamp reveal">${DATA.battle.victoryTitle}</div>
            <p class="story-sub reveal reveal-d1">${DATA.battle.victoryCaption}</p>
          </div>
        </section>
      `,
    },

    // JUL - DEC (STORY MODE!)
    ...DATA.monthsSecondHalf.map(createStorySlide),

    // TEASER -> LETTER
    createTeaserSlide("teaser-letter", DATA.teasers.letter, 3400),

    // FINAL LOVE LETTER
    {
      id: "letter",
      isStory: false,
      autoDuration: 0,
      onEnter() {
        setTimeout(() => launchConfetti(48), 320);
      },
      html: `
        <section class="slide slide-letter">
          <div class="retro-grid-bg" aria-hidden="true">
            <div class="retro-floor"></div>
          </div>
          <article class="letter-card reveal">
            <h2 class="display-title letter-title">${DATA.finalLetter.title}</h2>
            <div class="letter-body">
              ${DATA.finalLetter.paragraphs.map((p) => `<p>${p}</p>`).join("")}
            </div>
            <div class="letter-sig">${DATA.finalLetter.signature}</div>
            <button class="btn-replay" id="btnReplay" type="button">↺ Rever do início</button>
          </article>
        </section>
      `,
    },
  ];

  // Mount slides + Global Photo Zoom Modal (works for Sphere AND Pizza photos!)
  stage.innerHTML =
    slideDefs.map((s) => s.html).join("") +
    `
    <div class="photo-zoom-modal" id="photoZoomModal">
      <img id="photoZoomImg" src="" alt="Foto ampliada">
      <button class="photo-zoom-close" id="photoZoomClose" type="button">Fechar</button>
    </div>
  `;
  slides = Array.from(stage.querySelectorAll(".slide"));

  // Build Story Progress Bars ONLY for the story-mode slides!
  const storySlideIndices = slideDefs
    .map((def, i) => (def.isStory ? i : -1))
    .filter((i) => i !== -1);

  progressBars.innerHTML = storySlideIndices
    .map(
      (slideIdx, pos) => `
      <button class="progress-seg" type="button" data-slide-idx="${slideIdx}" aria-label="Story ${pos + 1}">
        <span class="progress-seg-fill"></span>
      </button>
    `
    )
    .join("");
  const storySegs = Array.from(progressBars.querySelectorAll(".progress-seg"));

  /* ========================================================================
     AUTO-ADVANCE TIMER ENGINE
     ======================================================================== */
  function startSlideTimer(durationMs) {
    timerDuration = durationMs;
    timerElapsed = 0;
    timerLastFrame = performance.now();
    timerRunning = durationMs > 0;
    updateProgressUI(0);
  }

  function stopSlideTimer() {
    timerRunning = false;
    timerDuration = 0;
    timerElapsed = 0;
    sceneTimerBar.classList.remove("visible");
    sceneTimerFill.style.width = "0%";
  }

  function updateProgressUI(ratio) {
    const clamped = Math.max(0, Math.min(1, ratio));
    const def = slideDefs[currentIndex];

    if (def.isStory) {
      sceneTimerBar.classList.remove("visible");
      const activePos = storySlideIndices.indexOf(currentIndex);
      storySegs.forEach((seg, pos) => {
        const fill = seg.querySelector(".progress-seg-fill");
        seg.classList.remove("done", "active");
        if (pos < activePos) {
          seg.classList.add("done");
          fill.style.width = "100%";
        } else if (pos === activePos) {
          seg.classList.add("active");
          fill.style.width = timerDuration > 0 ? `${(clamped * 100).toFixed(2)}%` : "35%";
        } else {
          fill.style.width = "0%";
        }
      });
    } else if (timerDuration > 0) {
      sceneTimerBar.classList.add("visible");
      sceneTimerFill.style.width = `${(clamped * 100).toFixed(2)}%`;
    } else {
      sceneTimerBar.classList.remove("visible");
      sceneTimerFill.style.width = "0%";
    }
  }

  function timerLoop(now) {
    if (timerRunning && timerDuration > 0) {
      const dt = Math.min(100, now - timerLastFrame);
      if (!userPaused && !interactionPaused && !document.hidden) {
        timerElapsed += dt;
        const ratio = timerElapsed / timerDuration;
        updateProgressUI(ratio);
        if (timerElapsed >= timerDuration) {
          timerRunning = false;
          if (currentIndex < slides.length - 1) {
            goToSlide(currentIndex + 1);
          }
        }
      }
    }
    timerLastFrame = now;
    requestAnimationFrame(timerLoop);
  }
  requestAnimationFrame(timerLoop);

  /* ========================================================================
     SLIDE NAVIGATION
     ======================================================================== */
  function goToSlide(index) {
    const clamped = Math.max(0, Math.min(slides.length - 1, index));

    const prevVideo = slides[currentIndex]?.querySelector("video");
    if (prevVideo) {
      prevVideo.pause();
      if (!prevVideo.muted && bgAudio && soundEnabled) {
        fadeBgMusic(musicCfg.volume ?? 0.45, 450);
      }
    }

    currentIndex = clamped;
    userPaused = false;
    interactionPaused = false;
    appShell.classList.remove("is-paused");

    slides.forEach((s, i) => {
      s.classList.remove("is-active", "is-prev");
      if (i === currentIndex) s.classList.add("is-active");
      else if (i < currentIndex) s.classList.add("is-prev");
    });

    const def = slideDefs[currentIndex];

    appShell.classList.toggle("is-story-mode", Boolean(def.isStory));
    storyHud.setAttribute("aria-hidden", def.isStory ? "false" : "true");
    if (def.isStory && def.hud) {
      hudLabel.textContent = def.hud;
    }

    const nextVideo = slides[currentIndex]?.querySelector("video");
    let duration = def.autoDuration || 0;
    if (nextVideo) {
      nextVideo.currentTime = 0;
      nextVideo.play().catch(() => {});
      if (nextVideo.duration && isFinite(nextVideo.duration) && nextVideo.duration > 3) {
        duration = Math.min(14000, Math.round(nextVideo.duration * 1000));
      }
    }

    if (duration > 0) {
      startSlideTimer(duration);
    } else {
      stopSlideTimer();
      updateProgressUI(0);
    }

    if (typeof def.onEnter === "function") {
      def.onEnter(slides[currentIndex]);
    }
  }

  function canAdvanceFromCurrent() {
    const def = slideDefs[currentIndex];
    if (typeof def.requiresInteraction === "function" && def.requiresInteraction()) {
      return false;
    }
    return true;
  }

  function nextSlide(force = false) {
    if (!force && !canAdvanceFromCurrent()) return;
    if (currentIndex < slides.length - 1) {
      fxTap();
      goToSlide(currentIndex + 1);
    }
  }

  function prevSlide() {
    if (currentIndex > 0) {
      fxTap();
      goToSlide(currentIndex - 1);
    }
  }

  storySegs.forEach((seg) => {
    seg.addEventListener("click", (e) => {
      e.stopPropagation();
      const targetIdx = Number(seg.dataset.slideIdx);
      if (targetIdx > currentIndex && !canAdvanceFromCurrent()) return;
      fxTap();
      goToSlide(targetIdx);
    });
  });

  document.getElementById("btnStartWrapped").addEventListener("click", (e) => {
    e.stopPropagation();
    fxTap();
    startBgMusic();
    goToSlide(1);
  });

  stage.querySelectorAll("[data-video-audio]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const vid = btn.closest(".slide").querySelector("video");
      if (!vid) return;
      vid.muted = !vid.muted;
      btn.textContent = vid.muted ? "🔇 Ativar som" : "🔊 Som ligado";
      if (!vid.muted) {
        vid.play().catch(() => {});
        if (bgAudio && soundEnabled) fadeBgMusic(0.08, 350);
      } else if (bgAudio && soundEnabled) {
        fadeBgMusic(musicCfg.volume ?? 0.45, 450);
      }
    });
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      nextSlide();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prevSlide();
    } else if (e.key === " ") {
      e.preventDefault();
      if (timerRunning) {
        userPaused = !userPaused;
        appShell.classList.toggle("is-paused", userPaused);
      }
    }
  });

  /* ========================================================================
     TOUCH / TAP / HOLD-TO-PAUSE
     ======================================================================== */
  let pointerDownTime = 0;
  let pointerStartX = 0;
  let pointerStartY = 0;
  let holdTimer = null;
  let didHoldPause = false;
  let pointerIgnored = false;

  function isInteractiveTarget(target) {
    return Boolean(
      target.closest(
        "button, a, #sphereStage, #snackGalleryWrap, .snack-gallery, .quiz-options, .battle-sticker, .letter-card, .photo-zoom-modal, .progress-bars"
      )
    );
  }

  stage.addEventListener("pointerdown", (e) => {
    pointerIgnored = isInteractiveTarget(e.target);
    if (pointerIgnored) return;

    pointerDownTime = performance.now();
    pointerStartX = e.clientX;
    pointerStartY = e.clientY;
    didHoldPause = false;

    if (timerRunning) {
      holdTimer = setTimeout(() => {
        didHoldPause = true;
        userPaused = true;
        appShell.classList.add("is-paused");
        const vid = slides[currentIndex]?.querySelector("video");
        if (vid) vid.pause();
      }, 210);
    }
  });

  function clearHoldState() {
    if (holdTimer) {
      clearTimeout(holdTimer);
      holdTimer = null;
    }
    if (didHoldPause) {
      userPaused = false;
      appShell.classList.remove("is-paused");
      const vid = slides[currentIndex]?.querySelector("video");
      if (vid) vid.play().catch(() => {});
    }
  }

  stage.addEventListener("pointerup", (e) => {
    const wasHold = didHoldPause;
    clearHoldState();
    if (pointerIgnored || wasHold) return;

    const dx = e.clientX - pointerStartX;
    const dy = e.clientY - pointerStartY;
    const dt = performance.now() - pointerDownTime;

    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (dx < 0) nextSlide();
      else prevSlide();
      return;
    }

    if (dt < 260 && Math.abs(dx) < 14 && Math.abs(dy) < 14 && currentIndex > 0 && currentIndex < slides.length - 1) {
      const rect = stage.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      if (relX < 0.3) prevSlide();
      else nextSlide();
    }
  });

  stage.addEventListener("pointercancel", clearHoldState);

  /* ========================================================================
     GLOBAL PHOTO ZOOM MODAL
     ======================================================================== */
  const zoomModal = document.getElementById("photoZoomModal");
  const zoomImg = document.getElementById("photoZoomImg");
  const zoomClose = document.getElementById("photoZoomClose");

  function openZoom(src) {
    interactionPaused = true;
    zoomImg.src = src;
    zoomModal.classList.add("open");
  }

  function closeZoom() {
    zoomModal.classList.remove("open");
    interactionPaused = false;
  }

  zoomClose.addEventListener("click", (e) => {
    e.stopPropagation();
    closeZoom();
  });

  zoomModal.addEventListener("click", (e) => {
    e.stopPropagation();
    closeZoom();
  });

  /* ========================================================================
     INTERACTIVE 3D PHOTO SPHERE
     ======================================================================== */
  (function initPhotoSphere() {
    const container = document.getElementById("sphereStage");
    const photos = DATA.carousel.photos;
    const N = photos.length;
    const radius = 132;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    let rotY = 0;
    let rotX = 0.2;
    let velY = 0.0068;
    let velX = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let movedDistance = 0;

    const items = photos.map((src, i) => {
      const y = 1 - (i / (N - 1)) * 1.65 - 0.175;
      const r = Math.sqrt(Math.max(0.05, 1 - y * y));
      const theta = goldenAngle * i;

      const el = document.createElement("div");
      el.className = "sphere-card";
      el.innerHTML = `<img src="${src}" alt="Foto ${i + 1}" loading="eager">`;
      container.appendChild(el);

      el.addEventListener("click", (e) => {
        if (movedDistance > 8) return;
        e.stopPropagation();
        fxTap();
        openZoom(src);
      });

      return { el, x: Math.cos(theta) * r, y, z: Math.sin(theta) * r };
    });

    container.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      dragging = true;
      interactionPaused = true;
      lastX = e.clientX;
      lastY = e.clientY;
      movedDistance = 0;
      container.setPointerCapture(e.pointerId);
    });

    container.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      movedDistance += Math.abs(dx) + Math.abs(dy);
      velY = dx * 0.0075;
      velX = -dy * 0.006;
      rotY += velY;
      rotX = Math.max(-0.85, Math.min(0.85, rotX + velX));
      lastX = e.clientX;
      lastY = e.clientY;
    });

    function onEnd() {
      if (!dragging) return;
      dragging = false;
      if (!zoomModal.classList.contains("open")) {
        interactionPaused = false;
      }
    }

    container.addEventListener("pointerup", onEnd);
    container.addEventListener("pointercancel", onEnd);

    function renderSphere() {
      if (!dragging) {
        rotY += velY;
        rotX += velX;
        velY = velY * 0.96 + 0.0054 * 0.04;
        velX *= 0.92;
        rotX = rotX * 0.985 + 0.16 * 0.015;
      }

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      for (const item of items) {
        const x1 = item.x * cosY - item.z * sinY;
        const z1 = item.z * cosY + item.x * sinY;
        const y2 = item.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + item.y * sinX;

        const depth = (z2 + 1.35) / 2.35;
        const scale = 0.54 + depth * 0.62;
        const px = x1 * radius;
        const py = y2 * radius * 0.92;

        item.el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        item.el.style.zIndex = Math.round(depth * 100);
        item.el.style.opacity = (0.32 + depth * 0.68).toFixed(3);
      }

      requestAnimationFrame(renderSphere);
    }

    requestAnimationFrame(renderSphere);
  })();

  /* ========================================================================
     INTERACTIVE SNACK QUIZ + DRAGGABLE / SWIPEABLE / CLICKABLE PIZZA GALLERY
     ======================================================================== */
  const snackOptsWrap = document.getElementById("snackQuizOptions");
  const snackRevealBox = document.getElementById("snackReveal");
  const snackRevealMsg = document.getElementById("snackRevealMsg");
  const snackGallery = document.getElementById("snackGallery");
  const btnSnackPrev = document.getElementById("btnSnackPrev");
  const btnSnackNext = document.getElementById("btnSnackNext");
  const snackDots = Array.from(document.querySelectorAll("#snackDots .snack-dot"));
  const snackCards = Array.from(snackGallery.querySelectorAll(".snack-polaroid"));
  const btnQuizContinue = document.getElementById("btnQuizContinue");

  let snackActiveCard = 0;
  let galleryPauseTimeout = null;

  function pauseBrieflyForGallery() {
    interactionPaused = true;
    clearTimeout(galleryPauseTimeout);
    galleryPauseTimeout = setTimeout(() => {
      if (!zoomModal.classList.contains("open")) {
        interactionPaused = false;
      }
    }, 2400);
  }

  function updateSnackDots() {
    const center = snackGallery.scrollLeft + snackGallery.clientWidth / 2;
    let closestIdx = 0;
    let closestDist = Infinity;
    snackCards.forEach((card, i) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(cardCenter - center);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = i;
      }
    });
    snackActiveCard = closestIdx;
    snackDots.forEach((dot, i) => dot.classList.toggle("active", i === closestIdx));
  }

  function scrollToSnackCard(index) {
    const clamped = Math.max(0, Math.min(snackCards.length - 1, index));
    const card = snackCards[clamped];
    if (!card) return;
    pauseBrieflyForGallery();
    const targetLeft = card.offsetLeft - (snackGallery.clientWidth - card.offsetWidth) / 2;
    snackGallery.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
    snackActiveCard = clamped;
    snackDots.forEach((dot, i) => dot.classList.toggle("active", i === clamped));
  }

  btnSnackPrev.addEventListener("click", (e) => {
    e.stopPropagation();
    fxTap();
    scrollToSnackCard(snackActiveCard - 1);
  });

  btnSnackNext.addEventListener("click", (e) => {
    e.stopPropagation();
    fxTap();
    scrollToSnackCard(snackActiveCard + 1);
  });

  snackDots.forEach((dot) => {
    dot.addEventListener("click", (e) => {
      e.stopPropagation();
      fxTap();
      scrollToSnackCard(Number(dot.dataset.dotIdx));
    });
  });

  // Mouse drag-to-scroll + wheel scroll + click-to-zoom on Pizza gallery!
  let isMouseDraggingGallery = false;
  let galleryDragStartX = 0;
  let galleryDragStartScroll = 0;
  let galleryMoved = 0;

  snackGallery.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    pauseBrieflyForGallery();
    // On touch devices, let native smooth pan-x scrolling handle it!
    if (e.pointerType !== "mouse") return;
    isMouseDraggingGallery = true;
    galleryDragStartX = e.clientX;
    galleryDragStartScroll = snackGallery.scrollLeft;
    galleryMoved = 0;
    snackGallery.classList.add("is-dragging");
    snackGallery.setPointerCapture(e.pointerId);
  });

  snackGallery.addEventListener("pointermove", (e) => {
    if (!isMouseDraggingGallery) return;
    const dx = e.clientX - galleryDragStartX;
    galleryMoved = Math.max(galleryMoved, Math.abs(dx));
    snackGallery.scrollLeft = galleryDragStartScroll - dx;
  });

  function endGalleryMouseDrag() {
    if (!isMouseDraggingGallery) return;
    isMouseDraggingGallery = false;
    snackGallery.classList.remove("is-dragging");
    updateSnackDots();
  }

  snackGallery.addEventListener("pointerup", endGalleryMouseDrag);
  snackGallery.addEventListener("pointercancel", endGalleryMouseDrag);

  snackGallery.addEventListener(
    "wheel",
    (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        snackGallery.scrollLeft += e.deltaY;
        pauseBrieflyForGallery();
      }
    },
    { passive: false }
  );

  snackGallery.addEventListener(
    "scroll",
    () => {
      pauseBrieflyForGallery();
      updateSnackDots();
    },
    { passive: true }
  );

  snackCards.forEach((card) => {
    card.addEventListener("click", (e) => {
      e.stopPropagation();
      if (galleryMoved > 8) return;
      fxTap();
      openZoom(card.dataset.zoomSrc);
    });
  });

  function resetSnackQuiz() {
    quizAnswered = false;
    snackOptsWrap.style.display = "flex";
    snackRevealBox.classList.remove("show");
    snackGallery.scrollLeft = 0;
    snackActiveCard = 0;
    snackDots.forEach((dot, i) => dot.classList.toggle("active", i === 0));
    snackOptsWrap.querySelectorAll(".quiz-opt-btn").forEach((btn) => {
      btn.classList.remove("show-result", "is-wrong", "is-picked-wrong", "is-correct");
      btn.querySelector(".quiz-opt-fill").style.width = "0%";
    });
  }

  snackOptsWrap.querySelectorAll(".quiz-opt-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (quizAnswered) return;
      quizAnswered = true;

      const isWinner = btn.dataset.winner === "1";

      snackOptsWrap.querySelectorAll(".quiz-opt-btn").forEach((other) => {
        other.classList.add("show-result");
        const fill = other.querySelector(".quiz-opt-fill");
        fill.style.width = `${other.dataset.pct}%`;

        if (other.dataset.winner === "1") {
          other.classList.add("is-correct");
        } else if (other === btn) {
          other.classList.add("is-picked-wrong");
        } else {
          other.classList.add("is-wrong");
        }
      });

      if (isWinner) fxWin();
      else fxTap();

      snackRevealMsg.textContent = isWinner
        ? DATA.snackQuiz.reveal.hitMessage
        : DATA.snackQuiz.reveal.missMessage;

      // Give a moment to see how close Açaí (36%) was to Pizza (39%), then reveal photos!
      setTimeout(() => {
        if (slideDefs[currentIndex].id !== "quiz") return;
        snackOptsWrap.style.display = "none";
        snackRevealBox.classList.add("show");
        launchConfetti(60);
        if (!isWinner) fxWin();
        startSlideTimer(10000);
      }, 1450);
    });
  });

  btnQuizContinue.addEventListener("click", (e) => {
    e.stopPropagation();
    nextSlide(true);
  });

  /* ========================================================================
     RIGGED BATTLE POLL (SAMUEL ALWAYS WINS 100% -> 0%)
     ======================================================================== */
  const battleSticker = document.getElementById("battleSticker");
  const pollBtnMe = document.getElementById("pollBtnMe");
  const pollBtnHer = document.getElementById("pollBtnHer");
  const pollFillMe = document.getElementById("pollFillMe");
  const pollFillHer = document.getElementById("pollFillHer");
  const pollPctMe = document.getElementById("pollPctMe");
  const pollPctHer = document.getElementById("pollPctHer");
  const battleFeedback = document.getElementById("battleFeedback");
  const btnSeeProof = document.getElementById("btnSeeProof");
  let battleAutoNext = null;

  function resetBattlePoll() {
    battleVoted = false;
    clearTimeout(battleAutoNext);
    battleSticker.classList.remove("shake");
    pollBtnMe.classList.remove("revealed", "winner-locked");
    pollBtnHer.classList.remove("revealed");
    pollFillMe.style.width = "0%";
    pollFillHer.style.width = "0%";
    pollPctMe.textContent = "100%";
    pollPctHer.textContent = "0%";
    battleFeedback.textContent = "";
    btnSeeProof.classList.remove("show");
  }

  function handleBattleVote(pickedHer) {
    if (battleVoted) return;
    battleVoted = true;

    if (pickedHer) {
      fxGlitch();
      battleSticker.classList.add("shake");
      pollBtnHer.classList.add("revealed");
      pollBtnMe.classList.add("revealed");
      pollFillHer.style.width = "64%";
      pollPctHer.textContent = "64%?";
      pollFillMe.style.width = "36%";
      pollPctMe.textContent = "36%";
      battleFeedback.textContent = DATA.battle.riggedNoteHer;

      setTimeout(() => {
        battleSticker.classList.remove("shake");
        pollFillHer.style.width = "0%";
        pollPctHer.textContent = "0%";
        pollFillMe.style.width = "100%";
        pollPctMe.textContent = "100%";
        pollBtnMe.classList.add("winner-locked");
        battleFeedback.textContent = DATA.battle.riggedFinalHer;
        btnSeeProof.classList.add("show");
        fxWin();

        battleAutoNext = setTimeout(() => {
          if (slideDefs[currentIndex].id === "battle") nextSlide(true);
        }, 2500);
      }, 1050);
    } else {
      pollBtnHer.classList.add("revealed");
      pollBtnMe.classList.add("revealed", "winner-locked");
      pollFillMe.style.width = "100%";
      pollPctMe.textContent = "100%";
      pollFillHer.style.width = "0%";
      pollPctHer.textContent = "0%";
      battleFeedback.textContent = DATA.battle.riggedNoteMe;
      btnSeeProof.classList.add("show");
      fxWin();

      battleAutoNext = setTimeout(() => {
        if (slideDefs[currentIndex].id === "battle") nextSlide(true);
      }, 2000);
    }
  }

  pollBtnMe.addEventListener("click", (e) => {
    e.stopPropagation();
    handleBattleVote(false);
  });

  pollBtnHer.addEventListener("click", (e) => {
    e.stopPropagation();
    handleBattleVote(true);
  });

  btnSeeProof.addEventListener("click", (e) => {
    e.stopPropagation();
    clearTimeout(battleAutoNext);
    nextSlide(true);
  });

  document.getElementById("btnReplay").addEventListener("click", (e) => {
    e.stopPropagation();
    fxTap();
    resetSnackQuiz();
    resetBattlePoll();
    goToSlide(0);
  });

  // Preload background music & start at Slide 0
  initBgMusic();
  goToSlide(0);
})();
