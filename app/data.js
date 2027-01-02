// CluckYeah content: puns, routines, how-to tips, breathing techniques, growth stages.
window.DATA = {
  promos: [
    'Fresh coffee tips at itsmejeki.com!', 'My human reviews cafés at itsmejeki.com.', 'Brew something good? Peek at itsmejeki.com.',
    'Cluck over to itsmejeki.com for coffee fun!', 'Latte art and more at itsmejeki.com.'
  ],
  puns: [
    'Cluck yeah, keep going!', 'Have an egg-cellent day!', 'Let’s wing it!', 'Peep this: you’re doing great.',
    'Don’t be chicken, stretch it out!', 'Egg-straordinary work today.', 'Feeling a little peckish?', 'You crack me up!',
    'Hatch a plan, then stretch.', 'Nest time, take a break.', 'Chick it out, you rock.', 'Shake your tail feathers!',
    'Wing it till you make it!', 'You’re one cool chick.', 'Let’s get cracking!', 'Feather-ly good job!', 'I’m egg-cited for you!',
    'No yolk, you’re doing great.', 'Beak-ause you’re awesome.', 'Coop dreams do come true.', 'Stay sunny side up!',
    'Fowl play? Never.', 'You’re poultry in motion!', 'Breathe in, cluck out.', 'Bawk to work, champ.',
    'Shell yeah, one more stretch!', 'Peck-tacular focus!', 'Roost and recharge.', 'Hen-ergy check: sip some water.',
    'Don’t count your chicks, stretch them!', 'Free-range thoughts only.', 'You make my feathers fluff!'
  ],

  routines: {
    'Sat a lot': [['Neck rolls', 30], ['Shoulder rolls', 30], ['Doorway chest opener', 30], ['Seated spinal twist', 45], ['Standing hip flexor stretch', 45], ['Wrist and forearm stretch', 30]],
    'Stiff neck': [['Neck rolls', 30], ['Ear to shoulder', 30], ['Upper trap stretch', 30], ['Shoulder rolls', 30], ['Thread the needle', 45], ['Child’s pose', 60]],
    'Tight back': [['Cat-cow', 45], ['Child’s pose', 60], ['Knees to chest', 45], ['Lying twist', 45], ['Pelvic tilts', 30], ['Glute bridge hold', 30]],
    'Sore legs': [['Hamstring stretch', 60], ['Quad stretch', 45], ['Calf stretch', 45], ['Hip flexor stretch', 60], ['Figure-four stretch', 45], ['Butterfly stretch', 45]],
    'On my feet': [['Calf stretch', 45], ['Ankle circles', 30], ['Hamstring stretch', 45], ['Figure-four stretch', 45], ['Legs up the wall', 90]],
    'Low energy': [['Deep breaths', 30], ['Neck rolls', 30], ['Cat-cow', 45], ['Child’s pose', 60], ['Legs up the wall', 90]],
    'Lymph and fascia flow': [['Heel bounces', 30], ['Light hops in place', 30], ['Shake out arms and hands', 30], ['Loose arm swings', 30], ['Rag-doll twists', 30], ['Shoulder rolls with breath', 30], ['Side reach', 30], ['Hip circles', 30], ['Neck side tilts', 30], ['Belly breaths with arm raise', 30]]
  },
  noRest: ['Lymph and fascia flow'],
  defaultRoutine: [['Neck rolls', 30], ['Shoulder stretch', 30], ['Hamstring stretch', 60], ['Hip flexor stretch', 60], ['Cat-cow', 45], ['Child’s pose', 60]],

  // Which move the chick does for each stretch (css/poses.css). Anything not listed uses the jumping jacks.
  poses: {
    'p-neck': ['Neck rolls', 'Ear to shoulder', 'Upper trap stretch', 'Neck side tilts'],
    'p-shrug': ['Shoulder rolls', 'Shoulder rolls with breath'],
    'p-reach': ['Shoulder stretch', 'Wrist and forearm stretch'],
    'p-open': ['Doorway chest opener', 'Belly breaths with arm raise'],
    'p-twist': ['Seated spinal twist', 'Rag-doll twists', 'Lying twist', 'Hip circles'],
    'p-side': ['Side reach'],
    'p-fold': ['Hamstring stretch', 'Child’s pose', 'Knees to chest', 'Butterfly stretch'],
    'p-catcow': ['Cat-cow', 'Pelvic tilts'],
    'p-lunge': ['Standing hip flexor stretch', 'Hip flexor stretch', 'Quad stretch', 'Calf stretch'],
    'p-bounce': ['Heel bounces', 'Light hops in place', 'Ankle circles'],
    'p-shake': ['Shake out arms and hands', 'Loose arm swings'],
    'p-rest': ['Legs up the wall', 'Glute bridge hold', 'Thread the needle', 'Figure-four stretch', 'Deep breaths']
  },

  // Random nudges: [line, button]. b = Breathe now, s = Stretch now, t = Thanks
  nudges: [
    ['Take a breath with me? Just one minute.', 'b'], ['Have you relaxed your shoulders yet?', 't'],
    ['Peep! Unclench that jaw.', 't'], ['Look away from the screen for 20 seconds.', 't'],
    ['Sip some water. Stay egg-stra hydrated.', 't'], ['Let’s fluff our feathers: a quick stretch?', 's'],
    ['In through the beak… I mean nose. Out slowly.', 'b'], ['You’ve been brooding a while. Break time?', 's'],
    ['Wing check: roll those shoulders back.', 's'], ['Cheep thrills: three deep breaths.', 'b'],
    ['Don’t get cooped up. Stand and stretch!', 's'], ['Feeling ruffled? Let’s breathe it out.', 'b'],
    ['Sit tall like a rooster. How’s that posture?', 't'], ['Hatch a little calm: box breathing?', 'b'],
    ['Blink, blink. Rest your eyes a moment.', 't'], ['Egg-hale… and exhale. Nice.', 'b'],
    ['Nest a minute. You’ve earned it.', 't'], ['Shake your tail feathers, then settle in.', 's'],
    ['Peck around: name five things you can see.', 't'], ['Cluck in with yourself. How are you feeling?', 't']
  ],

  // The stretch figure for each stretch (assets/figures), and a one-line tip for the running card
  figure: {
    'Neck rolls': 'assets/figures/01-neck-rolls.svg',
    'Ear to shoulder': 'assets/figures/02-ear-to-shoulder.svg',
    'Neck side tilts': 'assets/figures/03-neck-side-tilts.svg',
    'Upper trap stretch': 'assets/figures/04-upper-trap-stretch.svg',
    'Shoulder rolls': 'assets/figures/05-shoulder-rolls.svg',
    'Shoulder rolls with breath': 'assets/figures/06-shoulder-rolls-with-breath.svg',
    'Shoulder stretch': 'assets/figures/07-shoulder-stretch.svg',
    'Wrist and forearm stretch': 'assets/figures/08-wrist-and-forearm-stretch.svg',
    'Side reach': 'assets/figures/09-side-reach.svg',
    'Hip circles': 'assets/figures/10-hip-circles.svg',
    'Rag-doll twists': 'assets/figures/11-rag-doll-twists.svg',
    'Loose arm swings': 'assets/figures/12-loose-arm-swings.svg',
    'Shake out arms and hands': 'assets/figures/13-shake-out-arms-and-hands.svg',
    'Heel bounces': 'assets/figures/14-heel-bounces.svg',
    'Light hops in place': 'assets/figures/15-light-hops-in-place.svg',
    'Deep breaths': 'assets/figures/16-deep-breaths.svg',
    'Belly breaths with arm raise': 'assets/figures/17-belly-breaths-with-arm-raise.svg',
    'Ankle circles': 'assets/figures/18-ankle-circles.svg',
    'Quad stretch': 'assets/figures/19-quad-stretch.svg',
    'Doorway chest opener': 'assets/figures/20-doorway-chest-opener.svg',
    'Calf stretch': 'assets/figures/21-calf-stretch.svg',
    'Standing hip flexor stretch': 'assets/figures/22-standing-hip-flexor-stretch.svg',
    'Hamstring stretch': 'assets/figures/23-hamstring-stretch.svg',
    'Seated spinal twist': 'assets/figures/24-seated-spinal-twist.svg',
    'Butterfly stretch': 'assets/figures/25-butterfly-stretch.svg',
    'Hip flexor stretch': 'assets/figures/26-hip-flexor-stretch.svg',
    'Child’s pose': 'assets/figures/27-childs-pose.svg',
    'Cat-cow': 'assets/figures/28-cat-cow.svg',
    'Thread the needle': 'assets/figures/29-thread-the-needle.svg',
    'Knees to chest': 'assets/figures/30-knees-to-chest.svg',
    'Lying twist': 'assets/figures/31-lying-twist.svg',
    'Pelvic tilts': 'assets/figures/32-pelvic-tilts.svg',
    'Glute bridge hold': 'assets/figures/33-glute-bridge-hold.svg',
    'Figure-four stretch': 'assets/figures/34-figure-four-stretch.svg',
    'Legs up the wall': 'assets/figures/35-legs-up-the-wall.svg'
  },
  short: {
    'Neck rolls': 'Chin down, roll your head slowly side to side.',
    'Ear to shoulder': 'Tip your ear toward your shoulder.',
    'Neck side tilts': 'Tip your head side to side, shoulders loose.',
    'Upper trap stretch': 'Tip your head, pull gently with your hand.',
    'Shoulder rolls': 'Shoulders up, back and down. Slow and big.',
    'Shoulder rolls with breath': 'Breathe in up, breathe out down.',
    'Shoulder stretch': 'Hug one arm across your chest.',
    'Wrist and forearm stretch': 'Arm out, gently pull your fingers back.',
    'Side reach': 'Reach one arm up and over to the side.',
    'Hip circles': 'Hands on hips, draw slow big circles.',
    'Rag-doll twists': 'Twist side to side, arms floppy.',
    'Loose arm swings': 'Swing your arms loosely, forward and back.',
    'Shake out arms and hands': 'Shake out your arms, all the way to your fingers.',
    'Heel bounces': 'Bounce softly on the balls of your feet.',
    'Light hops in place': 'Tiny soft hops, knees soft.',
    'Deep breaths': 'In slowly through your nose, out longer.',
    'Belly breaths with arm raise': 'Arms float up as you breathe in.',
    'Ankle circles': 'Lift one foot, draw slow circles.',
    'Quad stretch': 'Hold your ankle behind you, knees together.',
    'Doorway chest opener': 'Forearms on the door frame, lean in.',
    'Calf stretch': 'Hands on the wall, step back, heel down, lean in.',
    'Standing hip flexor stretch': 'Short lunge, tuck your tail, lean forward a little.',
    'Hamstring stretch': 'Heel forward, leg straight, hinge with a flat back.',
    'Seated spinal twist': 'Sit tall, turn to look behind you.',
    'Butterfly stretch': 'Soles together, knees open, sit tall.',
    'Hip flexor stretch': 'One knee down, shift your hips forward.',
    'Child’s pose': 'Sit back on your heels, arms forward, rest.',
    'Cat-cow': 'Round up like a cat, then dip and look up.',
    'Thread the needle': 'Slide one arm under, rest your shoulder down.',
    'Knees to chest': 'Hug both knees in, rock gently.',
    'Lying twist': 'Knees to one side, look the other way.',
    'Pelvic tilts': 'Press your low back down, then release.',
    'Glute bridge hold': 'Lift your hips, squeeze, hold.',
    'Figure-four stretch': 'Cross ankle over knee, pull gently in.',
    'Legs up the wall': 'Legs up the wall, arms relaxed, breathe.'
  },

  // How to do it, and where you feel it
  how: {
    'Neck rolls': ['Drop your chin to your chest, then slowly roll your head side to side in a half circle. Keep your shoulders loose.', 'Back and sides of your neck'],
    'Shoulder rolls': ['Lift your shoulders up to your ears, roll them back and down, then forward. Go slow and big.', 'Tops of your shoulders and upper back'],
    'Shoulder stretch': ['Bring one arm across your chest and hug it in with the other arm. Switch sides halfway.', 'Back of your shoulder'],
    'Doorway chest opener': ['Put your forearms on a door frame, elbows at shoulder height, and lean gently forward.', 'Across your chest and front of your shoulders'],
    'Seated spinal twist': ['Sit tall, put one hand on the opposite knee and turn to look behind you. Switch sides halfway.', 'Along your spine and sides'],
    'Standing hip flexor stretch': ['Step one foot back into a short lunge, tuck your tail under and lean forward a little. Switch sides halfway.', 'Front of the back hip'],
    'Hip flexor stretch': ['Kneel on one knee with the other foot forward, tuck your tail under and shift your hips forward. Switch sides halfway.', 'Front of the hip on the kneeling side'],
    'Wrist and forearm stretch': ['Hold one arm straight out, palm up, and gently pull your fingers back with the other hand. Then palm down. Switch halfway.', 'Inside and top of your forearm'],
    'Ear to shoulder': ['Tip your ear toward your shoulder without lifting the shoulder. Switch sides halfway.', 'Side of your neck'],
    'Upper trap stretch': ['Tip your head to one side and gently pull it a little further with your hand, the other arm relaxed down. Switch halfway.', 'Between your neck and shoulder'],
    'Thread the needle': ['On hands and knees, slide one arm under your body along the floor and rest your shoulder down. Switch sides halfway.', 'Upper back and back of the shoulder'],
    'Child’s pose': ['Kneel, sit back on your heels and walk your hands forward until your forehead rests down. Breathe slowly.', 'Lower back, hips and shoulders'],
    'Cat-cow': ['On hands and knees, round your back up like a cat, then let your belly drop and lift your chest. Move with your breath.', 'All along your spine'],
    'Knees to chest': ['Lie on your back and hug both knees into your chest. Rock gently side to side.', 'Lower back'],
    'Lying twist': ['Lie on your back, drop both knees to one side and look the other way. Switch sides halfway.', 'Lower back and outer hip'],
    'Pelvic tilts': ['Lie on your back with knees bent and gently press your lower back into the floor, then release.', 'Lower back and belly'],
    'Glute bridge hold': ['Lie on your back, knees bent, and lift your hips up. Squeeze your glutes and hold.', 'Glutes and back of your legs'],
    'Hamstring stretch': ['Put one heel forward with the leg straight, hinge at your hips with a flat back. Switch legs halfway.', 'Back of your thigh'],
    'Quad stretch': ['Stand tall, hold one ankle behind you and keep your knees together. Hold a wall for balance. Switch halfway.', 'Front of your thigh'],
    'Calf stretch': ['Hands on a wall, step one foot back with the heel down and lean in. Switch legs halfway.', 'Back of your lower leg'],
    'Figure-four stretch': ['Lying or sitting, cross one ankle over the other knee and gently pull or lean in. Switch sides halfway.', 'Outer hip and glute'],
    'Butterfly stretch': ['Sit with the soles of your feet together and let your knees fall open. Sit tall and lean forward a little.', 'Inner thighs and hips'],
    'Ankle circles': ['Lift one foot and draw slow circles with your toes, both ways. Switch feet halfway.', 'Ankles and calves'],
    'Legs up the wall': ['Lie on your back with your legs resting up a wall. Relax your arms and breathe slowly.', 'Back of your legs; tired legs feel lighter'],
    'Deep breaths': ['Sit or stand tall. Breathe in slowly through your nose, then out longer through your mouth.', 'Belly and ribs'],
    'Heel bounces': ['Stand tall and gently bounce on the balls of your feet, heels lifting and dropping softly.', 'Calves and whole body'],
    'Light hops in place': ['Do tiny, soft hops in place, landing quietly. Keep your knees soft.', 'Legs and whole body'],
    'Shake out arms and hands': ['Let your arms hang and shake them loosely, from your shoulders to your fingertips.', 'Arms and hands'],
    'Loose arm swings': ['Swing your arms gently forward and back, or across your body, letting them stay loose.', 'Shoulders and upper back'],
    'Rag-doll twists': ['Stand with soft knees and twist side to side, letting your arms flop around your body.', 'Spine and sides'],
    'Shoulder rolls with breath': ['Breathe in as your shoulders roll up and back, breathe out as they drop down.', 'Shoulders and upper back'],
    'Side reach': ['Reach one arm up and over to the side, keeping your hips steady. Switch sides halfway.', 'Along your side'],
    'Hip circles': ['Hands on hips, draw slow big circles with your hips, both ways.', 'Hips and lower back'],
    'Neck side tilts': ['Slowly tip your head ear to shoulder, side to side, with your shoulders relaxed.', 'Sides of your neck'],
    'Belly breaths with arm raise': ['Breathe in as your arms float up, breathe out as they float down. Let your belly fill.', 'Belly, ribs and shoulders'],
    'Stretch': ['Pick any stretch that feels good and hold it gently.', 'Wherever feels tight']
  },

  study: {
    kinds: ['Study', 'Research', 'Coding', 'Reading'],
    bubble: { Study: 'Hatch a plan, then study.', Research: 'Let’s dig for clues!', Coding: 'Debugging? Egg-xactly.', Reading: 'One more chapter!' },
    mode: { Study: 'writing', Research: 'research', Coding: 'coding', Reading: 'reading' }
  },

  // phase kinds: in, hold, out, sip, rest
  techniques: [
    { name: 'Box breathing', short: 'Box', steps: [['in', 4], ['hold', 4], ['out', 4], ['hold', 4]], counts: 'In 4 · Hold 4 · Out 4 · Hold 4', what: 'Relaxes your mind and helps you stay calm and focused under pressure. Good before a busy shift or a big task.' },
    { name: '4-7-8', short: '4-7-8', steps: [['in', 4], ['hold', 7], ['out', 8]], counts: 'In 4 · Hold 7 · Out 8', what: 'Helps your body wind down and relax. Good before sleep or after a long day. Feeling lightheaded is common at first; breathe normally if it happens.' },
    { name: 'Belly breathing', short: 'Belly breathing', steps: [['in', 4], ['out', 6]], counts: 'In 4 · Out 6', what: 'Lowers everyday stress and teaches deep belly breathing. Good anytime and after a workout.' },
    { name: 'Coherent breathing', short: 'Coherent', steps: [['in', 5], ['out', 5]], counts: 'In 5 · Out 5', what: 'An even, steady rhythm for calm focus. Good for a study break.' },
    { name: 'Physiological sigh', short: 'Physiological sigh', steps: [['in', 2], ['sip', 1], ['out', 6], ['rest', 2]], counts: 'In 2 · Sip 1 · Out 6 · Rest 2', what: 'A quick way to let go of stress in the moment.' }
  ],

  stages: [
    { days: 0, key: 'egg', name: 'an egg', caption: 'An egg, waiting for your first stretch' },
    { days: 1, key: 'crack1', name: 'a first crack', caption: 'A first crack! Keep going' },
    { days: 2, key: 'about', name: 'about to hatch', caption: 'About to hatch! One more day' },
    { days: 3, key: 'tiny', name: 'a tiny chick', caption: 'A tiny chick hatched' },
    { days: 7, key: 'growing', name: 'a growing chick', caption: 'A growing chick' },
    { days: 14, key: 'young', name: 'a young chicken', caption: 'A young chicken with a little comb' },
    { days: 21, key: 'rooster', name: 'a proud rooster', caption: 'A proud rooster' }
  ],

  fonts: ['Gaegu', 'Patrick Hand', 'Itim', 'Mali', 'Sniglet', 'Grandstander', 'Fredoka', 'Nunito'],
  fontWeight: { 'Gaegu': 700, 'Patrick Hand': 400, 'Itim': 400, 'Mali': 700, 'Sniglet': 800, 'Grandstander': 800, 'Fredoka': 700, 'Nunito': 800 },

  plainColors: [['Cream', '#FFF6E0'], ['Mint', '#DDF1E4'], ['Sky', '#DCEBF7'], ['Peach', '#FBE1D3'], ['Lavender', '#E7E1F5']]
};
