(function () {
  var DEFAULT_AMOUNTS = [1, 5, 10, 25];
  var DEFAULT_KOFI = "https://ko-fi.com/ordovarr";
  var config = window.SITE_CONFIG || {};
  var amounts = Array.isArray(config.AMOUNTS) && config.AMOUNTS.length ? config.AMOUNTS : DEFAULT_AMOUNTS;
  var kofiUrl = String(config.KOFI_URL || DEFAULT_KOFI);
  var prefill = config.KOFI_PREFILL_AMOUNT === true;

  var chipsRoot = document.getElementById("amount-chips");
  var customWrap = document.getElementById("custom-wrap");
  var customInput = document.getElementById("custom-amount");
  var customError = document.getElementById("custom-error");
  var chosenEl = document.getElementById("chosen-amount");
  var kofiLink = document.getElementById("kofi-link");
  var helpEl = document.getElementById("kofi-help");

  var selected = "5";
  var customValue = "";

  function money(value) {
    var n = Number(value);
    if (!isFinite(n)) {
      return "";
    }
    return n % 1 === 0 ? String(n) : n.toFixed(2).replace(/0$/, "").replace(/\.$/, "");
  }

  function parseCustom(raw) {
    var text = String(raw || "").trim();
    if (!text) {
      return { ok: false, message: "Please enter an amount." };
    }
    if (!/^\d+(\.\d{1,2})?$/.test(text)) {
      if (/^\d+\.\d{3,}$/.test(text)) {
        return { ok: false, message: "Please use no more than 2 decimal places." };
      }
      return { ok: false, message: "Please enter a valid amount." };
    }
    var n = Number(text);
    if (n < 1) {
      return { ok: false, message: "Please enter at least $1." };
    }
    if (n > 500) {
      return { ok: false, message: "Please enter $500 or less." };
    }
    return { ok: true, value: n };
  }

  function currentAmount() {
    if (selected === "custom") {
      return parseCustom(customValue);
    }
    var n = Number(selected);
    if (!isFinite(n) || n <= 0) {
      return { ok: false, message: "" };
    }
    return { ok: true, value: n };
  }

  function kofiHref(amount) {
    if (!prefill || amount == null) {
      return kofiUrl;
    }
    return kofiUrl + (kofiUrl.indexOf("?") === -1 ? "?" : "&") + "amount=" + encodeURIComponent(money(amount));
  }

  function render() {
    var result = currentAmount();
    var valid = result.ok;
    chosenEl.textContent = valid ? "$" + money(result.value) : "$—";
    customWrap.hidden = selected !== "custom";
    if (selected === "custom") {
      customError.textContent = result.ok ? "" : result.message;
      customInput.setAttribute("aria-invalid", result.ok ? "false" : "true");
    } else {
      customError.textContent = "";
      customInput.setAttribute("aria-invalid", "false");
    }
    if (valid) {
      kofiLink.href = kofiHref(result.value);
      kofiLink.removeAttribute("aria-disabled");
      kofiLink.classList.remove("is-disabled");
      kofiLink.tabIndex = 0;
    } else {
      kofiLink.removeAttribute("href");
      kofiLink.setAttribute("aria-disabled", "true");
      kofiLink.classList.add("is-disabled");
      kofiLink.tabIndex = -1;
    }
    helpEl.hidden = prefill;
  }

  function addChip(value, label, checked) {
    var id = "amount-" + value;
    var wrap = document.createElement("label");
    wrap.className = "amount-chip";
    wrap.setAttribute("for", id);

    var input = document.createElement("input");
    input.type = "radio";
    input.name = "amount";
    input.id = id;
    input.value = value;
    input.checked = checked;
    input.addEventListener("change", function () {
      if (!input.checked) {
        return;
      }
      selected = value;
      if (value === "custom") {
        render();
        customInput.focus();
      } else {
        render();
      }
    });

    var text = document.createElement("span");
    text.textContent = label;
    wrap.appendChild(input);
    wrap.appendChild(text);
    chipsRoot.appendChild(wrap);
  }

  var hasFive = false;
  amounts.forEach(function (amount) {
    var n = Number(amount);
    if (!isFinite(n) || n <= 0) {
      return;
    }
    var value = money(n);
    if (value === "5") {
      hasFive = true;
    }
    addChip(value, "$" + value, false);
  });
  addChip("custom", "Custom", false);

  selected = hasFive ? "5" : money(amounts[0]);
  var start = chipsRoot.querySelector('input[value="' + selected + '"]') || chipsRoot.querySelector("input");
  if (start) {
    start.checked = true;
    selected = start.value;
  }

  customInput.addEventListener("input", function () {
    customValue = customInput.value;
    render();
  });

  kofiLink.addEventListener("click", function (event) {
    if (kofiLink.getAttribute("aria-disabled") === "true") {
      event.preventDefault();
    }
  });

  render();
})();
