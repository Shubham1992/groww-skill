# groww-skill

An [OpenClaw](https://openclaw.ai) skill for interacting with your **Groww trading account** via the [Groww Trade API](https://groww.in/trade-api).

Lets you ask Claude things like:
- "What are my current holdings?"
- "Show my P&L for today"
- "Place a limit buy of 10 INFY at ₹1450"
- "What's the live price of RELIANCE?"
- "Cancel order GMK39038RDT490CCVRO"

---

## Requirements

- [OpenClaw](https://openclaw.ai) (Claude Code with skill support)
- A [Groww Trade API](https://groww.in/trade-api) subscription (₹499/month)
- `curl` and `jq` installed on your system

---

## Installation

Copy the skill into your OpenClaw skills directory:

```bash
git clone https://github.com/Shubham1992/groww-skill.git ~/.openclaw/workspace/skills/groww
```

OpenClaw will automatically detect and load it on next launch.

---

## Setup

### 1. Get your API credentials

Subscribe at [groww.in/trade-api](https://groww.in/trade-api) and obtain your:
- **API Key** (JWT)
- **API Secret**
- **TOTP Seed** (optional — enables TOTP-based login)

### 2. Create the credentials file

```bash
mkdir -p ~/.groww && chmod 700 ~/.groww
touch ~/.groww/credentials && chmod 600 ~/.groww/credentials
```

Edit `~/.groww/credentials`:

```
API_KEY=<your JWT api key>
SECRET='<your secret>'   # single-quote if it contains $, @, # etc.
TOTP_SEED=               # optional
ACCESS_TOKEN=            # auto-populated after first login
TOKEN_FETCHED_AT=        # auto-populated after first login
```

> **Security:** Always single-quote the `SECRET` value. Never commit this file to git.

---

## What It Can Do

| Category | Actions |
|----------|---------|
| Portfolio | Holdings (DEMAT), all positions, position by symbol |
| Orders | List, status, detail, trades, place, modify, cancel |
| Market Data | Live quote, LTP (batch up to 50), OHLC (batch), historical candles |
| Auth | Auto-login via API key+secret checksum or TOTP, token caching |

See [`references/endpoints.md`](references/endpoints.md) for the full endpoint reference.
See [`references/auth.md`](references/auth.md) for detailed authentication flows.

---

## How Authentication Works

The skill uses `~/.groww/credentials` to authenticate:

1. **On first use** — logs in via API key + secret checksum (or TOTP) and caches the token
2. **Subsequent calls** — reuses the cached token until 6 AM IST daily
3. **On 401** — automatically re-authenticates and retries

The access token is stored **only** in `~/.groww/credentials` (mode 600) and never logged or transmitted elsewhere.

---

## Safety Rules

- Orders are **never placed without explicit user confirmation** of all parameters
- Current market price is always shown before any trade
- Credentials are never stored outside `~/.groww/credentials`

---

## License

MIT
