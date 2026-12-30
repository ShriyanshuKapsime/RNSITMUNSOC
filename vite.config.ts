import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {spawn, type ChildProcessWithoutNullStreams} from 'child_process';
import fs from 'fs';
import path from 'path';
import readline from 'readline';
import {defineConfig, type Plugin} from 'vite';

/**
 * Dev-only bulk portrait cutout middleware (`apply: 'serve'`, completely excluded from prod builds).
 * Keeps a single warm local Python `rembg` worker alive so dragging & dropping 60+ raw student
 * photos into http://localhost:3000/#/cutout-studio cuts them out sequentially at ~1-2s each.
 */
function teamCutoutDevPlugin(): Plugin {
  let worker: ChildProcessWithoutNullStreams | null = null;
  let workerReady: Promise<void> | null = null;
  let queue: Promise<unknown> = Promise.resolve();
  const pendingResolvers: Array<(line: string) => void> = [];

  function ensureWorker(rootDir: string): Promise<void> {
    if (worker && !worker.killed && workerReady) return workerReady;
    const scriptPath = path.resolve(rootDir, 'scripts', 'cutout-team-photos.py');
    worker = spawn('python', [scriptPath, '--daemon-stdin'], {
      cwd: rootDir,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    const rl = readline.createInterface({input: worker.stdout});

    workerReady = new Promise<void>((resolve, reject) => {
      let settled = false;
      rl.on('line', (line) => {
        if (line.startsWith('CUTOUT_WORKER_READY:')) {
          settled = true;
          resolve();
          return;
        }
        if (line.startsWith('CUTOUT_RESULT_JSON:')) {
          const resolver = pendingResolvers.shift();
          resolver?.(line.slice('CUTOUT_RESULT_JSON:'.length));
        }
      });
      worker?.on('error', (err) => {
        if (!settled) reject(err);
      });
      worker?.on('exit', () => {
        worker = null;
        workerReady = null;
        while (pendingResolvers.length > 0) {
          const r = pendingResolvers.shift();
          r?.(JSON.stringify({ok: false, error: 'Cutout worker exited unexpectedly'}));
        }
      });
    });

    return workerReady;
  }

  return {
    name: 'team-cutout-dev-api',
    apply: 'serve',
    configureServer(server) {
      const rootDir = server.config.root;
      const rawDir = path.resolve(rootDir, 'team-photos-raw');
      const outDir = path.resolve(rootDir, 'public', 'photos', 'team');

      server.httpServer?.once('close', () => {
        worker?.kill();
        worker = null;
      });

      server.middlewares.use('/__api/cutout-manifest', (_req, res) => {
        fs.mkdirSync(outDir, {recursive: true});
        const files = fs
          .readdirSync(outDir)
          .filter((f) => f.endsWith('.webp'))
          .sort()
          .map((f) => {
            const stat = fs.statSync(path.join(outDir, f));
            return {
              slug: f.replace(/\.webp$/i, ''),
              photo: `/photos/team/${f}`,
              sizeKb: Math.round((stat.size / 1024) * 10) / 10,
              updatedAt: stat.mtimeMs,
            };
          });
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ok: true, files}));
      });

      server.middlewares.use('/__api/cutout-upload', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ok: false, error: 'POST required'}));
          return;
        }
        const chunks: Buffer[] = [];
        req.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
        req.on('end', () => {
          const runJob = async () => {
            const body = JSON.parse(Buffer.concat(chunks).toString('utf-8')) as {
              filename?: string;
              dataBase64?: string;
              smartCrop?: boolean;
            };
            if (!body.filename || !body.dataBase64) {
              throw new Error('Missing filename or dataBase64');
            }
            const extMatch = path.extname(body.filename).toLowerCase();
            const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif'].includes(extMatch)
              ? extMatch
              : '.jpg';
            const stem = path.basename(body.filename, path.extname(body.filename));
            const slug =
              stem
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '') || `member-${Date.now()}`;

            fs.mkdirSync(rawDir, {recursive: true});
            const rawFilePath = path.join(rawDir, `${slug}${safeExt}`);
            const cleanBase64 = body.dataBase64.replace(/^data:[^;]+;base64,/, '');
            fs.writeFileSync(rawFilePath, Buffer.from(cleanBase64, 'base64'));

            await ensureWorker(rootDir);
            const resultLine = await new Promise<string>((resolve) => {
              pendingResolvers.push(resolve);
              worker?.stdin.write(
                JSON.stringify({
                  file: rawFilePath,
                  name: slug,
                  smartCrop: body.smartCrop !== false,
                }) + '\n',
              );
            });
            return JSON.parse(resultLine);
          };

          queue = queue
            .then(runJob, runJob)
            .then((result) => {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(result));
            })
            .catch((err) => {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ok: false, error: err instanceof Error ? err.message : String(err)}));
            });
        });
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      teamCutoutDevPlugin(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/three')) return 'three-vendor';
            if (id.includes('node_modules/gsap') || id.includes('node_modules/lenis')) {
              return 'motion-vendor';
            }
            if (id.includes('node_modules/react')) return 'react-vendor';
          },
        },
      },
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
