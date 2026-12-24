# Decisions

## 2026-12-24: how a chat is linked (proposed, owner to confirm)

A patient sends the clinic's one-time invite code; once they agree, CIP calls the EMR `join` with a random account name and
password and keeps them in memory only.

**Effect to know:** the EMR keeps one account per patient, and a new invite resets the sign-in. Linking a chat
therefore ends that patient's PHR sign-in, and joining the PHR again cuts off the chat.

**Alternative:** add a separate link credential for CIP to the EMR patient API, so both can work at once. This
needs a contract change in the EMR. Decide before any real patient uses both.

## 2026-12-24: consent and unlink (proposed, owner to confirm)

The consent wording in `src/consent.js` is test text, not reviewed for any law or service. Agreements and unlinks
are written to `data/consent.jsonl` with the sender and time. Unlink makes CIP forget the account; the EMR has no
call to revoke it, so the unused account stays there until a new invite replaces it.

## 2026-12-24: urgent words (proposed, needs clinical review)

The list and message in `src/urgent.js` are a first draft in English only. Other languages, spellings and
symptoms are missed, and dangerous numbers are not checked here: the chat gets no limits from the EMR.
