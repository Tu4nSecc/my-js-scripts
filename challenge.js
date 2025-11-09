(() => {
  const PASTEBIN_URL = "https://pastebin.com/Z96HbwQE"; // thay link cho CTF
  const RED_FLAGS = [];

  const logFlag = (msg) => {
    RED_FLAGS.push(msg);
    console.warn("🔴", msg);
  };

  // 1) Dấu hiệu "recon" (chỉ thông tin vô hại)
  console.info("Giả lập fingerprinting (in thông tin vô hại):");
  console.log("location.origin =", location.origin);
  console.log("navigator.userAgent length =", (navigator.userAgent || "").length);

  // 2) Theo dõi truy cập cookie (KHÔNG trả nội dung cookie)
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
      console.info("Không thể hook cookie getter trên trình duyệt này; vẫn an toàn.");
    }
  } catch {
    console.info("Cookie hook không khả dụng; bỏ qua.");
  }

  // 3) Theo dõi Web Storage (KHÔNG lộ giá trị)
  const _getItem = Storage.prototype.getItem;
  Storage.prototype.getItem = function (key) {
    if (/(token|auth|session|password)/i.test(String(key))) {
      logFlag(`Truy cập storage key có vẻ nhạy cảm: "${key}".`);
      return null; // không trả giá trị
    }
    return _getItem.apply(this, arguments);
  };

  // 4) Chặn các kênh exfil (fetch/XHR): chỉ log & block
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
