# MCP 2.0 Secure Fragment Transport Concept (BSFT)

## Overview

This project contains an interactive, client-facing simulation of a proposed secure transport concept for **MCP 2.0 (Model Context Protocol)**. The design extends standard MCP Streamable HTTP with:

- directional AES-256-GCM encrypted request and response payloads (`K_c2s` / `K_s2c`),
- session and user identity validation (`session_id`, `user_id`, cookie/token),
- unique encrypted fragments with replay, duplicate, and sequence verification,
- a cross-origin isolated browser vault enclave (`CryptoKey` with `extractable: false`, Strict CSP, Trusted Types, and schema-gated `postMessage`),
- an active-session validator before downstream execution,
- a post-decryption AI security agent that evaluates requests against historical behavior,
- a server-side quarantine & operator approval workflow to resolve AI misleading blocks (false positives) alongside automated block, key-invalidation, and alert containment for true threats.

The redesigned simulation lives in [`mcp-transport-simulation.html`](./mcp-transport-simulation.html). Open it directly in any modern browser — it is fully self-contained with zero external dependencies.

## Files

- `mcp-transport-simulation.html` — interactive architecture and protocol simulation comparing:
  - **Standard MCP 2.0** (Streamable HTTP / JSON-RPC baseline), and
  - **Secure Concept (BSFT)** across five interactive scenarios:
    1. **Clean Request** (full bidirectional lifecycle),
    2. **AI Misleading Block + Approval** (false-positive quarantine with interactive server-side *Approve & Continue* vs *Confirm Block* decisions),
    3. **AI Threat Blocked** (post-decrypt behavioral detection, user/session block, admin alert, vault wipe),
    4. **Replay / Tamper Rejected** (pre-reassembly / pre-decryption rejection at the Transport & Crypto Gate),
    5. **Expired Session** (Active Session Validator denial and vault key teardown).
- `README.md` — architecture overview, security principles, and limitations.
- `mcp-bsft-architecture-brief.pdf` — standalone PDF technical brief documenting the simulation architecture, scenarios, security principles, and limitations.

## Standard MCP 2.0 Flow

In the standard model, an MCP client sends JSON-RPC 2.0 messages over Streamable HTTP:

1. Client sends `initialize`.
2. Client confirms with `notifications/initialized`.
3. Client discovers tools with `tools/list`.
4. Client executes a tool with `tools/call`.
5. Server returns a JSON-RPC result or an SSE (`text/event-stream`) stream.

Security normally depends on transport and deployment controls such as HTTPS/TLS, endpoint authentication, authorization, and server configuration. The JSON-RPC message itself is not encrypted by MCP beyond TLS.

## Proposed Secure Concept (BSFT)

The proposed concept preserves MCP JSON-RPC as the application protocol while wrapping it in an authenticated, encrypted, fragmented transport envelope.

### High-Level Pipeline

```text
MCP Client
  -> TLS 1.3 + session/user authentication + authenticated key exchange
  -> Browser Secure Vault key access (non-extractable CryptoKey)
  -> AES-256-GCM encryption (K_c2s, unique nonce, AAD bound)
  -> unique encrypted fragments (F1..F4)
  -> TLS 1.3 transport
  -> Server Transport & Crypto Gate (replay filter -> GCM tag verify -> decrypt -> bounded reassembly)
  -> Active Session Validator (active state, TTL, session_id + user_id binding)
  -> AI Security Agent (post-decrypt history comparison & risk scoring)
  -> allow to MCP Server Gateway (RBAC enforced) OR block + alert + revoke
  -> AES-256-GCM encrypted response fragments (K_s2c, R1..R3)
  -> Client Fragment Engine & Vault decryption
```

## Key Architecture Components

### 1. Session and User Identity

Each request is associated with:

- `session_id`
- `user_id`
- cookie / session token
- monotonic replay counter or timestamp window
- derived directional session keys (`K_c2s`, `K_s2c`)

The `session_id` identifies the session and must never be treated or transmitted as an encryption key.

### 2. Isolated Browser Secure Vault (XSS Key-Isolation Patch)

The browser isolates session encryption keys inside a dedicated **cross-origin vault enclave** (sandboxed vault origin or extension/native host enclave) rather than exposing key handles to the main application DOM:

- Web Crypto `CryptoKey` objects with `extractable: false`,
- Isolated origin `IndexedDB` for handle persistence,
- Strict `Content-Security-Policy` (`script-src 'self'; object-src 'none'`) and `Trusted Types`,
- Schema-gated `postMessage` bridge (plus optional WebAuthn user-presence step-up for privileged tools),
- `sessionStorage` restart marker to invalidate stale keys after browser restart,
- Automatic cleanup on logout, TTL expiry, or threat revocation.

This patches direct same-origin main-app XSS key access: injected JS on the main application origin cannot read or invoke `CryptoKey` handles inside the isolated vault origin. Residual UI-level spoofing on a compromised main app is bounded by WebAuthn confirmation and server-side RBAC + AI inspection.

### 3. Bidirectional Encryption (AES-256-GCM)

Request and response payloads are protected with AES-256-GCM:

- unique 96-bit nonce per encryption,
- 128-bit authentication tag for integrity,
- session/message metadata bound as Additional Authenticated Data (AAD),
- separate directional keys (`K_c2s` and `K_s2c`).

TLS 1.3 remains the underlying transport protection; application-layer encryption supplements rather than replaces TLS.

### 4. Unique Fragments & Bounded Reassembly

After encryption, the envelope is split into unique fragments carrying:

- `fragment_id`
- `message_id`
- `session_id`
- `sequence` and `total_fragments`
- nonce/tag reference and ciphertext slice

Important: fragmentation alone does not improve security. Value comes from combining authentication, AEAD integrity checks, replay/duplicate detection, ordering validation, and bounded reassembly memory/time windows.

### 5. Active Session Validator

After decryption and reassembly (and before AI evaluation or tool execution), the server verifies that the session is still active, not expired or revoked, and cryptographically bound to `user_id`.

### 6. AI Security Agent & Server-Side Approval Queue (Post-Decrypt)

After decryption and active-session validation, the AI Security Agent analyzes the request against the user's and session's historical baseline:

- abnormal request rate or burst volume,
- unusual or high-privilege tool calls,
- prompt/tool-abuse or injection patterns,
- unauthorized data access attempts,
- sequence drift from prior behavior.

If clean, the request proceeds to the MCP Server Gateway, where normal RBAC and tool ACLs still strictly govern execution. If a clear threat is detected, the user/session is blocked immediately before tool execution, a server/admin alert is raised, an audit entry is logged (without exposing secrets), and session keys are invalidated.

If the AI agent flags a **misleading block (false positive)** — such as a rare but valid quarterly audit tool call — the request is held in a **Server-Side Quarantine / Approval Queue** where a server security operator can:

- **Approve & Continue (Server Override):** verify change/ticket context, allow execution through normal server RBAC, deliver the encrypted `K_s2c` response, and label the event as a false positive for baseline tuning; or
- **Confirm Block & Revoke:** deny execution permanently, revoke the session, and purge client vault keys.

## Security Principles

- Use TLS 1.3 and authenticated key exchange.
- Never transmit or reuse `session_id` as a raw encryption key.
- Use AEAD (AES-256-GCM) with a unique nonce per encryption and AAD metadata binding.
- Reject replayed, duplicated, tampered, or missing fragments before reassembly/parsing.
- Bound reassembly buffer memory and timeout windows.
- Keep server-side RBAC/ACL enforcement strictly independent from AI detection.
- Expire, rotate, and revoke keys on logout, timeout, restart, or threat detection.
- Log security decisions without exposing secrets.

## Limitations

- Fragmentation by itself does not provide security.
- Disguising traffic as another service is not a reliable security control.
- Browser storage cannot guarantee secure physical memory erasure.
- Cross-origin vault isolation blocks main-app XSS from touching `CryptoKey` handles, though main-app UI compromise still relies on WebAuthn step-up and server-side RBAC/AI defense.
- AI behavioral detection may produce false positives (mitigated by server-side operator approval) or false negatives.
- This simulation is a conceptual explanation tool, not a production cryptographic implementation.

## How to Run the Simulation

Open the HTML file directly in a browser:

```bash
xdg-open /home/kali/.gemini/antigravity/scratch/mcp-bsft-simulation/mcp-transport-simulation.html
```

Controls:

- **Standard MCP 2.0 / Secure Concept (BSFT)** — switch between baseline Streamable HTTP and BSFT.
- **Scenario Pills** (in BSFT mode) — explore *Clean Request*, *AI Misleading Block + Approval*, *AI Threat Blocked*, *Replay / Tamper Rejected*, and *Expired Session*.
- **Server-Side Operator Approval Console** (in *AI Misleading Block + Approval*) — toggle *Approve & Continue (Override AI)* vs *Confirm Block & Revoke* directly inside the inspector.
- **Prev / Play / Next / Reset / Replay Flow / Speed** — control step playback and animation speed (keyboard: `Space`, `←`, `→`, `R`).
- **Step Scrubber & Timeline** — click any step number or node on the diagram to jump directly to it.
- **Inspector Tabs** — switch between *Wire & Crypto Inspector*, *Security Audit Log*, and *Rules & Limitations*.
