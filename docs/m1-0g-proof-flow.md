# M1 0G Proof Flow

## What M1 proves

M1 proves that AgentProof Health Guardian can produce verifiable evidence for an Agent task:

- the permission policy hash,
- the authorized raw health snapshot hash,
- the public redacted summary hash,
- the structured Agent action log hash,
- the proof metadata reference for 0G Storage / 0G Chain.

M1a is the mock proof flow and is complete. M1b adds real 0G Storage upload. M1c adds real 0G Chain proof registry writing. Mock mode does not prove a real on-chain transaction; it is a local simulation for development.

## Data flow

```text
raw health snapshot
-> permission check
-> public summary
-> action log
-> hashes
-> proof metadata
-> 0G Storage
-> 0G Chain
-> local verification
```

The proof metadata does not store raw health data. It stores hashes, local/mock or real storage root, mock/real chain transaction reference, proofId, issuer, timestamp, and verification status.

## Mock mode

Mock mode is enabled with:

```env
ZERO_G_MODE=mock
```

In mock mode:

- no real 0G Storage call is made,
- no real 0G Chain transaction is sent,
- `storageRoot` is generated deterministically from the proof bundle,
- `chainProofTxHash` is generated deterministically from the proof payload,
- the local demo remains runnable without credentials or network access.

Mock mode is not the same as real on-chain proof.

## Real mode

Real mode is enabled with:

```env
ZERO_G_MODE=real
```

Real mode requires `.env` configuration:

```env
ZERO_G_MODE=real
ZERO_G_EVM_RPC_URL=https://evmrpc-testnet.0g.ai
ZERO_G_CHAIN_ID=16602
ZERO_G_PRIVATE_KEY=
ZERO_G_WALLET_ADDRESS=
ZERO_G_STORAGE_INDEXER_RPC=https://indexer-storage-testnet-turbo.0g.ai
ZERO_G_PROOF_REGISTRY_ADDRESS=
```

The code validates these settings and fails clearly if they are missing. Private keys must stay in local `.env` only. They must never be committed or printed.

Real mode flow:

1. Create local `.env`.
2. Fill `ZERO_G_PRIVATE_KEY`, `ZERO_G_EVM_RPC_URL`, `ZERO_G_STORAGE_INDEXER_RPC`.
3. Run `npm run compile:contracts`.
4. Run `npm run deploy:proof-registry`.
5. Put the deployed address into `ZERO_G_PROOF_REGISTRY_ADDRESS`.
6. Run `npm run demo:m1`.
7. Run `npm run verify:m1`.

## Compute provider

0G Compute is not required for M1. Health summary generation goes through a provider interface:

- `mock`: default deterministic local provider.
- `local`: same local behavior, named local.
- `openai`: stub; requires `OPENAI_API_KEY` if selected, but does not call the API in M1.
- `anthropic`: stub; requires `ANTHROPIC_API_KEY` if selected, but does not call the API in M1.
- `zeroG`: stub; 0G Compute is not implemented in M1.

Use:

```env
COMPUTE_PROVIDER=mock
```

## How to run

```bash
npm run demo:m1
npm run verify:m1
npm run compile:contracts
```

For the full M0 + M1 check:

```bash
npm run typecheck
npm run demo:local
npm run demo:unauthorized
npm run demo:m1
npm run verify:m1
```

## Expected output

`npm run demo:m1` prints:

```text
M1 AgentProof Health Guardian Demo
Mode: mock
Raw Health Snapshot Hash: 0x...
Permission Policy Hash: 0x...
Public Summary Hash: 0x...
Agent Action Log Hash: 0x...
0G Storage Root: mock-0g-storage-root-0x...
0G Chain Proof Tx: mock-0g-chain-tx-0x...
Proof Metadata: reports/m1-proof-metadata.json
Status: M1 demo completed
```

`npm run verify:m1` should print `M1 Verification Passed` when local artifacts match.

## Current limitations

- Mock mode is local simulation only.
- Real 0G Storage and Chain require funded testnet credentials and deployed registry address.
- OpenAI, Anthropic, and 0G Compute providers are stubs in M1.
- The health summary is a demo output and is not medical advice or diagnosis.
- Raw health data is not uploaded or stored on-chain by M1; only hashes and proof references are written to proof metadata.
