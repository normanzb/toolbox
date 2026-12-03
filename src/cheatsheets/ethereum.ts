import type { Cheatsheet } from './types'

const EC_PYTHON = `p = 2**256 - 2**32 - 977
n = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141
G = (0x79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798,
     0x483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8)

def add(P, Q):
    if P is None: return Q
    if Q is None: return P
    (x1, y1), (x2, y2) = P, Q
    if x1 == x2 and (y1 + y2) % p == 0: return None  # P + (-P) = infinity
    if P == Q: lam = 3 * x1 * x1 * pow(2 * y1, -1, p) % p  # tangent (a = 0)
    else:      lam = (y2 - y1) * pow(x2 - x1, -1, p) % p   # chord
    x3 = (lam * lam - x1 - x2) % p
    return (x3, (lam * (x1 - x3) - y1) % p)

def mul(k, P=G):  # double-and-add
    R = None
    while k:
        if k & 1: R = add(R, P)
        P, k = add(P, P), k >> 1
    return R

x, y = mul(2)  # public key of private key 2
print(hex(x)[2:].zfill(64) + hex(y)[2:].zfill(64))`

/** Ethereum fundamentals: keys, curve math, signatures, nonces and transaction types. */
export const ETHEREUM: Cheatsheet = {
  id: 'ethereum',
  title: 'Ethereum',
  description:
    'How keys, addresses and signatures are derived, how nonces order transactions, and what each transaction type carries. Examples were checked with cast 1.8.',
  groups: [
    {
      title: 'Transaction types',
      description:
        'Typed transactions (EIP-2718) are TransactionType || rlp(payload); a legacy transaction is a bare RLP list, whose first byte is ≥ 0xc0, so the two never clash. The signing hash is keccak256(type || rlp(fields without the signature)).',
      commands: [],
      table: {
        columns: ['Type', 'Name / EIP', 'Fork', 'Fee fields', 'Adds', 'Signature'],
        text: true,
        rows: [
          ['none', 'Legacy', 'Frontier', 'gasPrice', 'nonce, gasLimit, to, value, data', 'v = 27/28'],
          ['none', 'Legacy + EIP-155', 'Spurious Dragon', 'gasPrice', 'chainId folded into v (replay protection)', 'v = chainId·2 + 35 + yParity'],
          ['0x01', 'Access list, EIP-2930', 'Berlin', 'gasPrice', 'chainId, accessList', 'yParity, r, s'],
          ['0x02', 'Dynamic fee, EIP-1559', 'London', 'maxFeePerGas, maxPriorityFeePerGas', 'chainId, accessList', 'yParity, r, s'],
          ['0x03', 'Blob, EIP-4844', 'Cancun', '1559 fields + maxFeePerBlobGas', 'blobVersionedHashes; blobs ride in a sidecar, not in the block; to is required', 'yParity, r, s'],
          ['0x04', 'Set code, EIP-7702', 'Prague', '1559 fields', 'authorizationList: EOA delegates its code to a contract; to is required', 'yParity, r, s'],
        ],
      },
      wide: true,
    },
    {
      title: 'Keys and addresses',
      description: 'Curve: secp256k1. Hash: Keccak-256 (the pre-NIST variant, not SHA3-256).',
      commands: [
        {
          title: 'Private key',
          cmd: 'd = random integer, 1 ≤ d < n\nn = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141',
          note: '32 bytes. n is the order of G; 0 and values ≥ n are invalid.',
        },
        {
          title: 'Public key',
          cmd: 'Q = d · G   (64 bytes: X || Y, 0x04 prefix dropped)\ncast wallet public-key --raw-private-key <key>',
          note: 'Scalar multiplication on the curve; one-way because reversing it is the discrete log problem. For d = 1, Q = G.',
        },
        {
          title: 'Address',
          cmd: 'address = keccak256(X || Y)[12:]   # last 20 bytes\ncast wallet address --private-key <key>',
          note: 'Key 0x…01 → 0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf.',
        },
        {
          title: 'EIP-55 checksum casing',
          cmd: 'h = keccak256(lowercase hex address, ASCII, no 0x)\nuppercase char i if nibble i of h ≥ 8\ncast to-check-sum-address <address>',
          note: 'An all-lowercase or all-uppercase address skips the check.',
        },
        {
          title: 'Contract address: CREATE',
          cmd: 'keccak256(rlp([sender, nonce]))[12:]\ncast compute-address <deployer> --nonce <n>',
          note: 'A contract\'s own nonce starts at 1 (EIP-161) and counts the contracts it creates.',
        },
        {
          title: 'Contract address: CREATE2',
          cmd: 'keccak256(0xff || sender || salt || keccak256(initCode))[12:]\ncast create2 --deployer <addr> --salt <hex> --init-code-hash <hash>',
          note: 'Independent of nonce, so the address is known before deploying.',
        },
      ],
    },
    {
      title: 'secp256k1 curve math',
      description: 'y² = x³ + 7 over the prime field p (a = 0, b = 7, cofactor 1). Points form a group with a point at infinity as identity.',
      commands: [
        {
          title: 'Parameters',
          cmd: 'p  = 2^256 − 2^32 − 977\nGx = 0x79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798\nGy = 0x483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8',
        },
        {
          title: 'Point addition (P ≠ Q)',
          cmd: 'λ  = (y2 − y1) / (x2 − x1)  mod p\nx3 = λ² − x1 − x2           mod p\ny3 = λ(x1 − x3) − y1        mod p',
          note: 'Draw the line through P and Q, take its third crossing with the curve, reflect over the x-axis. Division = multiply by the inverse, a^(p−2) mod p.',
        },
        {
          title: 'Point doubling (P = Q)',
          cmd: 'λ  = 3x1² / (2y1)  mod p\nx3 = λ² − 2x1     mod p\ny3 = λ(x1 − x3) − y1  mod p',
          note: 'Same as addition with the tangent line.',
        },
        {
          title: 'Scalar multiplication in Python',
          cmd: EC_PYTHON,
          note: 'Double-and-add over the bits of k: ~256 doublings, not d additions. Prints the same key as cast wallet public-key for 0x…02. Not constant time; never use it for real keys.',
        },
      ],
    },
    {
      title: 'Signatures (ECDSA)',
      commands: [
        {
          title: 'Sign hash z with key d',
          cmd: 'k = per-signature nonce (RFC 6979: derived from d and z)\nR = k · G\nr = R.x mod n\ns = k⁻¹ (z + r·d) mod n\nif s > n/2: s = n − s   # low-s, EIP-2\nyParity = R.y parity (flipped with s)',
          note: 'Reusing k for two messages leaks d. The low-s rule kills signature malleability.',
        },
        {
          title: 'Verify / recover',
          cmd: 'u1 = z·s⁻¹ mod n,  u2 = r·s⁻¹ mod n\nvalid if (u1·G + u2·Q).x mod n == r\necrecover(z, v, r, s) → address',
          note: 'Ethereum ships no public key in the tx; nodes recover it from r, s and yParity.',
        },
        {
          title: 'v encodings',
          cmd: 'typed tx (0x01–0x04): yParity = 0 | 1\nlegacy pre-EIP-155:   v = 27 + yParity\nlegacy EIP-155:       v = chainId·2 + 35 + yParity\npersonal_sign / EIP-712: v = 27 + yParity',
        },
        {
          title: 'What gets hashed',
          cmd: 'personal_sign: keccak256("\\x19Ethereum Signed Message:\\n" + len(msg) + msg)\nEIP-712:       keccak256(0x19 0x01 || domainSeparator || hashStruct(message))\n7702 auth:     keccak256(0x05 || rlp([chainId, address, nonce]))',
          note: 'The prefixes keep a signed message from ever being a valid transaction.',
        },
      ],
    },
    {
      title: 'Nonce',
      description: 'An EOA\'s nonce counts the transactions it has sent. Each transaction must use exactly the next one, so nonces order and deduplicate an account\'s transactions.',
      commands: [
        {
          title: 'Next nonce',
          cmd: 'cast nonce <address>\ncast nonce <address> --block pending',
          note: 'The first counts mined txs only; pending adds your txs in this node\'s mempool.',
        },
        {
          title: 'Rules',
          cmd: 'nonce < account nonce  → rejected "nonce too low"\nnonce = account nonce  → executable\nnonce > account nonce  → queued until the gap is filled',
          note: 'One stuck low-fee tx blocks every later nonce behind it. A reverted tx still mines and still uses its nonce.',
        },
        {
          title: 'Send with an explicit nonce',
          cmd: 'cast send <to> --value 0.1ether --nonce <n> --rpc-url $RPC --private-key $PK',
        },
      ],
    },
    {
      title: 'Replace or cancel a pending tx',
      description:
        'Send a new tx with the same nonce and higher fees; the mempool keeps one tx per sender and nonce. Geth requires every fee field +10% (blob txs: +100%), otherwise "replacement transaction underpriced".',
      commands: [
        {
          title: 'Speed up (EIP-1559)',
          cmd: 'cast send <to> <sig> <args> --nonce <n> \\\n  --gas-price <old maxFee × 1.1+> --priority-gas-price <old tip × 1.1+> \\\n  --rpc-url $RPC --private-key $PK',
          note: 'Bump both maxFeePerGas and maxPriorityFeePerGas.',
        },
        {
          title: 'Cancel',
          cmd: 'cast send <your own address> --value 0 --nonce <n> \\\n  --gas-price <bumped> --priority-gas-price <bumped> \\\n  --rpc-url $RPC --private-key $PK',
          note: 'A 0-value self-transfer that takes the nonce. Whichever tx mines first wins; once one mines, the other is invalid.',
        },
        {
          title: 'Legacy replacement',
          cmd: 'cast send … --legacy --nonce <n> --gas-price <old gasPrice × 1.1+>',
        },
      ],
    },
    {
      title: 'EIP-1559 fees',
      commands: [
        {
          title: 'Price paid per gas',
          cmd: 'tip       = min(maxPriorityFeePerGas, maxFeePerGas − baseFee)\npaid      = baseFee + tip\nrefund    = maxFeePerGas − paid   (never charged)\nincluded only if maxFeePerGas ≥ baseFee',
          note: 'baseFee is burned; the tip goes to the block proposer.',
        },
        {
          title: 'Base fee update',
          cmd: 'target = gasLimit / 2\nnext baseFee moves up to ±12.5% per block, in proportion to (gasUsed − target) / target',
        },
        {
          title: 'Intrinsic gas',
          cmd: '21000 base\n+ 4 per zero calldata byte, 16 per non-zero byte\n+ 32000 for contract creation\n+ 2400 per access-list address, 1900 per storage key',
          note: 'Prague (EIP-7623) adds a higher calldata floor for data-heavy txs.',
        },
      ],
    },
    {
      title: 'Inspect transactions',
      commands: [
        {
          title: 'Decode a raw signed tx',
          cmd: 'cast decode-transaction 0x02f8…',
          note: 'Shows the type, fields and recovered signer.',
        },
        {
          title: 'Build and sign without sending',
          cmd: 'cast mktx <to> <sig> <args> --rpc-url $RPC --private-key $PK',
        },
        {
          title: 'Typed tx flags',
          cmd: '--legacy                 # type 0\n--access-list            # type 0x01 / 0x02 with an access list\n--blob --path <file>     # type 0x03\n--auth <address|signed>  # type 0x04',
          note: 'cast wallet sign-auth <address> signs a 7702 authorization separately.',
        },
        {
          title: 'Look up a mined tx',
          cmd: 'cast tx <hash> --rpc-url $RPC\ncast receipt <hash> --rpc-url $RPC',
        },
      ],
    },
  ],
}
