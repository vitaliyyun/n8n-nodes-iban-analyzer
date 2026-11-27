# n8n-nodes-iban-analyzer

Resolve an IBAN to the bank behind it — name, BIC, city and country — inside
an n8n workflow, or go the other way and resolve a BIC back to its bank.

The data comes from the register each country's central bank publishes
(Deutsche Bundesbank, Banque de France, and so on), not from guessing at the
code. Where no record is held, the answer says so rather than returning
something that looks right: a wrong bank name on a payment instruction is not a
bug report, it is money arriving somewhere it should not.

[Installation](#installation) · [Operations](#operations) ·
[Credentials](#credentials) · [Compatibility](#compatibility) ·
[Resources](#resources)

## Installation

Follow the
[community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/)
and install `n8n-nodes-iban-analyzer`.

## Operations

**IBAN**

- **Analyze** — the bank behind an IBAN: name, BIC, city, country, and whether
  the IBAN itself is structurally valid.
- **Validate** — structure, length and the 97-mod-10 check digit, with a
  breakdown of which part failed. Does not look up the bank.

**BIC**

- **Get Bank** — the reverse of Analyze: the bank registered to a BIC, with its
  city, address and postcode. The country is read from characters 5-6 of the
  code, so none is asked for. One BIC per call.

**Country**

- **Get Many** — every IBAN country, and whether bank data is held for it.
- **Get** — one country's IBAN length, SEPA membership and whether the IBAN is
  approved for international use.

Each analysis also returns `bankCodeStatus`, which separates a bank code that
was never issued from one we simply do not hold. It only claims a code is
unallocated for countries whose national register is the complete allocation.

## Credentials

An API key from [iban-analyzer.com](https://iban-analyzer.com/ib-api/signup).
A free account includes 50 bank lookups a month and needs no card. The key is
shown on the dashboard and is sent as the `x-api-key` header.

Testing the credential calls the country list, which is not metered, so it
never spends the allowance it is checking.

## Compatibility

Tested against n8n 1.x. Requires Node.js 20.15 or later.

## Resources

- [API documentation](https://iban-analyzer.com/ib-api/api-docs)
- [OpenAPI description](https://iban-analyzer.com/openapi.json)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)

## License

[MIT](LICENSE.md)
