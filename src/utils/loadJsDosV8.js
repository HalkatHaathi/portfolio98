const JS_DOS_V8_URL = "https://v8.js-dos.com/latest/js-dos.js";

let jsDosLoadingPromise = null;

const loadJsDosV8 = () => {
  const legacyScript = document.getElementById("js-dos-js");
  const legacyCss = document.getElementById("js-dos-css");
  if (legacyScript) {
    legacyScript.remove();
    delete window.Dos;
    delete window.emulators;
    jsDosLoadingPromise = null;
  }
  if (legacyCss) legacyCss.remove();

  if (window.Dos) return Promise.resolve();
  if (jsDosLoadingPromise) return jsDosLoadingPromise;

  jsDosLoadingPromise = new Promise((resolve, reject) => {
    if (document.getElementById("js-dos-v8")) {
      const waitForDos = setInterval(() => {
        if (window.Dos) {
          clearInterval(waitForDos);
          resolve();
        }
      }, 100);
      setTimeout(() => {
        clearInterval(waitForDos);
        if (window.Dos) resolve();
        else reject(new Error("js-dos v8 failed to initialize"));
      }, 10000);
      return;
    }

    const script = document.createElement("script");
    script.id = "js-dos-v8";
    script.src = JS_DOS_V8_URL;
    script.async = true;
    script.onload = () => {
      setTimeout(() => {
        if (window.Dos) resolve();
        else reject(new Error("js-dos v8 Dos function unavailable"));
      }, 500);
    };
    script.onerror = () => reject(new Error("Failed to load js-dos v8"));
    document.body.appendChild(script);
  });

  return jsDosLoadingPromise;
};

export default loadJsDosV8;
