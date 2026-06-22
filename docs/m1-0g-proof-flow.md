# M1 0G Proof Flow

## What M1 proves

M1 proves that AgentProof Health Guardian can produce verifiable evidence for an Agent task:

- the permission policy hash,
- the authorized raw health snapshot hash,
- the public redacted summary hash,
- the structured Agent action log hash,
- the proof metadata reference for 0G Storage / 0G Chain.
- the registered Agent Profile identity bound to the task proof.

M1a is the local mock proof flow. M1b adds real 0G Storage upload. M1c adds real 0G Chain proof registry writing. M1.5 adds lightweight Agent Identity Proof. The current real demo also uses 0G Compute for redacted summary generation. Mock mode does not prove a real on-chain transaction; it is a local simulation for development.

## What 0G verifies

1. Agent Identity: the Health Guardian Agent has an on-chain Agent Profile.
2. Permission Scope: the permission policy hash is recorded.
3. AI Generation Record: the public summary hash and compute metadata are recorded.
4. Action Log: the structured Agent action log hash is recorded.
5. Task Proof: the task proof is bound to the registered `agentProfileId`.

## Data flow

```text
authorized demo health snapshot
-> permission check
-> agent profile registration
-> 0G Compute redacted summary
-> action log
-> hashes
-> proof metadata
-> 0G Storage
-> 0G Chain
-> local verification
```

The proof metadata does not store raw health data. It stores hashes, Agent identity proof, storage root, chain transaction reference, proofId, issuer, timestamp, and verification status.

## Agent Identity Proof

M1.5 registers a lightweight Agent Profile on-chain before writing task proofs. The profile contains:

- `agentId`
- `name`
- `version`
- `capabilitiesHash`
- `metadataHash`
- `owner`
- `registeredAt`
- `active`

Each task proof includes `agentProfileId`. `verify:m1` reads both the on-chain Agent Profile and on-chain Task Proof, then checks that the task proof is bound to the registered Agent.

This is not a full Agentic ID / ERC-7857 implementation. It is a minimal identity verification loop that can later evolve into 0G Agentic ID or a fuller Agent Reputation Layer.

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
COMPUTE_PROVIDER=zeroG
ZERO_G_COMPUTE_API_KEY=
ZERO_G_COMPUTE_BASE_URL=
ZERO_G_COMPUTE_MODEL=
```

The code validates these settings and fails clearly if they are missing. Private keys must stay in local `.env` only. They must never be committed or printed.

Real mode flow:

1. Create local `.env`.
2. Fill `ZERO_G_PRIVATE_KEY`, `ZERO_G_EVM_RPC_URL`, `ZERO_G_STORAGE_INDEXER_RPC`.
3. Run `npm run compile:contracts`.
4. Run `npm run deploy:proof-registry`.
5. Put the deployed address into `ZERO_G_PROOF_REGISTRY_ADDRESS`.
6. Set `COMPUTE_PROVIDER=zeroG` and fill the 0G Compute endpoint variables.
7. Run `npm run demo:m1`.
8. Run `npm run verify:m1`.

## Compute provider

Health summary generation goes through a provider interface. The hackathon demo path uses real 0G Compute:

- `zeroG`, `zerog`, or `0g`: real 0G Compute through an OpenAI-compatible `/chat/completions` endpoint.
- `mock`: default deterministic local provider.
- `local`: same local behavior, named local.
- `openai`: real OpenAI-compatible `/chat/completions` provider.
- `glm`: GLM-compatible provider.
- `anthropic`: stub; requires `ANTHROPIC_API_KEY` if selected, but does not call the API in M1.

Use:

```env
COMPUTE_PROVIDER=zeroG
ZERO_G_COMPUTE_API_KEY=
ZERO_G_COMPUTE_BASE_URL=
ZERO_G_COMPUTE_MODEL=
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
Mode: real
Raw Health Snapshot Hash: 0x...
Permission Policy Hash: 0x...
Public Summary Hash: 0x...
Agent Action Log Hash: 0x...
0G Storage Root: 0x...
0G Chain Proof Tx: 0x...
Proof Metadata: reports/m1-proof-metadata.json
Status: M1 demo completed
```

`npm run verify:m1` should print `M1 Verification Passed` when local artifacts match.

## Current limitations

- Mock mode is local simulation only.
- Real 0G Storage and Chain require funded testnet credentials and deployed registry address.
- Anthropic remains a stub. 0G Compute, OpenAI-compatible, and GLM-compatible providers can make real requests when configured.
- The health summary is a demo output and is not medical advice or diagnosis.
- Raw health data is not uploaded or stored on-chain by M1; only hashes and proof references are written to proof metadata.
