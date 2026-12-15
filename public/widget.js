(function () {
  if (typeof window === "undefined" || window.__PULVAQ_WIDGET_LOADED__) return;
  window.__PULVAQ_WIDGET_LOADED__ = true;

  var currentScript =
    document.currentScript ||
    (function () {
      var scripts = document.getElementsByTagName("script");
      for (var i = scripts.length - 1; i >= 0; i--) {
        if (scripts[i].src && scripts[i].src.indexOf("widget.js") !== -1) {
          return scripts[i];
        }
      }
      return null;
    })();

  if (!currentScript) return;

  var scriptUrl = new URL(currentScript.src, window.location.href);
  var apiBase = scriptUrl.origin;

  var widgetId = (currentScript.getAttribute("data-widget-id") || "").trim();
  var businessName =
    (currentScript.getAttribute("data-site") || "").trim() || "Pulvaq";
  var buttonColor =
    (currentScript.getAttribute("data-color") || "").trim() || "#3B82F6";
  var position =
    currentScript.getAttribute("data-position") === "bottom-left"
      ? "bottom-left"
      : "bottom-right";

  var host = document.createElement("div");
  host.id = "pulvaq-widget-root";
  document.body.appendChild(host);

  var shadow = host.attachShadow({ mode: "open" });

  var isLeft = position === "bottom-left";
  var isOpen = false;
  var isSending = false;
  var isTyping = false;
  var typingText = "";
  var typingTimer = null;
  var chatPaused = false;
  var leadSent = false;
  var isPro = false;
  var messages = [];
  var storageKey =
    "pulvaq_widget_chat_" + (widgetId || businessName || "default");

  try {
    var saved = sessionStorage.getItem(storageKey);
    if (saved) {
      var parsed = JSON.parse(saved);
      if (Array.isArray(parsed.messages)) messages = parsed.messages;
      if (parsed.leadSent) leadSent = Boolean(parsed.leadSent);
    }
  } catch (e) {}

  function saveState() {
    try {
      if (messages.length > 0) {
        sessionStorage.setItem(
          storageKey,
          JSON.stringify({ messages: messages, leadSent: leadSent })
        );
      } else {
        sessionStorage.removeItem(storageKey);
      }
    } catch (e) {}
  }

  function stopTypingAnimation() {
    if (typingTimer) {
      clearTimeout(typingTimer);
      typingTimer = null;
    }
    isTyping = false;
    typingText = "";
  }

  function isEmptyWelcomeState() {
    return !chatPaused && messages.length === 0 && !isTyping;
  }

  var styles = document.createElement("style");
  styles.textContent = `
    :host {
      all: initial;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      -webkit-tap-highlight-color: transparent;
    }
    *, *::before, *::after {
      box-sizing: border-box;
      -webkit-tap-highlight-color: transparent;
    }
    button, a, input {
      outline: none;
    }
    button:focus, a:focus {
      outline: none;
    }
    .pv-wrap {
      position: fixed;
      bottom: 20px;
      ${isLeft ? "left: 20px;" : "right: 20px;"}
      z-index: 2147483000;
      display: flex;
      flex-direction: column;
      align-items: ${isLeft ? "flex-start" : "flex-end"};
      gap: 12px;
    }
    .pv-modal {
      width: min(360px, calc(100vw - 32px));
      min-height: 560px;
      max-height: min(720px, calc(100vh - 92px));
      background: #ffffff;
      color: #111111;
      border-radius: 24px;
      border: 1px solid #f1f5f9;
      box-shadow: 0 20px 50px -12px rgba(15, 23, 42, 0.14);
      padding: 18px 20px 14px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transform: translateY(14px) scale(0.97);
      transform-origin: bottom ${isLeft ? "left" : "right"};
      transition:
        opacity 0.22s cubic-bezier(0.16, 1, 0.3, 1),
        transform 0.24s cubic-bezier(0.16, 1, 0.3, 1),
        visibility 0s linear 0.24s;
    }
    .pv-modal.open {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
      transform: translateY(0) scale(1);
      transition:
        opacity 0.22s cubic-bezier(0.16, 1, 0.3, 1),
        transform 0.24s cubic-bezier(0.16, 1, 0.3, 1),
        visibility 0s linear 0s;
    }
    .pv-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 10px;
      flex-shrink: 0;
    }
    .pv-title {
      font-size: 14px;
      font-weight: 500;
      letter-spacing: -0.01em;
      margin: 0;
      color: #374151;
    }
    .pv-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .pv-close {
      width: 34px;
      height: 34px;
      border-radius: 999px;
      border: none;
      background: transparent;
      color: #555555;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
    .pv-close:hover {
      background: #f8fafc;
      color: #111111;
    }
    .pv-body {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      padding: 12px 4px 12px 0;
      display: flex;
      flex-direction: column;
      gap: 12px;
      scrollbar-width: thin;
      scrollbar-color: rgba(0, 0, 0, 0.16) transparent;
    }
    .pv-body.welcome-mode {
      overflow-y: visible;
      justify-content: center;
      padding: 12px 0;
      gap: 0;
    }
    .pv-body::-webkit-scrollbar {
      width: 6px;
    }
    .pv-body::-webkit-scrollbar-track {
      background: transparent;
    }
    .pv-body::-webkit-scrollbar-thumb {
      background: rgba(0, 0, 0, 0.15);
      border-radius: 999px;
    }
    .pv-body::-webkit-scrollbar-thumb:hover {
      background: rgba(0, 0, 0, 0.25);
    }
    .pv-welcome {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
      padding: 8px 0;
    }
    .pv-welcome-title {
      font-size: 21px;
      font-weight: 500;
      line-height: 1.35;
      letter-spacing: -0.015em;
      margin: 0;
      text-align: center;
      color: #111111;
    }
    .pv-welcome-form {
      width: 100%;
    }
    .pv-paused-wrap {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .pv-paused-card {
      width: 100%;
      max-width: 280px;
      background: #f8fafc;
      border: 1px solid #eef2f6;
      border-radius: 20px;
      padding: 22px 18px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }
    .pv-paused-dot {
      width: 10px;
      height: 10px;
      border-radius: 999px;
      background: #cbd5e1;
      margin-bottom: 2px;
    }
    .pv-paused-title {
      font-size: 13.5px;
      font-weight: 600;
      color: #111111;
      margin: 0;
    }
    .pv-paused-desc {
      font-size: 12.5px;
      line-height: 1.55;
      color: #64748b;
      margin: 0;
    }
    .pv-row {
      display: flex;
      width: 100%;
    }
    .pv-row.user {
      justify-content: flex-end;
    }
    .pv-row.assistant {
      justify-content: flex-start;
    }
    .pv-bubble {
      max-width: 85%;
      border-radius: 16px;
      padding: 10px 14px;
      font-size: 14.5px;
      line-height: 1.55;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .pv-row.user .pv-bubble {
      background: #f3f4f6;
      color: #111111;
      font-size: 15.5px;
      padding: 11px 16px;
    }
    .pv-row.assistant .pv-bubble {
      width: 97%;
      max-width: 97%;
      font-size: 15px;
      line-height: 1.6;
      background: transparent;
      color: #111111;
      padding: 10px 4px 10px 2px;
    }
    .pv-status {
      font-size: 12px;
      color: #777777;
      margin: 0;
    }
    .pv-lead-ok {
      font-size: 11px;
      color: #15803d;
      margin: 0;
    }
    .pv-err {
      font-size: 12px;
      color: #dc2626;
      margin: 0;
    }
    .pv-footer {
      padding-top: 8px;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .pv-footer.welcome-mode {
      padding-top: 0;
      gap: 6px;
    }
    .pv-form {
      width: 100%;
      display: flex;
      align-items: center;
      border-radius: 999px;
      border: 1px solid #eef0f4;
      background: #ffffff;
      box-shadow: 0 8px 22px -6px rgba(15, 23, 42, 0.08);
      padding: 6px 6px 6px 16px;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .pv-form:focus-within {
      border-color: #cbd5e1;
      box-shadow: 0 10px 24px -6px rgba(15, 23, 42, 0.11);
    }
    .pv-input {
      flex: 1;
      min-width: 0;
      border: none;
      outline: none;
      background: transparent;
      font-size: 12px;
      font-family: inherit;
      color: #111111;
    }
    .pv-input::placeholder {
      color: #9ca3af;
    }
    .pv-send {
      margin-left: 8px;
      width: 38px;
      height: 38px;
      flex-shrink: 0;
      border-radius: 999px;
      border: none;
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: opacity 0.15s ease, transform 0.15s ease;
    }
    .pv-send.disabled,
    .pv-send:disabled {
      opacity: 0.45;
      pointer-events: none;
      cursor: default;
    }
    .pv-send:not(.disabled):not(:disabled) {
      opacity: 1;
      pointer-events: auto;
      cursor: pointer;
    }
    .pv-send:not(.disabled):not(:disabled):hover {
      opacity: 0.92;
    }
    .pv-brand {
      text-align: center;
      font-size: 11px;
      color: #8b9098;
      margin: 4px 0 0;
    }
    .pv-brand.hidden {
      display: none;
    }
    .pv-brand strong {
      font-weight: 500;
      color: #6b7280;
    }
    .pv-legal {
      text-align: center;
      font-size: 10px;
      line-height: 1.4;
      color: #b0b5bd;
      margin: 2px 0 0;
    }
    .pv-legal.hidden {
      display: none;
    }
    .pv-legal a {
      color: #9ca3af;
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    .pv-legal a:hover {
      color: #6b7280;
    }
    .pv-launcher {
      width: 56px;
      height: 56px;
      border-radius: 999px;
      border: none;
      color: #ffffff;
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.16);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: transform 0.18s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .pv-launcher:hover {
      transform: scale(1.05);
    }
    .pv-launcher:active {
      transform: scale(0.95);
    }

    @media (max-width: 639px) {
      .pv-modal {
        position: fixed;
        top: var(--pv-top, 0px);
        left: 0;
        right: 0;
        bottom: auto;
        width: 100vw;
        height: var(--pv-height, 100dvh);
        min-height: 0;
        max-width: none;
        max-height: none;
        border-radius: 0;
        border: none;
        box-shadow: none;
        padding: calc(16px + env(safe-area-inset-top, 0px)) 16px calc(14px + env(safe-area-inset-bottom, 0px));
        z-index: 2147483001;
        transform: translateY(20px) scale(1);
        transform-origin: center bottom;
      }
      .pv-modal.open {
        transform: translateY(0) scale(1);
      }
      .pv-welcome-title {
        font-size: 22px;
      }
      .pv-input {
        font-size: 15px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .pv-modal,
      .pv-modal.open,
      .pv-launcher {
        transition: none;
      }
    }
  `;

  var wrap = document.createElement("div");
  wrap.className = "pv-wrap";
  wrap.innerHTML = `
    <div class="pv-modal" role="dialog" aria-label="Patient chat window">
      <div class="pv-header">
        <p class="pv-title"></p>
        <div class="pv-actions">
          <button type="button" class="pv-close" aria-label="Minimize chat window">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        </div>
      </div>
      <div class="pv-body"></div>
      <div class="pv-footer">
        <form class="pv-form">
          <input type="text" class="pv-input" placeholder="Type your message..." />
          <button type="submit" class="pv-send disabled" aria-label="Send message" disabled>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 19V5" />
              <path d="M5 12l7-7 7 7" />
            </svg>
          </button>
        </form>
        <p class="pv-brand">Powered by <strong>Pulvaq</strong></p>
        <p class="pv-legal">By chatting, you agree to our <a href="${apiBase}/Privacy" target="_blank" rel="noopener noreferrer">Privacy</a> &amp; <a href="${apiBase}/Terms" target="_blank" rel="noopener noreferrer">Terms</a>.</p>
      </div>
    </div>
    <button type="button" class="pv-launcher" aria-label="Open patient chat">
      <svg width="29" height="29" viewBox="0 0 29 29" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M10.5729 17.522H18.4271M10.5729 11.4803H14.8021M26.535 15.6986C26.2039 20.8244 22.1777 24.9073 17.1221 25.2445C16.2605 25.3012 15.3809 25.3762 14.5 25.3762C12.5727 25.3762 10.8158 25.2106 8.99604 24.5182C8.99604 24.5182 6.71954 26.2921 4.47083 25.9296C3.99958 25.8535 3.76396 25.8148 3.625 25.5369C3.48604 25.259 3.63467 24.9835 3.92708 24.43C4.4225 23.4996 4.73908 22.5644 4.59167 21.5457C4.51554 21.0117 4.234 20.538 3.9585 20.0752L3.94642 20.051C3.17308 18.7521 2.56771 17.2755 2.465 15.6986C2.40099 14.6846 2.40099 13.6676 2.465 12.6536C2.79608 7.52666 6.82225 3.44371 11.8779 3.10779C13.6241 2.99272 15.3759 2.99272 17.1221 3.10779C22.1777 3.44371 26.2039 7.52666 26.535 12.6536C26.599 13.6565 26.599 14.6957 26.535 15.6986Z" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white"/>
      </svg>
    </button>
  `;

  shadow.appendChild(styles);
  shadow.appendChild(wrap);

  var modalEl = wrap.querySelector(".pv-modal");
  var titleEl = wrap.querySelector(".pv-title");
  var closeBtn = wrap.querySelector(".pv-close");
  var bodyEl = wrap.querySelector(".pv-body");
  var footerEl = wrap.querySelector(".pv-footer");
  var formEl = wrap.querySelector(".pv-form");
  var inputEl = wrap.querySelector(".pv-input");
  var sendBtn = wrap.querySelector(".pv-send");
  var brandEl = wrap.querySelector(".pv-brand");
  var legalEl = wrap.querySelector(".pv-legal");
  var launcherBtn = wrap.querySelector(".pv-launcher");

  var welcomeBox = document.createElement("div");
  welcomeBox.className = "pv-welcome";

  var welcomeTitle = document.createElement("p");
  welcomeTitle.className = "pv-welcome-title";
  welcomeTitle.textContent = "How can we help?";

  var welcomeFormSlot = document.createElement("div");
  welcomeFormSlot.className = "pv-welcome-form";

  welcomeBox.appendChild(welcomeTitle);
  welcomeBox.appendChild(welcomeFormSlot);

  titleEl.textContent = businessName;
  sendBtn.style.backgroundColor = buttonColor;
  launcherBtn.style.backgroundColor = buttonColor;

  function syncLegalNotice() {
    if (!legalEl) return;
    if (isEmptyWelcomeState()) {
      legalEl.classList.remove("hidden");
    } else {
      legalEl.classList.add("hidden");
    }
  }

  function placeComposer() {
    var welcome = isEmptyWelcomeState();
    if (welcome) {
      bodyEl.classList.add("welcome-mode");
      footerEl.classList.add("welcome-mode");
      if (formEl.parentNode !== welcomeFormSlot) {
        welcomeFormSlot.appendChild(formEl);
      }
      if (brandEl && brandEl.parentNode !== welcomeBox) {
        welcomeBox.appendChild(brandEl);
      }
      if (legalEl && legalEl.parentNode !== footerEl) {
        footerEl.appendChild(legalEl);
      }
    } else {
      bodyEl.classList.remove("welcome-mode");
      footerEl.classList.remove("welcome-mode");
      if (brandEl && brandEl.parentNode !== footerEl) {
        footerEl.appendChild(brandEl);
      }
      if (formEl.parentNode !== footerEl) {
        footerEl.insertBefore(formEl, brandEl || null);
      }
      if (legalEl && legalEl.parentNode !== footerEl) {
        footerEl.appendChild(legalEl);
      }
    }
    syncLegalNotice();
  }

  function syncBranding() {
    if (!brandEl) return;
    if (isPro) {
      brandEl.classList.add("hidden");
    } else {
      brandEl.classList.remove("hidden");
    }
  }

  function setPlanFromServer(planValue) {
    isPro = planValue === "pro";
    syncBranding();
  }

  function fetchWidgetPlan() {
    if (!widgetId) {
      setPlanFromServer("free");
      return;
    }

    fetch(
      apiBase + "/api/chat?widgetId=" + encodeURIComponent(widgetId),
      { method: "GET" }
    )
      .then(function (res) {
        if (!res.ok) return null;
        return res.json();
      })
      .then(function (data) {
        if (data && data.ok && typeof data.plan === "string") {
          setPlanFromServer(data.plan);
        }
      })
      .catch(function () {
        // نبقيها ظاهرة (خطة مجانية) في حال تعذر التحقق الفوري
      });
  }

  function scrollBodyToBottom() {
    bodyEl.scrollTop = bodyEl.scrollHeight;
  }

  function syncMobileViewport() {
    var isMobile = window.innerWidth <= 639;
    if (!isMobile || !isOpen) {
      modalEl.style.removeProperty("--pv-height");
      modalEl.style.removeProperty("--pv-top");
      return;
    }

    var vv = window.visualViewport;
    if (vv) {
      modalEl.style.setProperty("--pv-height", Math.round(vv.height) + "px");
      modalEl.style.setProperty("--pv-top", Math.round(vv.offsetTop) + "px");
    } else {
      modalEl.style.setProperty("--pv-height", window.innerHeight + "px");
      modalEl.style.setProperty("--pv-top", "0px");
    }

    scrollBodyToBottom();
  }

  function syncBodyLock() {
    var isMobile = window.innerWidth <= 639;
    if (isOpen && isMobile) {
      document.documentElement.style.overflow = "hidden";
    } else {
      document.documentElement.style.overflow = "";
    }
    syncMobileViewport();
  }

  window.addEventListener("resize", syncBodyLock);

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncMobileViewport);
    window.visualViewport.addEventListener("scroll", syncMobileViewport);
  }

  inputEl.addEventListener("focus", function () {
    syncMobileViewport();
    setTimeout(syncMobileViewport, 150);
    setTimeout(syncMobileViewport, 350);
  });

  function syncSendButton() {
    var shouldDisable =
      chatPaused || isSending || isTyping || inputEl.value.trim().length === 0;
    sendBtn.disabled = shouldDisable;
    if (shouldDisable) {
      sendBtn.classList.add("disabled");
    } else {
      sendBtn.classList.remove("disabled");
    }
  }

  function renderBody(errorText) {
    placeComposer();
    bodyEl.innerHTML = "";
    formEl.style.display = chatPaused ? "none" : "flex";
    syncBranding();

    if (chatPaused) {
      var pausedWrap = document.createElement("div");
      pausedWrap.className = "pv-paused-wrap";
      pausedWrap.innerHTML = `
        <div class="pv-paused-card">
          <span class="pv-paused-dot" aria-hidden="true"></span>
          <p class="pv-paused-title">Assistant unavailable</p>
          <p class="pv-paused-desc">This clinic assistant has reached its monthly limit for now. Please contact the clinic directly by phone or email.</p>
        </div>
      `;
      bodyEl.appendChild(pausedWrap);
      syncSendButton();
      return;
    }

    if (isEmptyWelcomeState()) {
      bodyEl.appendChild(welcomeBox);
      syncSendButton();
      return;
    }

    messages.forEach(function (msg) {
      var row = document.createElement("div");
      row.className = "pv-row " + msg.role;
      var bubble = document.createElement("div");
      bubble.className = "pv-bubble";
      bubble.textContent = msg.content;
      row.appendChild(bubble);
      bodyEl.appendChild(row);
    });

    if (isTyping) {
      var typingRow = document.createElement("div");
      typingRow.className = "pv-row assistant";
      var typingBubble = document.createElement("div");
      typingBubble.className = "pv-bubble";
      typingBubble.textContent = typingText;
      typingRow.appendChild(typingBubble);
      bodyEl.appendChild(typingRow);
    }

    if (isSending) {
      var thinking = document.createElement("p");
      thinking.className = "pv-status";
      thinking.textContent = "Thinking...";
      bodyEl.appendChild(thinking);
    }

    if (leadSent) {
      var okBox = document.createElement("p");
      okBox.className = "pv-lead-ok";
      okBox.textContent = "Callback request sent to " + businessName + ".";
      bodyEl.appendChild(okBox);
    }

    if (errorText) {
      var errEl = document.createElement("p");
      errEl.className = "pv-err";
      errEl.textContent = errorText;
      bodyEl.appendChild(errEl);
    }

    scrollBodyToBottom();
    syncSendButton();
  }

  function typeAssistantReply(fullReply, onComplete) {
    stopTypingAnimation();
    var tokens = fullReply.match(/\S+\s*/g) || [fullReply];
    var index = 0;
    isTyping = true;
    typingText = "";
    renderBody();

    function step() {
      if (!isTyping) return;
      if (index < tokens.length) {
        typingText += tokens[index];
        index += 1;
        renderBody();
        var currentToken = tokens[index - 1] || "";
        var delay = /[.!?…\n]\s*$/.test(currentToken) ? 95 : 42;
        typingTimer = setTimeout(step, delay);
      } else {
        var finalText = fullReply;
        stopTypingAnimation();
        messages.push({ role: "assistant", content: finalText });
        saveState();
        renderBody();
        if (typeof onComplete === "function") {
          onComplete();
        }
      }
    }

    typingTimer = setTimeout(step, 35);
  }

  function sendMessage() {
    var text = inputEl.value.trim();
    if (!text || isSending || isTyping || chatPaused) return;

    stopTypingAnimation();
    isSending = true;
    inputEl.value = "";
    syncSendButton();
    messages.push({ role: "user", content: text });
    saveState();
    renderBody();

    fetch(apiBase + "/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ widgetId: widgetId, messages: messages }),
    })
      .then(function (res) {
        return res.json().then(function (data) {
          return { status: res.status, ok: res.ok, data: data };
        });
      })
      .then(function (result) {
        isSending = false;

        if (result.status === 429) {
          messages.pop();
          chatPaused = true;
          saveState();
          renderBody();
          return;
        }
        if (!result.ok || !result.data || !result.data.ok) {
          renderBody(
            (result.data && result.data.error) ||
              "Could not get a reply. Please try again."
          );
          return;
        }
        if (typeof result.data.plan === "string") {
          setPlanFromServer(result.data.plan);
        }
        if (result.data.leadSent) {
          leadSent = true;
        }
        if (result.data.reply) {
          typeAssistantReply(result.data.reply);
        } else {
          saveState();
          renderBody();
        }
      })
      .catch(function () {
        isSending = false;
        renderBody("Network error while sending message.");
      });
  }

  launcherBtn.addEventListener("click", function () {
    isOpen = !isOpen;
    if (isOpen) {
      modalEl.classList.add("open");
      syncBodyLock();
      renderBody();
      setTimeout(function () {
        syncMobileViewport();
        scrollBodyToBottom();
        if (!chatPaused) {
          inputEl.focus({ preventScroll: true });
        }
      }, 60);
    } else {
      modalEl.classList.remove("open");
      syncBodyLock();
    }
  });

  closeBtn.addEventListener("click", function () {
    isOpen = false;
    modalEl.classList.remove("open");
    syncBodyLock();
  });

  inputEl.addEventListener("input", syncSendButton);

  formEl.addEventListener("submit", function (e) {
    e.preventDefault();
    sendMessage();
  });

  inputEl.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  renderBody();
  fetchWidgetPlan();
})();