#!/usr/bin/env python
"""Run a two-session scenario on the real PostgreSQL and print what each session sees.

Usage:  python tools/record_sessions.py tools/scenarios/<name>.txt

A scenario is a text file: one step per line, "A: <sql>" or "B: <sql>"; lines that start
with # are titles. Both sessions are real psql sessions, so a statement that has to wait
for a lock is reported as "(waits)" and its answer appears when the other session lets go.
The course state must already be in the database (tools/verify_day.sh).
"""
import queue
import subprocess
import sys
import threading

MARK = '__done__'
PSQL = ['docker', 'exec', '-i', 'company-postgres', 'sh', '-c',
        'psql -U company_user -d company_db -P pager=off 2>&1']


class Session:
    def __init__(self):
        self.proc = subprocess.Popen(PSQL, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                     encoding='utf-8', bufsize=1)
        self.lines = queue.Queue()
        self.buffer = []
        self.pending = 0
        threading.Thread(target=self._read, daemon=True).start()

    def _read(self):
        for line in self.proc.stdout:
            self.lines.put(line.rstrip('\n'))

    def send(self, sql):
        self.proc.stdin.write(f'{sql}\n\\echo {MARK}\n')
        self.proc.stdin.flush()
        self.pending += 1

    def collect(self, wait):
        """Return the answers that have arrived, waiting up to `wait` seconds for each."""
        answers = []
        while self.pending:
            try:
                line = self.lines.get(timeout=wait)
            except queue.Empty:
                break
            if line == MARK:
                answers.append([x for x in self.buffer if x.strip()])
                self.buffer = []
                self.pending -= 1
            else:
                self.buffer.append(line)
        return answers

    def close(self):
        self.proc.stdin.close()
        self.proc.wait(timeout=20)


def show(name, answers):
    for answer in answers:
        for line in answer:
            print(f'    {name}| {line}')


def main(path):
    sessions = {'A': Session(), 'B': Session()}
    step = 0
    for raw in open(path, encoding='utf-8'):
        raw = raw.strip()
        if not raw:
            continue
        if raw.startswith('#'):
            print(f'\n{raw}')
            step = 0
            continue
        name, sql = raw[0], raw[2:].strip()
        other = 'B' if name == 'A' else 'A'
        step += 1
        session = sessions[name]
        print(f'{step:2} {name}> {sql}')
        session.send(sql)
        answers = session.collect(wait=1.5)
        show(name, answers)
        if session.pending:
            print(f'    {name}| (waits)')
        # an answer that this step has just unblocked (or a deadlock that was just detected)
        late = sessions[other].collect(wait=2.5) if sessions[other].pending else []
        show(other, late)
        if late and session.pending:
            show(name, session.collect(wait=2.5))
    for session in sessions.values():
        session.close()


if __name__ == '__main__':
    main(sys.argv[1])
