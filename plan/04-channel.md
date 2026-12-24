# Channel choice (C3.1): proposed, not accepted

Checked 2026-12-24 from public pages. Not legal advice. Re-read the terms before use.

## Proposal

A **Telegram bot, with synthetic data and test accounts only**. No real patient data on any channel until a
lawyer has checked the channel and the facility's country.

## Telegram

[Bot developer terms](https://telegram.org/tos/bot-developers):

- Needs a privacy policy that users can easily reach, set in BotFather if the standard one does not fit (s.4).
- User data must be encrypted at rest, with the key kept elsewhere (s.4.4). **CIP does not do this yet:**
  `data/consent.jsonl` and `data/audit.jsonl` hold sender ids in plain text.
- Data must be deleted on request and when no longer needed (s.4.2). CIP has no deletion step, and its wish to
  keep consent and audit records has to be squared with this.
- The developer must follow the privacy laws that apply (s.4, s.9).
- Bot chats are not end-to-end encrypted: Telegram can process the messages.
- No rule against health data was seen in these terms. That is not permission.

## WhatsApp Business

[Business Messaging Policy](https://whatsappbusiness.com/policy/):

- Forbids telemedicine and sending or asking for health information where the law requires stronger protection
  for such data than WhatsApp gives. Whether that applies here is a legal question.
- Needs opt-in, a published privacy policy and a route to a person; outside 24 hours only approved templates.

## Law

- India: DPDP Rules 2025 notice, security and breach duties start 13 May 2027. Until then the 2011 rules under
  IT Act s.43A apply, which treat medical information as sensitive. Get this confirmed.
- Nepal and other countries: **not checked**.

## Owner to answer in writing

1. Telegram, WhatsApp or another channel?
2. Which country is the facility in?
3. Agreed: synthetic data only until the legal check?

To accept the proposal: "I accept Telegram for synthetic testing; country: ___". Then C3.2 needs a test bot token
from BotFather, given as an environment variable and never committed.
