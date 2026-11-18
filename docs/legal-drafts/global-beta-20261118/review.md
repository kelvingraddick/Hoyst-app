# Global beta policy review, November 18, 2026

Kelvin approved the reviewed substance on November 18, 2026 and subsequently approved the exact safety supplement. The beta chat authorized policy/deletion pages to publish independently of Android enrollment. They are live as Hosting version `b18f44c895965c38`. See [approval record](approval.md), [safety approval](safety-supplement/approval.md), and [publication evidence](../../../outputs/policy-publication-20261118/README.md).

These archived candidates were based on the then-current Hosting policies, including checkbox email signup and existing analytics disclosures. Public derivatives now appear in `hosting/` and `docs/legal-release/`, with effective dates, public links, no review decoration, and the three approved safety paragraphs. The archived approved base is unchanged; legal acknowledgment code remains unchanged.

## Reviewed changes

- Terms eligibility: replace US residency with adults 18+ who can enter the agreement in countries where the respective platform supports Hoyst's beta. State English availability and store/provider/local restrictions. Keep Georgia operator details, mandatory local protections, the existing no-exclusive-court/no-arbitration wording and all other terms.
- Terms licensing: retain Apple's license explanation and add that Google Play's applicable distribution terms apply to Android, without replacing either store's terms or mandatory consumer rights.
- Privacy eligibility: replace the two US-only availability/age statements with supported-country adults 18+ wording. The operator remains US-based.
- Privacy international processing: explicitly distinguish the US operator, processing in the US and other provider locations, differences in local law, applicable transfer requirements, how to request safeguard details, and the fact that acceptance does not waive privacy rights. No claim of EU/UK adequacy, certification or a verified transfer agreement is invented.
- Existing purposes, legal-basis categories, provider disclosures, rights/contact route, retention, content visibility, 18+ self-attestation, signup consent and opt-outs remain unchanged.

The archived [Terms candidate](terms.html), [Privacy candidate](privacy.html), and adjacent focused `.diff` files retain their historical draft metadata. The public derivatives show an effective date of November 18, 2026.

## Approval and publication boundary

Kelvin's approval has been received for these policy texts and the safety supplement. Provider processing locations/transfer arrangements and any regional disclosure or representative requirements remain release-market review items managed by the beta rollout. Store country selection alone does not establish compliance with every applicable local rule. The wording describes required safeguards; this website publication does not certify that regional requirements have been independently verified.

The policy protocol stays compatible: both native `src/features/legal/policy.ts` and server `functions/src/shared/legal.ts` continue to use `LEGAL_VERSION = '2026-10-17'`, and their acceptance predicate/record fields are untouched. This scoped availability update does not assert fresh acknowledgment from existing users. If final review requires renewed acceptance, coordinate a compatible client/server version rollout separately, not a unilateral server-ID change.

The beta chat supplied a policy-only publication instruction after verified human safety-text approval. Original live policy bytes were retained and matched to the prior Hosting manifest. Only the three reviewed policy/deletion HTML paths changed. No full-site or public Android activation was included; those gates remain separate.

## Source check

The [ICO privacy-information guidance](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/the-right-to-be-informed/what-privacy-information-should-we-provide/) identifies transfer/safeguard information and applicable rights as privacy-notice items. It also flags that guidance is under review. The [ICO international-transfer overview](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/international-transfers/a-brief-guide-to-international-transfers/) distinguishes the transfer obligation from simply making an app available. Checked November 18, 2026. These sources inform review items, not a representation that Hoyst satisfies all regional requirements.
