"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.platformActions = platformActions;
exports.platformInstructions = platformInstructions;
function platformActions({ compact = false, install = false } = {}) {
    const ios = install ? 'Install with TestFlight' : 'Try Hoyst on iPhone';
    const android = install ? 'Install on Android' : 'Try Hoyst on Android';
    const classes = `button${compact ? ' button-small' : ''}`;
    return `<div class="platform-actions${compact ? ' header-platform-actions' : ''}" data-platform-actions aria-label="Choose your platform"><a class="${classes}" data-platform="ios" data-beta-action="testflight" href="https://testflight.apple.com/join/uzrHGy3t">${ios}</a><a class="${classes}" data-platform="android" data-beta-action="android_beta" data-android-beta data-ready-label="${android}" aria-disabled="true">Android beta link pending</a></div>`;
}
function platformInstructions({ invitation = false } = {}) {
    return `<div class="platform-instructions" data-platform-instructions>
<section class="platform-install" data-platform="ios" aria-label="iPhone installation"><h3>On iPhone</h3><ol class="install-steps"><li>Tap <strong>${invitation ? 'Install with TestFlight' : 'Try Hoyst on iPhone'}</strong>.</li><li>Install Apple’s TestFlight app if asked. After installing TestFlight, return to this ${invitation ? 'invitation' : 'page'} and tap <strong>${invitation ? 'Install with TestFlight' : 'Try Hoyst on iPhone'}</strong> again. <strong>No TestFlight invite code is needed.</strong></li><li>Accept the Hoyst beta invitation, then tap <strong>Install</strong>.</li></ol></section>
<section class="platform-install" data-platform="android" aria-label="Android installation"><h3>On Android</h3><ol class="install-steps"><li>Tap <strong>${invitation ? 'Install on Android' : 'Try Hoyst on Android'}</strong> and choose the Google account you use in Google Play.</li><li>On the enrollment page, choose <strong>Become a tester</strong> to join the open beta.</li><li>Follow the Google Play link, check that the same Google account is selected, then install Hoyst.</li></ol><p class="install-note" data-android-status>The public Android enrollment link is awaiting verification.</p></section></div>`;
}
