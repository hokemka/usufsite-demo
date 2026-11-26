const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const nextCaption = document.querySelector(".phone-replay");
const captions = [...document.querySelectorAll(".phone-caption span")];
const captionStatus = document.querySelector("#phone-caption-status");

let currentCaption = 0;
nextCaption.hidden = false;
nextCaption.addEventListener("click", () => {
  delete captions[currentCaption].dataset.active;
  currentCaption = (currentCaption + 1) % captions.length;
  captions[currentCaption].dataset.active = "true";
  captionStatus.textContent = captions[currentCaption].textContent;
});

if ("IntersectionObserver" in window) {
  const emojiStates = new Map();
  let active;

  function stopEmoji() {
    if (!active) {
      return;
    }

    window.clearTimeout(active.timer);
    active.image.src = active.state.poster;
    active = undefined;
  }

  async function playNext() {
    if (active || motionPreference.matches || document.hidden) {
      return;
    }

    const queued = [...emojiStates].find(([, state]) => state.visible && !state.played);
    if (!queued) {
      return;
    }

    const [image, state] = queued;
    const playback = { image, state, timer: 0 };
    active = playback;
    state.played = true;
    image.src = image.dataset.animation;

    try {
      await image.decode();
    } catch {
      if (active === playback) {
        stopEmoji();
        void playNext();
      }
      return;
    }

    if (active === playback) {
      playback.timer = window.setTimeout(() => {
        stopEmoji();
        void playNext();
      }, state.duration);
    }
  }

  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting, intersectionRatio } of entries) {
      const state = emojiStates.get(target);
      state.visible = isIntersecting && intersectionRatio >= .35;

      if (!state.visible) {
        state.played = false;
        if (active?.image === target) {
          stopEmoji();
        }
      }
    }
    void playNext();
  }, { threshold: .35 });

  for (const image of document.querySelectorAll("[data-animation]")) {
    const state = {
      poster: image.getAttribute("src"),
      duration: Number(image.dataset.duration),
      visible: false,
      played: false,
    };
    emojiStates.set(image, state);
    observer.observe(image);
    image.addEventListener("pointerenter", () => {
      if (state.visible && active?.image !== image) {
        state.played = false;
        void playNext();
      }
    });
  }

  function syncVisibility() {
    if (motionPreference.matches || document.hidden) {
      if (active) {
        active.state.played = false;
        stopEmoji();
      }
    } else {
      void playNext();
    }
  }

  document.addEventListener("visibilitychange", syncVisibility);
  motionPreference.addEventListener("change", syncVisibility);
}
