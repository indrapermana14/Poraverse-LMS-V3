# 🏗️ Architecture Diagram — Integrasi BAST
## Portaverse ↔ Pelindo Hub ↔ PEO

> **Scope:** Desain arsitektur integrasi dokumen BAST (Berita Acara Serah Terima) antara sistem Portaverse (LMS v2), Pelindo Hub (Integration Middleware), dan PEO (Pelindo Edukasi Online / sistem eksternal).
> Mencakup alur forward (Portaverse → Pelindo Hub → PEO) dan backward (PEO → Pelindo Hub → Portaverse).

---

## 1. 🗺️ Overview Architecture — System Context Diagram

```mermaid
graph TB
    subgraph PORTAVERSE["🏢 PORTAVERSE ECOSYSTEM"]
        direction TB
        FE["🖥️ LMS Frontend\n(React / lms-v2-frontend)\n:3002"]
        BAST_SVC["📋 BAST API Service\n(BASE_PROXY.bast)"]
        NOTIF["🔔 Notification Service"]
        AUTH["🔐 SSO / Auth Service"]
        REPO["🗄️ Repository Service"]
    end

    subgraph PELINDO_HUB["🔄 PELINDO HUB (Integration Middleware)"]
        direction TB
        API_GW["🌐 API Gateway"]
        INTEGRATION["⚙️ Integration Engine"]
        QUEUE["📨 Message Queue\n(Kafka / RabbitMQ)"]
        TRANSFORM["🔁 Data Transformer"]
        HUB_DB["🗃️ Hub Database\n(State & Audit Log)"]
        RETRY["🔄 Retry & DLQ Engine"]
    end

    subgraph PEO["🎓 PEO (Pelindo Edukasi Online)"]
        direction TB
        PEO_API["🔌 PEO External API"]
        PEO_BAST["📝 PEO BAST Module"]
        PEO_DB["🗄️ PEO Database"]
        PEO_NOTIF["📱 PEO Notification"]
    end

    BAST_SVC -->|"HTTP POST/PUT\n(BAST Payload)"| API_GW
    API_GW --> INTEGRATION
    INTEGRATION --> QUEUE
    QUEUE --> TRANSFORM
    TRANSFORM -->|"Mapped Payload"| PEO_API

    PEO_API -->|"Webhook / Callback"| API_GW

    FE -->|"REST API"| BAST_SVC
    BAST_SVC --> NOTIF
    BAST_SVC --> REPO
    BAST_SVC --> AUTH
    INTEGRATION --> HUB_DB
    INTEGRATION --> RETRY
    PEO_API --> PEO_BAST
    PEO_BAST --> PEO_DB
    PEO_BAST --> PEO_NOTIF

    style PORTAVERSE fill:#D6E8F7,color:#1A2C4A,stroke:#2980B9,stroke-width:2px
    style PELINDO_HUB fill:#D5EFE3,color:#1A3A2A,stroke:#27AE60,stroke-width:2px
    style PEO fill:#FAD8D8,color:#5A1010,stroke:#E74C3C,stroke-width:2px
    style FE fill:#2980B9,color:#fff
    style BAST_SVC fill:#E74C3C,color:#fff
    style API_GW fill:#27AE60,color:#fff
    style INTEGRATION fill:#229954,color:#fff
    style PEO_API fill:#E74C3C,color:#fff
```

---

## 2. 🔄 Sequence Diagram — Forward Flow (Portaverse → Pelindo Hub → PEO)

```mermaid
sequenceDiagram
    autonumber

    actor CRPU as 🏢 CRPU / Approver
    participant FE as 🖥️ LMS Frontend
    participant BAST_API as 📋 BAST API
    participant HUB_GW as 🌐 Hub API Gateway
    participant HUB_INT as ⚙️ Hub Integration Engine
    participant HUB_QUEUE as 📨 Message Queue
    participant HUB_XFMR as 🔁 Data Transformer
    participant PEO_API as 🔌 PEO External API
    participant PEO_DB as 🗄️ PEO Database

    Note over CRPU,BAST_API: PHASE 1 — BAST SELESAI DI PORTAVERSE

    CRPU->>FE: Final Approval BAST
    FE->>BAST_API: PUT /bast/{bastId}/approve { approver_level: 2 }
    BAST_API->>BAST_API: Set status → SELESAI
    BAST_API-->>FE: { status: "SELESAI", bast_id }

    Note over BAST_API,HUB_GW: PHASE 2 — TRIGGER INTEGRASI KE HUB

    BAST_API->>HUB_GW: POST /hub/bast/submit { bast_id, class_id, vendor_id, documents[], signatures[], status: APPROVED }
    HUB_GW->>HUB_GW: Validate API Key / JWT
    HUB_GW->>HUB_INT: Route ke Integration Engine
    HUB_INT->>HUB_INT: Generate correlation_id
    HUB_INT->>HUB_INT: Log audit: BAST_RECEIVED from PORTAVERSE
    HUB_INT-->>BAST_API: HTTP 202 Accepted { correlation_id, status: "PROCESSING" }

    Note over HUB_INT,PEO_API: PHASE 3 — ASYNC TRANSFORM & FORWARD KE PEO

    HUB_INT->>HUB_QUEUE: Publish event: BAST_SUBMIT_TO_PEO
    HUB_QUEUE->>HUB_XFMR: Consume event
    HUB_XFMR->>HUB_XFMR: Validate payload schema
    HUB_XFMR->>HUB_XFMR: Map Portaverse fields ke PEO fields
    HUB_XFMR->>HUB_XFMR: Attach PEO OAuth token
    HUB_XFMR->>PEO_API: POST /peo/api/bast { peo_mapped_payload, source: PORTAVERSE }

    alt PEO Sukses Menerima
        PEO_API->>PEO_DB: Save BAST record
        PEO_DB-->>PEO_API: Saved { peo_bast_id }
        PEO_API-->>HUB_XFMR: HTTP 200 { peo_bast_id, status: "RECEIVED" }
        HUB_XFMR->>HUB_INT: Publish: BAST_PEO_SUCCESS
        HUB_INT->>HUB_INT: Update audit log, store peo_bast_id mapping
    else PEO Gagal / Timeout
        PEO_API-->>HUB_XFMR: HTTP 5xx / Timeout
        HUB_XFMR->>HUB_INT: Publish: BAST_PEO_FAILED
        HUB_INT->>HUB_INT: Log error, increment retry_count
        HUB_INT->>HUB_QUEUE: Re-enqueue (max 3 retries, exponential backoff)
    end
```

---

## 3. 🔁 Sequence Diagram — Backward Flow (PEO → Pelindo Hub → Portaverse)

```mermaid
sequenceDiagram
    autonumber

    participant PEO_BAST as 📝 PEO BAST Module
    participant PEO_API as 🔌 PEO External API
    participant HUB_GW as 🌐 Hub API Gateway
    participant HUB_INT as ⚙️ Hub Integration Engine
    participant HUB_QUEUE as 📨 Message Queue
    participant HUB_XFMR as 🔁 Data Transformer
    participant BAST_API as 📋 BAST API (Portaverse)
    participant FE as 🖥️ LMS Frontend
    participant NOTIF as 🔔 Notification Service
    actor CRPU as 🏢 CRPU / Stakeholder

    Note over PEO_BAST,PEO_API: PHASE 1 — STATUS UPDATE DI PEO

    PEO_BAST->>PEO_BAST: BAST diproses / dikonfirmasi di PEO
    PEO_BAST->>PEO_API: Trigger webhook outbound
    PEO_API->>HUB_GW: POST /hub/webhook/peo/bast-status { peo_bast_id, portaverse_bast_id, status: CONFIRMED }

    Note over HUB_GW,BAST_API: PHASE 2 — HUB RECEIVE & ROUTE

    HUB_GW->>HUB_GW: Validate PEO Webhook HMAC Signature
    HUB_GW->>HUB_INT: Route ke Integration Engine
    HUB_INT->>HUB_INT: Lookup mapping (peo_bast_id → portaverse_bast_id)
    HUB_INT->>HUB_INT: Log audit: STATUS_UPDATE_FROM_PEO
    HUB_INT-->>HUB_GW: 200 OK (ack)
    HUB_GW-->>PEO_API: 200 Accepted

    Note over HUB_INT,BAST_API: PHASE 3 — ASYNC CALLBACK KE PORTAVERSE

    HUB_INT->>HUB_QUEUE: Publish event: BAST_STATUS_CALLBACK
    HUB_QUEUE->>HUB_XFMR: Consume event
    HUB_XFMR->>HUB_XFMR: Map PEO status ke Portaverse status
    HUB_XFMR->>BAST_API: POST /bast/integration/callback { bast_id, status: PEO_SELESAI, peo_bast_id, confirmed_at }

    Note over BAST_API,FE: PHASE 4 — UPDATE STATUS & NOTIFIKASI

    alt Callback Sukses
        BAST_API->>BAST_API: Validate Hub signature
        BAST_API->>BAST_API: Update BAST status → PEO_SELESAI
        BAST_API->>NOTIF: Trigger notifikasi ke CRPU
        BAST_API-->>HUB_XFMR: HTTP 200 OK
        NOTIF-->>CRPU: Push Notification / Email
        CRPU->>FE: Buka detail BAST
        FE->>BAST_API: GET /bast/{bastId}/detail
        BAST_API-->>FE: { status: "PEO_SELESAI", peo_bast_id, confirmed_at }
        FE-->>CRPU: Tampil status: Dikonfirmasi PEO
    else Portaverse Gagal Menerima
        BAST_API-->>HUB_XFMR: HTTP 5xx
        HUB_XFMR->>HUB_INT: Publish: CALLBACK_FAILED
        HUB_INT->>HUB_QUEUE: Re-enqueue callback (max 3 retries)
    end
```

---

## 4. 🗂️ Data Flow & Payload Mapping Diagram

```mermaid
flowchart LR
    subgraph PP["📤 Portaverse BAST Payload"]
        direction TB
        P1["bast_id: UUID"]
        P2["class_id: string"]
        P3["vendor_id: string"]
        P4["cost_center_id: string"]
        P5["status: SELESAI"]
        P6["documents: FileRef[]"]
        P7["signatures: reviewer[] + approver[]"]
        P8["approved_at: ISO8601"]
        P9["participants: Employee[]"]
    end

    subgraph HT["🔁 Hub Transform Layer"]
        direction TB
        T1["Schema Validation\n(JSON Schema / Joi)"]
        T2["Field Mapping\nPortaverse → PEO"]
        T3["File URL Resolution\n(Pre-signed URL)"]
        T4["Auth Injection\n(PEO OAuth Token)"]
        T5["Envelope Wrapping\n(source, version, ts)"]
    end

    subgraph PEOP["📥 PEO BAST Payload"]
        direction TB
        Q1["peo_course_id: string"]
        Q2["peo_vendor_code: string"]
        Q3["peo_cost_center: string"]
        Q4["bast_status: APPROVED"]
        Q5["attachment_urls: URL[]"]
        Q6["signer_list: Signer[]"]
        Q7["completion_date: string"]
        Q8["participant_nip_list: string[]"]
    end

    PP --> HT --> PEOP

    style PP fill:#1A2C4A,color:#fff,stroke:#3498DB
    style HT fill:#1A3A2A,color:#fff,stroke:#27AE60
    style PEOP fill:#3A1A1A,color:#fff,stroke:#E74C3C
```

**Field Mapping Table:**

| Portaverse Field | → | PEO Field | Transformasi |
|---|---|---|---|
| `bast_id` | → | `portaverse_ref_id` | Direct copy |
| `class_id` | → | `peo_course_id` | Lookup mapping table |
| `vendor_id` | → | `peo_vendor_code` | Lookup mapping table |
| `cost_center_id` | → | `peo_cost_center` | Lookup mapping table |
| `status: SELESAI` | → | `bast_status: APPROVED` | Enum mapping |
| `documents[].file_url` | → | `attachment_urls[]` | Resolve pre-signed URL |
| `signatures[]` | → | `signer_list[]` | Flatten + remap fields |
| `approved_at` | → | `completion_date` | ISO 8601 format |
| `participants[].nip` | → | `participant_nip_list[]` | Extract NIP only |

---

## 5. 🔴 Error Handling & Retry Architecture

```mermaid
flowchart TD
    START(["📤 Kirim BAST ke PEO"]) --> SEND["Hub kirim request ke PEO"]
    SEND --> CHECK{"PEO Response?"}

    CHECK -->|"2xx Success"| SUCCESS["Publish: BAST_PEO_SUCCESS"]
    CHECK -->|"4xx Client Error"| CLIENT_ERR["Log Error: Data Issue\nAlert Tim Integrasi"]
    CHECK -->|"5xx / Timeout"| RETRY_CHECK{"Retry Count < 3?"}

    RETRY_CHECK -->|"Ya"| BACKOFF["Wait Backoff\n(1s → 5s → 30s)"]
    BACKOFF --> SEND

    RETRY_CHECK -->|"Tidak"| DLQ["📮 Dead Letter Queue"]
    DLQ --> ALERT["🚨 Alert: Slack / Email\nke Tim Integrasi"]
    DLQ --> MANUAL["👨‍💻 Manual Intervention\nHub Admin Dashboard"]

    SUCCESS --> UPDATE_MAP["Update Mapping Table\n(portaverse_bast_id ↔ peo_bast_id)"]
    UPDATE_MAP --> CALLBACK_READY["✅ Siap Terima Callback PEO"]

    style SUCCESS fill:#27AE60,color:#fff
    style CLIENT_ERR fill:#E67E22,color:#fff
    style DLQ fill:#C0392B,color:#fff
    style ALERT fill:#C0392B,color:#fff
    style CALLBACK_READY fill:#27AE60,color:#fff
```

---

## 6. 🔐 Security Architecture (5 Layers)

| Layer | Mekanisme | Detail |
|---|---|---|
| **1. Transport** | HTTPS / TLS 1.3 | Semua komunikasi terenkripsi end-to-end |
| **2. Auth Portaverse → Hub** | JWT / API Key | Token di-rotate setiap 24 jam |
| **3. Auth Hub → PEO** | OAuth 2.0 Client Credentials | Token di-refresh otomatis |
| **4. Auth PEO → Hub Webhook** | HMAC-SHA256 Signature | Verify X-PEO-Signature header |
| **5. Data Integrity** | SHA-256 Payload Hash + Idempotency Key | Audit log immutable di Hub DB |

**Tambahan:**
- IP Whitelist: hanya server Portaverse yang bisa hit Hub
- Rate Limiting: 100 req/menit per source
- Circuit Breaker: otomatis cut-off jika PEO error rate > 50%

---

## 7. 📊 Status Lifecycle — BAST Integration States

```mermaid
stateDiagram-v2
    [*] --> DRAFT: CRPU buat BAST
    DRAFT --> MENUNGGU_PEMERIKSA_1: Submit BAST
    MENUNGGU_PEMERIKSA_1 --> MENUNGGU_PEMERIKSA_2: Pemeriksa 1 Setuju
    MENUNGGU_PEMERIKSA_1 --> DIKEMBALIKAN: Pemeriksa 1 Tolak
    MENUNGGU_PEMERIKSA_2 --> MENUNGGU_APPROVER_1: Pemeriksa 2 Setuju
    MENUNGGU_PEMERIKSA_2 --> DIKEMBALIKAN: Pemeriksa 2 Tolak
    MENUNGGU_APPROVER_1 --> MENUNGGU_APPROVER_2: Approver 1 Setuju
    MENUNGGU_APPROVER_1 --> DIKEMBALIKAN: Approver 1 Tolak
    MENUNGGU_APPROVER_2 --> SELESAI: Final Approval
    MENUNGGU_APPROVER_2 --> DIKEMBALIKAN: Approver 2 Tolak
    DIKEMBALIKAN --> MENUNGGU_PEMERIKSA_1: Vendor Resubmit

    SELESAI --> HUB_PROCESSING: Portaverse trigger ke Hub
    HUB_PROCESSING --> PEO_RECEIVED: PEO konfirmasi terima
    PEO_RECEIVED --> PEO_PROCESSING: PEO sedang proses internal
    PEO_PROCESSING --> PEO_SELESAI: PEO konfirmasi selesai
    PEO_PROCESSING --> PEO_REJECTED: PEO tolak / error data
    PEO_REJECTED --> SELESAI: Re-trigger dari Portaverse
    PEO_SELESAI --> [*]: Proses integrasi selesai
```

---

## 8. 📡 API Contract Specification

### 8.1 Portaverse → Hub: Submit BAST

```http
POST /hub/api/v1/bast/submit
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
X-Idempotency-Key: {UUID}
X-Source: PORTAVERSE

{
  "bast_id": "uuid-portaverse-xxx",
  "class_id": "CLASS-001",
  "vendor_id": "VENDOR-001",
  "cost_center_id": "CC-001",
  "status": "APPROVED",
  "approved_at": "2026-06-29T10:00:00Z",
  "documents": [
    {
      "type": "BAST_DOC",
      "file_url": "https://repo.portaverse.com/files/xxx",
      "file_name": "BAST_CLASS001.pdf"
    }
  ],
  "signatures": {
    "pemeriksa": [
      { "employee_id": "E001", "name": "Nama Pemeriksa", "signed_at": "2026-06-29T09:00:00Z" }
    ],
    "approver": [
      { "employee_id": "E002", "name": "Nama Approver", "signed_at": "2026-06-29T10:00:00Z" }
    ]
  },
  "participants": [
    { "nip": "1234567890", "name": "Nama Peserta", "completion_status": "LULUS" }
  ]
}
```

```http
HTTP/1.1 202 Accepted
{
  "correlation_id": "hub-corr-abc123",
  "status": "PROCESSING",
  "estimated_processing_time": "30s"
}
```

---

### 8.2 PEO → Hub: Webhook Status Update

```http
POST /hub/api/v1/webhook/peo/bast-status
X-PEO-Signature: sha256={HMAC_SHA256}
X-PEO-Timestamp: 1751200000

{
  "peo_bast_id": "PEO-BAST-001",
  "portaverse_bast_id": "uuid-portaverse-xxx",
  "status": "CONFIRMED",
  "confirmed_at": "2026-06-29T11:30:00Z",
  "notes": "BAST telah dikonfirmasi di sistem PEO",
  "peo_reference_number": "PEO/2026/0629/001"
}
```

```http
HTTP/1.1 200 OK
{ "ack": true }
```

---

### 8.3 Hub → Portaverse: Callback Status

```http
POST /bast/integration/callback
Authorization: Bearer {HUB_CALLBACK_SECRET}
X-Hub-Signature: sha256={HMAC}

{
  "bast_id": "uuid-portaverse-xxx",
  "status": "PEO_SELESAI",
  "peo_bast_id": "PEO-BAST-001",
  "peo_reference_number": "PEO/2026/0629/001",
  "confirmed_at": "2026-06-29T11:30:00Z",
  "source": "PELINDO_HUB",
  "correlation_id": "hub-corr-abc123"
}
```

```http
HTTP/1.1 200 OK
{ "received": true }
```

---

## 9. 📋 Komponen & Tanggung Jawab

| Komponen | Tanggung Jawab | Tech Stack |
|---|---|---|
| **LMS Frontend** | UI BAST, trigger approval, tampil status integrasi | React.js |
| **BAST API (Portaverse)** | CRUD BAST, trigger Hub, terima callback, update status | Node.js Microservice |
| **Hub API Gateway** | Entry point, auth, routing, rate limiting, IP whitelist | Kong / Nginx |
| **Hub Integration Engine** | Orchestrasi event, audit log, correlation management | Node.js / Java Spring |
| **Hub Message Queue** | Async processing, decoupling antar service | Kafka / RabbitMQ |
| **Hub Data Transformer** | Schema validation, field mapping, file URL resolution | Custom Mapper |
| **Hub Database** | Audit trail immutable, mapping table, retry state | PostgreSQL |
| **Hub Retry Engine** | Exponential backoff, DLQ, circuit breaker, alerting | Custom + PagerDuty |
| **PEO External API** | Endpoint penerima BAST, webhook pengirim status | REST / SOAP |
| **PEO BAST Module** | Proses BAST internal di sisi PEO | PEO Internal |

---

## 10. ⏱️ SLA & Latency Target

| Flow | Target Latency | Max Retry | Timeout |
|---|---|---|---|
| Portaverse → Hub (sync ack 202) | < 500ms | - | 10s |
| Hub → PEO (async forward) | < 30s | 3x backoff | 60s |
| PEO → Hub (webhook ack) | < 1s | 3x | 5s |
| Hub → Portaverse (callback) | < 5s | 3x | 30s |
| **Total End-to-End** | **< 5 menit** | — | — |

---

> [!IMPORTANT]
> **Catatan Implementasi Kritis:**
> - Semua komunikasi wajib **HTTPS / TLS 1.3**
> - Setiap request harus menyertakan **Idempotency Key** untuk mencegah duplicate processing
> - Hub wajib simpan **immutable audit log** untuk tracing & compliance
> - Status BAST di Portaverse di-update **optimistic** saat Hub kirim ack 202, lalu di-confirm saat callback PEO masuk
> - Implement **circuit breaker** di Hub untuk PEO yang tidak responsif (threshold: 50% error dalam 1 menit)

> [!TIP]
> **Untuk tim backend Portaverse:** Tambahkan field `integration_status`, `peo_bast_id`, `hub_correlation_id`, dan `peo_confirmed_at` ke tabel BAST database untuk menyimpan state integrasi.
