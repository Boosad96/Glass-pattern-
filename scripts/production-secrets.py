"""Run once from the repo root in a trusted terminal with authenticated Wrangler."""
import getpass
import json
import os
import secrets
import subprocess
import sys
import warnings

warnings.simplefilter('error', getpass.GetPassWarning)
if not sys.stdin.isatty():
    sys.exit("Run interactively in a private terminal.")
args = ['--project-name', 'stainora', '--env', 'production']
cli = ['node_modules/.bin/wrangler', 'pages', 'secret']
env = dict(os.environ, WRANGLER_LOG='info', WRANGLER_SEND_METRICS='false')
def names():
    result = subprocess.run(cli+['list']+args, capture_output=True, env=env, text=True)
    if result.returncode or 'ROUTE_B_RAZORPAY_KEY_ID' not in result.stdout:
        sys.exit('Check Wrangler login and production project first.')
    return result.stdout

existing = names()
missing = {}
for key, prompt in [('ROUTE_B_WEBHOOK_SECRET', 'Production webhook secret from password manager'),
                    ('ROUTE_B_RESEND_API_KEY', 'Domain-scoped Resend sending key')]:
    if key not in existing:
        value = getpass.getpass(prompt+' (hidden): ').strip()
        if len(value) < 24 or (key.endswith('API_KEY') and not value.startswith('re_')):
            sys.exit('Invalid input. No changes made.')
        missing[key] = value
if 'ROUTE_B_EMAIL_HMAC_KEY' not in existing:
    missing['ROUTE_B_EMAIL_HMAC_KEY'] = secrets.token_hex(32)
if missing:
    result = subprocess.run(cli+['bulk']+args, input=json.dumps(missing), capture_output=True,
                            text=True, env=env)
    stored = names()
    if result.returncode or any(k not in stored for k in missing):
        sys.exit('Check Production secret names in Cloudflare before retrying.')
print('Production secret names present. No live payment was attempted.')
