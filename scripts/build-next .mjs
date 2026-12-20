import { accessSync, constants, cpSync, existsSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const projectRoot = process.cwd();

function runNext(cwd) {
  const result = spawnSync(
    process.execPath,
    [join(projectRoot, 'node_modules', 'next', 'dist', 'bin', 'next'), 'build', '--webpack'],
    {
      cwd,
      stdio: 'inherit',
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
    },
  );
  return result.status === 0;
}

let buildCwd = projectRoot;
let temporaryRoot = null;
let outDirectory = join(projectRoot, 'out');

try {
  accessSync(projectRoot, constants.W_OK);
} catch {
  buildCwd = '';
}

// Some virtual mounts allow writes while reporting mode-bit W_OK=false. Stage those builds in /tmp.
if (!buildCwd) {
  temporaryRoot = mkdtempSync(join(tmpdir(), 'ai-dev-studio-next-'));
  buildCwd = temporaryRoot;
  for (const directory of ['app', 'components', 'data', 'public']) {
    cpSync(join(projectRoot, directory), join(temporaryRoot, directory), { recursive: true });
  }
  for (const file of ['package.json', 'package-lock.json', 'next.config.mjs', 'tsconfig.json']) {
    if (existsSync(join(projectRoot, file))) {
      cpSync(join(projectRoot, file), join(temporaryRoot, file));
    }
  }
  symlinkSync(join(projectRoot, 'node_modules'), join(temporaryRoot, 'node_modules'), 'dir');
  outDirectory = join(temporaryRoot, 'out');
}

try {
  if (!runNext(buildCwd)) {
    process.exitCode = 1;
  } else {
    if (!existsSync(outDirectory)) {
      throw new Error('Next.js static export directory "out" was not produced.');
    }
    const projectDist = join(projectRoot, 'dist');
    // Overlay hashed static assets; avoids directory rename/unlink races on virtual mounts.
    cpSync(outDirectory, projectDist, { recursive: true, force: true });
    // Keep a root static entry mirror for platform entry checks and root-served static previews.
    cpSync(join(projectDist, 'index.html'), join(projectRoot, 'index.html'), { force: true });
    if (existsSync(join(projectDist, '_next'))) {
      cpSync(join(projectDist, '_next'), join(projectRoot, '_next'), { recursive: true, force: true });
    }
    if (existsSync(join(projectDist, 'icon.svg'))) {
      cpSync(join(projectDist, 'icon.svg'), join(projectRoot, 'icon.svg'), { force: true });
    }
    console.log('Next.js static export ready in dist/ (root entry mirrored)');
  }
} finally {
  if (temporaryRoot) {
    rmSync(temporaryRoot, { recursive: true, force: true });
    rmSync(join(projectRoot, '.next'), { recursive: true, force: true });
  }
}
