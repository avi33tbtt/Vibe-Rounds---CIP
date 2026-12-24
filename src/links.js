// Which chat sender is which patient account. Held in memory only, so no patient password reaches the disk;
// after a restart the patient needs a new code.
function createLinks() {
  const bySender = new Map();
  return {
    get: (sender) => bySender.get(sender),
    set: (sender, link) => bySender.set(sender, link),
    delete: (sender) => bySender.delete(sender)
  };
}

module.exports = { createLinks };
