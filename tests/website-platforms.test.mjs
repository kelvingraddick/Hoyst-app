import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const {renderInvitePage} = require('../functions/lib/invites/page');
const source = readFileSync(
  new URL('../hosting/platforms.js', import.meta.url),
  'utf8',
);
const approved = 'https://play.google.com/apps/testing/com.wavelinkllc.hoyst';
const testFlight = 'https://testflight.apple.com/join/uzrHGy3t';
function element(platform) {
  const attrs = {'data-platform': platform};
  const classes = new Set(['button']);
  return {
    attrs,
    classes,
    getAttribute: k => attrs[k] ?? null,
    setAttribute: (k, v) => {
      attrs[k] = v;
    },
    removeAttribute: k => {
      delete attrs[k];
    },
    classList: {toggle: (k, v) => (v ? classes.add(k) : classes.delete(k))},
    set href(v) {
      attrs.href = v;
    },
  };
}
function group(children, actionMode = null) {
  const classes = new Set();
  return {
    children,
    classes,
    classList: {toggle: (k, v) => (v ? classes.add(k) : classes.delete(k))},
    get firstElementChild() {
      return this.children[0];
    },
    insertBefore(child, before) {
      this.children = this.children.filter(x => x !== child);
      this.children.splice(this.children.indexOf(before), 0, child);
    },
    getAttribute: k => (k === 'data-platform-actions' ? actionMode : null),
    hasAttribute: k => k === 'data-platform-actions' && actionMode !== null,
  };
}
function run({
  agent = '',
  touches = 0,
  url = '',
  verified = false,
  adaptive = false,
} = {}) {
  const ios = element('ios'),
    android = element('android');
  ios.href = testFlight;
  android.attrs['aria-disabled'] = 'true';
  android.attrs['data-ready-label'] = adaptive
    ? 'Try Hoyst on Android'
    : 'Install on Android';
  if (adaptive) android.attrs.hidden = '';
  const actions = group([ios, android], adaptive ? 'adaptive' : ''),
    instructions = group([element('ios'), element('android')]);
  const note = {hidden: false},
    html = {dataset: {}};
  runInNewContext(source, {
    window: {
      HOYST_PLATFORM_CONFIG: {
        androidBetaUrl: url,
        androidPublicVerified: verified,
      },
    },
    URL,
    navigator: {userAgent: agent, maxTouchPoints: touches},
    document: {
      documentElement: html,
      querySelectorAll: selector =>
        selector === '[data-android-beta]'
          ? [android]
          : selector === '[data-android-status]'
          ? [note]
          : [actions, instructions],
    },
    location: new Proxy(
      {},
      {
        get() {
          throw Error('Must not redirect or inspect URLs');
        },
        set() {
          throw Error('Must not redirect');
        },
      },
    ),
  });
  return {ios, android, actions, instructions, note, html};
}
test('orders choices and instructions in the DOM for Android, iPhone and touch iPad', () => {
  for (const [agent, touches, preferred] of [
    ['Mozilla Android', 0, 'android'],
    ['Mozilla iPhone', 0, 'ios'],
    ['Mozilla Macintosh', 5, 'ios'],
  ]) {
    const result = run({agent, touches});
    assert.equal(result.html.dataset.preferredPlatform, preferred);
    for (const g of [result.actions, result.instructions])
      assert.equal(g.children[0].attrs['data-platform'], preferred);
    assert.equal(result.actions.children.length, 2);
    assert.equal(
      result.actions.children[1].classes.has('button-outline'),
      true,
    );
  }
});
test('homepage promotes the device button and keeps the other platform as a link', () => {
  for (const [agent, touches, preferred] of [
    ['Mozilla Android', 0, 'android'],
    ['Mozilla iPhone', 0, 'ios'],
    ['Mozilla Macintosh', 5, 'ios'],
  ]) {
    const {actions, ios, android, note} = run({
      agent,
      touches,
      url: approved,
      verified: true,
      adaptive: true,
    });
    const [primary, secondary] = actions.children;
    assert.equal(primary.attrs['data-platform'], preferred);
    assert.equal(actions.classes.has('platform-actions-stacked'), true);
    assert.deepEqual([...primary.classes], ['button']);
    assert.deepEqual([...secondary.classes], ['platform-text-link']);
    assert.equal(ios.attrs.href, testFlight);
    assert.equal(android.attrs.href, approved);
    assert.equal(android.attrs.hidden, undefined);
    assert.equal(android.textContent, 'Try Hoyst on Android');
    assert.equal(note.hidden, true);
  }
});
test('desktop and unknown retain equal visible choices without inferred redirects', () => {
  for (const agent of ['', 'Mozilla Windows NT', 'Mozilla Macintosh']) {
    const result = run({agent, url: approved, verified: true, adaptive: true});
    assert.equal(result.html.dataset.preferredPlatform, 'unknown');
    assert.deepEqual(
      result.actions.children.map(x => x.attrs['data-platform']),
      ['ios', 'android'],
    );
    assert.equal(result.actions.classes.has('platform-actions-stacked'), false);
    for (const child of result.actions.children) {
      assert.deepEqual([...child.classes], ['button']);
      assert.equal(child.attrs.hidden, undefined);
    }
  }
});
test('no Android destination is enabled until an exact enrollment URL is verified', () => {
  for (const [url, verified] of [
    [approved, false],
    ['', true],
    ['https://play.google.com/apps/internaltest/private', true],
    ['https://example.invalid/apps/testing/com.wavelinkllc.hoyst', true],
    ['http://play.google.com/apps/testing/com.wavelinkllc.hoyst', true],
    [approved + '?token=private', true],
    [approved + '#private', true],
    ['https://user@play.google.com/apps/testing/com.wavelinkllc.hoyst', true],
  ]) {
    const result = run({url, verified});
    assert.equal(result.android.attrs.href, undefined);
    assert.equal(result.android.attrs['aria-disabled'], 'true');
    assert.equal(result.note.hidden, false);
  }
  const result = run({url: approved, verified: true});
  assert.equal(result.android.attrs.href, approved);
  assert.equal(result.android.attrs['aria-disabled'], undefined);
  assert.equal(result.android.textContent, 'Install on Android');
  assert.equal(result.note.hidden, true);
});
test('homepage keeps iOS actionable and shows Android status when enrollment is unavailable', () => {
  const {actions, ios, android, note} = run({
    agent: 'Mozilla Android',
    url: approved,
    adaptive: true,
  });
  assert.equal(actions.children[0], ios);
  assert.deepEqual([...ios.classes], ['button']);
  assert.equal(ios.attrs.href, testFlight);
  assert.equal(android.attrs.hidden, '');
  assert.equal(android.attrs.href, undefined);
  assert.equal(note.hidden, false);
});
test('public configuration enables the verified canonical Android enrollment URL', () => {
  const config = {};
  runInNewContext(
    readFileSync(
      new URL('../hosting/platform-config.js', import.meta.url),
      'utf8',
    ),
    {window: config},
  );
  assert.equal(config.HOYST_PLATFORM_CONFIG.androidPublicVerified, true);
  assert.equal(config.HOYST_PLATFORM_CONFIG.androidBetaUrl, approved);
});
test('homepage exposes both platforms, separate steps and optional signup', () => {
  const html = readFileSync(
    new URL('../hosting/index.html', import.meta.url),
    'utf8',
  );
  const header = html.match(/<header\b[^>]*>[\s\S]*?<\/header>/)[0];
  assert.doesNotMatch(header, /data-platform-actions|data-beta-action/);
  assert.match(header, /How it works/);
  assert.match(header, /Meet Hoy/);
  for (const section of ['hero', 'bottom-cta']) {
    const markup = html.match(
      new RegExp(`<section class="${section}"[^>]*>[\\s\\S]*?</section>`),
    )[0];
    assert.match(markup, /data-platform-actions="adaptive"/);
    assert.ok(markup.includes(`href="${testFlight}"`));
    assert.match(markup, /Try Hoyst on iOS/);
    assert.match(markup, /data-ready-label="Try Hoyst on Android"/);
  }
  assert.doesNotMatch(html, /Try Hoyst on iPhone/);
  assert.match(html, /data-beta-action="android_beta"/);
  assert.match(html, /No TestFlight invite code is needed/);
  assert.match(html, /Become a tester/);
  assert.match(html, /Google account/);
  assert.match(html, /does not automatically recover/);
  assert.doesNotMatch(
    html,
    /United States|currently for iPhone|Android coming soon/,
  );
  assert.match(html, /updates-form/);
  assert.match(html, /Email updates are optional/);
});
test('invitation states retain category, access, escaped content and install-and-return guidance', () => {
  const preview = {
    category: 'Fitness',
    title: '<script>private</script>',
    commitment: 'Workout three times',
    cadenceLabel: 'Weekly',
    commitmentCadence: 'weekly',
    commitmentFrequency: {tapInsPerWeek: 3},
    memberCount: 4,
    maxSize: 8,
    joinMode: 'open',
    isFull: false,
  };
  for (const overrides of [
    {},
    {joinMode: 'request_to_join'},
    {joinMode: 'invite_only'},
    {isFull: true},
  ]) {
    const html = renderInvitePage({
      title: 'Join',
      description: 'Accountability',
      inviteCode: 'demo',
      statusCode: 200,
      preview: {...preview, ...overrides},
    });
    assert.match(html, /hoyst:\/\/join\/demo/);
    assert.match(html, />Install with TestFlight<\/a>/);
    assert.match(html, />Try Hoyst on iOS<\/a>/);
    assert.doesNotMatch(
      html,
      /Try Hoyst on iPhone|data-platform-actions="adaptive"/,
    );
    assert.match(html, /data-beta-action="android_beta"/);
    assert.match(html, /No TestFlight invite code/);
    assert.match(html, /return to this Circle invitation/);
    assert.match(html, /3 Tap Ins per week/);
    assert.match(html, /&lt;script&gt;/);
    assert.doesNotMatch(
      html,
      /<script>private|updates-form|type="email"|United States/,
    );
  }
  const html = renderInvitePage({
    title: 'Unavailable',
    description: 'Ask for a fresh link',
    statusCode: 404,
  });
  assert.match(html, /Try Hoyst on Android/);
  assert.match(html, /Tap <strong>Try Hoyst on iOS<\/strong>/);
  assert.doesNotMatch(html, /hoyst:\/\/join|Try Hoyst on iPhone/);
});
test('association matches the supplied Play certificate and policy acceptance protocol is unchanged', () => {
  const association = JSON.parse(
    readFileSync(
      new URL('../hosting/.well-known/assetlinks.json', import.meta.url),
      'utf8',
    ),
  );
  assert.equal(association[0].target.package_name, 'com.wavelinkllc.hoyst');
  assert.equal(
    association[0].target.sha256_cert_fingerprints[0],
    '28:B0:8A:40:29:85:4F:8C:F4:8D:DF:49:11:DA:0B:E0:5C:C4:DA:A4:77:C9:89:E4:D2:6D:A9:DC:AD:A3:4E:82',
  );
  for (const file of [
    '../src/features/legal/policy.ts',
    '../functions/src/shared/legal.ts',
  ])
    assert.match(
      readFileSync(new URL(file, import.meta.url), 'utf8'),
      /LEGAL_VERSION = '2026-10-17'/,
    );
});
