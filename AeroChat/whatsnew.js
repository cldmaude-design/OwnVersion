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
      'Kids are always safe in raids and are fed first when Food runs out. Raid reports name the grown-ups who were lost.',
      'Kids and babies have their own look, and each family wears its own suit colour.',
    ],
  },
  {
    id: 'labs-1', at: Date.parse('2026-12-19T04:59:00Z'), icon: '🔬', title: 'Expeditions, the museum and Research Labs',
    points: [
      'Signals show up on the Star Map. Send ships on expeditions and pick what they do when something happens.',
      'Fill supply orders at the Hub, collect finds for the discovery museum and throw feasts.',
      'If your Food runs out, colonists start to starve after 2 hours, so keep some crops growing. Space Carrot seeds are free.',
      'Research Labs make all your research faster, and the top research tiers need a lot more Science.',
      'The top building levels take much longer. A level that raiders knocked down goes back up at the old speed.',
    ],
  },
];
