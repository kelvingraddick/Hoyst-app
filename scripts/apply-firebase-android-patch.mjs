import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import path from 'node:path';

// pnpm applies this through patchedDependencies. npm needs the same backport.
// Fail closed on dependency upgrades so the native fix cannot silently disappear.
const require = createRequire(import.meta.url);
const manifest = require.resolve('@react-native-firebase/firestore/package.json');
const {version} = JSON.parse(readFileSync(manifest, 'utf8'));
if (version !== '23.8.8') {
  throw new Error('Review the Firestore Android executor backport for this SDK version.');
}
const patch = fileURLToPath(new URL('../patches/@react-native-firebase__firestore@23.8.8.patch', import.meta.url));
const common = ['-p1', '-d', path.dirname(manifest), '-i', patch];
const check = direction => {
  try {
    execFileSync('patch', ['--dry-run', '--batch', direction, ...common], {stdio: 'ignore'});
    return true;
  } catch {
    return false;
  }
};
if (check('--reverse')) {
  console.log('Firestore Android executor backport is already applied.');
} else if (check('--forward')) {
  execFileSync('patch', ['--batch', '--forward', ...common], {stdio: 'inherit'});
} else {
  throw new Error('Firestore Android sources do not match the reviewed executor backport.');
}
