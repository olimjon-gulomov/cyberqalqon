/* Code runner — runs learner code in a Web Worker with Pyodide (CPython in
 * WebAssembly). Nothing here touches the application server: the code executes
 * in the learner's own browser, isolated from the page's DOM and cookies.
 *
 * Started as py-runner.js?language=python or ?language=sql. SQL runs on Python's
 * sqlite3: every case gets a fresh in-memory database from its setup script.
 *
 * Protocol (main thread -> worker): { id, code, entry, cases: [[args...], ...] }
 *   for SQL each case is [setupScript]
 * Protocol (worker -> main thread):
 *   { type: 'ready' }                                   Pyodide is loaded
 *   { id, ok: true, compile_error?, results: [...], stdout }
 *   { id, ok: false, error }                            runner failure
 * `results[i]` is { ok: true, value, columns? } or { ok: false, error } for case i.
 */
const PYODIDE_VERSION = '0.26.4';
const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v' + PYODIDE_VERSION + '/full/';
const SQL = new URL(self.location.href).searchParams.get('language') === 'sql';

let pyodide = null;

const PYTHON_HARNESS = `
import json, traceback
ns = {}
try:
    exec(compile(__code, "<solution>", "exec"), ns)
except BaseException:
    out = json.dumps({"compile_error": traceback.format_exc(limit=0).strip().splitlines()[-1], "results": []})
else:
    fn = ns.get(__entry)
    if not callable(fn):
        out = json.dumps({"compile_error": "Define a function named " + __entry + "()", "results": []})
    else:
        results = []
        for args in json.loads(__cases):
            try:
                value = fn(*args)
                results.append({"ok": True, "value": json.loads(json.dumps(value))})
            except BaseException as e:
                results.append({"ok": False, "error": type(e).__name__ + ": " + str(e)})
        out = json.dumps({"results": results})
out
`;

const SQL_HARNESS = `
import json, sqlite3
results = []
for (setup,) in json.loads(__cases):
    db = sqlite3.connect(":memory:")
    try:
        db.executescript(setup)
        cur = db.execute(__code)
        if cur.description is None:
            results.append({"ok": False, "error": "SELECT?"})
        else:
            results.append({"ok": True, "columns": [c[0] for c in cur.description], "value": [list(r) for r in cur.fetchmany(500)]})
    except BaseException as e:
        results.append({"ok": False, "error": str(e)})
    finally:
        db.close()
json.dumps({"results": results})
`;

async function load() {
  if (pyodide) return pyodide;
  importScripts(PYODIDE_URL + 'pyodide.js');
  const py = await loadPyodide({ indexURL: PYODIDE_URL });
  if (SQL) await py.loadPackage('sqlite3');
  pyodide = py;
  return pyodide;
}

const loading = load();

self.onmessage = async (event) => {
  const { id, code, entry, cases } = event.data;
  try {
    const py = await loading;
    const lines = [];
    py.setStdout({ batched: (s) => lines.push(s) });
    py.setStderr({ batched: (s) => lines.push(s) });
    py.globals.set('__code', code);
    py.globals.set('__entry', entry);
    py.globals.set('__cases', JSON.stringify(cases));
    const parsed = JSON.parse(py.runPython(SQL ? SQL_HARNESS : PYTHON_HARNESS));
    self.postMessage({ id, ok: true, compile_error: parsed.compile_error, results: parsed.results, stdout: lines.join('\n') });
  } catch (err) {
    self.postMessage({ id, ok: false, error: String((err && err.message) || err) });
  }
};

// Warm up as soon as the worker starts so the first Run is fast.
loading.then(() => self.postMessage({ type: 'ready' })).catch((err) =>
  self.postMessage({ type: 'load-error', error: String((err && err.message) || err) })
);
