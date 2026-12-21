/* Mars Rover Mission data: parts, missions, maps and questions. Logic is in game.js. */
const G_MARS=3.7, G_EARTH=9.8, BAT=20, MAXCMD=6, LAUNCH_MAX=1400, TEST_COST=5;

/* Parts. kg = mass, c = cost in millions of dollars */
const PARTS={
 chassis:{t:"Body",k:"The frame holds everything. Bigger bodies carry more instruments but add mass.",o:[
  {id:"scout",n:"Scout body",kg:60,c:20,slots:2,d:"Small and light, like Sojourner. Room for 2 instruments."},
  {id:"explorer",n:"Explorer body",kg:150,c:40,slots:4,d:"Golf-cart size, like Spirit and Opportunity. Room for 4 instruments."},
  {id:"heavy",n:"Mobile lab body",kg:350,c:70,slots:5,d:"Car size, like Curiosity and Perseverance. Room for 5 instruments."}]},
 wheels:{t:"Wheels",k:"Mars has soft sand, rocks and steep slopes.",o:[
  {id:"small",n:"Small wheels",kg:10,c:5,d:"Cheap and light. Sink in sand and can't climb over rocks."},
  {id:"rocker",n:"Rocker-bogie (6 wheels)",kg:40,c:15,d:"Six wheels on rocking arms. Rolls over rocks and through sand."},
  {id:"big",n:"Big aluminum wheels",kg:70,c:25,d:"Six large wheels. Rocks, sand, and climbs hills with less power."}]},
 power:{t:"Power",k:"Every move and every instrument uses battery power. The battery holds "+BAT+" units.",o:[
  {id:"solar",n:"Solar panels",kg:20,c:10,pw:8,d:"+8 power each sol (Mars day) in full sun. Less in dust storms and near the poles."},
  {id:"bigsolar",n:"Large solar panels",kg:40,c:18,pw:14,d:"+14 power each sol in full sun. Less in dust storms and near the poles."},
  {id:"rtg",n:"Nuclear power (RTG)",kg:45,c:55,pw:10,nuc:true,d:"+10 power every sol from the heat of decaying plutonium. Storms and cold don't matter, and its heat keeps the rover warm."}]},
 inst:{t:"Science instruments",k:"Pick the tools your science goals need. Each takes one slot on the body.",multi:true,o:[
  {id:"camera",n:"Camera mast",kg:5,c:5,e:1,ic:"📷",d:"Color photos and close-ups. Uses 1 power."},
  {id:"spectro",n:"Laser spectrometer",kg:10,c:15,e:2,ic:"🔦",d:"Zaps a rock with a laser to tell what it is made of. Uses 2 power."},
  {id:"drill",n:"Rock drill",kg:30,c:20,e:4,ic:"🪛",d:"Drills inside rocks to collect powder or a core sample. Uses 4 power."},
  {id:"radar",n:"Ground radar",kg:15,c:12,e:2,ic:"📡",d:"Sees layers and ice under the ground. Uses 2 power."},
  {id:"weather",n:"Weather station",kg:5,c:6,e:1,ic:"🌡️",d:"Measures temperature, wind, air pressure and dust. Uses 1 power."}]},
 chute:{t:"Parachute",k:"Mars air is thin, so a parachute only slows you part way. A heavier lander falls faster.",o:[
  {id:"std",n:"Standard parachute",kg:40,c:8,A:1,d:"16 meters wide."},
  {id:"bigchute",n:"Giant parachute",kg:70,c:14,A:1.8,d:"21 meters wide, as big as Curiosity's. Catches more air, so it pushes up harder."}]},
 rockets:{t:"Braking rockets",k:"Rockets push up to slow the lander after the parachute. The same push slows a light lander more than a heavy one.",o:[
  {id:"none",n:"No rockets",kg:0,c:0,F:0,t:0,d:"Saves money and mass."},
  {id:"small",n:"Small rockets",kg:60,c:15,F:6000,t:8,d:"6,000 newtons of push for 8 seconds."},
  {id:"bigrk",n:"Big rockets",kg:120,c:30,F:15000,t:10,d:"15,000 newtons of push for 10 seconds."}]},
 land:{t:"Landing system",k:"The last few meters. Each system can soak up only so much kinetic energy.",o:[
  {id:"airbags",n:"Airbags",kg:100,c:15,floor:12,lim:25,d:"Bounce to a stop. Rockets cut off 20 m up, so you hit at least 12 m/s. Absorbs up to 25 kJ. Lands in a wide zone."},
  {id:"legs",n:"Landing legs",kg:60,c:28,floor:2,lim:12,d:"Crushable legs. Rockets can slow you to 2 m/s. Absorbs up to 12 kJ. Lands in a wide zone."},
  {id:"crane",n:"Sky crane",kg:350,c:60,floor:0.75,lim:3,F:16000,t:10,d:"Has its own rockets (16,000 N for 10 s) and lowers the rover on cables at 0.75 m/s. Lands right on target."}]}
};
const CATS=["chassis","wheels","power","inst","chute","rockets","land"];

/* Maps: . plain  s sand ripples  r rocks  h hill  x cliff  i ice  E wide-zone landing  L sky crane landing  1-3 science targets */
const TER={".":["p","Flat ground"],s:["s","Sand ripples"],r:["r","Rocks"],h:["h","Steep slope"],x:["x","Cliff, no driving"],i:["i","Ice"]};

/* Questions: q, o (options), a (right index), s (standard), w (why) */
const M=[
{t:"Utopia Planitia",e:"🏜️",sub:"Practice landing on a wide, flat plain.",budget:130,sols:6,sun:1,cold:0,storm:[],delay:5,
 brief:"Viking 2 landed on this plain in 1976. The ground is flat with a few rocks, so it is a good place to learn. Your goals: take photos and check the weather.",
 map:["...E....","..s....1","...r....","....h...",".L....2.","3.....s."],
 tg:{1:{n:"Plain panorama",need:"camera",q:{q:"Your photos show red dust everywhere. What makes Mars look red?",o:["Iron in the dust has rusted (iron oxide)","Hot lava covers the ground","Red plants grow on the surface"],a:0,s:"",w:"Mars dust is full of iron oxide, the same compound as rust."}},
  2:{n:"Weather check",need:"weather",q:{q:"Your station reads −63 °C and an air pressure less than 1% of Earth's. What does that tell you?",o:["Mars is warmer than Earth","Mars has very thin, cold air","Mars has no air at all"],a:1,s:"",w:"Mars has a very thin atmosphere, mostly carbon dioxide, and it can't hold much heat."}},
  3:{n:"Moonrise photo",need:"camera",q:{q:"You photograph Phobos, a moon of Mars about 22 km across. Mars is about 6,800 km across. About how many times wider is Mars?",o:["About 3 times","About 30 times","About 300 times"],a:2,s:"8.ESS1.3",w:"6,800 ÷ 22 is about 309, so Mars is about 300 times wider than Phobos."}}},
 pre:["mass","down"],post:"ke2v"},
{t:"Meridiani Planum",e:"🫐",sub:"Hunt for the mystery 'blueberries.' Watch out for sand.",budget:170,sols:7,sun:1,cold:0,storm:[4],delay:12,
 brief:"Opportunity landed here in 2004 and found tiny round pebbles nicknamed 'blueberries.' Sand ripples cover much of the plain, and small wheels sink in sand. A dust storm is forecast for sol 4. Your goals: find out what the blueberries are made of, photograph the ripples and track a dust devil.",
 map:["...ssss1","....ssss","...r..ss","L.....r.","2.sss..3","..ssE..."],
 tg:{1:{n:"Blueberry pebbles",need:"spectro",q:{q:"The spectrometer finds that the gray 'blueberries' are hematite, a mineral that usually forms in water. What is this evidence of?",o:["Mars has oceans today","Liquid water was once here","The pebbles fell from space"],a:1,s:"",w:"Hematite pebbles like these grow in wet rock, so water once soaked this ground."}},
  2:{n:"Ripple field",need:"camera",q:{q:"Your photos show sand ripples all lined up the same way. What shaped them?",o:["Flowing lava","Earthquakes","Wind blowing from one main direction"],a:2,s:"",w:"Mars's thin wind still moves sand grains and piles them into ripples that line up with the wind."}},
  3:{n:"Dust devil",need:"weather",q:{q:"Your station tracks a dust devil. Dust devils cleaned the solar panels on Spirit and Opportunity. Why did their power go up?",o:["More sunlight reached the solar cells","The wind charged the battery","The panels got colder"],a:0,s:"",w:"Dust blocks sunlight. Clean panels let more light in, so they make more electricity."}}},
 pre:["weight","delay"],post:"ke2m"},
{t:"Gale Crater",e:"⛰️",sub:"Read the rock layers of Mount Sharp. Rocky and steep.",budget:260,sols:8,sun:0.9,cold:0,storm:[],delay:14,
 brief:"Curiosity landed in Gale Crater in 2012 to climb Mount Sharp, a mountain made of rock layers. The ground is rocky, with steep slopes and cliffs. Your goals: photograph the layers, drill into mudstone and zap a mineral vein with the laser.",
 map:["1hhx..r2","hh.x.rrL","..Ex....","......h.","rr...hh.","3r....x."],
 tg:{1:{n:"Layers of Mount Sharp",need:"camera",q:{q:"Mount Sharp is a stack of rock layers that has not been tipped over. Which layers formed first?",o:["The top layers","The bottom layers","They all formed at the same time"],a:1,s:"6.ESS1.4",w:"Superposition: in undisturbed layers, the bottom layers formed first and are the oldest."}},
  2:{n:"Mudstone",need:"drill",q:{q:"The drill powder is mudstone. Mudstone forms from fine mud settling in calm water. What was in Gale Crater long ago?",o:["A field of sand dunes","A volcano","A lake"],a:2,s:"6.ESS1.4",w:"Rocks record where they formed. Mudstone means a calm lake once filled the crater."}},
  3:{n:"White mineral veins",need:"spectro",q:{q:"Bright veins of gypsum cut across the mudstone layers. Water left them in cracks after the rock formed. So the veins are...",o:["younger than the mudstone","older than the mudstone","the same age as the mudstone"],a:0,s:"6.ESS1.4",w:"Something that cuts across rock layers is younger than the layers it cuts."}}},
 pre:["balance","heavyrk"],post:"dv"},
{t:"Jezero Crater",e:"🏞️",sub:"Explore an ancient river delta and save samples for Earth.",budget:280,sols:8,sun:1,cold:0,storm:[],delay:20,
 brief:"Perseverance landed in Jezero Crater in 2021. Billions of years ago a river flowed into a lake here and built a fan-shaped delta. Boulders and cliffs block some routes. Your goals: photograph the delta layers, drill a sample to save for Earth and check rocks for minerals that form in water.",
 map:["..rr..h1","..r..hh.",".......L",".xx..r..","2.xEss.3","..x.s..."],
 tg:{1:{n:"Delta cliffs",need:"camera",q:{q:"The river laid down the delta one layer at a time. In an undisturbed stack, which layer was laid down last?",o:["The bottom layer","The top layer","The middle layer"],a:1,s:"6.ESS1.4",w:"Each new layer settles on top of the older ones, so the top layer is the youngest."}},
  2:{n:"Sample tube",need:"drill",q:{q:"Perseverance seals rock cores in tubes for a future trip back to Earth. Why bring samples home?",o:["Mars rocks are worth a lot of money","Rovers can't take photos","Labs on Earth can run far more tests than a rover"],a:2,s:"",w:"A rover carries a few instruments. Labs on Earth have huge machines that can test the samples for years."}},
  3:{n:"Carbonate rocks",need:"spectro",q:{q:"The laser finds carbonate minerals. On Earth, carbonates often form in lakes and seas. What does that suggest about Jezero?",o:["It once held a lake","It was always dry","It is made of ice"],a:0,s:"",w:"Carbonates form when water, carbon dioxide and rock react, which fits a lake in the crater."}}},
 pre:["ke","airbag"],post:"weight2"},
{t:"North Polar Plains",e:"🧊",sub:"Hunt for buried ice where the Sun is low and it is very cold.",budget:300,sols:7,sun:0.5,cold:2,storm:[3,4],delay:9,
 brief:"The Phoenix lander dug up ice in the far north in 2008, but it could not drive. Sunlight is weak here, so solar panels make half as much power, and solar rovers spend 2 power each sol on heaters. A dust storm is forecast for sols 3 and 4. Your goals: find buried ice, track the storm and photograph the edge of the ice cap.",
 map:["1..hh...","..hhs.r.",".s.E..r.","......ss","rr..hL.2","3r...hhi"],
 tg:{1:{n:"Buried ice",need:"radar",q:{q:"Radar echoes show a layer of water ice under the dust. Why would future astronauts want it?",o:["To make water, oxygen and rocket fuel","To keep the rover warm","To make the ground softer"],a:0,s:"",w:"Water can be split into hydrogen and oxygen for breathing and for rocket fuel."}},
  2:{n:"Storm tracker",need:"weather",q:{q:"Mars takes 687 Earth days to go around the Sun, so its seasons and storm seasons last longer. About how many Earth years is one Mars year?",o:["About half a year","About 2 years","About 10 years"],a:1,s:"8.ESS1.3",w:"687 ÷ 365 is about 1.9, so a Mars year is almost 2 Earth years."}},
  3:{n:"Ice cap edge",need:"camera",q:{q:"Part of the ice cap is frozen carbon dioxide (dry ice). In spring it turns straight from solid to gas. What happens to its particles?",o:["They slow down and pack closer","They gain energy and spread far apart","They stop moving"],a:1,s:"6.PS1.4",w:"Adding thermal energy speeds the particles up until they break free and spread out as a gas."}}},
 pre:["sun","push"],post:"chute"}
];

/* Mission Control questions built from the team's own rover (c = design numbers) */
const fmt=n=>Math.round(n).toLocaleString("en-US");
const QB={
 mass:c=>({q:`Your rover's mass is ${fmt(c.rover)} kg on Earth. What is its mass on Mars?`,o:[`${fmt(c.rover)} kg`,`${fmt(c.rover*0.38)} kg`,`${fmt(c.rover*2.6)} kg`],a:0,s:"8.PS2.4",w:"Mass is the amount of matter in the rover. It doesn't change from planet to planet. Weight is what changes."}),
 down:c=>({q:"Which way does gravity pull your lander when it gets close to Mars?",o:["Up, away from Mars","Down, toward the center of Mars","Back toward Earth"],a:1,s:"5.PS2.1",w:"Gravity pulls objects toward the center of the planet they are near. On Mars, 'down' means toward the center of Mars."}),
 weight:c=>({q:`Your rover's mass is ${fmt(c.rover)} kg. Earth pulls with 9.8 N on each kilogram, but Mars pulls with only 3.7 N. About how much does the rover weigh on Mars?`,o:[`${fmt(c.rover*G_EARTH)} N`,`${fmt(c.rover*G_MARS)} N`,"0 N, because Mars has no gravity"],a:1,s:"8.PS2.4",w:`${fmt(c.rover)} kg × 3.7 N/kg ≈ ${fmt(c.rover*G_MARS)} N. Mars has less mass than Earth, so it pulls more weakly.`}),
 delay:c=>({q:"Today Mars is about 216 million km away. Radio signals travel 300,000 km every second. About how long do your commands take to reach the rover?",o:["About 1 second","About 12 minutes","About 3 days"],a:1,s:"8.ESS1.3",w:"216,000,000 ÷ 300,000 = 720 seconds, which is 12 minutes. That's why you plan a whole sol of moves and send them at once."}),
 balance:c=>({q:"Under the parachute, the air pushes up harder and harder until the push equals the lander's weight. What happens to its speed then?",o:["It keeps falling at the same speed","It speeds up","It stops in midair"],a:0,s:"8.PS2.2",w:"Balanced forces don't change motion, so the lander falls at a steady speed. Only rockets or the ground can slow it more."}),
 heavyrk:c=>({q:"Two landers use the same rockets. Lander B has twice the mass of lander A. Which one do the rockets slow down more?",o:["Lander A, the lighter one","Lander B, the heavier one","They slow down the same"],a:0,s:"8.PS2.2",w:"The same force changes the motion of a smaller mass more. Heavier rovers need bigger rockets."}),
 ke:c=>({q:"Two landers have the same mass. Lander B touches down twice as fast as lander A. How much kinetic energy does B have?",o:["The same as A","2 times as much","4 times as much"],a:2,s:"7.PS3.1",w:"Kinetic energy grows with speed squared: 2 × 2 = 4. Small cuts in landing speed make a big difference."}),
 airbag:c=>({q:"How do airbags protect the rover when it hits the ground?",o:["They make Mars's gravity weaker","They stretch the crash over a longer time, so the force on the rover is smaller","They stop the ground from pushing back"],a:1,s:"8.PS2.1",w:"The ground still pushes back, but squashing airbags spread the stop over more time, so the push at each moment is smaller."}),
 sun:c=>({q:"Mars is about 1.5 times farther from the Sun than Earth is. What does that mean for solar panels on Mars?",o:["They make more power than on Earth","They make less power than on Earth","Distance from the Sun doesn't matter"],a:1,s:"8.ESS1.3",w:"Sunlight spreads out as it travels, so less of it reaches Mars. Near the poles the low Sun makes even less."}),
 push:c=>({q:"As the wheels touch down, the rover pushes down on the ground. What does the ground do?",o:["Nothing, the ground can't push","Pushes up on the rover with an equal force","Pushes up with more force than the rover pushed"],a:1,s:"8.PS2.1",w:"Newton's third law: forces come in equal and opposite pairs. Landing systems make that push gentler by spreading it out."}),
 /* after the landing */
 ke2v:c=>({q:`You touched down at ${c.vTxt} m/s. If you had hit twice as fast, your kinetic energy would be...`,o:["the same","2 times as much","4 times as much"],a:2,s:"7.PS3.1",w:"Kinetic energy = ½ × mass × speed × speed, so doubling the speed makes it 4 times as big."}),
 ke2m:c=>({q:`Your touchdown energy was ${c.keTxt} kJ. A rover with twice the mass, landing at the same speed, would have...`,o:[`${c.keTxt} kJ`,`${(c.ke*2).toFixed(1)} kJ`,`${(c.ke*4).toFixed(1)} kJ`],a:1,s:"7.PS3.1",w:"Kinetic energy grows in step with mass: twice the mass, twice the energy."}),
 dv:c=>({q:"If you added 200 kg more instruments but kept the same rockets, the rockets would slow the lander...",o:["more","less","the same"],a:1,s:"8.PS2.2",w:"Same force, more mass, smaller change in motion. Engineers must re-check the rockets every time the rover gets heavier."}),
 weight2:c=>({q:`Your rover weighs about ${fmt(c.rover*G_EARTH)} N on Earth but only ${fmt(c.rover*G_MARS)} N on Mars. Why?`,o:["Mars has less mass than Earth, so its gravity pull is weaker","The rover lost mass during the trip","Mars is closer to the Sun"],a:0,s:"8.PS2.4",w:"Gravity depends on mass. Mars has about one tenth of Earth's mass, so it pulls only about 38% as hard."}),
 chute:c=>({q:"A bigger parachute catches more air. At the same speed, what does it do to the force pushing up on the lander?",o:["Makes it bigger, so the lander falls more slowly","Makes it smaller, so the lander falls faster","Nothing changes"],a:0,s:"8.PS2.2",w:"More air pushing up balances the weight at a slower speed, so the lander falls more slowly."})
};
