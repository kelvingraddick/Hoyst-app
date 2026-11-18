import {readFileSync} from 'node:fs';
import {after, before, describe, it} from 'node:test';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {ref, uploadBytes} from 'firebase/storage';

describe('profile avatar Storage rules', () => {
  let environment;
  const maxBytes = 15 * 1024 * 1024;

  before(async () => {
    environment = await initializeTestEnvironment({
      projectId: 'demo-hoyst-avatar',
      storage: {
        rules: readFileSync(
          process.env.HOYST_AVATAR_RULES_PATH ??
            new URL('../storage.rules', import.meta.url),
          'utf8',
        ),
      },
    });
  });

  after(async () => {
    await environment?.cleanup();
  });

  const upload = (context, name, size) =>
    uploadBytes(
      ref(context.storage(), `users/avatar-owner/avatar/${name}.jpg`),
      new Uint8Array(size),
      {contentType: 'image/jpeg'},
    );

  it('accepts an owner photo above the previous 5 MB limit', async () => {
    await assertSucceeds(
      upload(
        environment.authenticatedContext('avatar-owner'),
        'large',
        8 * 1024 * 1024,
      ),
    );
  });

  it('accepts an owner photo at the 15 MB boundary', async () => {
    await assertSucceeds(
      upload(
        environment.authenticatedContext('avatar-owner'),
        'boundary',
        maxBytes,
      ),
    );
  });

  it('rejects a photo above 15 MB', async () => {
    await assertFails(
      upload(
        environment.authenticatedContext('avatar-owner'),
        'oversized',
        maxBytes + 1,
      ),
    );
  });

  it('rejects another account writing the owner photo', async () => {
    await assertFails(
      upload(
        environment.authenticatedContext('other-user'),
        'other-account',
        8 * 1024 * 1024,
      ),
    );
  });

  it('rejects a signed-out upload', async () => {
    await assertFails(
      upload(environment.unauthenticatedContext(), 'signed-out', 1024),
    );
  });
});
