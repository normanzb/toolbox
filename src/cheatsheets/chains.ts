import type { Cheatsheet, CommandGroup } from './types'

const COLUMNS = ['Concept', 'EVM (Ethereum)', 'Solana', 'Sui']

/** A full-width comparison table with one row per concept. */
const compare = (title: string, rows: string[][], description?: string): CommandGroup => ({
  title,
  description,
  commands: [],
  table: { columns: COLUMNS, rows, text: true, widths: ['14%', '28%', '29%', '29%'] },
  wide: true,
})

/** EVM vs Solana vs Sui: the matching concept on each chain and where they differ. */
export const CHAINS: Cheatsheet = {
  id: 'chains',
  title: 'EVM vs Solana vs Sui',
  description:
    'The matching concept on each chain, side by side. Numbers are protocol defaults as of late 2026 and can change with upgrades.',
  groups: [
    compare('Time and finality', [
      ['Unit of ordering', 'Block, one per 12 s slot', 'Block, one per ~400 ms slot; a leader can skip its slot', 'Checkpoint: certified batch of executed txs, sub-second'],
      ['Height', 'Block number', 'Slot number (counts skipped slots); block height (only produced blocks)', 'Checkpoint sequence number'],
      ['Epoch', '32 slots (6.4 min)', '432,000 slots (~2 days)', '~24 h; validator set and gas price change per epoch'],
      ['Consensus', 'PoS: LMD-GHOST fork choice + Casper FFG finality', 'PoS: Tower BFT, with Proof of History as a clock', 'PoS: Mysticeti (DAG-based BFT). Txs touching only owned objects can skip consensus ordering'],
      ['Commitment levels', 'latest → safe → finalized', 'processed → confirmed → finalized', 'Final once executed and certified; no reorgs'],
      ['Time to finality', '~2 epochs (~13 min)', 'confirmed: ~1 s; finalized: 32 slots (~13 s)', 'Sub-second'],
    ]),
    compare('State and accounts', [
      ['State model', 'Accounts: balance, nonce, code, storage', 'Accounts: lamports, data bytes, owner program, executable flag', 'Objects: ID, version, owner, Move-typed contents'],
      ['Who owns state', 'Each contract owns its own storage', 'The owner program is the only one allowed to change an account\'s data', 'Owner is an address, another object, shared (anyone, sequenced by consensus) or immutable'],
      ['Contract storage', '2^256 × 32-byte slots per contract', 'Separate data accounts owned by the program, often at PDAs', 'Objects and dynamic fields attached to objects'],
      ['Address', '20 bytes: keccak256(secp256k1 pubkey)[12:], hex', '32 bytes: the Ed25519 public key itself, base58', '32 bytes: blake2b256(scheme flag || pubkey), hex'],
      ['Key schemes', 'secp256k1 only (smart accounts aside)', 'Ed25519', 'Ed25519, secp256k1, secp256r1, multisig, zkLogin, passkey'],
      ['Derived addresses', 'CREATE: rlp(sender, nonce). CREATE2: sender + salt + init code hash', 'PDA: sha256(seeds, bump, program ID, "ProgramDerivedAddress"), forced off the curve so no key can sign; the program signs via invoke_signed', 'Object ID: hash of tx digest + creation counter. Dynamic field ID: hash of parent ID + key'],
      ['Cost of storing state', 'Gas: 20,000 for a new storage slot, partial refund on clearing', 'Rent-exempt deposit: (128 + data bytes) × 6,960 lamports, returned when the account is closed', 'Storage fee paid on write; 99% rebated when the object is deleted'],
    ]),
    compare('Smart contracts', [
      ['Name', 'Contract', 'Program', 'Package of Move modules'],
      ['VM', 'EVM: stack machine, 256-bit words', 'SVM: sBPF register machine (eBPF derived)', 'MoveVM'],
      ['Languages', 'Solidity, Vyper', 'Rust (Anchor framework), C', 'Sui Move'],
      ['Code and state', 'Together at one address', 'Separate: program is stateless, state lives in accounts passed in', 'Separate: modules define types, values live in objects'],
      ['Upgrades', 'Code is immutable; upgrade through a proxy (EIP-1967, UUPS)', 'Upgradeable in place by the upgrade authority until it is set to none', 'Publish a new package version with the UpgradeCap; old versions stay callable'],
      ['Calling other code', 'CALL / DELEGATECALL / STATICCALL; reentrancy possible', 'CPI (invoke / invoke_signed), depth ≤ 4; only direct self-recursion allowed', 'Static Move calls; no dynamic dispatch, no reentrancy'],
      ['Events', 'Logs with up to 4 topics, in the receipt', 'Program log lines in tx metadata (Anchor events as base64 "Program data:")', 'Move events (event::emit), queryable by type'],
      ['Serialization', 'RLP for txs, ABI encoding for calls', 'Compact binary tx format; Borsh common in program data', 'BCS everywhere'],
    ]),
    compare('Transactions', [
      ['Shape', 'One call: to, value, data', 'List of instructions, each: program ID, accounts (signer / writable flags), data', 'Programmable Transaction Block: up to 1,024 commands (MoveCall, SplitCoins, MergeCoins, TransferObjects, Publish…), outputs feed later commands'],
      ['Batching', 'Needs a multicall contract or EIP-7702', 'Native: all instructions run atomically', 'Native: whole PTB is atomic'],
      ['Declaring state up front', 'Optional access list (type 0x01+)', 'Required: every account read or written is listed', 'Required: every object input with its version'],
      ['Replay protection / ordering', 'Per-account sequential nonce', 'Recent blockhash, valid ~150 blocks (~1 min); durable nonce account for offline signing', 'Owned object versions in the inputs act as nonces; optional epoch expiry'],
      ['Parallel execution', 'Sequential', 'Parallel when write sets don\'t overlap (Sealevel)', 'Owned-object txs never conflict; shared objects are ordered by consensus'],
      ['Signers', 'One sender', 'Any number; the first signer pays fees', 'Sender plus optional sponsor (gas owner)'],
      ['Size limit', 'No protocol cap; geth mempool caps at 128 KB', '1,232 bytes; v0 txs use address lookup tables to fit more accounts', '128 KB'],
      ['Versions', 'Types 0x00–0x04 (see the Ethereum sheet)', 'legacy and v0', 'TransactionData V1'],
      ['Signature', 'ECDSA (v, r, s) over keccak256 of the tx', 'Ed25519 over the serialized message, 64 bytes each', 'flag || sig || pubkey over blake2b256(intent || BCS tx)'],
      ['ID', 'Tx hash (keccak256 of the signed tx)', 'First signature, base58', 'Tx digest, base58'],
    ]),
    compare('Fees and limits', [
      ['Native token, smallest unit', 'ETH = 10^18 wei (gwei = 10^9 wei)', 'SOL = 10^9 lamports', 'SUI = 10^9 MIST'],
      ['Execution meter', 'Gas', 'Compute units: 200,000 per instruction by default, 1,400,000 per tx max', 'Computation units, capped by the gas budget'],
      ['Fee formula', 'gasUsed × (baseFee + tip)', '5,000 lamports per signature + CU limit × CU price (micro-lamports)', 'computation × reference gas price + storage fee − storage rebate'],
      ['Burned', 'baseFee', '50% of the base fee; priority fee goes to the leader', 'Computation fees go to the validator stake pool, not burned'],
      ['Priority', 'maxPriorityFeePerGas', 'Compute unit price (ComputeBudget instruction)', 'Gas price above the reference price'],
    ]),
    compare('Tokens', [
      ['Fungible token', 'ERC-20 contract keeps a balance mapping', 'SPL Token / Token-2022: one mint account + one token account per holder', 'Coin<T> objects; a balance can be spread over many coins (merge / split)'],
      ['Holder\'s token balance lives in', 'The token contract\'s storage', 'Associated token account (ATA) derived from owner + mint', 'Coin objects owned by the holder'],
      ['Mint authority', 'Contract roles (e.g. MINTER_ROLE)', 'Mint authority on the mint account', 'TreasuryCap<T> object'],
      ['Spending on someone\'s behalf', 'approve / transferFrom, EIP-2612 permit', 'One delegate per token account with an amount', 'No approvals: pass the coin object into the call within a PTB'],
      ['NFT', 'ERC-721 / ERC-1155', 'Metaplex Token Metadata or Core', 'Any object with key + store; Display standard for metadata'],
      ['Account abstraction', 'ERC-4337, EIP-7702', 'Multiple signers; PDAs owned by programs', 'Native multisig, zkLogin, sponsored txs'],
    ]),
    compare(
      'CLI equivalents',
      [
        ['Balance', 'cast balance <addr>', 'solana balance <addr>', 'sui client balance <addr>'],
        ['Head', 'cast block-number', 'solana slot', 'sui_getLatestCheckpointSequenceNumber (RPC)'],
        ['Look up a tx', 'cast tx <hash>', 'solana confirm -v <signature>', 'sui client tx-block <digest>'],
        ['Read an account / object', 'cast storage <addr> <slot>', 'solana account <addr>', 'sui client object <id>'],
        ['Send native token', 'cast send <to> --value 1ether', 'solana transfer <to> 1', 'sui client pay-sui --input-coins <coin> --recipients <to> --amounts <mist>'],
        ['Local node', 'anvil', 'solana-test-validator', 'sui start'],
      ],
      'The Solana and Sui commands were not run while writing this sheet.',
    ),
  ],
}
