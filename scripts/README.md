# Repository scripts

This directory contains developer utilities for local development and test data preparation.

## Demo data seeder

`seed_demo_data.py` creates deterministic, linked synthetic records across the supported application data stores. It is intended for local development only.

### Setup

From the repository root:

```bash
python -m venv .venv
. .venv/bin/activate
pip install -r scripts/requirements.txt
```

Configure the database connection environment variables to match the local `.env` and running Compose services. Provide a precomputed BCrypt hash through `DEMO_PASSWORD_BCRYPT_HASH`; the script does not accept or persist a plaintext demo password.

```bash
DEMO_PASSWORD_BCRYPT_HASH='<precomputed-bcrypt-hash>' python scripts/seed_demo_data.py
```

PowerShell:

```powershell
$env:DEMO_PASSWORD_BCRYPT_HASH = "<precomputed-bcrypt-hash>"
python scripts/seed_demo_data.py
```

The seeder uses a `demo-` prefix and is designed to be idempotent. It creates linked synthetic records for supported entity families (60 records per supported family according to the architecture guide). Do not point it at production databases.

## Safety and maintenance

- Use only disposable/local development databases.
- Never commit database credentials or real user data.
- Keep generated records synthetic and preserve cross-service references.
- Update this guide and [architecture.md](../docs/architecture.md) if the seeder's data coverage or environment contract changes.
