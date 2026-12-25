document.addEventListener("DOMContentLoaded", () => {
  // ১. তারাময় রাতের আকাশ (Starfield)
  const canvas = document.getElementById("starfield");
  const ctx = canvas.getContext("2d");
  let stars = [];

  function initStars() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    stars = Array.from({ length: 110 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.35,
      alpha: Math.random(),
      speed: Math.random() * 0.015 + 0.005,
      gold: Math.random() > 0.72
    }));
  }

  function animateStars() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of stars) {
      s.alpha += s.speed;
      if (s.alpha > 1 || s.alpha < 0.15) s.speed = -s.speed;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.gold
        ? `rgba(255, 228, 150, ${s.alpha})`
        : `rgba(235, 240, 255, ${s.alpha})`;
      ctx.fill();
    }
    requestAnimationFrame(animateStars);
  }

  initStars();
  animateStars();
  window.addEventListener("resize", initStars);

  // ২. গোল্ডেন স্পার্কল ও হার্ট বার্স্ট ইফেক্ট
  const sparklesLayer = document.getElementById("sparkles-layer");

  function burstSparkles(x, y, count = 20, customSymbols = null) {
    const symbols = customSymbols || ["✨", "💛", "❤️", "✦", "⋆"];
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "sparkle-particle";
      el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.fontSize = `${Math.random() * 14 + 12}px`;

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = Math.random() * 110 + 35;
      el.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      el.style.setProperty("--dy", `${Math.sin(angle) * dist - 45}px`);

      sparklesLayer.appendChild(el);
      setTimeout(() => el.remove(), 1850);
    }
  }

  // ৩. ওয়েলকাম স্ক্রিনের ডায়ালগ, শুধু-ভয়েস ইঞ্জিন ও ফ্লাইং কিস অ্যানিমেশন
  const welcomeScreen = document.getElementById("welcome-screen");
  const voiceToggleBtn = document.getElementById("voiceToggleBtn");
  const flyingKissLayer = document.getElementById("flying-kiss-layer");
  const boySlot = document.getElementById("boySlot");
  const girlSlot = document.getElementById("girlSlot");
  const boyAvatarImg = document.getElementById("boyAvatarImg");
  const girlAvatarImg = document.getElementById("girlAvatarImg");
  const boyBubble = document.getElementById("boyBubble");
  const girlBubble = document.getElementById("girlBubble");

  // ফোল্ডারে MP3 ফাইল থাকলে সেগুলোই বাজবে; না থাকলে ব্রাউজারের বাংলা ভয়েস স্বয়ংক্রিয়ভাবে বলবে
  const DIALOGUES = [
    {
      boyCall: {
        text: "এই যে, একটু কাছে আসো! 😉",
        tts: "এই যে, একটু কাছে আসো!",
        audio: "boy-call-1.mp3"
      },
      girlKiss: {
        text: "উফ! নেও একটা উম্মাহ! 😘",
        tts: "উফ! নেও একটা উম্মা!",
        audio: "girl-kiss-1.mp3"
      },
      boyHit: {
        text: "ওরে বাপরে! পেলাম তো! 😳❤️",
        tts: "ওরে বাপরে! পেলাম তো!",
        audio: "boy-hit-1.mp3"
      }
    },
    {
      boyCall: {
        text: "ওহে, এদিকে ডাকছি তো! 🤭",
        tts: "ওহে, এদিকে ডাকছি তো!",
        audio: "boy-call-2.mp3"
      },
      girlKiss: {
        text: "ধরো তো আমার ফ্লাইং কিস! 💋",
        tts: "ধরো তো আমার ফ্লাইং কিস!",
        audio: "girl-kiss-2.mp3"
      },
      boyHit: {
        text: "উফ! একদম গালে লাগলো! 🥰",
        tts: "উফ! একদম গালে লাগলো!",
        audio: "boy-hit-2.mp3"
      }
    },
    {
      boyCall: {
        text: "একটা কিস দাও না প্লিজ! 🥺",
        tts: "একটা কিস দাও না প্লিজ!",
        audio: "boy-call-3.mp3"
      },
      girlKiss: {
        text: "লজ্জা পাচ্ছি তো! নেও! 🥰",
        tts: "লজ্জা পাচ্ছি তো! নেও!",
        audio: "girl-kiss-3.mp3"
      },
      boyHit: {
        text: "হায়! আমি তো ফিদা! 💘",
        tts: "হায়! আমি তো ফিদা!",
        audio: "boy-hit-3.mp3"
      }
    }
  ];

  const EXTRA_KISS = {
    text: "আবার চাই? নেও! 😘",
    tts: "আবার চাই? নেও!",
    audio: "girl-extra.mp3"
  };

  let sceneActive = true;
  let lineIndex = 0;
  let audioUnlocked = false;
  let voiceEnabled = false;
  let currentAudio = null;
  let activeRunId = 0;
  let activeWaiters = [];
  const missingAudioFiles = new Set();

  // ব্রাউজারের বাংলা ভয়েস লোড করা
  let availableVoices = [];
  function loadVoices() {
    if ("speechSynthesis" in window) {
      availableVoices = window.speechSynthesis.getVoices() || [];
    }
  }
  loadVoices();
  if ("speechSynthesis" in window) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function primeTTS() {
    if (!("speechSynthesis" in window)) return;
    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      if (!window.speechSynthesis.speaking) {
        const silent = new SpeechSynthesisUtterance(" ");
        silent.volume = 0;
        window.speechSynthesis.speak(silent);
      }
    } catch (e) {}
  }

  function pickBengaliVoice(role) {
    const bnVoices = availableVoices.filter((v) =>
      (v.lang || "").toLowerCase().replace("_", "-").startsWith("bn")
    );
    if (bnVoices.length === 0) return null;

    if (role === "boy") {
      return (
        bnVoices.find((v) => /bashkar|pradeep|prosenjit|biswajit|male|man/i.test(v.name)) ||
        bnVoices[0]
      );
    }
    return (
      bnVoices.find((v) => /tanishaa|nabanita|arpita|sunerah|female|woman|google/i.test(v.name)) ||
      bnVoices[0]
    );
  }

  function stopWelcomeAudio() {
    const waiters = activeWaiters;
    activeWaiters = [];
    waiters.forEach((cancel) => cancel());

    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio = null;
    }
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
    boyBubble.classList.remove("speaking");
    girlBubble.classList.remove("speaking");
  }

  window.addEventListener("beforeunload", stopWelcomeAudio);

  function wait(ms, runId) {
    return new Promise((resolve) => {
      let done = false;
      const finish = (ok) => {
        if (done) return;
        done = true;
        clearTimeout(id);
        activeWaiters = activeWaiters.filter((fn) => fn !== onCancel);
        resolve(ok);
      };
      const onCancel = () => finish(false);
      const id = setTimeout(() => {
        finish(sceneActive && runId === activeRunId);
      }, ms);
      activeWaiters.push(onCancel);
    });
  }

  function speakWithBrowserTTS(text, role, runId) {
    return new Promise((resolve) => {
      if (!("speechSynthesis" in window) || !sceneActive || runId !== activeRunId) {
        resolve();
        return;
      }

      loadVoices();
      const utter = new SpeechSynthesisUtterance(text);
      const voice = pickBengaliVoice(role);
      utter.lang = voice ? voice.lang : "bn-IN";
      if (voice) utter.voice = voice;

      // ছেলে ও মেয়ের কণ্ঠ আলাদা শোনানোর জন্য পিচ ও স্পিড সেট করা
      if (role === "boy") {
        utter.pitch = 0.80;
        utter.rate = 0.96;
      } else {
        utter.pitch = 1.24;
        utter.rate = 1.02;
      }
      utter.volume = 1;

      const bubbleEl = role === "boy" ? boyBubble : girlBubble;
      let settled = false;
      let delayId = null;

      const done = () => {
        if (settled) return;
        settled = true;
        clearTimeout(safetyId);
        if (delayId) clearTimeout(delayId);
        bubbleEl.classList.remove("speaking");
        activeWaiters = activeWaiters.filter((fn) => fn !== done);
        resolve();
      };

      const safetyId = setTimeout(done, 4800);
      activeWaiters.push(done);

      utter.onstart = () => {
        if (!settled && sceneActive && runId === activeRunId) {
          bubbleEl.classList.add("speaking");
        }
      };
      utter.onend = done;
      utter.onerror = done;

      const triggerSpeak = () => {
        if (settled || !sceneActive || runId !== activeRunId) {
          done();
          return;
        }
        try {
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
          }
          window.speechSynthesis.speak(utter);
        } catch (e) {
          done();
        }
      };

      // Chrome-এ আগের স্পিচ cancel করে একই মুহূর্তে নতুনটা শুরু করলে বাদ পড়তে পারে
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        try {
          window.speechSynthesis.cancel();
        } catch (e) {}
        delayId = setTimeout(triggerSpeak, 60);
      } else {
        triggerSpeak();
      }
    });
  }

  function playLineVoice(item, role, runId) {
    if (!audioUnlocked || !voiceEnabled || !sceneActive || runId !== activeRunId) {
      return wait(1750, runId);
    }

    if (missingAudioFiles.has(item.audio)) {
      return speakWithBrowserTTS(item.tts, role, runId);
    }

    const bubbleEl = role === "boy" ? boyBubble : girlBubble;

    return new Promise((resolve) => {
      const audio = new Audio(item.audio);
      audio.preload = "auto";
      currentAudio = audio;

      let settled = false;
      const cleanup = () => {
        bubbleEl.classList.remove("speaking");
        activeWaiters = activeWaiters.filter((fn) => fn !== onCancel);
      };
      const onCancel = () => {
        if (settled) return;
        settled = true;
        cleanup();
        audio.pause();
        audio.currentTime = 0;
        if (currentAudio === audio) currentAudio = null;
        resolve();
      };
      activeWaiters.push(onCancel);

      const fallbackToTTS = () => {
        if (settled) return;
        settled = true;
        cleanup();
        if (currentAudio === audio) currentAudio = null;
        missingAudioFiles.add(item.audio);
        if (!sceneActive || runId !== activeRunId) {
          resolve();
          return;
        }
        speakWithBrowserTTS(item.tts, role, runId).then(resolve);
      };

      audio.addEventListener("playing", () => {
        if (!settled && sceneActive && runId === activeRunId) {
          bubbleEl.classList.add("speaking");
        }
      });

      audio.addEventListener("ended", () => {
        if (settled) return;
        settled = true;
        cleanup();
        if (currentAudio === audio) currentAudio = null;
        resolve();
      });

      audio.addEventListener("error", fallbackToTTS);

      audio.play().catch((err) => {
        if (err && err.name === "NotAllowedError") {
          onCancel();
        } else {
          fallbackToTTS();
        }
      });
    });
  }

  function showBubble(el, text) {
    el.textContent = text;
    el.classList.add("show");
  }

  function hideBubble(el) {
    el.classList.remove("show");
    el.classList.remove("speaking");
  }

  function launchFlyingKiss(runId) {
    return new Promise((resolve) => {
      if (!sceneActive || runId !== activeRunId) {
        resolve(false);
        return;
      }

      const girlRect = girlAvatarImg.getBoundingClientRect();
      const boyRect = boyAvatarImg.getBoundingClientRect();
      if (girlRect.width === 0 || boyRect.width === 0) {
        resolve(false);
        return;
      }

      // মেয়েটার হাত থেকে কিস ছুড়ার অ্যানিমেশন
      girlSlot.classList.remove("is-blowing");
      void girlSlot.offsetWidth;
      girlSlot.classList.add("is-blowing");

      // মেয়ের খোলা হাতের তালু থেকে ঠিক ছেলের গাল পর্যন্ত মাপ
      const startX = girlRect.left + girlRect.width * 0.30;
      const startY = girlRect.top + girlRect.height * 0.24;
      const endX = boyRect.left + boyRect.width * 0.54;
      const endY = boyRect.top + boyRect.height * 0.19;

      // মাঝখানের কার্ডের ওপর দিয়ে সুন্দর বাঁকানো পথ
      const midX = (startX + endX) / 2;
      const arcLift = window.innerWidth > 900 ? 135 : 92;
      const midY = Math.max(38, Math.min(startY, endY) - arcLift);

      const kiss = document.createElement("span");
      kiss.className = "flying-kiss";
      kiss.textContent = "💋";
      flyingKissLayer.appendChild(kiss);

      const duration = 1500;
      const startTime = performance.now();
      let lastTrail = 0;

      function animateFlight(now) {
        if (!sceneActive || runId !== activeRunId) {
          kiss.remove();
          resolve(false);
          return;
        }

        const rawT = Math.min(1, (now - startTime) / duration);
        // স্মুথ ease-in-out
        const t = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;

        const x = (1 - t) * (1 - t) * startX + 2 * (1 - t) * t * midX + t * t * endX;
        const y = (1 - t) * (1 - t) * startY + 2 * (1 - t) * t * midY + t * t * endY;
        const scale = 0.72 + Math.sin(t * Math.PI) * 0.92;
        const tilt = Math.sin(t * Math.PI * 3) * 14;

        kiss.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale}) rotate(${tilt}deg)`;

        // পেছনে ছোট ছোট হার্ট ও স্পার্কলের ট্রেইল
        if (now - lastTrail > 105) {
          lastTrail = now;
          const dot = document.createElement("span");
          dot.className = "kiss-trail-dot";
          const trailSymbols = ["💗", "✨", "💕", "💖"];
          dot.textContent = trailSymbols[Math.floor(Math.random() * trailSymbols.length)];
          dot.style.left = `${x}px`;
          dot.style.top = `${y}px`;
          dot.style.fontSize = `${Math.random() * 10 + 11}px`;
          flyingKissLayer.appendChild(dot);
          setTimeout(() => dot.remove(), 880);
        }

        if (rawT < 1) {
          requestAnimationFrame(animateFlight);
        } else {
          kiss.remove();
          // ছেলের গালে কিস লাগার মজার রিঅ্যাকশন
          boySlot.classList.remove("kiss-hit");
          void boySlot.offsetWidth;
          boySlot.classList.add("kiss-hit");

          burstSparkles(endX, endY, 12, ["❤️", "💖", "💗", "✨"]);
          resolve(true);
        }
      }

      requestAnimationFrame(animateFlight);
    });
  }

  async function runDialogueLoop(startRound = lineIndex) {
    const myRunId = ++activeRunId;
    lineIndex = startRound % DIALOGUES.length;

    while (sceneActive && myRunId === activeRunId) {
      const round = DIALOGUES[lineIndex];

      // ১. ছেলেটা ডাকছে
      hideBubble(girlBubble);
      showBubble(boyBubble, round.boyCall.text);
      await playLineVoice(round.boyCall, "boy", myRunId);
      if (!(await wait(400, myRunId))) break;

      // ২. মেয়েটা রিপ্লাই দিয়ে ফ্লাইং কিস ছুড়ছে
      hideBubble(boyBubble);
      showBubble(girlBubble, round.girlKiss.text);
      const girlSpeechDone = playLineVoice(round.girlKiss, "girl", myRunId);
      if (!(await wait(420, myRunId))) break;
      const kissLanded = await launchFlyingKiss(myRunId);
      await girlSpeechDone;
      if (!kissLanded || !sceneActive || myRunId !== activeRunId) break;

      // ৩. ছেলের গালে কিস লাগার রিঅ্যাকশন
      hideBubble(girlBubble);
      showBubble(boyBubble, round.boyHit.text);
      await playLineVoice(round.boyHit, "boy", myRunId);
      if (!(await wait(1250, myRunId))) break;

      hideBubble(boyBubble);
      hideBubble(girlBubble);
      lineIndex = (lineIndex + 1) % DIALOGUES.length;
      if (!(await wait(600, myRunId))) break;
    }
  }

  function updateVoiceButtonUI() {
    if (!voiceToggleBtn) return;
    if (voiceEnabled && audioUnlocked) {
      voiceToggleBtn.textContent = "🔊 ভয়েস অন";
      voiceToggleBtn.classList.add("voice-on");
      voiceToggleBtn.classList.remove("needs-tap");
    } else {
      voiceToggleBtn.textContent = "🔇 ভয়েস অন করো";
      voiceToggleBtn.classList.remove("voice-on");
      voiceToggleBtn.classList.add("needs-tap");
    }
  }

  function unlockAndStartVoice(restartNow = true) {
    primeTTS();
    audioUnlocked = true;
    voiceEnabled = true;
    updateVoiceButtonUI();
    if (restartNow && sceneActive) {
      activeRunId++;
      stopWelcomeAudio();
      runDialogueLoop(lineIndex);
    }
  }

  if (voiceToggleBtn) {
    voiceToggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!audioUnlocked || !voiceEnabled) {
        unlockAndStartVoice(true);
      } else {
        voiceEnabled = false;
        activeRunId++;
        stopWelcomeAudio();
        updateVoiceButtonUI();
        runDialogueLoop(lineIndex);
      }
    });
  }

  // পেজের ফাঁকা জায়গায় প্রথমবার ট্যাপ করলেও ভয়েস আনলক হবে
  welcomeScreen.addEventListener("click", (e) => {
    if (audioUnlocked) return;
    if (e.target.closest("#enterBtn") || e.target.closest("#voiceToggleBtn")) return;
    if (e.target.closest("#boySlot") || e.target.closest("#girlSlot")) return;
    unlockAndStartVoice(true);
  });

  // যেকোনো অবতারে ক্লিক/ট্যাপ করলে ইনস্ট্যান্ট ফ্লাইং কিস (ভয়েস অন থাকলে ভয়েসসহ)
  async function triggerInstantKiss(e) {
    e.stopPropagation();
    if (!sceneActive) return;

    if (!audioUnlocked) {
      primeTTS();
      audioUnlocked = true;
      voiceEnabled = true;
      updateVoiceButtonUI();
    }

    activeRunId++;
    stopWelcomeAudio();
    const myRunId = ++activeRunId;
    const round = DIALOGUES[lineIndex];

    hideBubble(boyBubble);
    showBubble(girlBubble, EXTRA_KISS.text);
    const extraSpeech = playLineVoice(EXTRA_KISS, "girl", myRunId);
    const landed = await launchFlyingKiss(myRunId);
    await extraSpeech;
    if (!landed || !sceneActive || myRunId !== activeRunId) return;

    hideBubble(girlBubble);
    showBubble(boyBubble, round.boyHit.text);
    await playLineVoice(round.boyHit, "boy", myRunId);
    if (!(await wait(1200, myRunId))) return;

    hideBubble(boyBubble);
    hideBubble(girlBubble);
    lineIndex = (lineIndex + 1) % DIALOGUES.length;
    runDialogueLoop(lineIndex);
  }

  boySlot.addEventListener("click", triggerInstantKiss);
  girlSlot.addEventListener("click", triggerInstantKiss);
  boySlot.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") triggerInstantKiss(e);
  });
  girlSlot.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") triggerInstantKiss(e);
  });

  // পেজ লোড হওয়ার পরপরই কিউট ডায়ালগ ও অ্যানিমেশন শুরু
  setTimeout(() => {
    if (sceneActive) runDialogueLoop(0);
  }, 600);

  // ৪. ওয়েলকাম গেট থেকে দরজা খোলা ও ভিডিও চালু করা
  const enterBtn = document.getElementById("enterBtn");
  const mainScreen = document.getElementById("main-screen");
  const doorOverlay = document.getElementById("doorOverlay");
  const museumVideo = document.getElementById("museumVideo");
  const soundToggleBtn = document.getElementById("soundToggleBtn");
  const replayVideoBtn = document.getElementById("replayVideoBtn");
  const playOverlayBtn = document.getElementById("playOverlayBtn");
  const videoMissingNote = document.getElementById("videoMissingNote");
  const scrollHint = document.getElementById("scrollHint");

  function startVideoPlayback() {
    museumVideo.play()
      .then(() => {
        playOverlayBtn.classList.add("hidden");
      })
      .catch(() => {
        playOverlayBtn.classList.remove("hidden");
      });
  }

  enterBtn.addEventListener("click", () => {
    // ওয়েলকাম স্ক্রিনের সব ভয়েস ও অ্যানিমেশন সাথে সাথে বন্ধ করা
    sceneActive = false;
    activeRunId++;
    stopWelcomeAudio();
    flyingKissLayer.innerHTML = "";
    if (voiceToggleBtn) voiceToggleBtn.classList.add("hidden");

    const rect = enterBtn.getBoundingClientRect();
    burstSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);

    welcomeScreen.classList.add("fade-out");
    mainScreen.classList.remove("hidden");

    requestAnimationFrame(() => {
      mainScreen.classList.add("visible");
      window.scrollTo({ top: 0, behavior: "auto" });
    });

    setTimeout(() => {
      welcomeScreen.classList.add("hidden");
    }, 900);

    // দরজা খোলা ও ভিডিও শুরু
    setTimeout(() => {
      doorOverlay.classList.add("open");
      museumVideo.muted = false;
      museumVideo.currentTime = 0;
      startVideoPlayback();
    }, 350);
  });

  soundToggleBtn.addEventListener("click", () => {
    museumVideo.muted = !museumVideo.muted;
    soundToggleBtn.textContent = museumVideo.muted ? "🔇 Muted" : "🔊 Sound On";
  });

  replayVideoBtn.addEventListener("click", () => {
    museumVideo.currentTime = 0;
    startVideoPlayback();
  });

  playOverlayBtn.addEventListener("click", () => {
    startVideoPlayback();
  });

  museumVideo.addEventListener("error", () => {
    videoMissingNote.classList.remove("hidden");
    doorOverlay.classList.add("open");
  });

  museumVideo.addEventListener("ended", () => {
    scrollHint.classList.add("highlight");
  });

  // ৫. সিল করা লাভ লেটার খোলা ও বন্ধ করা
  const envelopeBox = document.getElementById("envelopeBox");
  const waxSeal = document.getElementById("waxSeal");
  const letterCard = document.getElementById("letterCard");
  const closeLetterBtn = document.getElementById("closeLetterBtn");
  let letterOpened = false;

  function openEnvelope() {
    if (letterOpened) return;
    letterOpened = true;

    const rect = waxSeal.getBoundingClientRect();
    burstSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 26);

    envelopeBox.classList.add("open");

    setTimeout(() => {
      envelopeBox.classList.add("flap-behind");
    }, 380);

    setTimeout(() => {
      letterCard.classList.add("visible");
      letterCard.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 900);
  }

  envelopeBox.addEventListener("click", openEnvelope);
  waxSeal.addEventListener("click", (e) => {
    e.stopPropagation();
    openEnvelope();
  });

  envelopeBox.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openEnvelope();
    }
  });

  closeLetterBtn.addEventListener("click", () => {
    letterCard.classList.remove("visible");
    setTimeout(() => {
      envelopeBox.classList.remove("flap-behind");
      envelopeBox.classList.remove("open");
      letterOpened = false;
    }, 380);
  });
});
