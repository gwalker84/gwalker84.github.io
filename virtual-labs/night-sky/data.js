/* Night Sky Planetarium: facts and missions. Times are Marble City, Oklahoma clock time. */
var NS = window.NS = {};
NS.CON = {
  UMa: ['Ursa Major', 'the Great Bear', 'Its seven brightest stars make the Big Dipper. In spring evenings it rides high in the north.'],
  UMi: ['Ursa Minor', 'the Little Bear', 'Holds the Little Dipper. Polaris, the North Star, is the end of its handle.'],
  Cas: ['Cassiopeia', 'the Queen', 'Five stars shaped like a W or M. It sits across Polaris from the Big Dipper, so one of them is always up.'],
  Cep: ['Cepheus', 'the King', 'A faint house shape next to Cassiopeia, near the North Star.'],
  Dra: ['Draco', 'the Dragon', 'A long, faint dragon that winds between the Big and Little Dippers.'],
  Ori: ['Orion', 'the Hunter', 'The best-known winter constellation. Three stars in a row make his belt. Red Betelgeuse is a shoulder and blue-white Rigel is a foot.'],
  Tau: ['Taurus', 'the Bull', 'A V-shaped face with orange Aldebaran as the eye. The Pleiades star cluster rides on its back. A zodiac constellation.'],
  Gem: ['Gemini', 'the Twins', 'Two stick-figure twins. Their heads are the stars Castor and Pollux. A zodiac constellation.'],
  CMa: ['Canis Major', 'the Big Dog', 'Orion\'s dog. It holds Sirius, the brightest star in the night sky.'],
  CMi: ['Canis Minor', 'the Little Dog', 'Only two easy stars, but one is bright Procyon.'],
  Aur: ['Auriga', 'the Charioteer', 'A five-sided shape high in winter, with yellow Capella.'],
  Per: ['Perseus', 'the Hero', 'Home of Algol, the "Demon Star," which dims every few days when a companion star passes in front of it. The Perseid meteors seem to come from here in August.'],
  Leo: ['Leo', 'the Lion', 'A backward question mark makes the lion\'s head and mane, with Regulus at the bottom. A spring zodiac constellation.'],
  Vir: ['Virgo', 'the Maiden', 'A large zodiac constellation with blue-white Spica. "Follow the arc to Arcturus, then speed on to Spica."'],
  Boo: ['Boötes', 'the Herdsman', 'Shaped like a kite or an ice-cream cone. Orange Arcturus sits at the bottom.'],
  CrB: ['Corona Borealis', 'the Northern Crown', 'A small half circle of stars shaped like a crown.'],
  Her: ['Hercules', 'the Strongman', 'Look for the four-star "Keystone" in the middle. A huge ball of stars called M13 is hidden there.'],
  Lyr: ['Lyra', 'the Harp', 'A small constellation with very bright Vega, one corner of the Summer Triangle.'],
  Cyg: ['Cygnus', 'the Swan', 'A swan flying along the Milky Way. Also called the Northern Cross. Deneb is its tail.'],
  Aql: ['Aquila', 'the Eagle', 'An eagle with bright Altair, one corner of the Summer Triangle.'],
  Sco: ['Scorpius', 'the Scorpion', 'A summer zodiac constellation that really looks like its name. Red Antares is its heart. From Oklahoma it stays low in the south.'],
  Sgr: ['Sagittarius', 'the Archer', 'Its brightest stars look like a teapot. The center of our Milky Way galaxy lies in this direction. A zodiac constellation.'],
  Peg: ['Pegasus', 'the Winged Horse', 'Look for the Great Square, four stars in a big box, high on fall evenings.'],
  And: ['Andromeda', 'the Princess', 'A chain of stars off the Great Square. The Andromeda Galaxy, 2.5 million light-years away, is the farthest thing most people can see without a telescope.'],
  Ari: ['Aries', 'the Ram', 'A small, bent line of stars. A zodiac constellation.'],
  Cnc: ['Cancer', 'the Crab', 'The faintest zodiac constellation, between Gemini and Leo.'],
  Lib: ['Libra', 'the Scales', 'A zodiac constellation between Virgo and Scorpius.'],
  Cap: ['Capricornus', 'the Sea Goat', 'A faint triangle-shaped zodiac constellation in late summer and fall.'],
  Aqr: ['Aquarius', 'the Water Bearer', 'A faint zodiac constellation in fall skies.'],
  Psc: ['Pisces', 'the Fish', 'Two fish tied together, a faint zodiac constellation near the Great Square.'],
  Lep: ['Lepus', 'the Hare', 'A rabbit hiding under Orion\'s feet.'],
  Oph: ['Ophiuchus', 'the Serpent Bearer', 'A big, faint shape. The Sun passes through it each December, even though it is not one of the 12 zodiac signs.']
};
NS.ZODIAC = ['Ari', 'Tau', 'Gem', 'Cnc', 'Leo', 'Vir', 'Lib', 'Sco', 'Sgr', 'Cap', 'Aqr', 'Psc'];
/* light-years, color, fact */
NS.STAR = {
  Sirius: [8.6, 'blue-white', 'The brightest star in the night sky. It looks bright mostly because it is so close, only 8.6 light-years away.'],
  Canopus: [310, 'white', 'The second brightest star at night. From Oklahoma it barely peeks above the southern horizon.'],
  Arcturus: [37, 'orange', 'An orange giant star and the brightest star in spring and summer evening skies.'],
  Vega: [25, 'blue-white', 'One corner of the Summer Triangle. In about 12,000 years Earth\'s wobble will make Vega the North Star.'],
  Capella: [43, 'yellow', 'Actually two yellow giant stars orbiting each other, so close together they look like one star.'],
  Rigel: [860, 'blue-white', 'A blue supergiant that gives off tens of thousands of times more light than the Sun. It looks dimmer than Sirius only because it is about 100 times farther away.'],
  Procyon: [11.5, 'yellow-white', 'One of the closest bright stars, only 11.5 light-years away.'],
  Betelgeuse: [550, 'red', 'A red supergiant so big that it would swallow Mars\'s orbit if it replaced the Sun. Red stars are cooler than blue stars.'],
  Altair: [17, 'white', 'One corner of the Summer Triangle. It spins so fast that it bulges out at its middle.'],
  Aldebaran: [65, 'orange', 'The orange eye of Taurus the Bull.'],
  Antares: [550, 'red', 'The red heart of Scorpius. Its name means "rival of Mars" because it is about the same color.'],
  Spica: [250, 'blue-white', 'A hot blue star in Virgo.'],
  Pollux: [34, 'orange', 'The brighter twin of Gemini. A planet has been found orbiting it.'],
  Fomalhaut: [25, 'white', 'A lonely bright star low in the south on fall evenings.'],
  Deneb: [2600, 'white', 'One of the most distant stars you can see without a telescope, about 2,600 light-years away. To look that bright from so far, it must give off a huge amount of light.'],
  Regulus: [79, 'blue-white', 'The heart of Leo the Lion, at the bottom of the backward question mark.'],
  Castor: [51, 'white', 'The other twin in Gemini. Through a telescope it is six stars orbiting each other.'],
  Polaris: [430, 'yellow-white', 'The North Star. It sits almost exactly above Earth\'s North Pole, so it barely moves while every other star circles around it.'],
  Dubhe: [123, 'orange', 'One of the two pointer stars at the end of the Big Dipper\'s bowl.'],
  Merak: [79, 'white', 'A pointer star: draw a line from Merak through Dubhe and keep going to reach Polaris.'],
  Mizar: [83, 'white', 'The middle star in the Big Dipper\'s handle. People with sharp eyes can see a faint partner star, Alcor, right next to it.'],
  Alkaid: [104, 'blue-white', 'The star at the end of the Big Dipper\'s handle.'],
  Alcyone: [440, 'blue-white', 'The brightest star of the Pleiades, the Seven Sisters star cluster.'],
  Algol: [90, 'blue-white', 'The "Demon Star." It dims for a few hours every 2.9 days when a dimmer partner star passes in front of it.'],
  Alnilam: [2000, 'blue-white', 'The middle star of Orion\'s belt.'],
  Bellatrix: [250, 'blue-white', 'Orion\'s other shoulder.'],
  Kochab: [130, 'orange', 'The bright star at the end of the Little Dipper\'s bowl.']
};
NS.PLANET = {
  Mercury: ['☿', '#c8b8a6', 'The closest planet to the Sun. It never gets far from the Sun in our sky, so look for it low in the twilight just after sunset or before sunrise.'],
  Venus: ['♀', '#fff6d0', 'The brightest planet, covered in shiny clouds. People call it the morning star or evening star because it shows up near sunrise or sunset.'],
  Mars: ['♂', '#ff8c5a', 'The Red Planet. Rusty dust makes it look orange-red. It is brightest when Earth passes it, about every 26 months.'],
  Jupiter: ['♃', '#ffe8b8', 'The biggest planet. Even small binoculars can show four of its moons as tiny dots in a line.'],
  Saturn: ['♄', '#f4dc98', 'The ringed planet. Its rings are made of ice and rock. A small telescope shows them.']
};
NS.CLUSTER = { Pleiades: { ra: 56.75, dec: 24.12, r: 1.4, n: 'the Pleiades (Seven Sisters)', f: 'A group of young blue stars about 440 light-years away. Most people can count six or seven of them.' } };
NS.ASTER = {
  dipper: { n: 'the Big Dipper', stars: ['Alkaid', 'Mizar', 'Alioth', 'Megrez', 'Phecda', 'Merak', 'Dubhe', 'Megrez'] },
  triangle: { n: 'the Summer Triangle', stars: ['Vega', 'Deneb', 'Altair', 'Vega'] }
};
NS.LINKS = [
  ['/virtual-labs/moon-phases/', '🌗 Moon Phases & Eclipses'],
  ['/sun-moon-earth/', '🌎 Sun, Moon & Earth Patterns'],
  ['/sun-and-stars/', '☀️ The Sun & Other Stars'],
  ['/virtual-labs/shadow-tracker/', '🕒 Shadow Tracker'],
  ['/virtual-labs/gravity-orbits/', '🪐 Gravity & Orbits'],
  ['/virtual-labs/scale-explorer/', '📏 Scale Explorer']
];
/* Mission steps.
   v: sky setup {y,m (1-12),d,t ("21:00", hours past 24 for after midnight), look (N,E,S,W,NE,... or "up"), alt, fov, lock, lines, names, ecl, trails, sun}
   find: target {con|star|planet|cluster|aster}. q: question [prompt, [answers, first is right], why]. do: an action to finish before going on. */
NS.CH = [
  { id: 'north', e: '🧭', n: 'Find the North Star', s: 'Use the Big Dipper to find Polaris, then watch the whole sky turn around it.', std: '5.ESS1.2', steps: [
    { k: 'info', v: { y: 2027, m: 3, d: 20, t: '21:00', look: 'N', fov: 110 }, tx: 'It is 9:00 on a March night in Marble City and you are looking north. Drag the sky to look around. Tap any star to learn about it.' },
    { k: 'find', tg: { aster: 'dipper' }, p: 'Find the Big Dipper. It looks like a big spoon or a pot with a long, bent handle.', hint: 'Look high in the northeast. Seven bright stars: four make the bowl, three make the handle.', std: '5.ESS1.2' },
    { k: 'find', tg: { star: 'Polaris' }, p: 'Now find Polaris, the North Star. Draw a line from the two stars at the end of the bowl (Merak, then Dubhe) and keep going about five times as far.', hint: 'Polaris is not very bright. It sits by itself, straight above the N on the horizon.', std: '5.ESS1.2' },
    { k: 'q', q: ['Tap Polaris and read its height. About how high above the northern horizon is it?', ['About 36°', 'About 0°, right on the horizon', 'About 60°', 'Straight overhead, 90°'], 'Marble City is about 36° north of the equator, and Polaris is about 36° up. The height of the North Star always matches your latitude.'], std: '5.ESS1.2' },
    { k: 'do', v: { trails: true }, p: 'Press ▶ Play the night and watch for a while. Star trails are on, so each star draws its path.', need: 'played', std: '' },
    { k: 'q', q: ['Looking north, which way do the stars turn around Polaris?', ['Counterclockwise, the opposite way a clock turns', 'Clockwise, the same way a clock turns', 'They do not move at all', 'They bounce up and down'], 'Facing north, the stars turn counterclockwise around Polaris, one full circle about every 24 hours.'], std: '5.ESS1.2' },
    { k: 'q', q: ['Why do the stars seem to circle around Polaris during the night?', ['Earth spins on its axis, and Polaris is almost right above the North Pole', 'The stars orbit around Polaris', 'Earth orbits the Sun once each night', 'The Moon pulls the stars around'], 'The stars are not really moving around us. Earth spins once a day, and its axis points almost straight at Polaris.'], std: '5.ESS1.2' },
    { k: 'q', q: ['From Oklahoma, Cassiopeia and the Little Dipper never set, but Orion rises and sets every day. Why?', ['Stars close to Polaris make small circles that never dip below our horizon', 'Cassiopeia\'s stars are brighter', 'Cassiopeia is closer to Earth', 'Orion is falling out of the sky'], 'Stars near the North Star make small circles that stay above the horizon all night. Stars farther south make big circles that dip below it, so they rise and set.'], std: '5.ESS1.2' }
  ] },
  { id: 'winter', e: '❄️', n: 'The Winter Sky', s: 'Find Orion the Hunter, Sirius, the Bull and the Seven Sisters on a January night.', std: '5.ESS1.2 · 5.ESS1.1', steps: [
    { k: 'info', v: { y: 2027, m: 1, d: 15, t: '21:00', look: 'S', alt: 35, fov: 110 }, tx: 'January 15, 9:00 at night, looking south. Winter skies have more bright stars than any other season.' },
    { k: 'find', tg: { con: 'Ori' }, p: 'Find Orion the Hunter. Look for three bright stars in a short, straight row: his belt.', hint: 'Orion is high in the southeast, more than halfway up the sky. The belt is in the middle of a big box of four bright stars.', std: '5.ESS1.2' },
    { k: 'find', tg: { star: 'Betelgeuse' }, p: 'Find Betelgeuse, Orion\'s reddish shoulder star.', hint: 'It is the top-left corner of Orion\'s box and has an orange-red color.', std: '5.ESS1.2' },
    { k: 'q', q: ['Betelgeuse looks red and Rigel looks blue-white. What does a star\'s color tell you?', ['How hot it is: red stars are cooler, blue stars are hotter', 'How close it is', 'How old the light is', 'Nothing, the colors are random'], 'Star color is a thermometer. Red stars are the coolest (about 3,000 °C) and blue stars the hottest (over 10,000 °C).'], std: '5.ESS1.1' },
    { k: 'find', tg: { star: 'Sirius' }, p: 'Follow Orion\'s belt down and to the left. The very bright star it points to is Sirius. Find it.', hint: 'Sirius is the brightest star in the whole night sky, lower and to the left of Orion.', std: '5.ESS1.2' },
    { k: 'find', v: { look: 'S', alt: 50 }, tg: { con: 'Tau' }, p: 'Follow the belt the other way, up and to the right, to an orange star in a V of stars. That is Taurus the Bull. Find Taurus.', hint: 'Up and right from Orion\'s belt. The orange star is Aldebaran, the bull\'s eye.', std: '5.ESS1.2' },
    { k: 'find', v: { look: 'SW', alt: 60 }, tg: { cluster: 'Pleiades' }, p: 'Keep going past Taurus, almost straight overhead, to a tiny, misty clump of stars: the Pleiades, or Seven Sisters. Find them.', hint: 'A small dipper-shaped cluster up and to the right of Aldebaran, near the top of the sky.', std: '5.ESS1.2' },
    { k: 'find', v: { look: 'E', alt: 40 }, tg: { con: 'Gem' }, p: 'Last one: turn to the east and find Gemini, the Twins, with the two bright stars Castor and Pollux.', hint: 'High in the east, up and to the left of Orion. Two bright stars side by side are the twins\' heads.', std: '5.ESS1.2' },
    { k: 'q', q: ['Sirius is the brightest star in our night sky. Why does it look so much dimmer than the Sun?', ['It is about 540,000 times farther away than the Sun', 'It is much smaller than every other star', 'It is not really a star', 'It only shines at night'], 'Sirius actually gives off about 25 times more light than the Sun. It looks dim because it is 8.6 light-years away, and the Sun is only 8 light-minutes away.'], std: '5.ESS1.1' }
  ] },
  { id: 'summer', e: '🌻', n: 'The Summer Sky', s: 'Find the Scorpion, the Summer Triangle, and discover where Orion went.', std: '5.ESS1.2', steps: [
    { k: 'info', v: { y: 2027, m: 7, d: 15, t: '22:00', look: 'S', fov: 110 }, tx: 'July 15, 10:00 at night, looking south. Summer nights are short, so the sky gets dark late.' },
    { k: 'find', tg: { con: 'Sco' }, p: 'Find Scorpius, the Scorpion. It is a long curve of stars with a hooked tail and a red star at its heart.', hint: 'Low in the south, a little to the right. From Oklahoma the tail almost touches the horizon.', std: '5.ESS1.2' },
    { k: 'find', tg: { star: 'Antares' }, p: 'Find Antares, the red heart of the Scorpion.', hint: 'The brightest star in Scorpius, with a reddish color.', std: '5.ESS1.2' },
    { k: 'find', tg: { con: 'Sgr' }, p: 'Just left of the Scorpion\'s tail is a group of stars shaped like a teapot. That is Sagittarius. Find it.', hint: 'Low in the south, to the left of Scorpius.', std: '5.ESS1.2' },
    { k: 'info', v: { look: 'E', alt: 50, fov: 120 }, tx: 'Now turn to face east and look up high.' },
    { k: 'find', tg: { aster: 'triangle' }, p: 'Three bright stars make a giant triangle high in the east: Vega, Deneb and Altair. Find the Summer Triangle by tapping any of them.', hint: 'Vega is the brightest and highest. Deneb is to its left and Altair is lower down.', std: '5.ESS1.2' },
    { k: 'find', tg: { con: 'Cyg' }, p: 'Deneb is the tail of Cygnus the Swan, which flies down the middle of the triangle. Find Cygnus.', hint: 'Its stars make a big cross starting at Deneb.', std: '5.ESS1.2' },
    { k: 'do', p: 'Where is Orion in July? Move the time slider through the whole night and look in every direction. Then press Done.', need: 'scanned', std: '' },
    { k: 'q', q: ['In July, when is Orion above the horizon?', ['Mostly during the day, so sunlight hides it', 'All night long', 'Only at midnight', 'It never rises in summer'], 'In summer Orion is up during the day. It is still there, but the Sun\'s light hides it. In August it starts rising just before dawn.'], std: '5.ESS1.2' }
  ] },
  { id: 'seasons', e: '🌍', n: 'Why the Sky Changes', s: 'Track Orion through the year and see how Earth\'s orbit changes the night sky.', std: '5.ESS1.2 · 8.ESS1.1', steps: [
    { k: 'info', v: { y: 2027, m: 1, d: 15, t: '21:00', look: 'S', fov: 120 }, tx: 'Look at the orbit map in the panel. At night you are on the side of Earth facing away from the Sun, so you see the stars in that direction. As Earth moves around the Sun, the night side faces different stars.' },
    { k: 'table', p: 'Check the sky at 9:00 p.m. on the 15th of each month. Tap a month, look for Orion, then mark whether Orion is up in a dark sky.', months: [1, 3, 5, 7, 9, 12], std: '5.ESS1.2' },
    { k: 'q', q: ['Why can\'t we see Orion on summer nights?', ['In summer the Sun is between Earth and Orion, so Orion is up in the daytime', 'Orion moves away from Earth in summer', 'Clouds always cover Orion in summer', 'Orion only shines in cold weather'], 'Earth orbits the Sun once a year. In summer our night side faces away from Orion, and Orion is behind the Sun, up during the day.'], std: '8.ESS1.1' },
    { k: 'do', v: { m: 1, d: 15, t: '21:00', look: 'S' }, p: 'Remember how the sky looks now: January 15 at 9:00 p.m. Now change the date to February 15 and move the time until the sky looks the same. Press Done when it matches.', need: 'febmatch', std: '' },
    { k: 'q', q: ['On February 15 the same stars were in the same place at about 7:00 p.m. instead of 9:00 p.m. What does this show?', ['Stars rise about 2 hours earlier each month, or 4 minutes earlier each night', 'Stars rise later each month', 'The stars changed places', 'Clocks are wrong in February'], 'Because Earth moves along its orbit, each star rises about 4 minutes earlier every night. That adds up to 2 hours a month and a whole day in a year.'], std: '5.ESS1.2' },
    { k: 'q', q: ['Leo the Lion is high in the south on April evenings. Use the orbit map: in which month is the Sun in front of Leo, so Leo is hidden all night?', ['September', 'April', 'February', 'December'], 'The Sun is in front of Leo from about August 10 to September 16. Then Leo is up only during the day. Try September in the sky to check.'], std: '5.ESS1.2' },
    { k: 'q', q: ['Which sentence best explains why we see different constellations in different seasons?', ['Earth orbits the Sun, so our night side faces a different part of space each season', 'Earth spins faster in winter', 'The constellations orbit Earth once a year', 'The Moon blocks different stars each season'], 'Earth\'s spin makes stars rise and set each night. Earth\'s orbit around the Sun changes which stars are up at night through the year.'], std: '8.ESS1.1' }
  ] },
  { id: 'planets', e: '🪐', n: 'Planet Hunt', s: 'Find the planets in a real 2027 sky and see how they wander among the stars.', std: '5.ESS1.2 · 8.ESS1.3', steps: [
    { k: 'info', v: { y: 2027, m: 2, d: 9, t: '20:00', look: 'E', fov: 120, ecl: true }, tx: 'February 9, 2027, 8:00 at night, looking east. The yellow dashed line is the ecliptic, the path the Sun takes across our sky. Planets orbit the Sun in nearly the same flat plane as Earth, so they always stay close to this line.' },
    { k: 'find', tg: { planet: 'Jupiter' }, p: 'Find Jupiter. It is the brightest point of light in the east tonight and it does not twinkle much.', hint: 'Look in the east about a quarter of the way up, near the dashed line.', std: '5.ESS1.2' },
    { k: 'find', tg: { planet: 'Mars' }, p: 'Find Mars, the orange-red planet, lower in the east.', hint: 'Below and to the left of Jupiter, near the dashed line, with an orange color.', std: '5.ESS1.2' },
    { k: 'q', q: ['Planets do not make their own light. Why can we see them?', ['They reflect sunlight', 'They burn like stars', 'They are lit by the Moon', 'They glow from heat inside'], 'Planets, like the Moon, shine by reflecting light from the Sun.'], std: '8.ESS1.3' },
    { k: 'info', v: { look: 'W', fov: 120 }, tx: 'Now turn around to face west.' },
    { k: 'find', tg: { planet: 'Saturn' }, p: 'Find Saturn, a steady yellowish planet in the west.', hint: 'In the west, near the dashed line, about a quarter of the way up.', std: '5.ESS1.2' },
    { k: 'do', v: { look: 'S', alt: 45, fov: 120 }, p: 'Planet means "wanderer." Watch Mars wander: change the date to April 10, 2027, set the time to 9:00 p.m., and find Mars high in the south near Leo. Tap Mars, then press Done.', need: 'aprmars', std: '' },
    { k: 'q', q: ['Compared to the stars of Leo, what did Mars do between February and April?', ['It moved to a new spot among the stars', 'It stayed in exactly the same spot among the stars', 'It disappeared', 'It turned into a star'], 'Stars keep the same patterns for thousands of years, but planets change their spot among the stars as they and Earth orbit the Sun.'], std: '5.ESS1.2' },
    { k: 'find', v: { y: 2027, m: 2, d: 9, t: '29:45', look: 'SE', fov: 110 }, tg: { planet: 'Venus' }, p: 'Venus is the morning star this winter. It is now 5:45 the next morning, looking southeast. Find Venus.', hint: 'Very bright, low in the southeast, near the dashed line.', std: '5.ESS1.2' },
    { k: 'q', q: ['Why is Venus only seen near sunrise or sunset, never at midnight?', ['Its orbit is inside Earth\'s, so it always stays near the Sun in our sky', 'It is too small to see at midnight', 'It only reflects moonlight', 'It orbits Earth'], 'Venus is closer to the Sun than Earth is. From here it never gets far from the Sun, so we see it in the evening or morning twilight.'], std: '8.ESS1.3' }
  ] },
  { id: 'bright', e: '⭐', n: 'Bright or Close?', s: 'Find out why the Sun outshines every other star, and what Sirius and Rigel have to do with it.', std: '5.ESS1.1', steps: [
    { k: 'info', v: { y: 2027, m: 1, d: 15, t: '21:00', look: 'S', alt: 35, fov: 110 }, tx: 'Back to a January night. How bright a star looks depends on two things: how much light it really gives off, and how far away it is.' },
    { k: 'find', tg: { star: 'Rigel' }, p: 'Find Rigel, the bright blue-white star at Orion\'s foot.', hint: 'The lower-right corner of Orion\'s box.', std: '5.ESS1.1' },
    { k: 'find', tg: { star: 'Sirius' }, p: 'Find Sirius again.', hint: 'Follow Orion\'s belt down and to the left.', std: '5.ESS1.1' },
    { k: 'q', q: ['Rigel gives off tens of thousands of times more light than the Sun. Sirius gives off only about 25 times more. Why does Sirius look brighter to us?', ['Sirius is about 100 times closer to Earth', 'Sirius is a bigger star', 'Rigel is hidden by clouds', 'Sirius is closer to the Moon'], 'Rigel is about 860 light-years away and Sirius only 8.6. The closer a light is, the brighter it looks.'], std: '5.ESS1.1' },
    { k: 'sun', p: 'Move the Sun farther away with the slider and watch how bright it looks compared with other stars. Slide it all the way to the distance of Sirius.', std: '' },
    { k: 'q', q: ['If the Sun were as far away as Sirius, how would it look in our night sky?', ['Like an ordinary star, about as bright as the North Star', 'Still too bright to look at', 'Brighter than the full Moon', 'Completely invisible'], 'At 8.6 light-years away the Sun would look about as bright as Polaris. The Sun is not special for its brightness. It is special because it is so close to us.'], std: '5.ESS1.1' },
    { k: 'q', q: ['Two flashlights are exactly the same. One is 10 meters away and one is 100 meters away. Which looks brighter?', ['The one 10 meters away', 'The one 100 meters away', 'They look the same', 'You cannot tell'], 'Light spreads out as it travels, so the same light looks dimmer from farther away. Stars work the same way.'], std: '5.ESS1.1' },
    { k: 'q', q: ['Deneb, in the Summer Triangle, looks about as bright as Altair, but it is about 150 times farther away. What does that tell you about Deneb?', ['It gives off much more light than Altair', 'It gives off less light than Altair', 'It is the same kind of star as Altair', 'It is closer than it looks'], 'To look just as bright from so much farther away, Deneb must give off far more light. It is one of the most powerful stars you can see.'], std: '5.ESS1.1' }
  ] },
  { id: 'detective', e: '🕵️', n: 'Sky Detective', s: 'Read the sky like an astronomer: tell the season, direction and time from what you see.', std: '5.ESS1.2 · 8.ESS1.1', steps: [
    { k: 'q', v: { y: 2027, m: 1, d: 20, t: '21:00', look: 'S', alt: 40, fov: 110, lock: true, names: false }, q: ['Case 1: This is the 9:00 p.m. sky from Marble City. Orion is high in the south. What season is it?', ['Winter', 'Spring', 'Summer', 'Fall'], 'Orion is high on winter evenings.'], std: '5.ESS1.2' },
    { k: 'q', v: { y: 2027, m: 7, d: 20, t: '22:00', look: 'S', alt: 22, fov: 110, lock: true, names: false }, q: ['Case 2: Scorpius is low in the south at 10:00 p.m. What season is it?', ['Summer', 'Winter', 'Fall', 'Spring'], 'The Scorpion crawls along the southern horizon on summer nights.'], std: '5.ESS1.2' },
    { k: 'q', v: { y: 2027, m: 4, d: 15, t: '21:30', look: 'S', alt: 45, fov: 110, lock: true, names: false }, q: ['Case 3: Leo the Lion is high in the south at 9:30 p.m. What season is it?', ['Spring', 'Fall', 'Winter', 'Summer'], 'Leo is the spring constellation.'], std: '5.ESS1.2' },
    { k: 'q', v: { y: 2027, m: 10, d: 20, t: '21:00', look: 'N', alt: 35, fov: 110, lock: true, names: false }, q: ['Case 4: You see a W-shaped constellation, and a dim star that stays put while everything else circles it. Which way are you facing?', ['North', 'South', 'East', 'West'], 'The star that stays put is Polaris, which is always in the north. The W is Cassiopeia.'], std: '5.ESS1.2' },
    { k: 'q', v: { y: 2027, m: 1, d: 21, t: '26:00', look: 'W', fov: 110, lock: true, names: false }, q: ['Case 5: In Case 1, Orion was high in the south at 9:00 p.m. Now Orion is low in the west. What changed?', ['It is later the same night, and Earth\'s spin has carried Orion west', 'It is earlier in the evening', 'It is a different year', 'Orion moved closer to Earth'], 'Stars rise in the east and set in the west as Earth spins, just like the Sun. This is 2:00 a.m.'], std: '5.ESS1.2' },
    { k: 'q', v: { y: 2027, m: 1, d: 20, t: '12:30', look: 'S', alt: 40, fov: 110, lock: true, names: false }, q: ['Case 6: It is 12:30 in the afternoon on the same day as Case 1. A student says the stars turn off in the daytime. What really happens to the stars during the day?', ['They are still up there, but sunlight scattered by our air hides them', 'They stop shining until night', 'The Moon covers them during the day', 'They move to the other side of the Sun every morning'], 'Our air scatters sunlight and makes the bright blue sky, which hides the much dimmer stars. Turn on Hide the sunlight in Explore to see them in the daytime.'], std: '5.ESS1.2' }
  ] }
];
