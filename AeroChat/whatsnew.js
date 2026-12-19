// What's new: short notes that each player sees once, the first time they sign in after an update.
// Add the newest entry at the TOP. `at` is when the update went live: a player whose account is newer than
// an entry never sees it, and after reading the window nobody sees the same entry again (acc.newsSeen).
// `open: 'people'` adds a button that opens the colony's People tab.
module.exports = [
  {
    id: 'buyany-1', at: Date.parse('2026-12-19T07:00:00Z'), icon: '🪙', title: 'Buy any amount at the Market',
    points: [
      'At the 🪙 Galaxy Market you can now buy any amount, not just a whole lot. Type how much you want, or press Max.',
      'Twice as much costs twice as much: each piece costs its share of the lot\'s price, rounded up to whole Money.',
      'The Market still sells you as much as before each day: the lots left, counted in single pieces.',
      'Every buy lifts the price for everybody by its share of a lot, and Alien Tech still can\'t be bought.',
    ],
  },
  {
    id: 'move-1', at: Date.parse('2026-12-19T06:00:00Z'), icon: '🚚', title: 'Move people to your other colonies', open: 'people',
    points: [
      'Send a family, kids and all, or up to 6 grown-ups to another of your colonies by shuttle. Find it in the 👪 People tab.',
      'It costs Money and Food for each person: 🪙 75 per grown-up, or half an hour of your Money income if that is more, and 🌽 20. Kids travel at half price.',
      'Grown-ups start work as soon as they land, so it is the quick way to staff a new colony. A baby takes 12 hours to start work.',
      'The new colony needs a free home for them, and the old one keeps at least 2 colonists, with a grown-up.',
      'Nobody can move while raiders are on their way to either colony, and you can have 2 shuttles flying at once.',
    ],
  },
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
