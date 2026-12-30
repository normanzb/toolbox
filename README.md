# Ethereum Toolbox

A client-side Ethereum developer toolbox built with React + Vite + [viem](https://viem.sh), deployable to GitHub Pages.

## Tools

- **Private key / public key / address** — generate a random private key, or paste one to derive its uncompressed public key and address. Shows the address as a QR code, also for an address pasted without a key
- **Sign** — sign an EIP-191 personal message or a raw 32-byte hash with the key from the private key card
- **Keccak-256** — hash text or hex bytes; shows the 4-byte selector, e.g. `keccak256("MintPaused()")[0:4] = 0xd7d248ba`
- **EIP-1967 proxy resolver** — read a proxy's implementation, beacon, and admin slots via any CORS-enabled JSON-RPC endpoint
- **Contract caller** — read or write any contract function: paste an address + ABI and fill typed argument fields, or pick a preset (grant/revoke/check the `APPROVED_SWAPPER` role on an `AgoraStableSwapPair`). Writes are signed by an injected wallet or a pasted private key
- **RPC node info** — probe an unknown node: chain ID, network ID, client version, head, sync state, genesis hash, fees, peers

### 2FA Toolbox (`/2fa/`)

- **Authenticator code** — paste a base32 authenticator key to get the live 6-digit TOTP code
- **Authenticator URI decoder** — paste a 2FA setup URI (`otpauth://totp/…`) or a Google Authenticator export (`otpauth-migration://offline?data=…`) to get each account's base32 authenticator key
- **QR code reader** — upload or paste (Cmd/Ctrl+V) a QR code image, or scan one with the camera; decodes it locally and fills the URI decoder

### Cheatsheets (`/cheatsheet/`)

Filterable, copyable snippets, one tab per topic:

- **Ethereum** — secp256k1 math, how keys, addresses and signatures are derived, nonces, replacing or cancelling a pending tx, transaction types and EIP-1559 fees
- **EVM vs Solana vs Sui** — the matching concept on each chain (blocks, finality, accounts, contracts, transactions, fees, tokens, CLI)
- **Foundry** — cast / anvil / forge: probing nodes, simulating transfers, forking mainnet with a custom chain ID, impersonation and other anvil state tricks
- **vmalert tests** — vmalert-tool unit test layout, `input_series` value notation, alert and query assertions
- **Grafana queries** — MetricsQL and LogsQL panel queries, Grafana variables, logs-as-table setup
- **Postgres locks** — table and row lock modes from weakest to strongest, conflict matrices, lock debugging queries

All cryptography runs locally in the browser. Still, don't paste private keys that hold real funds — the contract caller's write path can use an admin key, so prefer the injected wallet.

## Development

```bash
pnpm install
pnpm dev       # dev server
pnpm build     # type-check + production build to dist/
pnpm preview   # preview the production build
```

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds the app and deploys it to GitHub Pages. In the repo settings, set **Pages → Source** to **GitHub Actions**.
