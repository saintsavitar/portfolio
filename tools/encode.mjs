import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC_ROOT = 'Z:\\sav\\сайт порфтолио';

const MEDIA_H = path.join(ROOT, 'media', 'h');
const MEDIA_V = path.join(ROOT, 'media', 'v');
const POSTERS = path.join(ROOT, 'media', 'posters');

for (const dir of [MEDIA_H, MEDIA_V, POSTERS]) {
  fs.mkdirSync(dir, { recursive: true });
}

const jobs = [
  // 16:9 horizontal
  {
    src: path.join(SRC_ROOT, '16 на 9', 'дз дс саунд.mp4'),
    out: path.join(MEDIA_H, 'dz-ds-sound.mp4'),
    poster: path.join(POSTERS, 'dz-ds-sound.webp'),
    type: 'h',
    posterWidth: 1920,
    posterTime: '1.5',
    og: path.join(ROOT, 'media', 'og.jpg'),
  },
  {
    src: path.join(SRC_ROOT, '16 на 9', 'azazin-tg.mp4'),
    out: path.join(MEDIA_H, 'azazin.mp4'),
    poster: path.join(POSTERS, 'azazin.webp'),
    type: 'h',
    posterWidth: 1280,
    posterTime: '1.5',
  },
  {
    src: path.join(SRC_ROOT, '16 на 9', 'Карты UEFN_1.mp4'),
    out: path.join(MEDIA_H, 'uefn-1.mp4'),
    poster: path.join(POSTERS, 'uefn-1.webp'),
    type: 'h',
    posterWidth: 1280,
    posterTime: '1.5',
  },
  {
    src: path.join(SRC_ROOT, '16 на 9', 'dangerlyoha_minontg.mp4'),
    out: path.join(MEDIA_H, 'dangerlyoha.mp4'),
    poster: path.join(POSTERS, 'dangerlyoha.webp'),
    type: 'h',
    posterWidth: 1280,
    posterTime: '1.5',
  },
  {
    src: path.join(SRC_ROOT, '16 на 9', 'Карты UEFN_2.mp4'),
    out: path.join(MEDIA_H, 'uefn-2.mp4'),
    poster: path.join(POSTERS, 'uefn-2.webp'),
    type: 'h',
    posterWidth: 1280,
    posterTime: '1.5',
  },
  {
    src: path.join(SRC_ROOT, '16 на 9', 'Карты UEFN_3.mp4'),
    out: path.join(MEDIA_H, 'uefn-3.mp4'),
    poster: path.join(POSTERS, 'uefn-3.webp'),
    type: 'h',
    posterWidth: 1280,
    posterTime: '1.5',
  },
  {
    src: path.join(SRC_ROOT, '16 на 9', 'Карты UEFN_4.mp4'),
    out: path.join(MEDIA_H, 'uefn-4.mp4'),
    poster: path.join(POSTERS, 'uefn-4.webp'),
    type: 'h',
    posterWidth: 1280,
    posterTime: '1.5',
  },
  // 9:16 vertical
  {
    src: path.join(SRC_ROOT, '9 на 16', '1.mp4'),
    out: path.join(MEDIA_V, 'reel-1.mp4'),
    poster: path.join(POSTERS, 'reel-1.webp'),
    type: 'v',
    posterWidth: 720,
    posterTime: '1.5',
  },
  {
    src: path.join(SRC_ROOT, '9 на 16', '2.mp4'),
    out: path.join(MEDIA_V, 'reel-2.mp4'),
    poster: path.join(POSTERS, 'reel-2.webp'),
    type: 'v',
    posterWidth: 720,
    posterTime: '1.5',
  },
  {
    src: path.join(SRC_ROOT, '9 на 16', '6.mp4'),
    out: path.join(MEDIA_V, 'reel-3.mp4'),
    poster: path.join(POSTERS, 'reel-3.webp'),
    type: 'v',
    posterWidth: 720,
    posterTime: '1.5',
  },
  {
    src: path.join(SRC_ROOT, '9 на 16', 'рилс качества монтажа.mp4'),
    out: path.join(MEDIA_V, 'reel-4.mp4'),
    poster: path.join(POSTERS, 'reel-4.webp'),
    type: 'v',
    posterWidth: 720,
    posterTime: '1.5',
  },
];

function runFfmpeg(args, label) {
  const res = spawnSync('ffmpeg', args, { stdio: ['ignore', 'pipe', 'pipe'] });
  if (res.status !== 0) {
    console.error(`FAIL [${label}]:`, res.stderr?.toString() || `exit ${res.status}`);
    process.exit(1);
  }
}

function sizeMB(filePath) {
  return (fs.statSync(filePath).size / (1024 * 1024)).toFixed(1);
}

for (const job of jobs) {
  const baseName = path.basename(job.out);
  const isH = job.type === 'h';
  console.log(`Encoding ${path.basename(job.src)} -> ${baseName} ...`);

  let crf = isH ? 21 : 22;
  const maxrate = isH ? '9M' : '7M';
  const bufsize = isH ? '18M' : '14M';
  const scale = isH ? '1920:1080' : '1080:1920';
  const level = isH ? '4.2' : '4.1';

  const buildArgs = (c) => [
    '-y',
    '-hide_banner',
    '-loglevel', 'error',
    '-i', job.src,
    '-map', '0:v:0',
    '-map', '0:a:0?',
    '-vf', `scale=${scale}:flags=lanczos,format=yuv420p`,
    '-c:v', 'libx264',
    '-preset', 'slow',
    '-crf', String(c),
    '-maxrate', maxrate,
    '-bufsize', bufsize,
    '-profile:v', 'high',
    '-level', level,
    '-c:a', 'aac',
    '-b:a', '160k',
    '-ac', '2',
    '-movflags', '+faststart',
    job.out,
  ];

  runFfmpeg(buildArgs(crf), baseName);

  // GitHub Pages / Git limit safety check (< 95 MB)
  let mb = parseFloat(sizeMB(job.out));
  if (mb > 95) {
    console.warn(`  ${baseName} is ${mb} MB (>95 MB), re-encoding with crf ${crf + 2}...`);
    crf += 2;
    runFfmpeg(buildArgs(crf), `${baseName} (retry)`);
    mb = parseFloat(sizeMB(job.out));
  }

  console.log(`  OK ${baseName}: ${mb} MB`);

  // Poster webp
  runFfmpeg(
    [
      '-y',
      '-hide_banner',
      '-loglevel', 'error',
      '-ss', job.posterTime,
      '-i', job.out,
      '-frames:v', '1',
      '-vf', `scale=${job.posterWidth}:-2`,
      '-c:v', 'libwebp',
      '-quality', '82',
      job.poster,
    ],
    path.basename(job.poster)
  );
  console.log(`  OK poster ${path.basename(job.poster)}: ${sizeMB(job.poster)} MB`);

  // OG image
  if (job.og) {
    runFfmpeg(
      [
        '-y',
        '-hide_banner',
        '-loglevel', 'error',
        '-ss', job.posterTime,
        '-i', job.out,
        '-frames:v', '1',
        '-vf', 'scale=1200:630:force_original_aspect_ratio=increase,crop=1200:630',
        '-q:v', '3',
        job.og,
      ],
      'og.jpg'
    );
    console.log(`  OK og.jpg: ${sizeMB(job.og)} MB`);
  }
}

console.log('Done encoding all videos and posters.');
