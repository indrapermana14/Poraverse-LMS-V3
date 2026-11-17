# Integrasi Kursus Qubisa (Open API)

## 1. Ringkasan
- Qubisa: penyedia kursus eksternal.
- LMS menampilkan kursus Qubisa via `is_open_api = 1`.
- Tampilan: label **Open API - Qubisa**, badge Qubisa, online, rating.

## 2. Business Process
```mermaid
flowchart LR
  A[User] --> B{Search Course}
  B -->|Internal| C[Load internal course]
  B -->|Open API Qubisa| D[Call Qubisa API]
  D --> E[Render Qubisa course card]
  E --> F{Enroll?}
  F -->|Yes| G[Create enrollment record]
  G --> H[Track progress via LMS]
  H --> I[Completion]
  I --> J[Generate certificate]
```

## 3. Role & Responsibility
| Role          | Permission                     | Key Action                                 |
|---------------|--------------------------------|--------------------------------------------|
| Employee      | view, enroll                  | Browse Qubisa, start learning              |
| CRPU (Admin)  | approve, map                  | Set `is_open_api`, approve vendor, monitor |
| Vendor (Qubisa) | supply API                    | Provide course data, status updates        |
| SuperAdmin    | full control                   | Manage API keys, audit logs                |

## 4. Role Hierarchy
```mermaid
graph TD
  SuperAdmin --> CRPU
  CRPU --> Employee
  CRPU --> Vendor
```

## 5. Use Case Diagram
```mermaid
usecaseDiagram
  actor Employee
  actor CRPU
  actor Vendor
  Employee --> (Search Qubisa Course)
  Employee --> (Enroll Course)
  Employee --> (View Progress)
  CRPU --> (Configure Open API)
  CRPU --> (Approve Course)
  Vendor --> (Provide Course API)
```

## 6. Flow Diagram (Course Access)
```mermaid
flowchart LR
  A[User Search] --> B{Course type?}
  B -- Internal --> C[Load internal course]
  B -- Open API Qubisa --> D[Call Qubisa API]
  D --> E[Render Qubisa course card]
  E --> F{Enroll?}
  F -- Yes --> G[Create enrollment record]
  G --> H[Track progress via LMS]
  H --> I[Completion]
  I --> J[Generate certificate]
```

## 7. Technical Hooks
- `ProcurementCourseTable.jsx` menampilkan label berdasarkan `item?.is_open_api`.
- `ClassActivity.jsx` melewati pre/post test bila `is_open_api = 1`.
- UI filter di `ListKursusDiajukan.jsx` menampilkan badge **Qubisa**.
- Backend menyimpan field `is_open_api` (0/1) pada tabel kursus.

## 8. Checklist Implementasi
- Set `is_open_api = 1` pada data kursus eksternal.
- Simpan API key Qubisa di `.env`.
- Aktifkan role `CRPU` untuk mengelola mapping.
- Tambahkan badge styling di UI.

```