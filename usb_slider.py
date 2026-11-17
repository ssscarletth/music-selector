"""Read the Metro slider for the optional --slider local preview mode."""
import glob
import os
import re
import select
import termios
import threading
import time


class SliderReader:
    def __init__(self):
        self.lock = threading.Lock()
        self.raw = None
        self.received_at = 0
        threading.Thread(target=self.read_loop, daemon=True).start()

    def snapshot(self):
        with self.lock:
            return {'connected': time.monotonic() - self.received_at < 2,
                    'raw': self.raw}

    def read_loop(self):
        while True:
            ports = glob.glob('/dev/cu.usbmodem*')
            if len(ports) != 1:
                time.sleep(1)
                continue
            fd = None
            try:
                fd = os.open(ports[0], os.O_RDWR | os.O_NOCTTY | os.O_NONBLOCK)
                settings = termios.tcgetattr(fd)
                settings[0] = settings[1] = settings[3] = 0
                settings[2] = termios.CS8 | termios.CREAD | termios.CLOCAL
                settings[4] = settings[5] = termios.B115200
                termios.tcsetattr(fd, termios.TCSANOW, settings)
                pending = b''
                while True:
                    if not select.select([fd], [], [], 1)[0]:
                        continue
                    chunk = os.read(fd, 4096)
                    if not chunk:
                        break
                    pending += chunk
                    lines = pending.split(b'\n')
                    pending = lines.pop()
                    for line in lines:
                        match = re.fullmatch(rb'A0=(\d+)\s+position=\d+%', line.strip())
                        if match and 0 <= int(match[1]) <= 4095:
                            with self.lock:
                                self.raw = int(match[1])
                                self.received_at = time.monotonic()
                    if len(pending) > 256:
                        pending = b''
            except (OSError, termios.error):
                pass
            finally:
                if fd is not None:
                    os.close(fd)
                with self.lock:
                    self.received_at = 0
            time.sleep(1)
