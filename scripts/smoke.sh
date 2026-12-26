#!/usr/bin/env bash
# Boots the real Worker bundle (OpenNext + D1 + KV + DO + rate limits) under wrangler dev and probes it.
# Usage: scripts/smoke.sh   (expects `npm run cf:build` to have run)
set -euo pipefail

PORT="${PORT:-8787}"
BASE="http://127.0.0.1:${PORT}"
LOG="$(mktemp)"
# A database and rate limits of its own: `next dev` and the browser tests use the usual ones, and would use up the limits.
TMP="$(mktemp -d)"
STATE="$TMP/state"

npx wrangler d1 migrations apply DB --local --persist-to "$STATE" </dev/null >/dev/null
npx wrangler dev --port "$PORT" --ip 127.0.0.1 --env-file .dev.vars.example --persist-to "$STATE" >"$LOG" 2>&1 &
PIDS=($!)
trap 'kill "${PIDS[@]}" 2>/dev/null || true' EXIT

for _ in $(seq 1 60); do curl -fs -o /dev/null "$BASE/en" && break; sleep 2; done

fail() { echo "✘ $1"; echo "--- wrangler log"; tail -40 "${2:-$LOG}"; exit 1; }
expect() { # expect <name> <expected-status> <curl args...>
  local name="$1" want="$2"; shift 2
  local got; got="$(curl -s -o /dev/null -w '%{http_code}' "$@")"
  [[ "$got" == "$want" ]] && echo "✔ $name ($got)" || fail "$name: expected $want, got $got"
}

expect_redirect() { # expect_redirect <old path> <new path>, permanent
  local got; got="$(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' "$BASE$1")"
  [[ "$got" == "308 $BASE$2" ]] && echo "✔ $1 → $2 (308)" || fail "$1: expected 308 to $2, got $got"
}

expect "GET /en" 200 "$BASE/en"
expect "GET /ar" 200 "$BASE/ar"
expect "GET /en/about" 200 "$BASE/en/about"
expect "GET /ar/about" 200 "$BASE/ar/about"
expect "GET /en/m11f20" 200 "$BASE/en/m11f20"
expect "GET /ar/m11f20" 200 "$BASE/ar/m11f20"
expect "GET /en/info" 200 "$BASE/en/info"
expect "GET /ar/info" 200 "$BASE/ar/info"
expect "GET /info → redirect" 307 "$BASE/info"
expect "GET /m11f20 → redirect" 307 "$BASE/m11f20"
expect_redirect "/en/links" "/en/m11f20"
expect_redirect "/ar/links" "/ar/m11f20"
expect_redirect "/ide" "/en/about"
expect_redirect "/en/ide" "/en/about"
expect_redirect "/ar/ide" "/ar/about"
expect "GET /favicon.ico" 200 "$BASE/favicon.ico"
expect "GET portrait" 200 "$BASE/brand/portrait.png"
expect "GET / → redirect" 307 "$BASE/"
expect "GET /sitemap.xml" 200 "$BASE/sitemap.xml"
expect "GET /api/telemetry" 200 "$BASE/api/telemetry"
expect "GET /api/members" 200 "$BASE/api/members"
expect "POST /api/telemetry (valid beacon)" 204 -X POST -d '[{"name":"LCP","value":1200,"rating":"good","path":"/en"}]' "$BASE/api/telemetry"
expect "POST /api/telemetry (invalid beacon)" 400 -X POST -d '[{"name":"NOPE","value":-1}]' "$BASE/api/telemetry"
expect "POST /api/intake (invalid)" 400 -X POST -H 'content-type: application/json' -d '{"handle":"bad handle"}' "$BASE/api/intake"
expect "GET /api/presence (no upgrade)" 426 "$BASE/api/presence"

# The contact form: the payload the Network tab sends, saved to D1. Three posts a minute are allowed, one is used above.
HANDLE="smoke_$(date +%s)"
REQUEST='{"handle":"@'$HANDLE'","email":"smoke@example.com","discipline":"cv_request","corridor":"MENA_TO_NA","turnstileToken":"XXXX.DUMMY.TOKEN.XXXX","website":""}'
post() { curl -s -w ' %{http_code}' -X POST -H 'content-type: application/json' -d "$REQUEST" "$1/api/intake"; }
local_d1() { npx wrangler d1 execute DB --local --persist-to "$STATE" --json --command "$1"; }
expect "GET /api/turnstile" 200 "$BASE/api/turnstile"
got="$(post "$BASE")"; [[ "$got" == '{"ok":true,"id":'*'"duplicate":false} 201' ]] && echo "✔ POST /api/intake saves a request (201)" || fail "intake: $got"
got="$(post "$BASE")"; [[ "$got" == *'"duplicate":true} 200' ]] && echo "✔ POST /api/intake knows it the second time (200)" || fail "intake again: $got"
local_d1 "SELECT discipline || '/' || corridor || '/' || status AS saved FROM intake_requests WHERE handle='$HANDLE'" | grep -q 'cv_request/MENA_TO_NA/pending' && echo "✔ the request is in D1" || fail "request not in D1"

# No test key may reach the browser: the Worker is the only place that hands one out.
if grep -rlE '[123]x0{10}' .open-next/assets; then fail "a Turnstile test key is in the page's JavaScript"; else echo "✔ no Turnstile test key in the page's JavaScript"; fi

# Broken setups say what is wrong in the log, and only that much to the visitor.
broken() { # broken <port> <settings> <database folder> <log>
  npx wrangler dev --port "$1" --ip 127.0.0.1 --inspector-port 0 --env-file "$2" --persist-to "$3" >"$4" 2>&1 &
  PIDS+=($!)
}
echo 'TURNSTILE_SECRET_KEY=' > "$TMP/none.env"
grep -v ALLOW_TEST_KEYS .dev.vars.example > "$TMP/test-keys.env"
broken $((PORT + 1)) "$TMP/none.env" "$TMP/d1-a" "$TMP/none.log"
broken $((PORT + 2)) "$TMP/test-keys.env" "$TMP/d1-b" "$TMP/test-keys.log"
broken $((PORT + 3)) .dev.vars.example "$TMP/d1-empty" "$TMP/no-tables.log"
expect_fault() { # expect_fault <name> <port> <log> <key status> <public error> <logged code>
  local base="http://127.0.0.1:$2" got
  for _ in $(seq 1 60); do curl -fs -o /dev/null "$base/en" && break; sleep 1; done
  got="$(curl -s -o /dev/null -w '%{http_code}' "$base/api/turnstile")"
  [[ "$got" == "$4" ]] || fail "$1: key route gave $got" "$3"
  got="$(post "$base")"
  [[ "$got" == *"\"error\":\"$5\""*' 503' && "$got" != *d1_* && "$got" != *turnstile_* ]] || fail "$1: $got" "$3"
  for _ in 1 2 3 4 5; do grep -q "\"code\":\"$6\"" "$3" && break; sleep 1; done
  grep -q "\"code\":\"$6\"" "$3" || fail "$1: $6 not logged" "$3"
  grep -q 'smoke@example.com' "$3" && fail "$1: the log holds the visitor's email" "$3"
  echo "✔ $1 → $5 (503), logged as $6"
}
expect_fault "no Turnstile keys" $((PORT + 1)) "$TMP/none.log" 503 verification turnstile_secret_missing
expect_fault "test keys on a real Worker" $((PORT + 2)) "$TMP/test-keys.log" 503 verification turnstile_secret_is_test_key
expect_fault "no D1 tables" $((PORT + 3)) "$TMP/no-tables.log" 200 unavailable d1_table_missing

curl -s "$BASE/ar" | grep -q '<html lang="ar" dir="rtl"' && echo "✔ /ar server-rendered RTL" || fail "/ar missing lang/dir"

node --input-type=module -e "
const ws = new WebSocket('ws://127.0.0.1:${PORT}/api/presence');
const t = setTimeout(() => { console.error('✘ presence: no snapshot'); process.exit(1); }, 8000);
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.type === 'snapshot' && m.total >= 1) { console.log('✔ presence DO snapshot total=' + m.total); clearTimeout(t); ws.close(); process.exit(0); } };
ws.onerror = () => { console.error('✘ presence socket error'); process.exit(1); };
"

echo "All smoke checks passed."
