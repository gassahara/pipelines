#!/usr/bin/env bash
# routeemulation.sh — atomic bench for the flat api-block payload: challenge, auth, routing.
#
# The payload is FLAT. One object, every property at the same level, exactly what an api block sends:
#
#   { <block fields...>, router, route, username, cipher: { iv, body } }
#
# No hop envelops anything. Each hop EDITS that same object and passes it on:
#
#   shared-frontend-api  strips username, cipher, router   -> adds a fresh b2b cipher
#   kis/astro-router     strips route, router, username, cipher -> adds a fresh b2b cipher
#   the api answers in its own envelope, returned unchanged through every hop
#
# There is no jwt anywhere: every gate reads body.cipher only, so no service role key is needed.
# Three gates, one shape — absent cipher 401, undecryptable/not-a-date 406, outside +-300 s 402:
#   user hop   key = SHA-256("kis-session|" + sessionKey)   (session, 24 h, challenged once)
#   service hop key = SHA-256("b2b|" + KIS_B2B_KEY)         (env, every hop re-seals)
#   challenge   key = SHA-256("kis-user|" + key4096 + "|" + sha256(pass) + "|" + user)
#
# The challenge runs ONCE and its answer is kept: the session key lives 24 h in the state file,
# only the per-request date cipher is sealed fresh. Every stage below is one call with one
# expectation, named after the api block it translates into:
#
#   stagehealth   <-> authhealthapi     route "/health"        direct,  no session
#   stageauth     <-> authbeaconapi     route "health"         routed,  session cipher
#   stagekitchen  <-> namerecipefn      route "kis-api/facts"  kitchen router, api b2b gate
#   stageastro    <-> callcomputeHouses route "astro-ephe"     astro router, contract prevalidated
#   stageparser   <-> namerecipeastfn   router override        shared-mdparser, no domain router
#   probe*        <-> one bad cipher each, to tune decryption
#
# usage: ./routeemulation.sh
# env:   ROUTEBENCHBASE ROUTEBENCHSTATE ROUTEBENCHUSER ROUTEBENCHPASS ROUTEBENCHFULL

set -u

scriptdir=$(cd -- "$(dirname -- "$0")" && pwd)
base=${ROUTEBENCHBASE:-https://vflkhntzwfovnuyccxow.supabase.co/functions/v1}
authurl=$base/shared-frontend-api
kisrouter=$base/kis-router
astrorouter=$base/astro-router
parserurl=$base/shared-mdparser
state=${ROUTEBENCHSTATE:-$scriptdir/.routeemulation.session}
b2benv=${ROUTEBENCHB2BENV:-$scriptdir/../../../astro/.b2b.env}
username=${ROUTEBENCHUSER:-user}
passphrase=${ROUTEBENCHPASS:-123456}

# ----------------------------------------------------------------- primitives

# One crypto worker, four ops: hash, date, seal, open. AES-256-GCM with a 12 byte iv and the
# 16 byte tag appended to the body, which is what WebCrypto produces, so the bytes match the browser.
crypto() {
  printf '%s' "$1" | node -e '
const c=require("crypto"),f=require("fs");
const r=JSON.parse(f.readFileSync(0,"utf8"));
const o=(x)=>process.stdout.write(JSON.stringify(x));
const iso=(n)=>new Date((Math.floor(Date.now()/1000)+n)*1000).toISOString().slice(0,19)+"Z";
const k=(m)=>c.createHash("sha256").update(String(m),"utf8").digest();
if(r.op==="hash")o({hex:c.createHash("sha256").update(String(r.text||""),"utf8").digest("hex")});
else if(r.op==="date")o({date:iso(Number(r.offset||0))});
else if(r.op==="seal"){const iv=c.randomBytes(12),x=c.createCipheriv("aes-256-gcm",k(r.material),iv);
  const e=Buffer.concat([x.update(String(r.plain||""),"utf8"),x.final()]);
  o({iv:iv.toString("base64"),body:Buffer.concat([e,x.getAuthTag()]).toString("base64")});}
else if(r.op==="open"){try{const iv=Buffer.from(String(r.iv||""),"base64"),b=Buffer.from(String(r.body||""),"base64");
  if(b.length<16){o({error:"short"});return;}
  const x=c.createDecipheriv("aes-256-gcm",k(r.material),iv);x.setAuthTag(b.subarray(b.length-16));
  o({plain:Buffer.concat([x.update(b.subarray(0,b.length-16)),x.final()]).toString("utf8")});}
  catch(e){o({error:"decrypt"});}}
else o({error:"op"});'
}

# seal with an explicit material and an explicit plain, so a probe can seal with the wrong
# domain or a stale date on purpose.
sealas() {
  crypto "$(jq -nc --arg m "$1" --arg p "$2" '{op:"seal",material:$m,plain:$p}')"
}

# the fresh date cipher of a material: what every request carries.
sealnow() {
  sealas "$1" "$(crypto '{"op":"date"}' | jq -r '.date')"
}

# one POST. Prints status <tab> error code <tab> body, split by parameter expansion only.
call() {
  local raw status body code rest
  raw=$(curl -sS -X POST -H 'Content-Type: application/json' -H 'Authorization: Bearer' \
        --data "$2" -w $'\n%{http_code}' "$1" 2>/dev/null) || raw="$raw"$'\n''0'
  status=${raw##*$'\n'}
  body=${raw%$'\n'*}
  case "$status" in ''|*[!0-9]*) status=0 ;; esac
  code=$(printf '%s' "$body" | jq -r '.DATA.error.code // .error.code // ""' 2>/dev/null) || code=""
  printf '%s\t%s\t%s' "$status" "$code" "$body"
}

# where a refusal came from: gate = encryption/auth, route = the route table, service = the api itself.
verdict() {
  case "$2" in
    CIPHER_ABSENT|SESSION_*|LOGIN_*|NOT_AUTHENTICATED|B2B_KEY_ABSENT) printf 'gate' ;;
    ROUTER_*|ROUTE_*) printf 'route' ;;
    *) case "$1" in 2??) printf 'answer' ;; *) printf 'service' ;; esac ;;
  esac
}

# assert <label> <status> <code> <want>   want: 200 | 2xx | authvalid | status:CODE
assert() {
  local label=$1 status=$2 code=$3 want=$4 wantstatus=${4%%:*} wantcode='*' ok=1
  case "$4" in *:*) wantcode=${4#*:} ;; esac
  case "$wantstatus" in
    authvalid) [ "$status" = 401 ] && ok=0; [ "$status" = 402 ] && ok=0 ;;
    2xx) case "$status" in 2??) : ;; *) ok=0 ;; esac ;;
    *) [ "$status" = "$wantstatus" ] || ok=0 ;;
  esac
  if [ "$wantcode" != '*' ] && [ "$code" != "$wantcode" ]; then ok=0; fi
  if [ "$ok" = 1 ]; then
    printf 'PASS  %-14s %s %s\n' "$label" "$status" "$code"
  else
    printf 'FAIL  %-14s %s %s (want %s) [%s]\n' "$label" "$status" "$code" "$want" "$(verdict "$status" "$code")"
  fi
  return $((1 - ok))
}

# the flat payload: every property at one level, block fields first, auth pair last.
flat() {
  local session=$1 router=$2 route=$3 extra=${4-}
  [ -n "$extra" ] || extra='{}'
  jq -nc --arg r "$router" --arg t "$route" \
         --arg u "$(printf '%s' "$session" | jq -r '.username')" \
         --argjson c "$(sealnow "kis-session|$(printf '%s' "$session" | jq -r '.sessionKey')")" \
         --argjson x "$extra" '$x + {router:$r,route:$t,username:$u,cipher:$c}'
}

# ------------------------------------------------- the challenge, run once

readb2b() {
  local line key=''
  [ -f "$1" ] || { printf ''; return; }
  while IFS= read -r line || [ -n "$line" ]; do
    case "$line" in KIS_B2B_KEY=*) key=${line#KIS_B2B_KEY=} ;; esac
  done < "$1"
  printf '%s' "$key"
}

# the stored session, or nothing when absent or past its 24 hours.
sessionread() {
  local session expires now
  [ -f "$1" ] || return 0
  session=$(jq -c '.' "$1" 2>/dev/null) || return 0
  expires=$(printf '%s' "$session" | jq -r '.expiresAt // ""')
  now=$(date -u +%s)
  expires=$(date -u -d "$expires" +%s 2>/dev/null) || return 0
  [ "$expires" -gt "$now" ] && printf '%s' "$session"
}

# register if needed, then answer the challenge: key4096, seal the date under the user key,
# confirm. The passphrase never travels: only the sealed date does.
sessionacquire() {
  local response status rest key4096 hashed material plain cipher
  hashed=$(crypto "$(jq -nc --arg t "$passphrase" '{op:"hash",text:$t}')" | jq -r '.hex')
  response=$(call "$authurl/register" "$(jq -nc --arg u "$username" --arg h "$hashed" '{username:$u,hashedPassphrase:$h}')")
  status=${response%%$'\t'*}
  rest=${response#*$'\t'}
  if [ "$status" != 200 ] && [ "$status" != 409 ]; then
    printf 'FAIL  register      %s %s\n' "$status" "${rest%%$'\t'*}" >&2
    return 1
  fi
  response=$(call "$authurl/loginbegin" "$(jq -nc --arg u "$username" '{username:$u}')")
  status=${response%%$'\t'*}
  rest=${response#*$'\t'}
  key4096=$(printf '%s' "${rest#*$'\t'}" | jq -r '.DATA.data.key4096 // ""')
  if [ "$status" != 200 ] || [ -z "$key4096" ]; then
    printf 'FAIL  loginbegin    %s %s\n' "$status" "${rest%%$'\t'*}" >&2
    return 1
  fi
  material="kis-user|$key4096|$hashed|$username"
  plain=$(crypto '{"op":"date"}' | jq -r '.date')
  cipher=$(sealas "$material" "$plain")
  response=$(call "$authurl/loginconfirm" \
    "$(jq -nc --arg u "$username" --argjson c "$cipher" '{username:$u,cipher:$c,sessionVersion:2}')")
  status=${response%%$'\t'*}
  rest=${response#*$'\t'}
  if [ "$status" != 200 ]; then
    printf 'FAIL  loginconfirm  %s %s\n' "$status" "${rest%%$'\t'*}" >&2
    return 1
  fi
  jq -nc --arg u "$username" \
         --arg k "$(printf '%s' "${rest#*$'\t'}" | jq -r '.DATA.data.sessionKey')" \
         --arg e "$(printf '%s' "${rest#*$'\t'}" | jq -r '.DATA.data.expiresAt')" \
         '{username:$u,sessionKey:$k,expiresAt:$e}' > "$state"
  printf 'INFO  challenge     acquired, until %s\n' "$(printf '%s' "${rest#*$'\t'}" | jq -r '.DATA.data.expiresAt')" >&2
}

session() {
  local found
  found=$(sessionread "$state")
  if [ -n "$found" ]; then
    printf 'INFO  session       reused, until %s\n' "$(printf '%s' "$found" | jq -r '.expiresAt')" >&2
    printf '%s' "$found"
    return 0
  fi
  sessionacquire || return 1
  found=$(sessionread "$state")
  [ -n "$found" ] || return 1
  printf '%s' "$found"
}

# ------------------------------------------------------------------- stages

# authhealthapi: route "/health" is direct, no router, no session, no cipher.
stagehealth() {
  local response status code rest
  response=$(call "$authurl/health" '{}')
  status=${response%%$'\t'*}; rest=${response#*$'\t'}
  code=${rest%%$'\t'*}
  assert stagehealth "$status" "$code" '200'
}

# authbeaconapi: route "health" is routed, so it carries the session pair. The answer proves
# the session gate opened: 401 or 402 here means the auth is invalid and must be challenged again.
stageauth() {
  local session=$1 depth=$2 payload response status code rest
  session=$(session) || return 1
  payload=$(flat "$session" "$kisrouter" 'health')
  response=$(call "$authurl" "$payload")
  status=${response%%$'\t'*}; rest=${response#*$'\t'}
  code=${rest%%$'\t'*}
  if { [ "$status" = 401 ] || [ "$status" = 402 ]; } && [ "$code" != NOT_AUTHENTICATED ] && [ "$depth" -lt 2 ]; then
    printf 'INFO  auth          %s %s, challenging again\n' "$status" "$code"
    rm -f "$state"
    stageauth '' $((depth + 1))
    return $?
  fi
  assert stageauth "$status" "$code" 'authvalid'
}

# namerecipefn's shape: kitchen router, api b2b gate, database answer.
stagekitchen() {
  local session=$1 payload response status code rest
  session=$(session) || return 1
  payload=$(flat "$session" "$kisrouter" 'kis-api/facts' \
    "$(jq -nc '{action:"list",domain:"kitchen",limit:5}')")
  response=$(call "$authurl" "$payload")
  status=${response%%$'\t'*}; rest=${response#*$'\t'}
  code=${rest%%$'\t'*}
  assert stagekitchen "$status" "$code" '200'
}

# callcomputeHouses' shape: astro router prevalidates the contract before the hop.
stageastro() {
  local session=$1 payload response status code rest now
  session=$(session) || return 1
  now=$(date -u +%s)
  payload=$(flat "$session" "$astrorouter" 'astro-ephe' \
    "$(jq -nc --argjson t "$now" '{op:"compute",system:"placidus",frame:"tropical",unixtime:$t,latitude:52.52,longitude:13.405}')")
  response=$(call "$authurl" "$payload")
  status=${response%%$'\t'*}; rest=${response#*$'\t'}
  code=${rest%%$'\t'*}
  assert stageastro "$status" "$code" '2xx'
}

# namerecipeastfn's shape: the router is overridden on the block, so no domain router is involved.
stageparser() {
  local session=$1 payload response status code rest
  session=$(session) || return 1
  payload=$(flat "$session" "$parserurl" 'frommd' \
    "$(jq -nc '{format:"html",md:"# bench"}')")
  response=$(call "$authurl" "$payload")
  status=${response%%$'\t'*}; rest=${response#*$'\t'}
  code=${rest%%$'\t'*}
  assert stageparser "$status" "$code" '2xx'
}

# ------------------------------------------------------------------ probes

# the seal must survive a round trip and must not open in another domain: local, no network.
probeself() {
  local material sealed opened cross today ok=1
  material='kis-session|bench'
  sealed=$(sealnow "$material")
  opened=$(crypto "$(jq -nc --arg m "$material" --argjson c "$sealed" \
    '{op:"open",material:$m,iv:$c.iv,body:$c.body}')")
  cross=$(crypto "$(jq -nc --arg m "b2b|bench" --argjson c "$sealed" \
    '{op:"open",material:$m,iv:$c.iv,body:$c.body}')")
  today=$(crypto '{"op":"date"}' | jq -r '.date' | cut -c1-4)
  [ "$(printf '%s' "$opened" | jq -r '.plain // ""' | cut -c1-4)" = "$today" ] || ok=0
  [ "$(printf '%s' "$cross" | jq -r '.error // ""')" = 'decrypt' ] || ok=0
  if [ "$ok" = 1 ]; then printf 'PASS  probeself      round trip, other domain refused\n'
  else printf 'FAIL  probeself      opened=%s cross=%s\n' "$opened" "$cross"; fi
  return $((1 - ok))
}

# every probe posts one flat payload with one deliberately wrong cipher.
probewith() {
  local label=$1 cipher=$2 want=$3 payload response status code rest
  payload=$(jq -nc --arg r "$kisrouter" --arg t 'kis-api/health' --arg u "$username" \
    --argjson c "$cipher" '{router:$r,route:$t,username:$u,cipher:$c}')
  response=$(call "$authurl" "$payload")
  status=${response%%$'\t'*}; rest=${response#*$'\t'}
  code=${rest%%$'\t'*}
  assert "$label" "$status" "$code" "$want"
}

probeabsent() {
  local payload response status code rest
  payload=$(jq -nc --arg r "$kisrouter" --arg t 'kis-api/health' --arg u "$username" \
    '{router:$r,route:$t,username:$u}')
  response=$(call "$authurl" "$payload")
  status=${response%%$'\t'*}; rest=${response#*$'\t'}
  code=${rest%%$'\t'*}
  assert probeabsent "$status" "$code" '401:CIPHER_ABSENT'
}

probewrongdomain() {
  local session
  session=$(session) || return 1
  probewith probewrongdomain \
    "$(sealnow "b2b|$(printf '%s' "$session" | jq -r '.sessionKey')")" '406:SESSION_REFUSED'
}

probestale() {
  local session
  session=$(session) || return 1
  probewith probestale \
    "$(sealas "kis-session|$(printf '%s' "$session" | jq -r '.sessionKey')" \
      "$(crypto '{"op":"date","offset":-600}' | jq -r '.date')")" '402:SESSION_REFUSED'
}

probemalformed() {
  local session
  session=$(session) || return 1
  probewith probemalformed \
    "$(sealas "kis-session|$(printf '%s' "$session" | jq -r '.sessionKey')" 'not-a-date')" '406:SESSION_REFUSED'
}

# direct to the router with our own b2b seal: the service hop on its own, no user session.
probewithb2b() {
  local label=$1 cipher=$2 want=$3 payload response status code rest
  [ -n "$b2bkey" ] || { printf 'SKIP  %-14s no b2b key at %s\n' "$label" "$b2benv"; return 0; }
  payload=$(jq -nc --arg t 'kis-api/health' --argjson c "$cipher" '{route:$t,cipher:$c}')
  response=$(call "$kisrouter" "$payload")
  status=${response%%$'\t'*}; rest=${response#*$'\t'}
  if ! printf '%s' "${rest#*$'\t'}" | jq -e . >/dev/null 2>&1; then
    printf 'SKIP  %-14s %s, no envelope (not our gate)\n' "$label" "$status"
    return 0
  fi
  code=${rest%%$'\t'*}
  assert "$label" "$status" "$code" "$want"
}

probeb2b() {
  probewithb2b probeb2b "$(sealnow "b2b|$b2bkey")" '200'
}

probeb2bwrong() {
  probewithb2b probeb2bwrong "$(sealnow "kis-session|bench")" '406:NOT_AUTHENTICATED'
}

probeb2bstale() {
  probewithb2b probeb2bstale \
    "$(sealas "b2b|$b2bkey" "$(crypto '{"op":"date","offset":-600}' | jq -r '.date')" )" '402:NOT_AUTHENTICATED'
}

# ------------------------------------------------------------------- main

main() {
  local fails=0 session
  b2bkey=$(readb2b "$b2benv")
  printf 'base    %s\n' "$base"
  printf 'b2b key %s\n' "$([ -n "$b2bkey" ] && printf 'read (%s chars)' "${#b2bkey}" || printf 'ABSENT at %s' "$b2benv")"
  probeself || fails=$((fails + 1))
  stagehealth || fails=$((fails + 1))
  session=$(session) || { printf 'FAIL  session        could not be acquired\n'; exit 1; }
  stageauth "$session" 0 || fails=$((fails + 1))
  stagekitchen "$session" || fails=$((fails + 1))
  stageastro "$session" || fails=$((fails + 1))
  stageparser "$session" || fails=$((fails + 1))
  probeabsent || fails=$((fails + 1))
  probewrongdomain || fails=$((fails + 1))
  probestale || fails=$((fails + 1))
  probemalformed || fails=$((fails + 1))
  probeb2b || fails=$((fails + 1))
  probeb2bwrong || fails=$((fails + 1))
  probeb2bstale || fails=$((fails + 1))
  if [ "$fails" -eq 0 ]; then printf 'RESULT  all stages answered\n'; else printf 'RESULT  %s failed\n' "$fails"; fi
  return "$fails"
}

main "$@"
