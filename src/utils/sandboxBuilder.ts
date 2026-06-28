import { Playground } from "../types";

/**
 * Builds a self-contained HTML bundle from multi-file sandbox playgrounds.
 * Intercepts console logging inside the iframe and forwards it to the parent window.
 */
export function buildSandboxHtml(playground: Playground): string {
  const htmlFile = playground.files.find(f => f.language === "html");
  let content = htmlFile ? htmlFile.content : `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${playground.name}</title>
</head>
<body>
  <div id="app"></div>
</body>
</html>`;

  // Script to intercept console outputs and error catcher
  const consoleInterceptor = `
    <script>
      (function() {
        const _log = console.log;
        const _error = console.error;
        const _warn = console.warn;
        const _info = console.info;

        function sendLog(type, args) {
          const message = args.map(arg => {
            if (typeof arg === 'object') {
              try {
                return JSON.stringify(arg);
              } catch(e) {
                return String(arg);
              }
            }
            return String(arg);
          }).join(' ');
          
          window.parent.postMessage({
            type: 'SANDBOX_CONSOLE',
            logType: type,
            message: message
          }, '*');
        }

        console.log = function(...args) {
          _log.apply(console, args);
          sendLog('log', args);
        };
        console.error = function(...args) {
          _error.apply(console, args);
          sendLog('error', args);
        };
        console.warn = function(...args) {
          _warn.apply(console, args);
          sendLog('warn', args);
        };
        console.info = function(...args) {
          _info.apply(console, args);
          sendLog('info', args);
        };

        window.addEventListener('error', function(e) {
          sendLog('error', [e.message + " (at line " + e.lineno + ":" + e.colno + ")"]);
        });
      })();
    </script>
  `;

  // Inject console interceptor as early as possible
  if (content.includes("<head>")) {
    content = content.replace("<head>", `<head>${consoleInterceptor}`);
  } else {
    content = consoleInterceptor + content;
  }

  // Inline all Javascript files
  playground.files.forEach(file => {
    if (file.language === "javascript" || file.language === "typescript") {
      // Look for src="filename.js" or src="./filename.js" or similar
      const regexPatterns = [
        new RegExp(`<script[^>]*src=["']\\.?/?${file.name}["'][^>]*>\\s*</script>`, "gi"),
        new RegExp(`<script[^>]*src=["']\\.?/?${file.name.replace(/\.[^/.]+$/, "")}\\.js["'][^>]*>\\s*</script>`, "gi")
      ];

      let replaced = false;
      const scriptTag = `<script>\n// --- INLINED: ${file.name} ---\n${file.content}\n</script>`;
      
      for (const pattern of regexPatterns) {
        if (pattern.test(content)) {
          content = content.replace(pattern, scriptTag);
          replaced = true;
        }
      }

      // If we didn't find an explicit script tag but this file is the active code or a runner, append it to the body
      if (!replaced && (file.id === playground.activeFileId || file.name === "script.js" || file.name === "index.js")) {
        content = content.replace("</body>", `${scriptTag}\n</body>`);
      }
    }
  });

  // Inline all CSS files
  playground.files.forEach(file => {
    if (file.language === "css") {
      const regexPattern = new RegExp(`<link[^>]*href=["']\\.?/?${file.name}["'][^>]*>`, "gi");
      const styleTag = `<style>\n/* --- INLINED: ${file.name} --- */\n${file.content}\n</style>`;

      if (regexPattern.test(content)) {
        content = content.replace(regexPattern, styleTag);
      } else {
        // Fallback: append in the head
        if (content.includes("</head>")) {
          content = content.replace("</head>", `${styleTag}\n</head>`);
        } else {
          content += styleTag;
        }
      }
    }
  });

  return content;
}

/**
 * Builds a plain pure-JavaScript run sandbox when executing algorithmic scripts.
 */
export function buildPureJsRunner(code: string): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <script>
    (function() {
      function sendLog(type, args) {
        const message = args.map(arg => {
          if (typeof arg === 'object') {
            try {
              return JSON.stringify(arg);
            } catch(e) {
              return String(arg);
            }
          }
          return String(arg);
        }).join(' ');
        
        window.parent.postMessage({
          type: 'SANDBOX_CONSOLE',
          logType: type,
          message: message
        }, '*');
      }

      console.log = function(...args) { sendLog('log', args); };
      console.error = function(...args) { sendLog('error', args); };
      console.warn = function(...args) { sendLog('warn', args); };
      console.info = function(...args) { sendLog('info', args); };

      window.addEventListener('error', function(e) {
        sendLog('error', [e.message + " (at " + e.filename.split('/').pop() + ":" + e.lineno + ")"]);
      });
    })();
  </script>
</head>
<body style="background: #0d1117; color: #c9d1d9; font-family: monospace; padding: 20px;">
  <div style="color: #8b949e; margin-bottom: 10px; font-size: 12px; border-bottom: 1px solid #21262d; padding-bottom: 8px;">
    SYSTEM: Runner process initialized. Output streaming...
  </div>
  <script>
    try {
      ${code}
    } catch(err) {
      console.error(err);
    }
  </script>
</body>
</html>`;
}
