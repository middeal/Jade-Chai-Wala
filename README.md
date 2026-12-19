# Jade Chai Wala

A starter Discord slash-command ordering bot.

## Important before running
- This starter currently has placeholder prices (`0`) in `src/menu.js`. Set each item's `price` in Pakistani rupees before ordering can work.
- Orders are stored in memory. Restarting the bot clears order history.
- Preparation times and progress steps are sample values.
- Voice-channel kitchen controls and sound effects are not included in this chat-first starter yet.
- Use Node.js 20 or newer.

## Commands
- `/menu`
- `/order`
- `/receipt`
- `/status`
- `/orders` (server managers or configured staff role)

## Environment variables
Copy `.env.example` to `.env` and fill in your bot token, application ID, and test server ID. Never publish `.env` or share your bot token.

## Run
`npm install`
`npm start`
