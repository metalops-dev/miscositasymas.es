import os
from pathlib import Path
import subprocess
import tempfile
import unittest


class BackupTest(unittest.TestCase):
    def test_schedule_uses_madrid_3am_and_prevents_overlap(self):
        schedule = Path(__file__).with_name("crontab").read_text().strip()
        self.assertTrue(schedule.startswith("0 3 * * * flock -n "))
        self.assertIn("/usr/local/bin/miscositasymas-backup", schedule)
        dockerfile = Path(__file__).with_name("Dockerfile").read_text()
        self.assertIn("ENV TZ=Europe/Madrid", dockerfile)

    def run_backup(self, failure=""):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            log = root / "calls"
            bin_dir = root / "bin"
            bin_dir.mkdir()
            for name in ("pg_dump", "pg_restore", "psql", "restic"):
                command = bin_dir / name
                command.write_text(
                    '#!/bin/sh\nname="${0##*/}"\n'
                    'echo "$name $*" >> "$LOG"\n'
                    '[ "$name" != "$FAIL" ] && [ "$1" != "$FAIL" ] || exit 1\n'
                    'case "$name" in pg_dump) echo dump;; pg_restore) cat >/dev/null;; psql) echo version;; esac\n'
                )
                command.chmod(0o755)
            staging = root / "staging"
            source = Path(__file__).with_name("backup.sh").read_text()
            source = source.replace("/tmp/miscositasymas-backup", str(staging))
            script = root / "backup.sh"
            script.write_text(source)
            env = os.environ | {
                "PATH": f"{bin_dir}:{os.environ['PATH']}",
                "PGPASSWORD": "test",
                "RESTIC_PASSWORD": "test-key",
                "LOG": str(log),
                "FAIL": failure,
            }
            result = subprocess.run(["bash", str(script)], env=env, capture_output=True, text=True)
            calls = log.read_text().splitlines()
            self.assertFalse(staging.exists())
            return result, calls

    def test_success_backs_up_before_check_and_retention(self):
        result, calls = self.run_backup()
        self.assertEqual(result.returncode, 0, result.stderr)
        restic = [line.split()[1] for line in calls if line.startswith("restic ")]
        self.assertEqual(restic, ["backup", "check", "forget"])
        self.assertIn("--keep-daily 7 --keep-weekly 4 --keep-monthly 6", calls[-1])
        self.assertIn("--host miscositasymas", calls[-1])

    def test_failures_never_prune(self):
        for failure in ("pg_dump", "pg_restore", "backup", "check"):
            with self.subTest(failure=failure):
                result, calls = self.run_backup(failure)
                self.assertNotEqual(result.returncode, 0)
                self.assertFalse(any(line.startswith("restic forget") for line in calls))


if __name__ == "__main__":
    unittest.main()
