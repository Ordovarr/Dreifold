(function () {
  var SCREENS = [
    { file: "screens/01-games.png", caption: "Daily Games" },
    { file: "screens/02-inner-clock.png", caption: "Inner Clock" },
    { file: "screens/03-safecracker.png", caption: "Safecracker" },
    { file: "screens/04-circuit-trace.png", caption: "Circuit Trace" },
    { file: "screens/05-afterimage.png", caption: "Afterimage" },
    { file: "screens/06-frequency.png", caption: "Frequency" },
    { file: "screens/07-shape-recall.png", caption: "Shape Recall" },
    { file: "screens/08-crack-the-code.png", caption: "Crack the Code" },
    { file: "screens/09-profile.png", caption: "Profile" },
    { file: "screens/10-drei-collection.png", caption: "Drei Collection" },
  ];

  var CYCLE_MS = 3200;
  var RESUME_MS = 6000;
  var RATE_MS = 30000;
  var RATE_KEY = "dreifold-support-sent";
  var PLACEHOLDER_KEY = "YOUR_ACCESS_KEY_HERE";
  var ENDPOINT = "https://api.web3forms.com/submit";

  var screensRoot = document.getElementById("screens");
  var dotsRoot = document.getElementById("dots");
  var form = document.getElementById("support-form");
  var thanks = document.getElementById("thanks");
  var statusEl = document.getElementById("status");
  var sendBtn = document.getElementById("send");
  var sendAnother = document.getElementById("send-another");
  var panel = document.getElementById("support-panel");
  var sheet = document.getElementById("sheet");
  var sheetSlot = document.getElementById("sheet-slot");
  var contactOpen = document.getElementById("contact-open");
  var sheetClose = document.getElementById("sheet-close");
  var bar = document.querySelector(".support-bar");
  var index = 0;
  var timer = 0;
  var resumeTimer = 0;
  var paused = false;
  var sending = false;
  var lastFocus = null;

  function compactQuery() {
    return window.matchMedia("(max-width: 899px), (max-height: 639px)");
  }

  function isCompact() {
    return compactQuery().matches;
  }

  function placePanel() {
    if (!panel || !sheet || !sheetSlot || !bar) {
      return;
    }
    if (isCompact()) {
      if (panel.parentNode !== sheetSlot) {
        sheetSlot.appendChild(panel);
      }
      bar.classList.add("is-compact");
    } else {
      if (sheet.open) {
        sheet.close();
      }
      if (panel.parentNode !== bar) {
        bar.appendChild(panel);
      }
      bar.classList.remove("is-compact");
    }
  }

  function openSheet() {
    lastFocus = document.activeElement;
    placePanel();
    if (typeof sheet.showModal === "function") {
      sheet.showModal();
    } else {
      sheet.setAttribute("open", "");
    }
    var first = form.querySelector("select, input, textarea, button");
    if (first) {
      first.focus();
    }
  }

  function closeSheet() {
    if (sheet.open) {
      sheet.close();
    }
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
  }

  function buildScreens() {
    SCREENS.forEach(function (screen, i) {
      var slide = document.createElement("div");
      slide.className = "slide" + (i === 0 ? " is-active" : "");
      slide.setAttribute("data-index", String(i));

      var img = document.createElement("img");
      img.src = screen.file;
      img.alt = screen.caption;
      img.width = 390;
      img.height = 844;
      img.decoding = "async";
      img.addEventListener("load", function () {
        img.classList.add("is-ready");
      });
      img.addEventListener("error", function () {
        slide.classList.add("is-fallback");
      });

      var placeholder = document.createElement("div");
      placeholder.className = "placeholder";
      var mark = document.createElement("img");
      mark.src = "assets/img/logo.webp";
      mark.alt = "";
      mark.width = 56;
      mark.height = 56;
      var name = document.createElement("span");
      name.textContent = screen.caption;
      placeholder.appendChild(mark);
      placeholder.appendChild(name);

      slide.appendChild(img);
      slide.appendChild(placeholder);
      screensRoot.appendChild(slide);

      var dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", screen.caption);
      if (i === 0) {
        dot.setAttribute("aria-current", "true");
      }
      dot.addEventListener("click", function () {
        show(i);
        pauseThenResume();
      });
      dotsRoot.appendChild(dot);
    });
  }

  function show(next) {
    var slides = screensRoot.querySelectorAll(".slide");
    var dots = dotsRoot.querySelectorAll("button");
    slides[index].classList.remove("is-active");
    dots[index].removeAttribute("aria-current");
    index = next;
    slides[index].classList.add("is-active");
    dots[index].setAttribute("aria-current", "true");
  }

  function stopCycle() {
    if (timer) {
      window.clearInterval(timer);
      timer = 0;
    }
  }

  function startCycle() {
    stopCycle();
    if (paused || document.hidden) {
      return;
    }
    timer = window.setInterval(function () {
      show((index + 1) % SCREENS.length);
    }, CYCLE_MS);
  }

  function pauseThenResume() {
    paused = true;
    stopCycle();
    if (resumeTimer) {
      window.clearTimeout(resumeTimer);
    }
    resumeTimer = window.setTimeout(function () {
      paused = false;
      startCycle();
    }, RESUME_MS);
  }

  function setError(id, message) {
    document.getElementById(id).textContent = message;
  }

  function clearErrors() {
    setError("topic-error", "");
    setError("email-error", "");
    setError("message-error", "");
  }

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function validate() {
    clearErrors();
    var topic = form.topic.value.trim();
    var email = form.email.value.trim();
    var message = form.message.value.trim();
    var ok = true;
    if (!topic) {
      setError("topic-error", "Please choose a topic.");
      ok = false;
    }
    if (!email) {
      setError("email-error", "Please enter an email so we can reply.");
      ok = false;
    } else if (!validEmail(email)) {
      setError("email-error", "Please enter a valid email address.");
      ok = false;
    }
    if (message.length < 10) {
      setError("message-error", "Please write at least 10 characters.");
      ok = false;
    } else if (message.length > 2000) {
      setError("message-error", "Please keep your message under 2000 characters.");
      ok = false;
    }
    return ok;
  }

  function setSending(on) {
    sending = on;
    sendBtn.disabled = on;
    sendBtn.innerHTML = on ? '<span class="spinner" aria-hidden="true"></span>Sending' : "Send";
  }

  function showThanks() {
    form.hidden = true;
    thanks.hidden = false;
    statusEl.textContent = "Thank you for reaching out!";
    sendAnother.focus();
  }

  function resetForm() {
    form.reset();
    form.hidden = false;
    thanks.hidden = true;
    statusEl.textContent = "";
    clearErrors();
    form.topic.focus();
  }

  function recentlySent() {
    try {
      var last = Number(window.localStorage.getItem(RATE_KEY) || "0");
      return Date.now() - last < RATE_MS;
    } catch (err) {
      return false;
    }
  }

  function markSent() {
    try {
      window.localStorage.setItem(RATE_KEY, String(Date.now()));
    } catch (err) {
      /* Storage can be blocked; the form still works. */
    }
  }

  function accessKey() {
    var config = window.SITE_CONFIG || {};
    return String(config.WEB3FORMS_ACCESS_KEY || "");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (sending) {
      return;
    }
    statusEl.textContent = "";
    if (!validate()) {
      statusEl.textContent = "Please check the highlighted fields.";
      return;
    }
    if (form.botcheck.value) {
      showThanks();
      return;
    }
    if (recentlySent()) {
      statusEl.textContent = "Please wait a moment before sending another message.";
      return;
    }
    var key = accessKey();
    if (!key || key === PLACEHOLDER_KEY) {
      console.warn("Dreifold: set WEB3FORMS_ACCESS_KEY in config.js before the support form can send.");
      statusEl.textContent = "Something went wrong. Please try again in a moment.";
      return;
    }

    setSending(true);
    fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        access_key: key,
        subject: "Dreifold support: " + form.topic.value,
        from_name: "Dreifold website",
        email: form.email.value.trim(),
        topic: form.topic.value,
        message: form.message.value.trim(),
        botcheck: form.botcheck.value,
      }),
    })
      .then(function (response) {
        return response.json().then(function (data) {
          return { ok: response.ok && data && data.success, data: data };
        });
      })
      .then(function (result) {
        if (!result.ok) {
          throw new Error("send failed");
        }
        markSent();
        showThanks();
      })
      .catch(function () {
        statusEl.textContent = "Something went wrong. Please try again in a moment.";
      })
      .then(function () {
        setSending(false);
      });
  });

  sendAnother.addEventListener("click", resetForm);

  if (contactOpen) {
    contactOpen.addEventListener("click", openSheet);
  }
  if (sheetClose) {
    sheetClose.addEventListener("click", closeSheet);
  }
  if (sheet) {
    sheet.addEventListener("click", function (event) {
      if (event.target === sheet) {
        closeSheet();
      }
    });
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stopCycle();
    } else if (!paused) {
      startCycle();
    }
  });

  window.addEventListener("resize", placePanel);
  compactQuery().addEventListener("change", placePanel);

  buildScreens();
  placePanel();
  startCycle();
})();
