# usage: run-assessments-phase.sh a|b   (a reseeds; b continues on the same DB)
cd "$(dirname "$0")/.."
export $(cat .env.local | xargs) SEED_PASSWORD='Seed-Passw0rd-Test!' PHASE=$1
[ "$1" = a ] && { rm -f .data/school.db*; pnpm payload run scripts/seed.ts >/dev/null 2>&1; }
(npx next dev --port 3100 > /tmp/dev.log 2>&1 & echo $! > /tmp/dev.pid); for i in $(seq 1 30); do sleep 2; curl -s -o /dev/null localhost:3100/login && break; done
timeout 240 python3 -u scripts/e2e-assessments.py > /tmp/assess_$1.out 2>&1; echo "exit=$?" >> /tmp/assess_$1.out
kill $(cat /tmp/dev.pid) 2>/dev/null
grep -E "PASS|FAIL|passed|exit|Error|Traceback" /tmp/assess_$1.out | cut -c1-260
