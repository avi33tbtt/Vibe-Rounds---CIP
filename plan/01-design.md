# Design

A chat adapter that turns messages into values for the same assigned fields the PHR uses, through the
[EMR patient API](https://github.com/avi33tbtt/Vibe-Rounds-Contextual-EMR/blob/main/plan/06-patient-api.md). The EMR stays the only record.

- Link a chat identity to a patient with a one-time code.
- Ask for one assigned field at a time; parse number and unit.
- Show what will be saved; save only after the patient confirms.
- Unclear input or unit: ask again, never guess or convert.

The chat channel is undecided. Start with a local test chat.
