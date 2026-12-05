// Daro School Online desktop app (Windows, Mac, Linux) and the heart of Daro School OS.
// Opens a home screen (launcher) with Daro School Online, a safe web browser and learning sites.
// Parents can switch on Safe Mode with a PIN: full screen, web filtering, starts with the computer.
const { app, BrowserWindow, ipcMain, session, shell, protocol, net } = require('electron');
const { pathToFileURL } = require('url');
const os = require('os');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { execFile, spawn } = require('child_process');
const filter = require('./filter');

const IS_OS = process.argv.includes('--os') || fs.existsSync('/etc/shule-os');
const WWW = path.join(__dirname, '..', 'www');
const ROOT = path.join(__dirname, '..');
// app://shule/... serves the app's own files (launcher, web app, offline voice and text-scanning engines)
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
const serveApp = req => { const u = new URL(req.url); const f = path.normalize(path.join(ROOT, decodeURIComponent(u.pathname))); if (!f.startsWith(ROOT)) return new Response('no', { status: 403 }); return net.fetch(pathToFileURL(f).toString()); };
const DOCS = () => path.join(app.getPath('documents'), 'Daro Data', 'Office');
const SUB = f => /\.(xlsx|ods|csv)$/i.test(f) ? 'Spreadsheets' : /\.(pptx|odp)$/i.test(f) ? 'Presentations' : /\.(png|jpe?g)$/i.test(f) ? 'Pictures' : 'Documents';
const inDocs = rel => { const fp = path.normalize(path.join(DOCS(), String(rel))); return fp.startsWith(DOCS() + path.sep) ? fp : null; };
const SETTINGS = () => path.join(app.getPath('userData'), 'shule-safe.json');
const DEFAULTS = { safe: IS_OS, mode: 'filter', allow: filter.DEFAULT_ALLOW.slice(), block: [], pin: null, salt: null,
  theme: 'navy', layout: 'grid', name: '', autostart: IS_OS, setupDone: false,
  owner: { name: '', adm: '', school: '', phone: '', email: '' }, spin: null, lockMins: 10 };

let S = load();
let win = null;
let unlockedUntil = 0; // parent unlock lasts 5 minutes

function load() { try { return Object.assign({}, DEFAULTS, JSON.parse(fs.readFileSync(SETTINGS(), 'utf8'))); } catch (e) { return Object.assign({}, DEFAULTS); } }
function persist() { try { fs.mkdirSync(path.dirname(SETTINGS()), { recursive: true }); fs.writeFileSync(SETTINGS(), JSON.stringify(S, null, 1)); } catch (e) { } }
const hash = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + pin).digest('hex');
const unlocked = () => !S.pin || Date.now() < unlockedUntil;
const publicState = () => ({ owner: S.owner, hasStudentPin: !!S.spin, lockMins: S.lockMins, safe: S.safe, mode: S.mode, allow: S.allow, block: S.block, theme: S.theme, layout: S.layout, name: S.name,
  autostart: S.autostart, hasPin: !!S.pin, setupDone: S.setupDone, isOS: IS_OS, platform: process.platform,
  appUrl: 'app://shule/www/index.html', version: app.getVersion(), unlocked: unlocked() });

if (!app.requestSingleInstanceLock()) app.quit();

function applyDns() {
  // Layer 1 of the filter: Cloudflare for Families blocks adult and malware sites at the address-book level
  try {
    if (S.safe) app.configureHostResolver({ secureDnsMode: 'secure', secureDnsServers: ['https://family.cloudflare-dns.com/dns-query'] });
    else app.configureHostResolver({ secureDnsMode: 'automatic' });
  } catch (e) { }
}

function applyStartup() {
  if (IS_OS || process.platform === 'linux') return;
  try { app.setLoginItemSettings({ openAtLogin: !!(S.safe && S.autostart) }); } catch (e) { }
}

function applyWindowMode() {
  if (!win) return;
  const lock = S.safe;
  win.setKiosk(lock);
  win.setFullScreen(lock || IS_OS);
  win.setClosable(!lock || IS_OS);
  win.setMinimizable(!lock);
}

function setupSession() {
  const ses = session.fromPartition('persist:safe');
  ses.webRequest.onBeforeRequest((d, cb) => {
    const r = filter.check(d.url, S);
    if (r.action === 'block') {
      if (d.resourceType === 'mainFrame' && win) win.webContents.send('blocked', { url: d.url, reason: r.reason });
      return cb({ cancel: true });
    }
    if (r.action === 'redirect') return cb({ redirectURL: r.url });
    cb({});
  });
  ses.webRequest.onBeforeSendHeaders((d, cb) => {
    const h = d.requestHeaders;
    if (S.safe && /(^|\.)(youtube\.com|youtube-nocookie\.com|youtubei\.googleapis\.com)$/.test(filter.hostOf(d.url))) h['YouTube-Restrict'] = 'Strict';
    cb({ requestHeaders: h });
  });
  ses.on('will-download', (e, item, wc) => {
    // Daro Office saves (Word, Excel, PowerPoint, PDF, pictures) go straight into Documents › Daro Data › Office, even in Safe Mode
    let from = ''; try { from = wc.getURL(); } catch (err) {}
    if (from.startsWith('app://')) { const name = path.basename(item.getFilename() || 'file'); const dir = path.join(DOCS(), SUB(name)); fs.mkdirSync(dir, { recursive: true }); let fp = path.join(dir, name), i = 1; while (fs.existsSync(fp)) fp = path.join(dir, name.replace(/(\.[^.]+)?$/, ` (${i++})$1`)); item.setSavePath(fp); return; }
    // parents (PIN unlocked) may download Android and Windows apps on Daro School OS; they land in Downloads › Apps
    if (APPS && unlocked() && /\.(apk|exe|msi)$/i.test(item.getFilename() || '')) { fs.mkdirSync(APPS.downloadsDir, { recursive: true }); item.setSavePath(path.join(APPS.downloadsDir, path.basename(item.getFilename()))); item.once('done', (ev, st) => win && win.webContents.send('appsLog', st === 'completed' ? `Downloaded ${item.getFilename()} — install it from Parent controls → Apps.\n` : 'Download stopped.\n')); return; }
    if (S.safe) { e.preventDefault(); win && win.webContents.send('blocked', { url: item.getURL(), reason: 'Downloads are switched off in Safe Mode' }); } });
  ses.setPermissionRequestHandler((wc, perm, cb) => cb(['geolocation', 'media', 'notifications', 'fullscreen', 'clipboard-sanitized-write'].includes(perm)));
  ses.protocol.handle('app', serveApp);
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 380, minHeight: 600, show: false,
    backgroundColor: '#0E3B5C', title: 'Daro School Online', autoHideMenuBar: true,
    icon: path.join(WWW, 'icons', 'icon-512.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: false, webviewTag: true }
  });
  win.setMenu(null);
  win.loadURL('app://shule/electron/launcher.html');
  win.on('focus', () => applyWindowMode());
  win.once('ready-to-show', () => { applyWindowMode(); win.show(); });
  win.on('close', e => { if (S.safe && !unlocked() && !app.isQuitting) e.preventDefault(); });
  win.webContents.on('before-input-event', (e, input) => {
    // in Safe Mode, block shortcuts that would leave the launcher or open developer tools
    if (!S.safe) return;
    const k = (input.key || '').toLowerCase();
    if ((input.alt && k === 'f4') || (input.control && input.shift && k === 'i') || k === 'f12' || (input.control && k === 'q') || (input.meta && k === 'q')) e.preventDefault();
  });
  app.on('second-instance', () => { if (win.isMinimized()) win.restore(); win.focus(); });
}

// pages inside the launcher's web views: new windows open in the same view; no other windows ever open
app.on('web-contents-created', (e, wc) => {
  if (wc.getType() === 'webview') {
    wc.setWindowOpenHandler(({ url }) => {
      if (/^(mailto|tel|whatsapp|sms):/.test(url)) { if (!S.safe) shell.openExternal(url); return { action: 'deny' }; }
      const r = filter.check(url, S);
      if (r.action !== 'block') wc.loadURL(r.action === 'redirect' ? r.url : url);
      else win && win.webContents.send('blocked', { url, reason: r.reason });
      return { action: 'deny' };
    });
  }
});
app.on('web-contents-created', (e, wc) => wc.on('will-attach-webview', (ev, prefs) => { delete prefs.preload; prefs.nodeIntegration = false; prefs.contextIsolation = true; }));

// ---------- messages from the launcher screen ----------
ipcMain.handle('state', () => publicState());
ipcMain.handle('verifyStudentPin', (e, pin) => !S.spin || hash(String(pin), S.ssalt || 'x') === S.spin);
ipcMain.handle('setStudentPin', (e, pin) => { if (!unlocked()) return false; pin = String(pin || ''); if (!pin) { S.spin = null; persist(); return true; } if (!/^\d{4,8}$/.test(pin)) return false; S.ssalt = crypto.randomBytes(12).toString('hex'); S.spin = hash(pin, S.ssalt); persist(); return true; });
ipcMain.handle('verifyPin', (e, pin) => {
  if (!S.pin) { unlockedUntil = Date.now() + 5 * 60e3; return true; }
  const ok = hash(String(pin), S.salt) === S.pin;
  if (ok) unlockedUntil = Date.now() + 5 * 60e3;
  return ok;
});
ipcMain.handle('lock', () => { unlockedUntil = 0; return true; });
ipcMain.handle('setPin', (e, pin) => {
  if (!unlocked()) return false;
  pin = String(pin || '');
  if (!/^\d{4,8}$/.test(pin)) return false;
  S.salt = crypto.randomBytes(12).toString('hex'); S.pin = hash(pin, S.salt); persist(); return true;
});
ipcMain.handle('save', (e, patch) => {
  if (!unlocked()) return { ok: false };
  const allowKeys = ['safe', 'mode', 'allow', 'block', 'theme', 'layout', 'name', 'autostart', 'setupDone', 'owner', 'lockMins'];
  for (const k of allowKeys) if (k in patch) S[k] = patch[k];
  if (IS_OS) S.safe = true;
  if (S.safe && !S.pin) S.safe = false; // a PIN must exist before Safe Mode can lock the computer
  persist(); applyDns(); applyStartup(); applyWindowMode();
  return { ok: true, state: publicState() };
});
ipcMain.handle('quit', () => { if (S.safe && !unlocked()) return false; app.isQuitting = true; app.quit(); return true; });
ipcMain.handle('openExternal', (e, url) => { if (!S.safe && /^https?:/.test(url)) shell.openExternal(url); });

// ---------- built-in office: Word, Excel and PowerPoint files (LibreOffice in Daro School OS; the computer's own Office elsewhere) ----------
const KINDS = { doc: ['docx', 'Document', '--writer'], sheet: ['xlsx', 'Spreadsheet', '--calc'], slides: ['pptx', 'Presentation', '--impress'] };
const xmlEsc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
async function newFile(kind, text) {
  const k = KINDS[kind]; if (!k) return null;
  const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ').replace(':', '.');
  const dir = path.join(DOCS(), SUB('x.' + k[0])); fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${k[1]} ${stamp}.${k[0]}`);
  let buf = fs.readFileSync(path.join(__dirname, 'templates', 'blank.' + k[0]));
  if (text && kind === 'doc') {
    const JSZip = require('jszip'); const z = await JSZip.loadAsync(buf);
    let x = await z.file('word/document.xml').async('string');
    const paras = String(text).split(/\r?\n/).map(l => `<w:p><w:r><w:t xml:space="preserve">${xmlEsc(l)}</w:t></w:r></w:p>`).join('');
    x = x.replace('<w:body><w:p/>', '<w:body>' + paras); z.file('word/document.xml', x);
    buf = await z.generateAsync({ type: 'nodebuffer' });
  }
  fs.writeFileSync(file, buf); return file;
}
function openDoc(file, kind) {
  if (S.safe && win && !IS_OS) { win.setKiosk(false); win.setFullScreen(false); win.minimize(); }
  if (process.platform === 'linux') {
    const lo = ['/usr/bin/libreoffice', '/usr/bin/soffice'].find(p => fs.existsSync(p));
    if (lo) { spawn(lo, [...(KINDS[kind] ? [KINDS[kind][2]] : []), file], { detached: true, stdio: 'ignore' }).unref(); return Promise.resolve(''); }
  }
  return shell.openPath(file);
}
ipcMain.handle('office', async (e, { kind, text }) => { const f = await newFile(kind, text); if (!f) return { ok: false }; const err = await openDoc(f, kind); return { ok: !err, err, file: path.basename(f) }; });
ipcMain.handle('files', () => { try { const out = []; fs.mkdirSync(DOCS(), { recursive: true });
  const walk = (d, rel) => { for (const f of fs.readdirSync(d)) { const fp = path.join(d, f), st = fs.statSync(fp); if (st.isDirectory()) { if (!rel) walk(fp, f); } else if (/\.(docx|xlsx|pptx|odt|ods|odp|pdf|txt|csv|png|jpe?g|html)$/i.test(f)) out.push({ f: rel ? rel + '/' + f : f, t: st.mtimeMs, size: st.size }); } };
  walk(DOCS(), ''); return out.sort((a, b) => b.t - a.t).slice(0, 80); } catch (err) { return []; } });
ipcMain.handle('openFile', async (e, f) => { const fp = inDocs(f); if (!fp || !fs.existsSync(fp)) return { ok: false }; const kind = /docx|odt/.test(fp) ? 'doc' : /xlsx|ods/.test(fp) ? 'sheet' : /pptx|odp/.test(fp) ? 'slides' : ''; const err = await openDoc(fp, kind); return { ok: !err, err }; });
ipcMain.handle('savePhoto', (e, { name, data }) => { try { fs.mkdirSync(DOCS(), { recursive: true }); const dir = path.join(DOCS(), 'Pictures'); fs.mkdirSync(dir, { recursive: true }); const fp = path.join(dir, path.basename(String(name))); fs.writeFileSync(fp, Buffer.from(String(data).split(',')[1], 'base64')); return true; } catch (err) { return false; } });

// ---------- Daro School OS only: power, Wi-Fi and installing to the computer ----------
const run = (cmd, args) => new Promise(res => execFile(cmd, args, { timeout: 30000 }, (err, out, errOut) => res({ ok: !err, out: String(out || ''), err: String(errOut || (err && err.message) || '') })));
ipcMain.handle('power', (e, what) => { if (!IS_OS) return false; if (what === 'off') run('systemctl', ['poweroff']); if (what === 'restart') run('systemctl', ['reboot']); return true; });
ipcMain.handle('wifiList', async () => {
  if (process.platform !== 'linux') return { ok: false, list: [] };
  await run('nmcli', ['dev', 'wifi', 'rescan']);
  const r = await run('nmcli', ['-t', '-f', 'IN-USE,SSID,SIGNAL,SECURITY', 'dev', 'wifi', 'list']);
  const seen = new Set();
  const list = r.out.split('\n').filter(Boolean).map(l => { const p = l.split(/(?<!\\):/).map(x => x.replace(/\\:/g, ':')); return { on: p[0] === '*', ssid: p[1], signal: +p[2] || 0, secure: !!(p[3] && p[3] !== '--') }; })
    .filter(w => w.ssid && !seen.has(w.ssid) && seen.add(w.ssid)).sort((a, b) => b.signal - a.signal);
  const st = await run('nmcli', ['-t', '-f', 'STATE', 'general']);
  return { ok: r.ok, list, online: /connected/.test(st.out) && !/disconnected/.test(st.out) };
});
ipcMain.handle('wifiConnect', async (e, { ssid, password }) => {
  if (!unlocked()) return { ok: false, err: 'Parent PIN needed' };
  const args = ['dev', 'wifi', 'connect', String(ssid)];
  if (password) args.push('password', String(password));
  return run('nmcli', args);
});
ipcMain.handle('disks', async () => {
  if (!IS_OS) return [];
  const r = await run('lsblk', ['-J', '-d', '-b', '-o', 'NAME,SIZE,MODEL,TYPE,RM,TRAN']);
  try { return JSON.parse(r.out).blockdevices.filter(d => d.type === 'disk' && !/^(loop|sr|zram)/.test(d.name) && d.size > 16e9); } catch (err) { return []; }
});
// ---------- Daro School OS only: App Center (Android apps with Waydroid, Windows apps with Wine) ----------
const APPS = IS_OS ? require('./apps')({ getWin: () => win, S, persist, unlocked, applyWindowMode, preload: path.join(__dirname, 'preload.js') }) : null;
ipcMain.handle('appsInfo', () => APPS ? APPS.info() : { os: false, apps: [] });
ipcMain.handle('appsInstall', () => APPS ? APPS.pickAndInstall() : { ok: false });
ipcMain.handle('appsLaunch', (e, id) => APPS ? APPS.launch(id) : { ok: false });
ipcMain.handle('appsRemove', (e, id) => APPS ? APPS.remove(id) : { ok: false });
ipcMain.handle('androidSetup', (e, kind) => APPS ? APPS.setupAndroid(kind) : { ok: false });
ipcMain.handle('appsHome', () => APPS ? APPS.home() : false);

ipcMain.handle('install', (e, disk) => new Promise(resolve => {
  if (!IS_OS || !unlocked() || !/^[a-z0-9]+$/.test(String(disk))) return resolve({ ok: false });
  const p = spawn('sudo', ['-n', '/usr/local/sbin/shule-install', '/dev/' + disk]);
  const send = d => win && win.webContents.send('installLog', String(d));
  p.stdout.on('data', send); p.stderr.on('data', send);
  p.on('close', code => resolve({ ok: code === 0 }));
}));

app.whenReady().then(() => {
  protocol.handle('app', serveApp);
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(['media', 'fullscreen', 'clipboard-sanitized-write', 'notifications'].includes(perm)));
  session.defaultSession.setPermissionCheckHandler((wc, perm) => ['media', 'fullscreen', 'clipboard-sanitized-write'].includes(perm));
  applyDns(); applyStartup(); setupSession(); createWindow();
});
app.on('before-quit', () => { app.isQuitting = true; });
app.on('window-all-closed', () => app.quit());
