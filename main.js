const inquiry = document.querySelector("#inquiry");
const inquiryTitle = document.querySelector("#inquiry-topic");
const form = document.querySelector("#inquiry-form");
const device = document.querySelector("#device");
const problem = document.querySelector("#problem");
const telegramLink = document.querySelector("#inquiry-link");

const topics = {
  account: "восстановление доступа к Apple ID",
  scam: "мошенническая блокировка iPhone",
  repair: "ремонт iPhone",
};

let activeTopic = "";

function updateDraft() {
  const lines = ["Здравствуйте! Нужна помощь с iPhone.", `Тема: ${activeTopic}.`];

  if (device.value.trim()) {
    lines.push(`Модель: ${device.value.trim()}`);
  }

  if (problem.value.trim()) {
    lines.push(`Что произошло: ${problem.value.trim()}`);
  }

  telegramLink.href = `https://t.me/fmip_off?text=${encodeURIComponent(lines.join("\n"))}`;
}

document.querySelectorAll("[data-topic]").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (!inquiry.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();
    const topic = topics[link.dataset.topic];

    if (activeTopic !== topic) {
      form.reset();
      activeTopic = topic;
    }

    inquiryTitle.textContent = activeTopic;
    updateDraft();
    inquiry.showModal();
  });
});

form.addEventListener("input", updateDraft);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  telegramLink.click();
});

inquiry.querySelector(".dialog-close").addEventListener("click", () => inquiry.close());

inquiry.addEventListener("click", (event) => {
  if (event.target === inquiry) {
    inquiry.close();
  }
});

const themeButton = document.querySelector(".theme-toggle");

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeButton.setAttribute("aria-pressed", String(theme === "light"));
}

try {
  applyTheme(localStorage.getItem("usufsite-theme") === "light" ? "light" : "dark");
} catch {
  applyTheme("dark");
}

themeButton.hidden = false;
themeButton.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  applyTheme(theme);

  try {
    localStorage.setItem("usufsite-theme", theme);
  } catch {}
});
