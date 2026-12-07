# usage: run_phase.sh <a|b|c> ; DB persists on disk, S3 state is dumped/restored by the test itself
cd /home/claude/school
export $(cat .env.local | xargs) SEED_PASSWORD='Seed-Passw0rd-Test!'
export S3_ENDPOINT=http://127.0.0.1:5000 S3_BUCKET=school-media S3_ACCESS_KEY=test S3_SECRET_KEY=test S3_REGION=us-east-1 S3_FORCE_PATH_STYLE=true MAX_VIDEO_MB=50 CRON_SECRET=cron-test-secret-123 APP_ORIGIN=http://localhost:3100
export PHASE=$1
if [ "$1" = a ]; then rm -f .data/school.db*; pnpm payload run scripts/seed.ts >/dev/null 2>&1; fi
(moto_server -p 5000 > /tmp/moto.log 2>&1 & echo $! > /tmp/moto.pid); sleep 3
pnpm payload run scripts/init-storage.ts 2>&1 | grep -E "Error"
(npx next dev --port 3100 > /tmp/dev.log 2>&1 & echo $! > /tmp/dev.pid); for i in $(seq 1 30); do sleep 2; curl -s -o /dev/null localhost:3100/login && break; done
timeout 235 python3 -u ${SCRIPT:-scripts/e2e-lessons.py} > /tmp/lessons_$1.out 2>&1; echo "exit=$?" >> /tmp/lessons_$1.out
kill $(cat /tmp/dev.pid) $(cat /tmp/moto.pid) 2>/dev/null
grep -vE "^\[worker\]|^$" /tmp/lessons_$1.out | cut -c1-230 | tail -${2:-60}
