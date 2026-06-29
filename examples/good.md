# Sparse fields and expand

The API supports sparse fields, field masks, `include`, and `expand` so clients can request a partial response and avoid unnecessary payload size.

## Syntax

Use the `fields` query parameter with comma-separated field paths. Nested paths use dot notation.

```http
GET /v1/customers/cus_123?fields=id,name,email,address.city&include=default_payment_method&expand=default_payment_method.card
```

Equivalent SDK clients expose typed options from the OpenAPI schema:

```ts
client.customers.retrieve('cus_123', {
  fields: ['id', 'name', 'email', 'address.city'],
  include: ['default_payment_method'],
  expand: ['default_payment_method.card']
});
```

## Allowed fields

Supported fields are discoverable in the OpenAPI schema and docs field list: `id`, `name`, `email`, `created_at`, `address.city`, `default_payment_method`, and `metadata`.

## Defaults and required fields

When `fields` is omitted, the default response includes standard fields: `id`, `name`, `email`, and `created_at`. The `id` field is always returned and cannot be excluded.

## Include and expand

`include` loads related resource references. `expand` hydrates nested relationship objects. Maximum expand depth is 2 to protect performance and latency.

## Permissions and sensitive fields

Authorization scopes still apply. Sensitive PII fields are redacted or return `403 forbidden` when the token lacks permission.

## Pagination and cache behavior

Keep the same fields, include, expand, filter, and sort values for every cursor pagination request. Field parameters are part of cache keys; responses include `Vary: fields, include, expand` and ETag values change when selected fields change.

## Validation errors

Unsupported fields return `400 invalid_field`:

```json
{
  "error": {
    "code": "invalid_field",
    "message": "Unsupported field: password_hash",
    "field": "password_hash"
  }
}
```

Invalid expand paths return `422 invalid_expand`.

## Response example

```json
{
  "id": "cus_123",
  "name": "Ada",
  "email": "ada@example.com",
  "address": { "city": "London" },
  "default_payment_method": {
    "id": "pm_123",
    "card": { "brand": "visa" }
  }
}
```
