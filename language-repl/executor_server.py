#!/usr/bin/env python3
import hmac
import json
import os
import re
import subprocess
import sys
import time
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import urlparse

MAX_CODE_BYTES = 8 * 1024
MAX_REQUEST_BYTES = 24 * 1024
TIMEOUT_SECONDS = 5
RESPONSE_BUDGET_BYTES = 20 * 1024
TOKEN = os.environ.get('LANGUAGE_REPL_TOKEN', '')


def output_text(value):
    if isinstance(value, bytes):
        return value.decode(errors='replace')
    return value or ''


def completed(language, started, process, stdout=None, stderr=None):
    out = output_text(process.stdout if stdout is None else stdout)
    err = output_text(process.stderr if stderr is None else stderr)
    if language == 'ocaml':
        lines = []
        skipped_banner = False
        for line in out.splitlines():
            if line.startswith('OCaml version') or line.startswith('Enter #help'):
                skipped_banner = True
                continue
            lines.append(line)
        out = '\n'.join(lines).strip('\n')
        if skipped_banner and out.startswith('\n'):
            out = out[1:]
    ocaml_diagnostic = language == 'ocaml' and re.search(r'(?m)^Lines? \d+(?:-\d+)?, characters \d+-\d+:\n(?:.*\n){0,5}Error:', out)
    failed = process.returncode != 0 or bool(ocaml_diagnostic)
    return {
        'ok': not failed,
        'language': language,
        'stdout': out,
        'stderr': err,
        'exitCode': process.returncode,
        'durationMs': round((time.monotonic() - started) * 1000),
    }


def execute(language, code):
    started = time.monotonic()
    try:
        if language == 'python':
            command = [sys.executable, '-I', '-c', code]
            process = subprocess.run(command, capture_output=True, text=True, timeout=TIMEOUT_SECONDS)
        elif language == 'clojure':
            command = ['bb', '-e', code]
            process = subprocess.run(command, capture_output=True, text=True, timeout=TIMEOUT_SECONDS)
        elif language == 'ocaml':
            command = ['ocaml', '-noinit', '-noprompt']
            process = subprocess.run(command, input=code + '\n', capture_output=True, text=True, timeout=TIMEOUT_SECONDS)
        else:
            return {'ok': False, 'error': 'Unsupported language.'}
        return completed(language, started, process)
    except FileNotFoundError as error:
        missing = 'bb' if language == 'clojure' else 'ocaml' if language == 'ocaml' else sys.executable
        return {'ok': False, 'error': f'Executor runtime not found: {missing}', 'durationMs': round((time.monotonic() - started) * 1000)}
    except subprocess.TimeoutExpired as error:
        return {
            'ok': False,
            'error': f'Execution timed out after {TIMEOUT_SECONDS} seconds.',
            'stdout': output_text(error.stdout),
            'stderr': output_text(error.stderr),
            'durationMs': round((time.monotonic() - started) * 1000),
        }
    except Exception as error:
        return {'ok': False, 'error': str(error), 'durationMs': round((time.monotonic() - started) * 1000)}


def fit_response(payload):
    for key in ('stdout', 'stderr'):
        payload.setdefault(key + 'Truncated', False)
    def encoded_size():
        return len(json.dumps(payload, ensure_ascii=False).encode())
    overflow = encoded_size() - RESPONSE_BUDGET_BYTES
    while overflow > 0:
        key = 'stdout' if len(payload.get('stdout') or '') >= len(payload.get('stderr') or '') else 'stderr'
        value = payload.get(key) or ''
        if not value:
            break
        low, high, best = 0, len(value), 0
        while low <= high:
            middle = (low + high) // 2
            payload[key] = value[:middle]
            if encoded_size() <= RESPONSE_BUDGET_BYTES:
                best = middle
                low = middle + 1
            else:
                high = middle - 1
        payload[key] = value[:best]
        payload[key + 'Truncated'] = best < len(value)
        next_overflow = encoded_size() - RESPONSE_BUDGET_BYTES
        if next_overflow >= overflow and next_overflow > 0:
            break
        overflow = next_overflow
    return payload

def header_bytes(value):
    try:
        return value.encode('latin-1')
    except UnicodeEncodeError:
        return b''


class Handler(BaseHTTPRequestHandler):
    def send_json(self, payload, status=200):
        body = json.dumps(payload, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('content-type', 'application/json')
        self.send_header('content-length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if urlparse(self.path).path == '/health':
            self.send_json({'ok': True, 'languages': ['python', 'clojure', 'ocaml']})
        else:
            self.send_json({'ok': False, 'error': 'not found'}, 404)

    def do_POST(self):
        if urlparse(self.path).path != '/execute':
            self.send_json({'ok': False, 'error': 'not found'}, 404)
            return
        supplied = header_bytes(self.headers.get('x-language-repl-token') or '')
        if not TOKEN or not hmac.compare_digest(supplied, TOKEN.encode()) :
            self.send_json({'ok': False, 'error': 'unauthorized'}, 401)
            return
        try:
            length = int(self.headers.get('content-length') or 0)
        except ValueError:
            length = 0
        if length <= 0 or length > MAX_REQUEST_BYTES:
            self.send_json({'ok': False, 'error': 'invalid request size'}, 413)
            return
        try:
            payload = json.loads(self.rfile.read(length))
        except Exception:
            self.send_json({'ok': False, 'error': 'invalid JSON'}, 400)
            return
        language = payload.get('language')
        code = payload.get('code')
        if not isinstance(code, str) or len(code.encode()) > MAX_CODE_BYTES:
            self.send_json({'ok': False, 'error': 'missing or oversized code'}, 400)
            return
        self.send_json(fit_response(execute(language, code)))


if __name__ == '__main__':
    if not TOKEN:
        print('LANGUAGE_REPL_TOKEN is required; set the same shared token in the plugin settings.', file=sys.stderr, flush=True)
        sys.exit(2)
    print('language-repl executor listening on http://127.0.0.1:8789', flush=True)
    HTTPServer(('127.0.0.1', 8789), Handler).serve_forever()
