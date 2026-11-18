import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const source = readFileSync(
  new URL('../hosting/beta.js', import.meta.url),
  'utf8',
);
function run({
  path = '/',
  query = '',
  configured = true,
  session = new Map(),
  local = new Map(),
  dnt = false,
  gpc = false,
} = {}) {
  const events = [],
    handlers = {},
    toggle = {};
  const context = {
    window: {
      HOYST_BETA_CONFIG: {
        posthogProjectKey: configured ? 'phc_test' : '',
        posthogHost: 'https://us.i.posthog.com',
      },
    },
    location: {hostname: 'hoyst.app', pathname: path, search: query},
    navigator: {doNotTrack: dnt ? '1' : '0', globalPrivacyControl: gpc},
    URLSearchParams,
    Date,
    JSON,
    crypto: {randomUUID: () => 'anonymous-random-session'},
    localStorage: {
      getItem: key => local.get(key),
      setItem: (key, value) => local.set(key, value),
    },
    sessionStorage: {
      getItem: key => session.get(key),
      setItem: (key, value) => session.set(key, value),
      removeItem: key => session.delete(key),
    },
    document: {
      querySelector: selector =>
        selector === '[data-analytics-toggle]' ? toggle : null,
      addEventListener: (name, fn) => {
        handlers[name] = fn;
      },
    },
    fetch: (url, options) => {
      events.push({
        url,
        ...JSON.parse(options.body),
        referrerPolicy: options.referrerPolicy,
      });
      return Promise.resolve({});
    },
  };
  toggle.addEventListener = (_, fn) => {
    handlers.toggle = fn;
  };
  runInNewContext(source, context);
  return {events, handlers, session, local};
}
test('captures safe campaign fields without full URL, invite code, unknown UTM values or referrer', () => {
  const {events} = run({
    path: '/join/private-invite-token',
    query:
      '?utm_source=instagram&utm_medium=organic_social&utm_campaign=ios_beta_20261101&utm_content=kgcodes_demo&email=private@example.invalid',
  });
  assert.equal(events.length, 2);
  assert.equal(events[1].properties.page_type, 'invite');
  assert.equal(events[1].properties.utm_source, 'instagram');
  assert.equal(events[1].referrerPolicy, 'no-referrer');
  assert.doesNotMatch(
    JSON.stringify(events),
    /private-invite-token|private@example|current_url|referrer_url/,
  );
  assert.equal(
    run({
      query:
        '?utm_source=private@example.invalid&utm_content=secret_commitment',
    }).events[0].properties.utm_content,
    undefined,
  );
});
test('counts one session across pages and records clicks separately from installations', () => {
  const first = run();
  const second = run({session: first.session});
  assert.equal(
    second.events.filter(event => event.event === 'website_session_started')
      .length,
    0,
  );
  second.handlers.click({
    target: {closest: () => ({getAttribute: () => 'testflight'})},
  });
  assert.equal(second.events.at(-1).event, 'testflight_clicked');
  assert.equal(
    second.events.at(-1).properties.distinct_id,
    'anonymous-random-session',
  );
});
test('retains prepared pilot and personal campaign tags on visits and TestFlight clicks', () => {
  const csv = readFileSync(
    new URL('../docs/beta-launch/campaign-links.csv', import.meta.url),
    'utf8',
  );
  const links = csv
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map(row => row.split(',').at(-1));
  for (const source of [
    'instagram',
    'facebook',
    'tiktok',
    'threads',
    'x',
    'youtube',
  ]) {
    for (const account of ['kgcodes', 'wavelink']) {
      links.push(
        `https://hoyst.app/?utm_source=${source}&utm_medium=organic_social&utm_campaign=ios_beta_20261101&utm_content=${account}_pilot`,
      );
    }
  }
  links.push(
    'https://hoyst.app/?utm_source=resend&utm_medium=email&utm_campaign=ios_beta_20261101&utm_content=hoyst_pilot',
    'https://hoyst.app/?utm_source=personal&utm_medium=direct&utm_campaign=ios_beta_20261101&utm_content=pilot_invite',
  );
  for (const link of links) {
    const url = new URL(link);
    const first = run({query: url.search});
    // Campaign attribution persists from the landing page to an invitation page.
    const next = run({
      path: '/join/private-invite-token',
      session: first.session,
    });
    next.handlers.click({
      target: {closest: () => ({getAttribute: () => 'testflight'})},
    });
    assert.equal(next.events.at(-1).event, 'testflight_clicked');
    for (const event of [...first.events, ...next.events]) {
      for (const field of [
        'utm_source',
        'utm_medium',
        'utm_campaign',
        'utm_content',
      ]) {
        assert.equal(
          event.properties[field],
          url.searchParams.get(field),
          `${field} for ${link}`,
        );
      }
      assert.doesNotMatch(JSON.stringify(event), /private-invite-token/);
    }
  }
});
test('rejects arbitrary personal details and unsupported pilot content labels', () => {
  for (const content of [
    'pilot_invite_alice',
    'hoyst_pilot_private@example.invalid',
    'kgcodes_pilot_alice',
    'secret_commitment',
  ]) {
    const {events} = run({
      query: `?utm_source=private@example.invalid&utm_medium=private_message_alice&utm_campaign=private_circle&utm_content=${encodeURIComponent(
        content,
      )}&invite_code=private-invite-token`,
    });
    for (const event of events) {
      for (const field of [
        'utm_source',
        'utm_medium',
        'utm_campaign',
        'utm_content',
      ]) {
        assert.equal(event.properties[field], undefined);
      }
      assert.doesNotMatch(
        JSON.stringify(event),
        /private@example|private_circle|private-invite-token|secret_commitment/,
      );
    }
  }
});
test('does nothing without configuration, respects privacy signals, and stops after opt-out', () => {
  assert.equal(run({configured: false}).events.length, 0);
  assert.equal(run({dnt: true}).events.length, 0);
  const configured = run();
  configured.handlers.toggle();
  configured.handlers.click({
    target: {closest: () => ({getAttribute: () => 'testflight'})},
  });
  assert.equal(configured.events.length, 2);
  assert.equal(run({local: configured.local}).events.length, 0);
});

test('both beta destinations use fixed platform values and preserve new campaigns', () => {
  for (const campaign of ['ios_beta_20261101', 'hoyst_beta']) {
    for (const [action, event, platform] of [
      ['testflight', 'testflight_clicked', 'ios'],
      ['android_beta', 'android_beta_clicked', 'android'],
    ]) {
      const first = run({
        query: `?utm_source=personal&utm_medium=direct&utm_campaign=${campaign}&utm_content=pilot_invite`,
      });
      const next = run({path: '/join/private-code', session: first.session});
      next.handlers.click({
        target: {
          closest: () => ({
            getAttribute: name =>
              name === 'data-beta-action'
                ? action
                : name === 'data-target-platform'
                ? 'private-platform'
                : null,
          }),
        },
      });
      const captured = next.events.at(-1);
      assert.equal(captured.event, event);
      assert.equal(captured.properties.target_platform, platform);
      assert.equal(captured.properties.utm_campaign, campaign);
      assert.equal(captured.properties.utm_content, 'pilot_invite');
      assert.doesNotMatch(
        JSON.stringify(captured),
        /private-code|private-platform/,
      );
      assert.equal(
        next.events.filter(e => e.event === 'website_session_started').length,
        0,
      );
    }
  }
});
test('disabled Android actions and unknown actions emit no destination event', () => {
  for (const action of ['android_beta', 'private_destination']) {
    const sample = run();
    const count = sample.events.length;
    sample.handlers.click({
      target: {
        closest: () => ({
          getAttribute: name =>
            name === 'data-beta-action'
              ? action
              : name === 'aria-disabled'
              ? 'true'
              : null,
        }),
      },
    });
    assert.equal(sample.events.length, count);
  }
});
test('both destination events honor DNT, GPC and opt-out', () => {
  for (const options of [
    {dnt: true},
    {gpc: true},
    {local: new Map([['hoyst-analytics-opt-out', 'true']])},
  ]) {
    for (const action of ['testflight', 'android_beta']) {
      const sample = run(options);
      sample.handlers.click({
        target: {
          closest: () => ({
            getAttribute: name => (name === 'data-beta-action' ? action : null),
          }),
        },
      });
      assert.equal(sample.events.length, 0);
    }
  }
});

test('exact Android announcement labels survive visits and both click targets', () => {
  for (const content of [
    'kgcodes_android_launch',
    'wavelink_android_launch',
    'hoyst_android_launch',
    'android_invite',
  ]) {
    for (const [action, platform] of [
      ['testflight', 'ios'],
      ['android_beta', 'android'],
    ]) {
      const first = run({
        query: `?utm_source=personal&utm_medium=direct&utm_campaign=hoyst_beta&utm_content=${content}`,
      });
      for (const event of first.events) {
        assert.equal(event.properties.utm_content, content);
        assert.equal(event.properties.target_platform, undefined);
      }
      const next = run({path: '/join/private-token', session: first.session});
      next.handlers.click({
        target: {
          closest: () => ({
            getAttribute: name => (name === 'data-beta-action' ? action : null),
          }),
        },
      });
      const click = next.events.at(-1);
      assert.equal(click.properties.utm_content, content);
      assert.equal(click.properties.utm_campaign, 'hoyst_beta');
      assert.equal(click.properties.target_platform, platform);
      assert.equal(
        click.event,
        platform === 'ios' ? 'testflight_clicked' : 'android_beta_clicked',
      );
      assert.doesNotMatch(JSON.stringify(next.events), /private-token/);
    }
    for (const rejected of [
      content + '_1',
      content + '_alice',
      content + '@example.invalid',
    ]) {
      const result = run({
        query:
          '?utm_campaign=hoyst_beta&utm_content=' +
          encodeURIComponent(rejected),
      });
      for (const event of result.events)
        assert.equal(event.properties.utm_content, undefined);
    }
  }
});
