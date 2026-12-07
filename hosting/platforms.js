/* eslint-env browser */
/* Device-leading choices only. No redirects, tracking, identifiers or persistence. */
(function () {
  'use strict';
  var config = window.HOYST_PLATFORM_CONFIG || {};
  var androidUrl = '';
  try {
    var candidate = new URL(config.androidBetaUrl || '');
    if (
      config.androidPublicVerified === true &&
      candidate.protocol === 'https:' &&
      candidate.hostname === 'play.google.com' &&
      candidate.pathname === '/apps/testing/com.wavelinkllc.hoyst' &&
      !candidate.username &&
      !candidate.password &&
      !candidate.port &&
      !candidate.search &&
      !candidate.hash
    ) {
      androidUrl = candidate.href;
    }
  } catch (_) {
    /* Keep Android enrollment disabled until verified. */
  }
  var agent = navigator.userAgent || '';
  var preferred = /android/i.test(agent)
    ? 'android'
    : /iPhone|iPad|iPod/i.test(agent) ||
      (/Macintosh/i.test(agent) && navigator.maxTouchPoints > 1)
    ? 'ios'
    : '';
  document.documentElement.dataset.preferredPlatform = preferred || 'unknown';
  document.querySelectorAll('[data-android-beta]').forEach(function (link) {
    if (androidUrl) {
      link.href = androidUrl;
      link.removeAttribute('aria-disabled');
      link.removeAttribute('hidden');
      link.textContent =
        link.getAttribute('data-ready-label') || 'Try Hoyst on Android';
    } else {
      link.removeAttribute('href');
      link.setAttribute('aria-disabled', 'true');
    }
  });
  document.querySelectorAll('[data-android-status]').forEach(function (note) {
    note.hidden = Boolean(androidUrl);
  });
  document
    .querySelectorAll('[data-platform-actions], [data-platform-instructions]')
    .forEach(function (group) {
      var children = Array.from(group.children);
      var adaptive = group.getAttribute('data-platform-actions') === 'adaptive';
      var preferredPlatform = adaptive && !androidUrl ? '' : preferred;
      var first = children.find(function (child) {
        return child.getAttribute('data-platform') === preferredPlatform;
      });
      if (first && first !== group.firstElementChild) {
        group.insertBefore(first, group.firstElementChild);
      }
      if (group.hasAttribute('data-platform-actions')) {
        if (adaptive) {
          group.classList.toggle('platform-actions-stacked', Boolean(first));
        }
        children.forEach(function (child) {
          var secondary = Boolean(first) && child !== first;
          if (adaptive) {
            child.classList.toggle('button', !secondary);
            child.classList.toggle('platform-text-link', secondary);
          } else {
            child.classList.toggle('button-outline', secondary);
          }
        });
      }
    });
})();
