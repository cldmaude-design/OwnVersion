// What's new: short notes that each player sees once, the first time they sign in after an update.
// Add the newest entry at the TOP. `at` is when the update went live: a player whose account is newer than
// an entry never sees it, and after reading the window nobody sees the same entry again (acc.newsSeen).
// `open: 'people'` adds a button that opens the colony's People tab.
module.exports = [
  {
    id: 'citizens-1', at: Date.parse('2026-12-19T05:00:00Z'), icon: '👪', title: 'Your colonists have lives now', open: 'people',
    points: [
      'Every colonist has a name, an age, a family and a home. Each Habitat Dome level is one family\'s home. Meet them in the new 👪 People tab.',
      'New colonists are born now, to families with room at home. Build more dome levels to make room for babies.',
      'Kids grow up fast: 1 colony year is 1 hour, and they start work at 12.',
      'Kids are always safe in raids. Raid reports now name the grown-ups who were lost.',
      'Kids and babies have their own look, and each family wears its own suit colour.',
    ],
  },
];
