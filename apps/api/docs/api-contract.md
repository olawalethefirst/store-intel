# StoreIntel API Contract

## Purpose

This document owns transport and interface concerns only for the public StoreIntel API surface.

Business rules, lifecycle guarantees, reconciliation behavior, and domain invariants are owned by `docs/invariants.md`.

Persistence design, database schema, relational modeling, and storage structure are owned by `prisma/docs/database-schema-model.md`.

## Ownership Boundaries

- This document defines routes, headers, path parameters, query parameters, request bodies, response bodies, pagination, error envelopes, and API-boundary validation.
- This document does not define approval eligibility, void eligibility, return eligibility, stock derivation rules, reconciliation semantics, or lifecycle state guarantees.
- This document may briefly reference invariant-owned or schema-owned concepts, but their definitions remain in `docs/invariants.md` and `prisma/docs/database-schema-model.md`.

## Global API Conventions

### Base Path and Namespacing

- Public endpoints use the `/v1` base path.
- Internal service endpoints under `/internal/*` are not part of this document.
- Store-scoped routes use `/v1/stores/{storeId}/...`.
- Global routes do not require `storeId` in the path.

### Media Type

- Request bodies use `Content-Type: application/json`.
- Clients should send `Accept: application/json`.
- Requests with an unsupported media type return `415 UNSUPPORTED_MEDIA_TYPE`.

### Authentication Transport

- `POST /v1/auth/login` is the only public endpoint that does not require an `Authorization` header.
- Authenticated endpoints require `Authorization: Bearer <accessToken>`.
- Refresh token transport is cookie-based.
- The refresh token is set and rotated through `Set-Cookie` on authentication endpoints and is expected to be stored as `HttpOnly`.
- `POST /v1/auth/refresh` relies on the refresh token cookie and returns a new access token in the response body.
- `POST /v1/auth/logout` clears the refresh token cookie.

### Header Requirements

- `Authorization` is required on all authenticated endpoints.
- `Content-Type: application/json` is required on requests with a JSON body.
- `Accept: application/json` is recommended on all requests.
- `Idempotency-Key` is required on store-scoped `POST` endpoints that create or mutate state, except `POST /v1/auth/login`, `POST /v1/auth/refresh`, and `POST /v1/auth/logout`.
- `Idempotency-Key` must be a non-empty string with a maximum length of `128` characters.
- Duplicate `Idempotency-Key` reuse with the same request semantics returns the original success response.
- Duplicate `Idempotency-Key` reuse with a materially different request returns `409 CONFLICT`.

### Path Parameters

- All path identifiers are opaque strings.
- This document uses the following path parameter names:
  - `storeId`
  - `storeProductId`
  - `transactionId`
  - `returnId`
  - `insightId`

### Query Parameter Conventions

- `limit` is optional on list endpoints.
- Default `limit` is `20`.
- Maximum `limit` is `100`, except where an endpoint explicitly defines a lower maximum.
- `cursor` is optional and opaque.
- Date or datetime filters use ISO 8601 strings.
- Boolean query parameters accept only `true` or `false`.
- When both `from` and `to` are present, `from` must be less than or equal to `to`.

### Field Conventions

- All response field names use `camelCase`.
- All datetime fields are ISO 8601 UTC strings.
- `occurredAt` represents business-event time at the API boundary.
- `createdAt` represents system creation time.
- `updatedAt` represents latest system update time.
- `null` is used explicitly where a nullable field has no value.
- Unknown top-level body fields are rejected with `VALIDATION_ERROR`.
- Unknown query parameters are rejected with `VALIDATION_ERROR`.

## Common Contract Fragments

### Money

    {
      "value": 500,
      "currency": "NGN"
    }

- `value` must be numeric.
- `currency` must be a valid ISO 4217 currency code.
- Any further currency coupling rules are owned by `docs/invariants.md`.

### User Summary

    {
      "id": "usr_123",
      "email": "manager@example.com",
      "firstName": "Store",
      "lastName": "Manager"
    }

### Store Access Summary

    {
      "id": "st_123",
      "name": "Ikeja Branch",
      "defaultCurrency": "NGN",
      "timezone": "Africa/Lagos"
    }

### Store Profile Summary

    {
      "id": "st_123",
      "name": "Ikeja Branch",
      "defaultCurrency": "NGN",
      "timezone": "Africa/Lagos",
      "createdAt": "2026-03-01T10:00:00Z",
      "updatedAt": "2026-03-01T10:00:00Z"
    }

### Store Settings

    {
      "storeId": "st_123",
      "reorderThresholdDefault": 10,
      "velocityDurationDays": 7,
      "velocityDeltaPercentTrigger": 25,
      "reHighlightDeltaPercent": 10,
      "insightCooldownHours": 24,
      "updatedAt": "2026-03-01T10:00:00Z"
    }

### Dashboard Summary

    {
      "store": {
        "id": "st_123",
        "name": "Ikeja Branch",
        "defaultCurrency": "NGN",
        "timezone": "Africa/Lagos"
      },
      "kpis": {
        "revenue": {
          "value": 25000,
          "currency": "NGN"
        },
        "salesCount": 18,
        "lowStockProductsCount": 4,
        "openInsightsCount": 3,
        "refundRatePercent": 2.5
      },
      "topInsights": [
        {
          "id": "ins_123",
          "type": "risk",
          "status": "open",
          "title": "Possible stockout risk",
          "summary": "SKU may stock out soon.",
          "confidence": 0.82,
          "impactScore": 0.74,
          "action": {
            "kind": "stock.increase",
            "label": "Add stock",
            "payload": {
              "storeProductId": "sp_123",
              "suggestedQuantity": 20
            }
          },
          "createdAt": "2026-03-01T10:00:00Z"
        }
      ],
      "generatedAt": "2026-03-01T12:00:00Z"
    }

### Catalog Product Summary

    {
      "id": "cp_123",
      "globalSku": "SKU-001",
      "name": "Coca Cola 50cl",
      "createdAt": "2026-03-01T10:00:00Z",
      "updatedAt": "2026-03-01T10:00:00Z"
    }

### Store Product Summary

    {
      "id": "sp_123",
      "storeId": "st_123",
      "catalogProductId": "cp_123",
      "name": "Coca Cola 50cl",
      "globalSku": "SKU-001",
      "unitPrice": {
        "value": 500,
        "currency": "NGN"
      },
      "reorderThresholdOverride": 8,
      "currentStock": 12,
      "applicableReorderThreshold": 8,
      "isLowStock": false,
      "isActive": true,
      "createdAt": "2026-03-01T10:00:00Z",
      "updatedAt": "2026-03-01T10:00:00Z"
    }

### Stock Event Summary

    {
      "id": "stk_evt_123",
      "storeProductId": "sp_123",
      "eventType": "sale_created",
      "quantityDelta": -2,
      "unitAmount": {
        "value": 500,
        "currency": "NGN"
      },
      "sourceId": "txn_123",
      "note": null,
      "occurredAt": "2026-03-01T14:00:00Z",
      "createdAt": "2026-03-01T14:00:00Z"
    }

- `eventType` references the canonical posted fact names owned by `docs/invariants.md`.

### Sale Summary

    {
      "transactionId": "txn_123",
      "occurredAt": "2026-03-01T14:00:00Z",
      "itemCount": 2,
      "unitsSold": 3,
      "amount": {
        "value": 2500,
        "currency": "NGN"
      },
      "isVoided": false,
      "hasReturn": false
    }

### Return Summary

    {
      "returnId": "ret_123",
      "refTransactionId": "txn_123",
      "occurredAt": "2026-03-02T09:00:00Z",
      "unitsReturned": 1,
      "amount": {
        "value": 500,
        "currency": "NGN"
      }
    }

### Insight Action

    {
      "kind": "stock.increase",
      "label": "Add stock",
      "payload": {
        "storeProductId": "sp_123",
        "suggestedQuantity": 20
      }
    }

### Insight Summary

    {
      "id": "ins_123",
      "type": "risk",
      "status": "open",
      "title": "Possible stockout risk",
      "summary": "SKU may stock out soon.",
      "confidence": 0.82,
      "impactScore": 0.74,
      "action": {
        "kind": "stock.increase",
        "label": "Add stock",
        "payload": {
          "storeProductId": "sp_123",
          "suggestedQuantity": 20
        }
      },
      "createdAt": "2026-03-01T10:00:00Z"
    }

## Common Envelopes

### Success Envelope

    {
      "data": {}
    }

### Paginated Envelope

    {
      "data": [],
      "nextCursor": "opaque-token-or-null"
    }

### Error Envelope

    {
      "error": {
        "code": "VALIDATION_ERROR",
        "message": "Request validation failed",
        "details": {
          "fields": [
            {
              "field": "items[0].quantity",
              "issue": "must be greater than or equal to 1"
            }
          ]
        }
      }
    }

## Common Response Conventions

- Read endpoints return `200 OK`.
- Create endpoints return `201 Created`.
- Update and state-transition endpoints return `200 OK`.
- Success responses use the `data` envelope.
- Paginated list responses use the paginated envelope and return `nextCursor: null` when no further page exists.
- Error responses use the `error` envelope.
- Resource identifiers are echoed in success responses for created or mutated resources.
- Response bodies do not expose database table names or storage-internal fields.

## Standard Error Codes

- `VALIDATION_ERROR`
  - Request structure, field type, enum value, format, or boundary validation failed.
- `UNAUTHORIZED`
  - Authentication credentials are missing, invalid, or expired.
- `FORBIDDEN`
  - The caller is authenticated but not allowed to access the target resource scope.
- `NOT_FOUND`
  - The addressed route resource does not exist in the accessible scope.
- `CONFLICT`
  - The request conflicts with current API state, including idempotency mismatch.
- `UNSUPPORTED_MEDIA_TYPE`
  - The request body media type is not supported.
- `TOO_MANY_REQUESTS`
  - The client exceeded an API rate limit.

## Route Surface

- Authentication endpoints
  - `POST /v1/auth/login`
  - `POST /v1/auth/refresh`
  - `POST /v1/auth/logout`
- Current user endpoint
  - `GET /v1/me`
- Store profile endpoints
  - `GET /v1/stores/{storeId}`
  - `PATCH /v1/stores/{storeId}`
- Dashboard endpoint
  - `GET /v1/stores/{storeId}/dashboard`
- Store settings endpoints
  - `GET /v1/stores/{storeId}/settings`
  - `PATCH /v1/stores/{storeId}/settings`
- Product and inventory read endpoints
  - `GET /v1/catalog/products/search`
  - `POST /v1/stores/{storeId}/products`
  - `GET /v1/stores/{storeId}/products`
  - `GET /v1/stores/{storeId}/products/{storeProductId}`
  - `PATCH /v1/stores/{storeId}/products/{storeProductId}`
  - `GET /v1/stores/{storeId}/products/{storeProductId}/stock-events`
- Inventory adjustment endpoints
  - `POST /v1/stores/{storeId}/inventory/stock/increase`
  - `POST /v1/stores/{storeId}/inventory/stock/decrease`
- Sales endpoints
  - `POST /v1/stores/{storeId}/sales`
  - `GET /v1/stores/{storeId}/sales`
  - `POST /v1/stores/{storeId}/sales/search`
  - `GET /v1/stores/{storeId}/sales/{transactionId}`
  - `POST /v1/stores/{storeId}/sales/{transactionId}/void`
- Return endpoints
  - `POST /v1/stores/{storeId}/returns`
  - `GET /v1/stores/{storeId}/returns`
  - `POST /v1/stores/{storeId}/returns/search`
  - `GET /v1/stores/{storeId}/returns/{returnId}`
- Insight endpoints
  - `GET /v1/stores/{storeId}/insights`
  - `GET /v1/stores/{storeId}/insights/{insightId}`
  - `POST /v1/stores/{storeId}/insights/{insightId}/approve`
  - `POST /v1/stores/{storeId}/insights/{insightId}/dismiss`

## Authentication Endpoints

### POST /v1/auth/login

- Headers
  - `Content-Type: application/json`
- Request body

    {
      "email": "manager@example.com",
      "password": "password123"
    }

- API-boundary validation
  - `email` is required.
  - `email` must be a valid email address.
  - `password` is required.
  - `password` must be a non-empty string.
- Success `200`

    {
      "data": {
        "accessToken": "jwt-access-token",
        "tokenType": "Bearer",
        "expiresIn": 900,
        "user": {
          "id": "usr_123",
          "email": "manager@example.com",
          "firstName": "Store",
          "lastName": "Manager"
        },
        "stores": [
          {
            "id": "st_123",
            "name": "Ikeja Branch",
            "defaultCurrency": "NGN",
            "timezone": "Africa/Lagos"
          }
        ]
      }
    }

- Response headers
  - `Set-Cookie` sets the refresh token cookie.

### POST /v1/auth/refresh

- Headers
  - `Accept: application/json`
- Request body

    {}

- API-boundary validation
  - Refresh token cookie must be present.
- Success `200`

    {
      "data": {
        "accessToken": "jwt-access-token",
        "tokenType": "Bearer",
        "expiresIn": 900
      }
    }

- Response headers
  - `Set-Cookie` may rotate the refresh token cookie.

### POST /v1/auth/logout

- Headers
  - `Authorization: Bearer <accessToken>`
- Request body

    {}

- Success `200`

    {
      "data": {
        "loggedOut": true
      }
    }

- Response headers
  - `Set-Cookie` clears the refresh token cookie.

## Current User Endpoint

### GET /v1/me

- Headers
  - `Authorization: Bearer <accessToken>`
- Success `200`

    {
      "data": {
        "user": {
          "id": "usr_123",
          "email": "manager@example.com",
          "firstName": "Store",
          "lastName": "Manager"
        },
        "stores": [
          {
            "id": "st_123",
            "name": "Ikeja Branch",
            "defaultCurrency": "NGN",
            "timezone": "Africa/Lagos"
          }
        ]
      }
    }

## Store Profile Endpoints

### GET /v1/stores/{storeId}

- Purpose
  - Returns store profile essentials for the active store scope.
- Headers
  - `Authorization: Bearer <accessToken>`
- Path parameters
  - `storeId`
- Success `200`

    {
      "data": {
        "id": "st_123",
        "name": "Ikeja Branch",
        "defaultCurrency": "NGN",
        "timezone": "Africa/Lagos",
        "createdAt": "2026-03-01T10:00:00Z",
        "updatedAt": "2026-03-01T10:00:00Z"
      }
    }

- Notes
  - Store operational settings are not included in this response and remain owned by `/v1/stores/{storeId}/settings`.

### PATCH /v1/stores/{storeId}

- Purpose
  - Updates store profile essentials only.
- Headers
  - `Authorization: Bearer <accessToken>`
  - `Content-Type: application/json`
- Path parameters
  - `storeId`
- Request body

    {
      "name": "Ikeja Main Branch",
      "defaultCurrency": "NGN",
      "timezone": "Africa/Lagos"
    }

- API-boundary validation
  - At least one field must be provided.
  - `name` must be a non-empty string with a maximum length of `120` when provided.
  - `defaultCurrency` must be a valid ISO 4217 currency code when provided.
  - `timezone` must be a valid IANA timezone string when provided.
- Success `200`

    {
      "data": {
        "id": "st_123",
        "name": "Ikeja Main Branch",
        "defaultCurrency": "NGN",
        "timezone": "Africa/Lagos",
        "createdAt": "2026-03-01T10:00:00Z",
        "updatedAt": "2026-03-01T12:10:00Z"
      }
    }

- Notes
  - Store operational settings are not updated through this route and remain owned by `/v1/stores/{storeId}/settings`.

## Dashboard Endpoint

### GET /v1/stores/{storeId}/dashboard

- Purpose
  - Returns the manager dashboard summary for the active store, combining a concise operational KPI strip with a preview of the highest-priority current insights.
- Headers
  - `Authorization: Bearer <accessToken>`
- Path parameters
  - `storeId`
- Success `200`

    {
      "data": {
        "store": {
          "id": "st_123",
          "name": "Ikeja Branch",
          "defaultCurrency": "NGN",
          "timezone": "Africa/Lagos"
        },
        "kpis": {
          "revenue": {
            "value": 25000,
            "currency": "NGN"
          },
          "salesCount": 18,
          "lowStockProductsCount": 4,
          "openInsightsCount": 3,
          "refundRatePercent": 2.5
        },
        "topInsights": [
          {
            "id": "ins_123",
            "type": "risk",
            "status": "open",
            "title": "Possible stockout risk",
            "summary": "SKU may stock out soon.",
            "confidence": 0.82,
            "impactScore": 0.74,
            "action": {
              "kind": "stock.increase",
              "label": "Add stock",
              "payload": {
                "storeProductId": "sp_123",
                "suggestedQuantity": 20
              }
            },
            "createdAt": "2026-03-01T10:00:00Z"
          }
        ],
        "generatedAt": "2026-03-01T12:00:00Z"
      }
    }

## Store Settings Endpoints

### GET /v1/stores/{storeId}/settings

- Headers
  - `Authorization: Bearer <accessToken>`
- Path parameters
  - `storeId`
- Success `200`

    {
      "data": {
        "storeId": "st_123",
        "reorderThresholdDefault": 10,
        "velocityDurationDays": 7,
        "velocityDeltaPercentTrigger": 25,
        "reHighlightDeltaPercent": 10,
        "insightCooldownHours": 24,
        "updatedAt": "2026-03-01T10:00:00Z"
      }
    }

### PATCH /v1/stores/{storeId}/settings

- Headers
  - `Authorization: Bearer <accessToken>`
  - `Content-Type: application/json`
- Path parameters
  - `storeId`
- Request body

    {
      "reorderThresholdDefault": 12,
      "velocityDurationDays": 14,
      "velocityDeltaPercentTrigger": 30,
      "reHighlightDeltaPercent": 12,
      "insightCooldownHours": 48
    }

- API-boundary validation
  - At least one field must be provided.
  - `reorderThresholdDefault` must be an integer greater than or equal to `0` when provided.
  - `velocityDurationDays` must be an integer between `1` and `90` when provided.
  - `velocityDeltaPercentTrigger` must be numeric when provided.
  - Business bounds and interpretation for `velocityDeltaPercentTrigger` are owned by `docs/invariants.md`.
  - `reHighlightDeltaPercent` must be a number greater than or equal to `1` when provided.
  - `insightCooldownHours` must be an integer greater than or equal to `1` when provided.
  - Business meaning and lifecycle effects of these settings are owned by `docs/invariants.md`.
- Success `200`

    {
      "data": {
        "storeId": "st_123",
        "reorderThresholdDefault": 12,
        "velocityDurationDays": 14,
        "velocityDeltaPercentTrigger": 30,
        "reHighlightDeltaPercent": 12,
        "insightCooldownHours": 48,
        "updatedAt": "2026-03-01T11:10:00Z"
      }
    }

## Product and Inventory Read Endpoints

### GET /v1/catalog/products/search

- Headers
  - `Authorization: Bearer <accessToken>`
- Query parameters
  - `q` required
  - `limit` optional
- API-boundary validation
  - `q` is required.
  - `q` must have a minimum length of `2`.
  - `limit` maximum is `50`.
- Success `200`

    {
      "data": [
        {
          "id": "cp_123",
          "globalSku": "SKU-001",
          "name": "Coca Cola 50cl",
          "createdAt": "2026-03-01T10:00:00Z",
          "updatedAt": "2026-03-01T10:00:00Z"
        }
      ]
    }

### POST /v1/stores/{storeId}/products

- Headers
  - `Authorization: Bearer <accessToken>`
  - `Content-Type: application/json`
  - `Idempotency-Key: <key>`
- Path parameters
  - `storeId`
- Request body, `mode = link_existing`

    {
      "mode": "link_existing",
      "catalogProductId": "cp_123",
      "unitPrice": {
        "value": 500,
        "currency": "NGN"
      },
      "reorderThresholdOverride": 8
    }

- Request body, `mode = create_new`

    {
      "mode": "create_new",
      "catalogProduct": {
        "name": "Sprite 50cl",
        "sku": "SKU-002"
      },
      "unitPrice": {
        "value": 450,
        "currency": "NGN"
      },
      "reorderThresholdOverride": 6
    }

- API-boundary validation
  - `mode` is required.
  - `mode` must be one of `link_existing` or `create_new`.
  - When `mode = link_existing`, `catalogProductId` is required.
  - When `mode = create_new`, `catalogProduct.name` is required.
  - When `mode = create_new`, `catalogProduct.sku` is required.
  - `unitPrice` is required.
  - `unitPrice.value` must be greater than `0`.
  - `unitPrice.currency` must be a valid ISO 4217 code.
  - `reorderThresholdOverride` must be an integer greater than or equal to `0` when provided.
  - SKU identity and duplicate-link rules are owned by `docs/invariants.md`, and storage uniqueness is owned by `prisma/docs/database-schema-model.md`.
- Success `201`

    {
      "data": {
        "id": "sp_456",
        "storeId": "st_123",
        "catalogProductId": "cp_123",
        "name": "Coca Cola 50cl",
        "globalSku": "SKU-001",
        "unitPrice": {
          "value": 500,
          "currency": "NGN"
        },
        "reorderThresholdOverride": 8,
        "currentStock": 0,
        "applicableReorderThreshold": 8,
        "isLowStock": true,
        "isActive": true,
        "createdAt": "2026-03-01T12:00:00Z",
        "updatedAt": "2026-03-01T12:00:00Z"
      }
    }

### GET /v1/stores/{storeId}/products

- Headers
  - `Authorization: Bearer <accessToken>`
- Path parameters
  - `storeId`
- Query parameters
  - `q` optional
  - `isActive` optional boolean
  - `lowStockOnly` optional boolean
  - `limit` optional
  - `cursor` optional
- Success `200`

    {
      "data": [
        {
          "id": "sp_456",
          "storeId": "st_123",
          "catalogProductId": "cp_123",
          "name": "Coca Cola 50cl",
          "globalSku": "SKU-001",
          "unitPrice": {
            "value": 500,
            "currency": "NGN"
          },
          "reorderThresholdOverride": 8,
          "currentStock": 12,
          "applicableReorderThreshold": 8,
          "isLowStock": false,
          "isActive": true
        }
      ],
      "nextCursor": null
    }

### GET /v1/stores/{storeId}/products/{storeProductId}

- Headers
  - `Authorization: Bearer <accessToken>`
- Path parameters
  - `storeId`
  - `storeProductId`
- Success `200`

    {
      "data": {
        "id": "sp_456",
        "storeId": "st_123",
        "catalogProductId": "cp_123",
        "name": "Coca Cola 50cl",
        "globalSku": "SKU-001",
        "unitPrice": {
          "value": 500,
          "currency": "NGN"
        },
        "reorderThresholdOverride": 8,
        "currentStock": 12,
        "applicableReorderThreshold": 8,
        "isLowStock": false,
        "isActive": true,
        "createdAt": "2026-03-01T12:00:00Z",
        "updatedAt": "2026-03-01T12:00:00Z"
      }
    }

### PATCH /v1/stores/{storeId}/products/{storeProductId}

- Headers
  - `Authorization: Bearer <accessToken>`
  - `Content-Type: application/json`
- Path parameters
  - `storeId`
  - `storeProductId`
- Request body

    {
      "unitPrice": {
        "value": 550,
        "currency": "NGN"
      },
      "reorderThresholdOverride": 10,
      "isActive": true
    }

- API-boundary validation
  - At least one field must be provided.
  - `unitPrice.value` must be greater than `0` when provided.
  - `unitPrice.currency` must be a valid ISO 4217 code when provided.
  - `reorderThresholdOverride` must be an integer greater than or equal to `0` when provided.
  - `isActive` must be boolean when provided.
- Success `200`

    {
      "data": {
        "id": "sp_456",
        "unitPrice": {
          "value": 550,
          "currency": "NGN"
        },
        "reorderThresholdOverride": 10,
        "isActive": true,
        "updatedAt": "2026-03-01T12:20:00Z"
      }
    }

### GET /v1/stores/{storeId}/products/{storeProductId}/stock-events

- Headers
  - `Authorization: Bearer <accessToken>`
- Path parameters
  - `storeId`
  - `storeProductId`
- Query parameters
  - `from` optional
  - `to` optional
  - `limit` optional
  - `cursor` optional
- API-boundary validation
  - `from <= to` when both are present.
- Success `200`

    {
      "data": [
        {
          "id": "stk_evt_123",
          "storeProductId": "sp_123",
          "eventType": "sale_created",
          "quantityDelta": -2,
          "unitAmount": {
            "value": 500,
            "currency": "NGN"
          },
          "sourceId": "txn_123",
          "note": null,
          "occurredAt": "2026-03-01T14:00:00Z",
          "createdAt": "2026-03-01T14:00:00Z"
        }
      ],
      "nextCursor": null
    }

## Inventory Adjustment Endpoints

### POST /v1/stores/{storeId}/inventory/stock/increase

- Headers
  - `Authorization: Bearer <accessToken>`
  - `Content-Type: application/json`
  - `Idempotency-Key: <key>`
- Path parameters
  - `storeId`
- Request body

    {
      "occurredAt": "2026-03-01T13:00:00Z",
      "note": "Operational restock",
      "items": [
        {
          "storeProductId": "sp_123",
          "quantity": 10,
          "unitPriceAtEvent": {
            "value": 500,
            "currency": "NGN"
          }
        }
      ]
    }

- API-boundary validation
  - `occurredAt` is required.
  - `items` is required.
  - `items` must contain between `1` and `100` entries.
  - `storeProductId` is required for each item.
  - `quantity` must be an integer greater than or equal to `1`.
  - `unitPriceAtEvent.value` must be greater than `0`.
  - `unitPriceAtEvent.currency` must be a valid ISO 4217 code.
  - Duplicate `storeProductId` values in the same request are rejected.
- Success `201`

    {
      "data": {
        "createdCount": 1,
        "eventType": "stock_added"
      }
    }

### POST /v1/stores/{storeId}/inventory/stock/decrease

- Headers
  - `Authorization: Bearer <accessToken>`
  - `Content-Type: application/json`
  - `Idempotency-Key: <key>`
- Path parameters
  - `storeId`
- Request body

    {
      "occurredAt": "2026-03-01T13:30:00Z",
      "note": "Manual stock correction",
      "items": [
        {
          "storeProductId": "sp_123",
          "quantity": 3,
          "unitPriceAtEvent": {
            "value": 500,
            "currency": "NGN"
          }
        }
      ]
    }

- API-boundary validation
  - `occurredAt` is required.
  - `items` is required.
  - `items` must contain between `1` and `100` entries.
  - `storeProductId` is required for each item.
  - `quantity` must be an integer greater than or equal to `1`.
  - `unitPriceAtEvent.value` must be greater than `0`.
  - `unitPriceAtEvent.currency` must be a valid ISO 4217 code.
  - Duplicate `storeProductId` values in the same request are rejected.
- Success `201`

    {
      "data": {
        "createdCount": 1,
        "eventType": "stock_adjusted"
      }
    }

## Sales Endpoints

### POST /v1/stores/{storeId}/sales

- Headers
  - `Authorization: Bearer <accessToken>`
  - `Content-Type: application/json`
  - `Idempotency-Key: <key>`
- Path parameters
  - `storeId`
- Request body

    {
      "transactionId": "txn_123",
      "occurredAt": "2026-03-01T14:00:00Z",
      "items": [
        {
          "storeProductId": "sp_123",
          "quantity": 2,
          "unitPrice": {
            "value": 500,
            "currency": "NGN"
          }
        },
        {
          "storeProductId": "sp_456",
          "quantity": 1,
          "unitPrice": {
            "value": 1500,
            "currency": "NGN"
          }
        }
      ]
    }

- API-boundary validation
  - `transactionId` is required.
  - `occurredAt` is required.
  - `items` is required.
  - `items` must contain between `1` and `100` entries.
  - `storeProductId` is required for each item.
  - `quantity` must be an integer greater than or equal to `1`.
  - `unitPrice.value` must be greater than `0`.
  - `unitPrice.currency` must be a valid ISO 4217 code.
  - Duplicate `storeProductId` values in the same request are rejected.
  - Sale eligibility, voidability, and return interaction are owned by `docs/invariants.md`.
- Success `201`

    {
      "data": {
        "transactionId": "txn_123",
        "occurredAt": "2026-03-01T14:00:00Z",
        "itemCount": 2,
        "unitsSold": 3,
        "amount": {
          "value": 2500,
          "currency": "NGN"
        },
        "isVoided": false,
        "hasReturn": false
      }
    }

### GET /v1/stores/{storeId}/sales

- Headers
  - `Authorization: Bearer <accessToken>`
- Path parameters
  - `storeId`
- Query parameters
  - `from` optional
  - `to` optional
  - `includeVoided` optional boolean, default `false`
  - `limit` optional
  - `cursor` optional
- API-boundary validation
  - `from <= to` when both are present.
- Success `200`

    {
      "data": [
        {
          "transactionId": "txn_123",
          "occurredAt": "2026-03-01T14:00:00Z",
          "itemCount": 2,
          "unitsSold": 3,
          "amount": {
            "value": 2500,
            "currency": "NGN"
          },
          "isVoided": false,
          "hasReturn": false
        }
      ],
      "nextCursor": null
    }

### POST /v1/stores/{storeId}/sales/search

- Headers
  - `Authorization: Bearer <accessToken>`
  - `Content-Type: application/json`
- Path parameters
  - `storeId`
- Request body

    {
      "products": [
        {
          "storeProductId": "sp_123"
        }
      ],
      "transactionIds": [
        "txn_123"
      ],
      "hasReturn": true,
      "includeVoided": false,
      "from": "2026-03-01T00:00:00Z",
      "to": "2026-03-31T23:59:59Z",
      "limit": 20,
      "cursor": null
    }

- API-boundary validation
  - At least one filter field other than `cursor` must be provided on the initial request.
  - `products` entries must contain exactly one identifier when used.
  - `limit` maximum is `100`.
  - `from <= to` when both are present.
- Success `200`

    {
      "data": [
        {
          "transactionId": "txn_123",
          "occurredAt": "2026-03-01T14:00:00Z",
          "itemCount": 2,
          "unitsSold": 3,
          "amount": {
            "value": 2500,
            "currency": "NGN"
          },
          "isVoided": false,
          "hasReturn": true
        }
      ],
      "nextCursor": null
    }

### GET /v1/stores/{storeId}/sales/{transactionId}

- Headers
  - `Authorization: Bearer <accessToken>`
- Path parameters
  - `storeId`
  - `transactionId`
- Success `200`

    {
      "data": {
        "transaction": {
          "transactionId": "txn_123",
          "occurredAt": "2026-03-01T14:00:00Z",
          "isVoided": false
        },
        "items": [
          {
            "storeProductId": "sp_123",
            "name": "Coca Cola 50cl",
            "quantity": 2,
            "unitPrice": {
              "value": 500,
              "currency": "NGN"
            },
            "lineAmount": {
              "value": 1000,
              "currency": "NGN"
            }
          }
        ],
        "returns": []
      }
    }

### POST /v1/stores/{storeId}/sales/{transactionId}/void

- Headers
  - `Authorization: Bearer <accessToken>`
  - `Content-Type: application/json`
  - `Idempotency-Key: <key>`
- Path parameters
  - `storeId`
  - `transactionId`
- Request body

    {}

- API-boundary validation
  - Empty object is valid.
  - Void eligibility is owned by `docs/invariants.md`.
- Success `200`

    {
      "data": {
        "transactionId": "txn_123",
        "isVoided": true
      }
    }

## Return Endpoints

### POST /v1/stores/{storeId}/returns

- Headers
  - `Authorization: Bearer <accessToken>`
  - `Content-Type: application/json`
  - `Idempotency-Key: <key>`
- Path parameters
  - `storeId`
- Request body

    {
      "returnId": "ret_123",
      "refTransactionId": "txn_123",
      "occurredAt": "2026-03-02T09:00:00Z",
      "items": [
        {
          "storeProductId": "sp_123",
          "quantity": 1,
          "unitPrice": {
            "value": 500,
            "currency": "NGN"
          }
        }
      ]
    }

- API-boundary validation
  - `returnId` is required.
  - `refTransactionId` is required.
  - `occurredAt` is required.
  - `items` is required.
  - `items` must contain between `1` and `100` entries.
  - `storeProductId` is required for each item.
  - `quantity` must be an integer greater than or equal to `1`.
  - `unitPrice.value` must be greater than `0`.
  - `unitPrice.currency` must be a valid ISO 4217 code.
  - Duplicate `storeProductId` values in the same request are rejected.
  - Sale linkage and line-price matching rules are owned by `docs/invariants.md`.
- Success `201`

    {
      "data": {
        "returnId": "ret_123",
        "refTransactionId": "txn_123",
        "occurredAt": "2026-03-02T09:00:00Z",
        "unitsReturned": 1,
        "amount": {
          "value": 500,
          "currency": "NGN"
        }
      }
    }

### GET /v1/stores/{storeId}/returns

- Headers
  - `Authorization: Bearer <accessToken>`
- Path parameters
  - `storeId`
- Query parameters
  - `from` optional
  - `to` optional
  - `limit` optional
  - `cursor` optional
- API-boundary validation
  - `from <= to` when both are present.
- Success `200`

    {
      "data": [
        {
          "returnId": "ret_123",
          "refTransactionId": "txn_123",
          "occurredAt": "2026-03-02T09:00:00Z",
          "unitsReturned": 1,
          "amount": {
            "value": 500,
            "currency": "NGN"
          }
        }
      ],
      "nextCursor": null
    }

### POST /v1/stores/{storeId}/returns/search

- Headers
  - `Authorization: Bearer <accessToken>`
  - `Content-Type: application/json`
- Path parameters
  - `storeId`
- Request body

    {
      "products": [
        {
          "storeProductId": "sp_123"
        }
      ],
      "transactionIds": [
        "txn_123"
      ],
      "returnIds": [
        "ret_123"
      ],
      "from": "2026-03-01T00:00:00Z",
      "to": "2026-03-31T23:59:59Z",
      "limit": 20,
      "cursor": null
    }

- API-boundary validation
  - At least one filter field other than `cursor` must be provided on the initial request.
  - `products` entries must contain exactly one identifier when used.
  - `limit` maximum is `100`.
  - `from <= to` when both are present.
- Success `200`

    {
      "data": [
        {
          "returnId": "ret_123",
          "refTransactionId": "txn_123",
          "occurredAt": "2026-03-02T09:00:00Z",
          "unitsReturned": 1,
          "amount": {
            "value": 500,
            "currency": "NGN"
          }
        }
      ],
      "nextCursor": null
    }

### GET /v1/stores/{storeId}/returns/{returnId}

- Headers
  - `Authorization: Bearer <accessToken>`
- Path parameters
  - `storeId`
  - `returnId`
- Success `200`

    {
      "data": {
        "return": {
          "returnId": "ret_123",
          "refTransactionId": "txn_123",
          "occurredAt": "2026-03-02T09:00:00Z"
        },
        "items": [
          {
            "storeProductId": "sp_123",
            "name": "Coca Cola 50cl",
            "quantity": 1,
            "unitPrice": {
              "value": 500,
              "currency": "NGN"
            },
            "lineAmount": {
              "value": 500,
              "currency": "NGN"
            }
          }
        ]
      }
    }

## Insight Endpoints

### GET /v1/stores/{storeId}/insights

- Headers
  - `Authorization: Bearer <accessToken>`
- Path parameters
  - `storeId`
- Query parameters
  - `status` optional
  - `type` optional
  - `from` optional
  - `to` optional
  - `sort` optional
  - `limit` optional
  - `cursor` optional
- Allowed `status` values
  - `open`
  - `approved`
  - `dismissed`
  - `expired`
- Allowed `type` values
  - `risk`
  - `anomaly`
  - `opportunity`
- Allowed `sort` values
  - `createdAt_desc`
  - `confidence_desc`
  - `impactScore_desc`
- API-boundary validation
  - `from <= to` when both are present.
  - `status`, `type`, and `sort` must use allowed values.
- Success `200`

    {
      "data": [
        {
          "id": "ins_123",
          "type": "risk",
          "status": "open",
          "title": "Possible stockout risk",
          "summary": "SKU may stock out soon.",
          "confidence": 0.82,
          "impactScore": 0.74,
          "action": {
            "kind": "stock.increase",
            "label": "Add stock",
            "payload": {
              "storeProductId": "sp_123",
              "suggestedQuantity": 20
            }
          },
          "createdAt": "2026-03-01T10:00:00Z"
        }
      ],
      "nextCursor": null
    }

### GET /v1/stores/{storeId}/insights/{insightId}

- Headers
  - `Authorization: Bearer <accessToken>`
- Path parameters
  - `storeId`
  - `insightId`
- Success `200`

    {
      "data": {
        "insight": {
          "id": "ins_123",
          "type": "risk",
          "status": "open",
          "title": "Possible stockout risk",
          "summary": "SKU may stock out soon.",
          "confidence": 0.82,
          "impactScore": 0.74,
          "action": {
            "kind": "stock.increase",
            "label": "Add stock",
            "payload": {
              "storeProductId": "sp_123",
              "suggestedQuantity": 20
            }
          },
          "createdAt": "2026-03-01T10:00:00Z",
          "updatedAt": "2026-03-01T10:00:00Z",
          "expiredAt": null,
          "expiryReason": null
        },
        "evidence": [
          {
            "id": "evd_1",
            "kind": "metric",
            "payload": {
              "daysUntilStockout": 2,
              "velocityPerDay": 3.5
            },
            "storeProductId": "sp_123",
            "createdAt": "2026-03-01T10:00:00Z"
          }
        ],
        "history": [
          {
            "id": "ind_123",
            "decision": "approved",
            "reason": "Will restock today.",
            "decidedByUserId": "usr_123",
            "createdAt": "2026-03-01T11:30:00Z"
          }
        ]
      }
    }

- History shape is an interface contract here, while lifecycle guarantees remain in `docs/invariants.md`.

### POST /v1/stores/{storeId}/insights/{insightId}/approve

- Headers
  - `Authorization: Bearer <accessToken>`
  - `Content-Type: application/json`
  - `Idempotency-Key: <key>`
- Path parameters
  - `storeId`
  - `insightId`
- Request body

    {
      "reason": "Will restock today."
    }

- API-boundary validation
  - `reason` must be a string with a maximum length of `500` when provided.
  - State-transition eligibility is owned by `docs/invariants.md`.
- Success `200`

    {
      "data": {
        "insightId": "ins_123",
        "status": "approved",
        "decision": {
          "id": "ind_123",
          "decision": "approved",
          "reason": "Will restock today.",
          "decidedByUserId": "usr_123",
          "createdAt": "2026-03-01T11:30:00Z"
        }
      }
    }

### POST /v1/stores/{storeId}/insights/{insightId}/dismiss

- Headers
  - `Authorization: Bearer <accessToken>`
  - `Content-Type: application/json`
  - `Idempotency-Key: <key>`
- Path parameters
  - `storeId`
  - `insightId`
- Request body

    {
      "reason": "Already reviewed and not relevant."
    }

- API-boundary validation
  - `reason` must be a string with a maximum length of `500` when provided.
  - State-transition eligibility is owned by `docs/invariants.md`.
- Success `200`

    {
      "data": {
        "insightId": "ins_123",
        "status": "dismissed",
        "decision": {
          "id": "ind_124",
          "decision": "dismissed",
          "reason": "Already reviewed and not relevant.",
          "decidedByUserId": "usr_123",
          "createdAt": "2026-03-01T11:35:00Z"
        }
      }
    }

## Out of Scope

- Business rules, lifecycle guarantees, reconciliation semantics, and approval or void eligibility.
- Domain invariants for sales, returns, insights, product identity, and inventory behavior.
- Persistence design, database schema, table structure, relational modeling, and index strategy.
- Internal service endpoints under `/internal/*`.
- Background jobs, worker orchestration, prompt design, and AI engine internals.
- Projection tables, storage-derived aggregates, and migration design.
- Public audit-log endpoints and broader audit-management surfaces that are not part of the current MVP public contract.