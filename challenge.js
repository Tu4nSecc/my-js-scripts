(() => {
  const PASTEBIN_URL = "https://pastebin.com/Z96HbwQE";
  const RED_FLAGS = [];

  const logFlag = (msg) => {
    RED_FLAGS.push(msg);
    console.warn("🔴", msg);
  };

  console.info("Giả lập fingerprinting:");
  console.log("location.origin =", location.origin);
  console.log("navigator.userAgent length =", (navigator.userAgent || "").length);

  try {
    const desc = Object.getOwnPropertyDescriptor(Document.prototype, "cookie")
             || Object.getOwnPropertyDescriptor(document.__proto__, "cookie");
    if (desc && desc.configurable) {
      Object.defineProperty(document, "cookie", {
        configurable: false,
        get() {
          logFlag("Script cố đọc document.cookie.");
          return "CTF_DEMO_COOKIE_ACCESS_BLOCKED";
        },
        set(v) {
          logFlag("Script cố ghi document.cookie .");
          return v;
        }
      });
    } else {
    }
  } catch {
  }

  const _getItem = Storage.prototype.getItem;
  Storage.prototype.getItem = function (key) {
    if (/(token|auth|session|password)/i.test(String(key))) {
      logFlag(`Truy cập storage key có vẻ nhạy cảm: "${key}".`);
      return null;s
    }
    return _getItem.apply(this, arguments);
  };

  const _fetch = window.fetch;
  window.fetch = function (url, opts) {
    const u = String(url);
    if (/pastebin\.com/i.test(u)) {
      logFlag(`Cố gắng POST tới ${u}.`);
      return Promise.reject(new Error("CTF"));
    }
    return Promise.reject(new Error("CTF"));
  };

  const _open = XMLHttpRequest.prototype.open;
  const _send = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method, url) {
    this.__ctf_url = String(url);
    return _open.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function (body) {
    if (/pastebin\.com/i.test(this.__ctf_url || "")) {
      logFlag(`Cố gắng XHR tới ${this.__ctf_url}.`);
      throw new Error("CTF");
    }
    throw new Error("CTF");
  };

})();
