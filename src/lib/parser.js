export const LEVELS = ['V', 'D', 'I', 'W', 'E', 'F']

export const LEVEL_LABELS = {
  V: 'Verbose',
  D: 'Debug',
  I: 'Info',
  W: 'Warning',
  E: 'Error',
  F: 'Fatal',
}

// Standard threadtime format: MM-DD HH:MM:SS.mmm  PID   TID  LEVEL TAG: message
const RE_THREADTIME = /^(\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}\.\d+)\s+(\d+)\s+(\d+)\s+([VDIWEF])\s+([\w.\-/:]+)\s*:\s*(.*)$/
// Brief format: L/TAG(PID): message
const RE_BRIEF = /^([VDIWEF])\/(\S+?)\(\s*(\d+)\):\s*(.*)$/
// Tag format: L/TAG: message
const RE_TAG = /^([VDIWEF])\/(\S+?):\s*(.*)$/

let idCounter = 0

export function parseLine(line) {
  const raw = line.trim()
  if (!raw || raw.startsWith('--------- beginning') || raw.startsWith('--------- switch')) return null

  let m

  m = raw.match(RE_THREADTIME)
  if (m) return { id: idCounter++, time: m[1], pid: m[2], tid: m[3], level: m[4], tag: m[5], msg: m[6], raw }

  m = raw.match(RE_BRIEF)
  if (m) return { id: idCounter++, time: '', pid: m[3], tid: '', level: m[1], tag: m[2], msg: m[4], raw }

  m = raw.match(RE_TAG)
  if (m) return { id: idCounter++, time: '', pid: '', tid: '', level: m[1], tag: m[2], msg: m[3], raw }

  // Continuation line (stack trace, etc.) — attach as orphan verbose
  if (raw.startsWith('    at ') || raw.startsWith('\tat ')) {
    return { id: idCounter++, time: '', pid: '', tid: '', level: 'V', tag: '  ', msg: raw, raw, isContinuation: true }
  }

  return null
}

export function parseLogs(text) {
  idCounter = 0
  return text.split('\n').map(parseLine).filter(Boolean)
}

export function getStats(logs) {
  const counts = Object.fromEntries(LEVELS.map(l => [l, 0]))
  const tagMap = {}
  const pidSet = new Set()
  let firstTime = null
  let lastTime = null

  for (const r of logs) {
    counts[r.level] = (counts[r.level] || 0) + 1
    tagMap[r.tag] = (tagMap[r.tag] || 0) + 1
    if (r.pid) pidSet.add(r.pid)
    if (r.time) {
      if (!firstTime) firstTime = r.time
      lastTime = r.time
    }
  }

  const topTags = Object.entries(tagMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([tag, count]) => ({ tag, count }))

  return { counts, topTags, pidCount: pidSet.size, firstTime, lastTime, total: logs.length }
}

export function filterLogs(logs, { levels, search, tagFilter, pidFilter }) {
  const q = search.toLowerCase().trim()
  return logs.filter(r => {
    if (!levels.has(r.level)) return false
    if (tagFilter && r.tag !== tagFilter) return false
    if (pidFilter && r.pid !== pidFilter) return false
    if (q) {
      const hay = (r.msg + r.tag + r.pid + r.time).toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export const SAMPLE_LOG = `--------- beginning of main
01-15 08:23:10.423  1234  1234 I ActivityManager: Start proc com.example.myapp for activity com.example.myapp/.MainActivity from pid 0
01-15 08:23:10.891  1234  1235 D Choreographer: Skipped 34 frames!  The application may be doing too much work on its main thread.
01-15 08:23:11.002  1234  1234 I MyApp: User logged in successfully uid=42 email=user@example.com
01-15 08:23:11.100  1234  1234 D MyApp: Loading user preferences from SharedPreferences
01-15 08:23:11.200  1234  1234 V MyApp: Preference key=theme value=dark
01-15 08:23:11.300  5678  5678 W SQLiteDatabase: A SQLiteConnection object for database '/data/data/com.example.myapp/databases/app.db' was leaked! Please fix your application to end transactions in progress properly and to close the database when it is no longer needed.
01-15 08:23:11.455  1234  1238 E NetworkManager: Failed to connect to server: timeout after 30s url=https://api.example.com/v1/data
01-15 08:23:11.456  1234  1238 E NetworkManager: java.net.SocketTimeoutException: Read timed out
01-15 08:23:11.457  1234  1238 E NetworkManager:     at okhttp3.internal.http.HttpCodec.readResponseHeaders(HttpCodec.java:125)
01-15 08:23:11.458  1234  1238 E NetworkManager:     at com.example.myapp.network.ApiClient.fetch(ApiClient.kt:87)
01-15 08:23:12.100  1234  1234 I MyApp: Retrying network request attempt=2 delay=2000ms
01-15 08:23:12.800  1234  1234 W MyApp: Memory usage high: 245MB / 256MB — consider releasing bitmap cache
01-15 08:23:12.900  1234  1236 D ImageLoader: Cache miss for key=profile_pic_42 fetching from network
01-15 08:23:13.000  1234  1236 D ImageLoader: Decoded bitmap 1080x1080 in 87ms
01-15 08:23:13.100  1234  1238 E NetworkManager: Failed to connect to server: timeout after 30s url=https://api.example.com/v1/data
01-15 08:23:13.200  1234  1234 F AndroidRuntime: FATAL EXCEPTION: main
01-15 08:23:13.201  1234  1234 F AndroidRuntime: Process: com.example.myapp, PID: 1234
01-15 08:23:13.202  1234  1234 F AndroidRuntime: java.lang.OutOfMemoryError: Failed to allocate a 4194304-byte allocation with 2097152 free bytes and 1MB until OOM, heap size was 256MB, limit 256MB
01-15 08:23:13.203  1234  1234 F AndroidRuntime:     at com.example.myapp.ui.ImageLoader.load(ImageLoader.kt:123)
01-15 08:23:13.204  1234  1234 F AndroidRuntime:     at com.example.myapp.ui.MainActivity.onCreate(MainActivity.kt:45)
01-15 08:23:13.205  1234  1234 F AndroidRuntime:     at android.app.Activity.performCreate(Activity.java:6679)
01-15 08:23:14.000  9999  9999 D BluetoothService: BT scan started duration=10000ms
01-15 08:23:14.500  9999  9999 V BluetoothService: Device found: aa:bb:cc:dd:ee:ff rssi=-72 name=MyDevice
01-15 08:23:15.000  1234  1236 W ViewRootImpl: Dropping event due to no window focus: KeyEvent{action=ACTION_DOWN keyCode=KEYCODE_BACK}
01-15 08:23:15.200  1234  1237 I GC: GC_FOR_ALLOC freed 12MB, 68% free 45MB/140MB, paused 22ms total 24ms
01-15 08:23:15.900  1234  1234 E MyApp: NullPointerException in updateUI() — user object was null
01-15 08:23:15.901  1234  1234 E MyApp:     at com.example.myapp.ui.HomeFragment.updateUI(HomeFragment.kt:88)
01-15 08:23:15.902  1234  1234 E MyApp:     at com.example.myapp.ui.HomeFragment.onResume(HomeFragment.kt:55)
01-15 08:23:16.100  1234  1234 I ActivityManager: Process com.example.myapp (pid 1234) has died
01-15 08:23:16.200  1234  1234 W ActivityManager: Force removing ActivityRecord for com.example.myapp
`
