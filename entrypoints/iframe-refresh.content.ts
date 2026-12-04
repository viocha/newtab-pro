import { browser } from 'wxt/browser';

export default defineContentScript({
  matches: ['<all_urls>'],
  allFrames: true,
  runAt: 'document_start',
  main() {
    if (window.parent === window) return;

    const extensionOrigin = new URL(browser.runtime.getURL('/')).origin;
    window.addEventListener('message', (event) => {
      if (
        event.source !== window.parent ||
        event.origin !== extensionOrigin
      ) {
        return;
      }

      if (event.data?.type === 'NEWTAB_PRO_IFRAME_REFRESH') {
        window.location.reload();
        return;
      }

      if (
        event.data?.type === 'NEWTAB_PRO_IFRAME_GET_URL' &&
        typeof event.data.requestId === 'string'
      ) {
        window.parent.postMessage(
          {
            type: 'NEWTAB_PRO_IFRAME_CURRENT_URL',
            requestId: event.data.requestId,
            url: window.location.href,
          },
          extensionOrigin,
        );
      }
    });
  },
});
