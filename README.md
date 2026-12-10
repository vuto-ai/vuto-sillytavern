# Vuto 2 Provider Extension for SillyTavern

Official SillyTavern provider extension for **Vuto 2** (`vuto-2`) by Vuto, Inc.

Adds **Vuto** as a named Chat Completion provider in SillyTavern (`1.20.0+` or `staging`), preconfigured with the Vuto OpenAI-compatible API endpoint, `524,288` context window, prompt caching (`$0.03/1M` cached input), and a built-in `reasoning_effort` selector (`none`, `low`, `medium`, `high`, `max`).

## One-Click Install in SillyTavern

1. Open SillyTavern and go to **Extensions -> Install Extension**.
2. Paste this repository URL:
   ```text
   https://github.com/vuto-ai/vuto-sillytavern
   ```
3. Open **API Connections -> Chat Completion -> Chat Completion Source** and choose **Vuto** under **Custom Providers**.
4. Create an API key at [vuto.ai/console/keys](https://vuto.ai/console/keys), paste it into the key field, and click **Connect**.

## Manual Setup (Older SillyTavern Versions)

If you are on SillyTavern `< 1.20.0`, select **Custom (OpenAI-compatible)** manually:

- **Custom Endpoint (Base URL):** `https://vuto.ai/v2`
- **Model ID:** `vuto-2`
- **API Key:** your Vuto API key from https://vuto.ai/console/keys

## Model Specs & Pricing

- **Model:** `vuto-2` (`524,288` context, `16,384` max output)
- **Pricing:** `$1.00 / 1M` input, `$0.03 / 1M` cached input, `$4.00 / 1M` output
- **Billing:** Card, USDC (`x402`, Base/Solana/Ethereum/Arbitrum), Monero (`XMR`), BTC, ETH, SOL. No 5-hour rate caps.
- **Docs & Other Coding Agents:** https://vuto.ai/developers and https://github.com/vuto-ai/vuto

## License

MIT
