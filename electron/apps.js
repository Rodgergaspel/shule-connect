// Shule Connect OS — App Center
// Android apps run in Waydroid (inside a full-screen Weston window, because the OS desktop is X11),
// Windows apps run with Wine. Only a parent (PIN) can install or remove apps; students open them from tiles.
// While an app is open the launcher steps aside and a small "Home" button stays on top to close it.
const { BrowserWindow, dialog } = require('electron');
const { spawn, execFile } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const HOME = os.homedir();
const WINEPREFIX = path.join(HOME, '.wine');
const WINE_APPS = path.join(HOME, '.local', 'share', 'applications', 'wine');
const DROID_ICONS = path.join(HOME, '.local', 'share', 'waydroid', 'data', 'icons');
const DOWNLOADS = path.join(HOME, 'Downloads', 'Apps');
const RUNTIME = process.env.XDG_RUNTIME_DIR || `/run/user/${process.getuid ? process.getuid() : 1000}`;
const WL = 'shule-android';
const ENV = () => ({ ...process.env, WINEPREFIX, WINEDEBUG: '-all', XDG_RUNTIME_DIR: RUNTIME });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const has = p => { try { return fs.existsSync(p); } catch (e) { return false; } };
const sh = (cmd, args, opt = {}) => new Promise(res => execFile(cmd, args, { timeout: opt.timeout || 60000, env: opt.env || ENV() }, (err, out, eo) => res({ ok: !err, out: String(out || ''), err: String(eo || (err && err.message) || '') })));

module.exports = function apps({ getWin, S, persist, unlocked, applyWindowMode, preload }) {
  const log = t => { const w = getWin(); w && w.webContents.send('appsLog', String(t)); };
  const hasWine = () => has('/usr/bin/wine');
  const hasDroid = () => has('/usr/bin/waydroid');
  const droidReady = () => has('/var/lib/waydroid/waydroid.cfg');
  S.androidMine = S.androidMine || []; // packages the parent installed (only these get tiles)

  // ---------- icons ----------
  const pngData = f => { try { return 'data:image/png;base64,' + fs.readFileSync(f).toString('base64'); } catch (e) { return ''; } };
  const wineIcon = name => {
    if (!name) return '';
    if (name.startsWith('/') && has(name)) return pngData(name);
    for (const s of ['256x256', '128x128', '64x64', '48x48', '32x32']) { const f = path.join(HOME, '.local', 'share', 'icons', 'hicolor', s, 'apps', name + '.png'); if (has(f)) return pngData(f); }
    return '';
  };

  // ---------- Windows apps (Wine menu entries) ----------
  const parseDesktop = f => { const o = {}; try { for (const l of fs.readFileSync(f, 'utf8').split('\n')) { const m = l.match(/^(Name|Exec|Icon|NoDisplay)=(.*)$/); if (m && !(m[1] in o)) o[m[1]] = m[2]; } } catch (e) { } return o; };
  const windowsApps = () => {
    const out = []; const walk = d => { let L = []; try { L = fs.readdirSync(d); } catch (e) { return; } for (const f of L) { const p = path.join(d, f); let st; try { st = fs.statSync(p); } catch (e) { continue; } if (st.isDirectory()) walk(p); else if (f.endsWith('.desktop')) {
      const o = parseDesktop(p); if (!o.Name || !o.Exec || o.NoDisplay === 'true' || /uninstall|readme|read me|help|manual|website|license|changelog/i.test(o.Name)) continue;
      out.push({ id: 'win:' + Buffer.from(path.relative(WINE_APPS, p)).toString('base64url'), kind: 'windows', name: o.Name, icon: wineIcon(o.Icon) }); } } };
    walk(WINE_APPS); const seen = new Set(); return out.filter(a => !seen.has(a.name) && seen.add(a.name)).sort((a, b) => a.name.localeCompare(b.name));
  };
  const desktopOf = id => { const rel = Buffer.from(String(id).slice(4), 'base64url').toString(); const p = path.normalize(path.join(WINE_APPS, rel)); return p.startsWith(WINE_APPS + path.sep) && has(p) ? p : null; };

  // ---------- Android apps ----------
  const androidApps = () => S.androidMine.map(a => ({ id: 'apk:' + a.pkg, kind: 'android', name: a.name || a.pkg, icon: pngData(path.join(DROID_ICONS, a.pkg + '.png')) }));
  const droidList = async () => { const r = await sh('waydroid', ['app', 'list']); const L = []; let cur = null;
    for (const l of r.out.split('\n')) { let m; if ((m = l.match(/^Name:\s*(.*)$/))) { cur = { name: m[1].trim() }; L.push(cur); } else if (cur && (m = l.match(/^packageName:\s*(\S+)/))) cur.pkg = m[1]; }
    return L.filter(a => a.pkg); };

  // ---------- the launcher steps aside while an app is open ----------
  let homeBtn = null, watch = null, active = null;
  function stepAside(kind) {
    active = kind; const w = getWin(); if (!w) return;
    w.setKiosk(false); w.setAlwaysOnTop(false); w.setFullScreen(false); w.hide();
    if (!homeBtn) {
      const { width, height } = require('electron').screen.getPrimaryDisplay().workAreaSize;
      homeBtn = new BrowserWindow({ width: 200, height: 56, x: width - 216, y: height - 72, frame: false, resizable: false, skipTaskbar: true, focusable: true, alwaysOnTop: true, transparent: true, backgroundColor: '#00000000', webPreferences: { preload, contextIsolation: true, sandbox: true } });
      homeBtn.setAlwaysOnTop(true, 'screen-saver');
      homeBtn.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(`<!DOCTYPE html><meta charset="utf-8"><body style="margin:0;background:transparent;font:700 15px system-ui,sans-serif"><button onclick="window.shule.appsHome()" style="width:100%;height:56px;border:0;border-radius:28px;background:#0E3B5C;color:#fff;font:inherit;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.4)">🏠 Close app · Home</button></body>`));
      homeBtn.on('closed', () => { homeBtn = null; });
    }
    homeBtn.showInactive();
    clearInterval(watch);
    watch = setInterval(async () => { // come back by ourselves when the app is closed
      const alive = kind === 'android' ? (await sh('pgrep', ['-u', String(process.getuid()), '-x', 'weston'])).ok : (await sh('pgrep', ['-u', String(process.getuid()), '-x', 'wineserver'])).ok;
      if (!alive) comeBack(false);
    }, 4000);
  }
  async function comeBack(closeApps = true) {
    clearInterval(watch); watch = null;
    if (closeApps) { if (active === 'windows') await sh('wineserver', ['-k']); if (active === 'android') await stopAndroid(); }
    active = null; if (homeBtn) { homeBtn.close(); homeBtn = null; }
    const w = getWin(); if (w) { w.show(); applyWindowMode(); w.focus(); w.webContents.send('appsChanged'); }
  }

  // ---------- Android session: Weston window + Waydroid ----------
  async function startAndroid() {
    if (!hasDroid()) throw new Error('Android support is not part of this copy of Shule Connect OS');
    if (!droidReady()) throw new Error('Set up Android first (Parent controls → Apps)');
    if (!has(path.join(RUNTIME, WL))) {
      spawn('weston', ['--backend=x11-backend.so', '--fullscreen', '--shell=kiosk-shell.so', '--socket=' + WL, '--idle-time=0'], { env: ENV(), detached: true, stdio: 'ignore' }).unref();
      for (let i = 0; i < 40 && !has(path.join(RUNTIME, WL)); i++) await sleep(250);
    }
    const env = { ...ENV(), WAYLAND_DISPLAY: WL };
    if (!/Session:\s*RUNNING/i.test((await sh('waydroid', ['status'], { env })).out)) {
      spawn('waydroid', ['session', 'start'], { env, detached: true, stdio: 'ignore' }).unref();
      for (let i = 0; i < 90; i++) { await sleep(1000); if (/Session:\s*RUNNING/i.test((await sh('waydroid', ['status'], { env })).out)) break; }
    }
    if (!S.androidProps) { await sh('waydroid', ['prop', 'set', 'persist.waydroid.multi_windows', 'true'], { env }); await sh('sudo', ['-n', '/usr/local/sbin/shule-apps', 'android-lockdown'], { timeout: 60000 }); S.androidProps = true; persist(); }
    return env;
  }
  async function stopAndroid() { await sh('waydroid', ['session', 'stop'], { timeout: 30000 }); await sh('pkill', ['-u', String(process.getuid()), '-x', 'weston']); }

  // ---------- what the launcher can ask ----------
  return {
    info: () => ({ os: true, wine: hasWine(), android: hasDroid(), androidReady: droidReady(), apps: [...androidApps(), ...windowsApps()] }),

    async setupAndroid(kind) {
      if (!unlocked()) return { ok: false, err: 'Parent PIN needed' };
      if (!hasDroid()) return { ok: false, err: 'Android support is not part of this copy of Shule Connect OS' };
      kind = kind === 'GAPPS' ? 'GAPPS' : 'VANILLA';
      return new Promise(res => { log(`Downloading Android (about 1 GB). Keep the computer on and connected…\n`);
        const p = spawn('sudo', ['-n', '/usr/local/sbin/shule-apps', 'android-setup', kind]);
        p.stdout.on('data', log); p.stderr.on('data', log);
        p.on('close', code => { S.androidProps = false; persist(); res({ ok: code === 0 && droidReady() }); }); });
    },

    async pickAndInstall() {
      if (!unlocked()) return { ok: false, err: 'Parent PIN needed' };
      const media = ['/media/' + os.userInfo().username, '/run/media/' + os.userInfo().username].find(has);
      fs.mkdirSync(DOWNLOADS, { recursive: true });
      const r = await dialog.showOpenDialog(getWin(), { title: 'Choose an app to install', defaultPath: media || DOWNLOADS, properties: ['openFile'],
        filters: [{ name: 'Apps (Android .apk, Windows .exe or .msi)', extensions: ['apk', 'exe', 'msi'] }] });
      if (r.canceled || !r.filePaths[0]) return { ok: false, canceled: true };
      return this.install(r.filePaths[0]);
    },

    async install(file) {
      if (!unlocked()) return { ok: false, err: 'Parent PIN needed' };
      const ext = path.extname(file).toLowerCase();
      if (ext === '.apk') {
        try {
          log('Starting Android…\n'); const env = await startAndroid();
          const before = new Set((await droidList()).map(a => a.pkg));
          log('Installing ' + path.basename(file) + '…\n');
          const r = await sh('waydroid', ['app', 'install', file], { env, timeout: 300000 }); if (r.err.trim()) log(r.err);
          let added = [];
          for (let i = 0; i < 20 && !added.length; i++) { await sleep(1500); added = (await droidList()).filter(a => !before.has(a.pkg)); }
          for (const a of added) if (!S.androidMine.some(x => x.pkg === a.pkg)) S.androidMine.push({ pkg: a.pkg, name: a.name });
          persist(); await stopAndroid(); const w = getWin(); w && w.focus();
          return added.length ? { ok: true, names: added.map(a => a.name) } : { ok: false, err: 'The app did not install. It may need a newer Android, or a different version (x86_64).' };
        } catch (e) { await stopAndroid(); return { ok: false, err: e.message }; }
      }
      if (ext === '.exe' || ext === '.msi') {
        if (!hasWine()) return { ok: false, err: 'Windows app support is not part of this copy of Shule Connect OS' };
        const before = new Set(windowsApps().map(a => a.name));
        log('Opening the installer for ' + path.basename(file) + '. Follow its steps on screen.\n');
        stepAside('windows'); clearInterval(watch);
        await new Promise(res => { const p = spawn('wine', ext === '.msi' ? ['msiexec', '/i', file] : [file], { env: ENV(), stdio: 'ignore' }); p.on('close', res); p.on('error', res); });
        await sh('wineserver', ['-w'], { timeout: 600000 });
        await comeBack(false);
        const added = windowsApps().filter(a => !before.has(a.name));
        return { ok: true, names: added.map(a => a.name), note: added.length ? '' : 'The installer finished, but it did not add an app to open. Some Windows apps do not work on Shule Connect OS.' };
      }
      return { ok: false, err: 'Only Android (.apk) and Windows (.exe, .msi) apps can be installed. Mac apps cannot run on Shule Connect OS.' };
    },

    async launch(id) {
      id = String(id);
      if (id.startsWith('apk:')) { const pkg = id.slice(4); if (!S.androidMine.some(a => a.pkg === pkg)) return { ok: false };
        try { stepAside('android'); clearInterval(watch); const env = await startAndroid(); await sh('waydroid', ['app', 'launch', pkg], { env }); stepAside('android'); return { ok: true }; }
        catch (e) { await comeBack(true); return { ok: false, err: e.message }; } }
      if (id.startsWith('win:')) { const f = desktopOf(id); if (!f) return { ok: false };
        const exec = (parseDesktop(f).Exec || '').replace(/%[fFuUdDnNickvm]/g, '').trim(); if (!exec) return { ok: false };
        spawn('/bin/sh', ['-c', exec], { env: ENV(), detached: true, stdio: 'ignore' }).unref();
        await sleep(1500); stepAside('windows'); return { ok: true }; }
      return { ok: false };
    },

    async remove(id) {
      if (!unlocked()) return { ok: false, err: 'Parent PIN needed' };
      id = String(id);
      if (id.startsWith('apk:')) { const pkg = id.slice(4);
        try { const env = await startAndroid(); await sh('waydroid', ['app', 'remove', pkg], { env }); } catch (e) { }
        await stopAndroid(); S.androidMine = S.androidMine.filter(a => a.pkg !== pkg); persist(); return { ok: true }; }
      if (id.startsWith('win:')) { stepAside('windows'); clearInterval(watch);
        await new Promise(res => { const p = spawn('wine', ['uninstaller'], { env: ENV(), stdio: 'ignore' }); p.on('close', res); p.on('error', res); });
        await sh('wineserver', ['-w'], { timeout: 600000 }); await comeBack(false); return { ok: true }; }
      return { ok: false };
    },

    home: () => comeBack(true),
    downloadsDir: DOWNLOADS
  };
};
