# Telegram → WhatsApp Bridge

Forward posts from Telegram channels to WhatsApp (group or channel). Supports text, photos, videos, documents, and
audio. Automatically skips reposts/forwards from other channels.

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment**

   ```bash
   cp .env.example .env
   ```

3. **Get Telegram Bot Token**
   - Message [@BotFather](https://t.me/BotFather) → `/newbot`
   - Add bot as admin to your Telegram channel
   - Copy token to `.env`

4. **Run the bridge**

   ```bash
   npm start
   ```

5. **Connect WhatsApp**
   - Scan QR code with WhatsApp
   - Copy desired chat ID from console to `.env`
   - Restart

## Development

Plain JavaScript (ESM, Node 18+), no build step.

```bash
npm test          # run unit tests (node:test)
npm run lint      # eslint
npm run format    # prettier --write
```

Source layout:

- `src/config.js` — environment config, validated with zod
- `src/logger.js` — file + console logger
- `src/filter.js` — rules for messages that must not be forwarded
- `src/telegram/` — bot wiring, post processing, formatting, media helpers
- `src/whatsapp/` — client lifecycle, channel resolution, message store, sender

## Docker

```bash
# Build and run
docker compose up -d

# View logs
docker compose logs -f

# First run - get QR code
docker compose logs -f bridge
```

Session and logs persist in `./data/` directory.

## Deploy

Runs on any Ubuntu server with Docker, x86 or ARM. `scripts/cloud-init.yaml`
installs Docker and adds swap; Terraform passes it to the server, or paste it as
the cloud-init script when creating a server by hand.

### Create the server

`infra/` holds Terraform for one Always Free server on Oracle Cloud: the 1 GB AMD
micro shape by default, or the ARM shape with `-var shape=VM.Standard.A1.Flex`.
It reads the API key setup from `~/.oci/config`.

```bash
terraform -chdir=infra init
terraform -chdir=infra apply
```

The `public_ip` output is the value for `DEPLOY_HOST`.

### Deploy from your machine

```bash
cp scripts/.env.deploy.example scripts/.env.deploy   # fill in DEPLOY_HOST etc.
scripts/deploy.sh                                     # add -y to skip the prompt
```

The script syncs the working tree to the server, rebuilds the image and restarts
the container. The server's `.env` and `data/` are kept, so the WhatsApp session
survives a deploy.

## Environment Variables

| Variable              | Description                                                                 |
| --------------------- | --------------------------------------------------------------------------- |
| `TELEGRAM_BOT_TOKEN`  | Bot token from @BotFather                                                   |
| `TELEGRAM_CHANNEL_ID` | Channel ID to monitor (optional, monitors all if empty)                     |
| `WHATSAPP_CHAT_ID`    | Target WhatsApp chat (`123@g.us` for groups, `123@newsletter` for channels) |
| `LOG_DIR`             | Log directory (default: `./logs`)                                           |
| `DATA_DIR`            | Data directory for WhatsApp session (default: `.`)                          |
| `DEBUG`               | Enable debug logging (set to `1`)                                           |

## Notes

- For WhatsApp Channels, your account must be an admin
- Session persists in `.wwebjs_auth/` folder
- Large files may fail due to Telegram API limits (20MB for bots)
