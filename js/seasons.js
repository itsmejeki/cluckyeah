/* CluckYeah seasonal closet: one or more items per month, drawn in the chick's own coordinates (viewBox 4 12 112 112).
   Stretch 3 days in a month to earn that month's items; once earned they are yours to wear all year. */
(function () {
  const O = 'stroke="#8A6342" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
  const T = 'stroke="#8A6342" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
  window.SEASONS = [
    { key: 'horn', month: 1, name: 'Party horn', spot: 'bg', where: 'side', pun: 'Happy new year, peep peep!', box: [84, 66, 34, 24],
      art: `<path d="M86 88 L110 70 L114 79 Z" fill="#F7A24E" ${O}/><path d="M95 82 L99 85 M101 77 L105 81" stroke="#E15B4F" stroke-width="2" stroke-linecap="round"/><circle cx="113" cy="74" r="4" fill="#E15B4F" ${T}/>` },
    { key: 'heartb', month: 2, name: 'Heart balloon', spot: 'bg', where: 'back', pun: 'You make my heart flutter!', box: [90, 10, 32, 80],
      art: `<path d="M98 88 C104 70 96 56 106 40" fill="none" stroke="#8A6342" stroke-width="1.4" stroke-linecap="round"/><path d="M106 40 C90 30 92 12 101 13 C104 13.5 106 16 106 18 C106 16 108 13.5 111 13 C120 12 122 30 106 40Z" fill="#F48FB1" ${O}/><path d="M99 19 C100 17 101 16 103 16" fill="none" stroke="#FFFDF7" stroke-width="2" stroke-linecap="round"/>` },
    { key: 'shamrock', month: 3, name: 'Shamrock pin', spot: 'pin', where: 'on', pun: 'Feeling lucky, cluck!', box: [72, 86, 16, 18],
      art: `<g transform="translate(80 93)"><path d="M0 3 L1.5 9" fill="none" stroke="#3F8A4E" stroke-width="1.8" stroke-linecap="round"/><g fill="#6CC07A" ${T}><circle cx="-3.4" cy="-2" r="3.4"/><circle cx="3.4" cy="-2" r="3.4"/><circle cx="0" cy="3" r="3.4"/></g></g>` },
    { key: 'umbrella', month: 4, name: 'Umbrella', spot: 'bg', where: 'side', pun: 'April showers? I’m ready!', box: [-18, 40, 42, 62],
      art: `<path d="M3 58 V96 C3 102 -4 102 -4 97" fill="none" stroke="#8A6342" stroke-width="2.2" stroke-linecap="round"/><path d="M-16 58 C-16 38 22 38 22 58 C17 54 13 54 9 58 C5 54 1 54 -3 58 C-7 54 -11 54 -16 58Z" fill="#8FB4E3" ${O}/><path d="M3 40 V37" stroke="#8A6342" stroke-width="2.2" stroke-linecap="round"/>` },
    { key: 'tulip', month: 5, name: 'Tulip pin', spot: 'pin', where: 'on', pun: 'Spring has sprung!', box: [73, 85, 14, 20],
      art: `<g transform="translate(80 92)"><path d="M0 3 V10" stroke="#3F8A4E" stroke-width="1.8" stroke-linecap="round"/><path d="M-4.5 -5 L-2 -1 L0 -6 L2 -1 L4.5 -5 C5.5 1.5 2.5 4 0 4 C-2.5 4 -5.5 1.5 -4.5 -5Z" fill="#F48FB1" ${T}/></g>` },
    { key: 'beachhat', month: 6, name: 'Beach hat', spot: 'head', where: 'on', pun: 'Sun’s out, wings out!', box: [24, 24, 72, 28],
      art: `<path d="M40 45 C40 24 80 24 80 45Z" fill="#F5D65E" ${O}/><path d="M41 40 C52 37 68 37 79 40" fill="none" stroke="#E15B4F" stroke-width="4" stroke-linecap="round"/><ellipse cx="60" cy="45" rx="35" ry="6.5" fill="#F5D65E" ${O}/>` },
    { key: 'firework', month: 7, name: 'Firework pin', spot: 'pin', where: 'on', pun: 'Pop pop, peep!', box: [72, 86, 16, 16],
      art: `<g transform="translate(80 94)"><g stroke="#E15B4F" stroke-width="1.8" stroke-linecap="round"><path d="M0 -7 V-3 M0 3 V7 M-7 0 H-3 M3 0 H7 M-5 -5 L-2.5 -2.5 M5 5 L2.5 2.5 M-5 5 L-2.5 2.5 M5 -5 L2.5 -2.5"/></g><circle r="2.2" fill="#F5D65E" ${T}/></g>` },
    { key: 'melon', month: 8, name: 'Watermelon', spot: 'bg', where: 'side', pun: 'One slice for me, please!', box: [88, 96, 30, 22],
      art: `<path d="M90 98 H116 C116 110 109 116 103 116 C97 116 90 110 90 98Z" fill="#6CC07A" ${O}/><path d="M93 98 H113 C113 107 108 112.5 103 112.5 C98 112.5 93 107 93 98Z" fill="#F07A7A"/><g fill="#4A2E22"><circle cx="99" cy="103" r="1.1"/><circle cx="104" cy="106" r="1.1"/><circle cx="108" cy="102" r="1.1"/></g>` },
    { key: 'apple', month: 9, name: 'Apple', spot: 'bg', where: 'side', pun: 'An apple for the teacher… that’s you!', box: [-16, 90, 36, 30],
      art: `<path d="M2 102 C2 98 4 95 7 93" fill="none" stroke="#8A6342" stroke-width="2" stroke-linecap="round"/><path d="M7 95 C10 91 15 92 15 92 C14 96 10 97 7 95Z" fill="#6CC07A" ${T}/><path d="M2 103 C-8 95 -16 104 -13 112 C-10 121 -2 121 2 118 C6 121 14 121 17 112 C20 104 12 95 2 103Z" fill="#E15B4F" ${O}/><path d="M-8 106 C-7 103 -5 102 -3 102" fill="none" stroke="#FFFDF7" stroke-width="2" stroke-linecap="round"/>` },
    { key: 'pumpkin', month: 10, name: 'Pumpkin', spot: 'bg', where: 'side', pun: 'Pumpkin spice and everything nice!', box: [-16, 92, 36, 28],
      art: `<path d="M2 97 C2 94 4 92 7 92" fill="none" stroke="#3F8A4E" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="2" cy="108" rx="16" ry="11" fill="#F08A3C" ${O}/><path d="M2 97 V119 M-6 98 C-10 104 -10 113 -6 118 M10 98 C14 104 14 113 10 118" fill="none" ${T}/>` },
    { key: 'leafscarf', month: 11, name: 'Leaf scarf', spot: 'neck', where: 'on', pun: 'Cozy and grateful, cluck!', box: [24, 86, 72, 30],
      art: `<path d="M70 92 C72 100 72 108 70 116 L79 116 C80 108 79 99 77 92Z" fill="#C9752F" ${O}/><path d="M25 86 C44 97 76 97 95 86 L96 94 C77 106 43 106 24 94 Z" fill="#D9823B" ${O}/><path d="M44 97 C47 92 53 92 55 96 C52 99 47 100 44 97Z" fill="#F5C04A" ${T}/><path d="M36 93 l2 7 M66 97 l0 7 M84 93 l-2 7" stroke="#F3B37A" stroke-width="1.8" stroke-linecap="round"/>` },
    { key: 'santa', month: 12, name: 'Santa hat', spot: 'head', where: 'on', pun: 'Ho ho ho, peep peep!', box: [28, 16, 72, 40],
      art: `<path d="M33 48 C36 26 56 16 76 20 C86 22 92 30 90 40 C86 34 80 34 78 40 C76 44 80 46 86 48Z" fill="#E2453C" ${O}/><circle cx="91" cy="41" r="6" fill="#FFFDF7" ${O}/><rect x="30" y="44" width="60" height="10" rx="5" fill="#FFFDF7" ${O}/>` },
    { key: 'flake', month: 12, name: 'Snowflake pin', spot: 'pin', where: 'on', pun: 'Snow cool, cluck!', box: [72, 86, 16, 16],
      art: `<g transform="translate(80 94)" stroke="#5B8FC9" stroke-width="1.9" stroke-linecap="round" fill="none"><path d="M0 -7 V7 M-6 -3.5 L6 3.5 M-6 3.5 L6 -3.5"/><path d="M-2 -5.5 L0 -3.5 L2 -5.5 M-2 5.5 L0 3.5 L2 5.5"/></g>` },
    { key: 'cane', month: 12, name: 'Candy cane', spot: 'bg', where: 'side', pun: 'Sweet stretches!', box: [94, 74, 24, 46],
      art: `<path d="M100 118 V88 C100 77 113 77 113 88 V92" fill="none" stroke="#8A6342" stroke-width="9" stroke-linecap="round"/><path d="M100 118 V88 C100 77 113 77 113 88 V92" fill="none" stroke="#FFFDF7" stroke-width="5" stroke-linecap="round"/><path d="M100 118 V88 C100 77 113 77 113 88 V92" fill="none" stroke="#E2453C" stroke-width="5" stroke-dasharray="3.5 4"/>` }
  ];
})();
