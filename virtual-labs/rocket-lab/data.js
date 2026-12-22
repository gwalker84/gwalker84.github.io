/* Rocket Launch Lab data: parts, missions, goals and questions. Physics is in sim.js, the game in game.js. */
"use strict";
const MA=Math.PI*0.0125**2;            /* model rocket body: 2.5 cm wide */
const WA=Math.PI*0.05**2;              /* 2-liter bottle: 10 cm wide */
const SA=Math.PI*1.85**2;              /* space rocket: 3.7 m wide */

/* Model rocket motors. F = average push (newtons), t = burn time (s), prop = fuel mass (kg), case = empty motor (kg). Impulse = F × t. */
const MOTORS={
 A:{n:"Size A motor",F:5,t:0.5,prop:0.0038,case:0.012,d:"5 N push for 0.5 s (2.5 newton-seconds). The smallest."},
 B:{n:"Size B motor",F:6,t:0.83,prop:0.0062,case:0.014,d:"6 N push for 0.8 s (5 newton-seconds). Twice the A."},
 C:{n:"Size C motor",F:6,t:1.67,prop:0.0108,case:0.013,d:"6 N push for 1.7 s (10 newton-seconds). Twice the B."},
 D:{n:"Size D motor",F:10,t:2,prop:0.024,case:0.019,d:"10 N push for 2 s (20 newton-seconds). Twice the C, and heavier."}};

const NOSE_M=[
 {id:"flat",n:"Flat nose",kg:0.004,cd:0.75,d:"Easy to make. Air piles up in front of it."},
 {id:"round",n:"Rounded nose",kg:0.006,cd:0.55,d:"Air flows around it more smoothly."},
 {id:"pointed",n:"Pointed nose",kg:0.007,cd:0.45,d:"Slices through the air with the least drag."}];
const FINS_M=[
 {id:"none",n:"No fins",kg:0,cd:0,tumble:true,d:"Lighter, but nothing keeps the rocket pointed straight."},
 {id:"balsa",n:"3 balsa fins",kg:0.005,cd:0,d:"Light wood fins keep it flying straight, like feathers on an arrow."},
 {id:"plastic",n:"4 big plastic fins",kg:0.012,cd:0.1,d:"Very steady, but heavier and add some drag."}];
const RECOV=[
 {id:"none",n:"Nothing",kg:0,cda:0,d:"The rocket just falls back down."},
 {id:"streamer",n:"Streamer",kg:0.003,cda:0.02,d:"A long ribbon. Falls fast but doesn't blow far."},
 {id:"small",n:"30 cm parachute",kg:0.006,cda:0.106,d:"Slows the fall a lot."},
 {id:"big",n:"60 cm parachute",kg:0.012,cda:0.42,d:"Lands very gently, but the wind carries it a long way."}];
const BODY_M=[
 {id:"short",n:"Short paper tube",kg:0.030,d:"30 grams. Light."},
 {id:"std",n:"Standard tube",kg:0.040,d:"40 grams. Room for a bigger motor."},
 {id:"long",n:"Long heavy tube",kg:0.060,d:"60 grams. Strong, but heavy."}];

/* Each mission's design categories: key, title, tip, options (each option has id, n name, d description) */
const DESIGN={
 water:[
  {k:"water",t:"Water",tip:"The air pushes the water out the bottom. Water is heavy, and air is the spring.",o:[
   {id:"0.25",n:"0.25 liter",L:0.25,d:"A little splash."},{id:"0.5",n:"0.5 liter",L:0.5,d:"A quarter full."},{id:"0.7",n:"0.7 liter",L:0.7,d:"About a third full."},
   {id:"1.0",n:"1 liter",L:1.0,d:"Half full."},{id:"1.4",n:"1.4 liters",L:1.4,d:"Mostly full of water."}]},
  {k:"psi",t:"Air pressure",tip:"How hard you pump. 80 psi is the safe limit for a soda bottle.",o:[
   {id:"40",n:"40 psi",psi:40,d:"About 20 pumps."},{id:"60",n:"60 psi",psi:60,d:"About 30 pumps."},{id:"80",n:"80 psi",psi:80,d:"About 40 pumps. The most a bottle can safely hold."}]},
  {k:"nose",t:"Nose cone",tip:"The front of the rocket meets the air first.",o:[
   {id:"flat",n:"Flat bottle bottom",kg:0,cd:0.8,d:"No nose cone at all."},{id:"round",n:"Rounded cone",kg:0.01,cd:0.55,d:"A cut-off bottle top taped on."},{id:"pointed",n:"Pointed cone",kg:0.015,cd:0.45,d:"A paper cone, sharp and smooth."}]},
  {k:"fins",t:"Fins",tip:"Fins at the back keep the rocket pointed into the wind.",o:[
   {id:"none",n:"No fins",kg:0,cd:0,tumble:true,d:"Lightest, but it may tumble."},{id:"small",n:"3 cardboard fins",kg:0.02,cd:0,d:"Light and steady."},{id:"big",n:"4 big plastic fins",kg:0.05,cd:0.08,d:"Very steady, heavier, a bit more drag."}]}],
 model:[
  {k:"body",t:"Body tube",tip:"Everything else attaches to the body.",o:BODY_M},
  {k:"nose",t:"Nose cone",tip:"The front of the rocket meets the air first.",o:NOSE_M},
  {k:"fins",t:"Fins",tip:"Fins at the back keep the rocket pointed straight.",o:FINS_M},
  {k:"motor",t:"Motor",tip:"Each size up holds twice the fuel.",o:["A","B","C","D"].map(k=>Object.assign({id:k},MOTORS[k]))},
  {k:"rec",t:"Recovery",tip:"Pops out at the top of the flight.",o:RECOV}],
 egg:[
  {k:"body",t:"Body tube",tip:"Everything else attaches to the body.",o:BODY_M},
  {k:"nose",t:"Nose cone",tip:"The front of the rocket meets the air first.",o:NOSE_M},
  {k:"fins",t:"Fins",tip:"Fins at the back keep the rocket pointed straight.",o:FINS_M},
  {k:"motor",t:"Motor",tip:"Each size up holds twice the fuel.",o:["A","B","C","D"].map(k=>Object.assign({id:k},MOTORS[k]))},
  {k:"pad",t:"Egg padding",tip:"The egg rides in a clear payload bay at the top.",o:[
   {id:"none",n:"No padding",kg:0,lim:3,d:"The egg cracks if it lands faster than 3 m/s."},
   {id:"foam",n:"Foam padding",kg:0.015,lim:5,d:"15 grams. Soft foam lets the egg survive up to 5 m/s."}]},
  {k:"rec",t:"Recovery",tip:"Pops out at the top of the flight.",o:RECOV}],
 stage:[
  {k:"body",t:"Body tube",tip:"Everything else attaches to the body.",o:BODY_M},
  {k:"nose",t:"Nose cone",tip:"The front of the rocket meets the air first.",o:NOSE_M},
  {k:"fins",t:"Fins",tip:"Fins at the back keep the rocket pointed straight.",o:FINS_M},
  {k:"m1",t:"First stage motor (bottom)",tip:"Club rule: size A, B or C only.",o:["A","B","C"].map(k=>Object.assign({id:k},MOTORS[k]))},
  {k:"m2",t:"Second stage motor (top)",tip:"Lights when the first stage burns out. The empty first stage drops away.",o:[{id:"none",n:"No second stage",d:"A single-stage rocket. No extra tube needed."}].concat(["A","B","C"].map(k=>Object.assign({id:k},MOTORS[k])))},
  {k:"rec",t:"Recovery",tip:"Pops out of the top stage at the top of the flight.",o:RECOV}],
 space:[
  {k:"eng",t:"Engines",tip:"Each engine pushes 1,000 kN (kilonewtons), weighs 1.5 t and costs $8 million.",o:[1,2,3,4].map(n=>({id:String(n),n:n+(n>1?" engines":" engine"),eng:n,d:`${(n*1000).toLocaleString()} kN of thrust. $${n*8}M.`}))},
  {k:"tank",t:"Fuel tank",tip:"Fuel is most of a rocket's mass. The empty tank weighs 1 t for every 10 t of fuel.",o:[
   {id:"20",n:"20 t of fuel",prop:20,c:2,d:"$2M."},{id:"40",n:"40 t of fuel",prop:40,c:4,d:"$4M."},{id:"60",n:"60 t of fuel",prop:60,c:5.5,d:"$5.5M."},{id:"80",n:"80 t of fuel",prop:80,c:7,d:"$7M."},{id:"160",n:"160 t of fuel",prop:160,c:12,d:"$12M."}]},
  {k:"nose",t:"Nose",tip:"The capsule sits on top.",o:[
   {id:"blunt",n:"Bare capsule",kg:0,cd:0.6,c:0,d:"Free. Its blunt shape has a lot of drag."},
   {id:"fairing",n:"Pointed launch tower and cover",kg:1,cd:0.35,c:1,d:"1 t, $1M. Smooth and pointed, and it falls away when the air is thin."}]},
  {k:"steer",t:"Steering",tip:"Something has to keep the rocket pointed straight up.",o:[
   {id:"none",n:"No steering",kg:0,cd:0,c:0,tumble:true,d:"Free, but nothing keeps it straight."},
   {id:"fins",n:"Big fins",kg:1,cd:0.05,c:0.5,d:"1 t, $0.5M. Only work in thick air, and add drag."},
   {id:"gimbal",n:"Swiveling engines",kg:0.5,cd:0,c:2,d:"0.5 t, $2M. The engines tilt to steer, like real rockets."}]}]
};

/* Missions. kind: water | motor | engine | dock. goals checked in game.js. q: pre and post questions. */
const MISSIONS=[
{t:"Bottle Rocket Field",e:"💧",sub:"Pump up a soda-bottle water rocket. Make it fly 30 meters high.",kind:"water",cats:"water",wind:0,
 brief:"Every rocket works the same way: it throws stuff out the back, and that stuff pushes the rocket forward. Your 2-liter bottle throws water. Pick how much water and air pressure to use, add a nose cone and fins, and get it at least 30 meters up (about as high as a 10-story building).",
 start:{water:"1.4",psi:"40",nose:"flat",fins:"none"},
 goals:[{k:"alt",min:30,n:"Fly at least 30 m high"}],
 pre:[{q:"The bottle pushes water down out of the nozzle. What does the water do to the bottle?",o:["Pushes the bottle up with the same size force","Pushes the bottle up with a smaller force","Doesn't push on the bottle at all","Pulls the bottle down"],a:0,s:"8.PS2.1",w:"Newton's third law: forces come in pairs. The bottle pushes the water down, and the water pushes the bottle up just as hard."},
  {q:"While the rocket is flying, which way does gravity pull on it?",o:["Down, toward the center of Earth","Up, away from Earth","Only down while it is falling","It stops pulling once the rocket is moving"],a:0,s:"5.PS2.1",w:"Gravity always pulls down toward Earth's center, on the way up and on the way down."}],
 post:[{q:"At liftoff the water pushes up on your rocket with about 290 N. How hard does the rocket push down on the water?",o:["290 N","Less than 290 N","More than 290 N","0 N, only the water pushes"],a:0,s:"8.PS2.1",w:"Action and reaction are always equal in size and opposite in direction: 290 N down on the water, 290 N up on the rocket."},
  {q:"A nearly full bottle (1.4 L of water) flew low. Which is the best reason?",o:["The water made it heavy, and there was little air to push it out","Water is lighter than air","Gravity is stronger on full bottles","The fins were too big"],a:0,s:"8.PS2.2",w:"More mass needs more force to speed up, and the small pocket of air ran out of push fast. About a third full is the sweet spot."}]},
{t:"Model Rocket Meet",e:"🎯",sub:"Hit the 120–250 m altitude window and land it in the field.",kind:"motor",cats:"model",wind:4,field:300,
 brief:"Welcome to the club launch. Judges score rockets that peak between 120 and 250 meters. The rocket must land gently (5 m/s or slower) so it can fly again, and inside the 300 m field. A 4 m/s wind is blowing, so anything hanging under a parachute drifts sideways.",
 start:{body:"long",nose:"flat",fins:"none",motor:"A",rec:"none"},
 goals:[{k:"alt",min:120,max:250,n:"Peak between 120 and 250 m"},{k:"land",max:5,n:"Land at 5 m/s or slower"},{k:"drift",max:300,n:"Land inside the field (300 m)"}],
 pre:[{q:"At liftoff the motor pushes up with 6 N and the rocket weighs 0.7 N. Ignoring air, what is the net force?",o:["5.3 N up","6.7 N up","0.7 N down","6 N up"],a:0,s:"8.PS2.2",w:"The forces point opposite ways, so subtract: 6 N up − 0.7 N down = 5.3 N up. A net force up makes the rocket speed up."},
  {q:"The motor shoots hot gas out the bottom. Why does that make the rocket go up?",o:["The gas pushes back on the rocket, up, just as hard as the rocket pushes the gas down","The gas pushes on the ground, and the ground pushes the rocket","The hot gas is lighter than air, so it floats","The gas pulls the rocket from above"],a:0,s:"8.PS2.1",w:"The rocket and the gas push on each other with equal and opposite forces. Rockets don't need the ground or air to push on."}],
 post:[{q:"The motor burns out after about 1 second, but the rocket keeps rising for several more. Why?",o:["It is already moving up, and gravity and drag need time to slow it","The motor keeps pushing after it burns out","Gravity turns off near the top","The parachute pulls it up"],a:0,s:"8.PS2.2",w:"A moving object keeps moving unless a force changes that. Weight and drag point down, so they slow the rocket until it stops at the top."},
  {q:"Why does the 60 cm parachute land slower than the streamer?",o:["It catches more air, so air resistance balances the weight at a lower speed","It makes the rocket lighter","It turns gravity off","It pushes the rocket up with a motor"],a:0,s:"8.PS2.2",w:"When drag up equals weight down, the forces are balanced and the speed stays steady. A big chute reaches that balance at a slow speed."}]},
{t:"Egg Lofter",e:"🥚",sub:"Carry a raw egg above 120 m and bring it back unbroken.",kind:"motor",cats:"egg",wind:4,field:300,payload:0.08,
 brief:"Contest time: a raw egg rides in a clear payload bay on top of your rocket. The bay and egg add 80 grams, which more than doubles the rocket's mass. Get the egg at least 120 meters up, land it without cracking, and keep it inside the 300 m field. The wind is 4 m/s again.",
 start:{body:"std",nose:"round",fins:"balsa",motor:"B",pad:"none",rec:"streamer"},
 goals:[{k:"alt",min:120,n:"Carry the egg at least 120 m high"},{k:"egg",n:"Egg lands without cracking"},{k:"drift",max:300,n:"Land inside the field (300 m)"}],
 pre:[{q:"The egg more than doubles the rocket's mass. With the same motor, the rocket's acceleration will be…",o:["Less than half as much","The same","Twice as much","Zero"],a:0,s:"8.PS2.2",w:"Same force, more mass, less acceleration. Double the mass and the same push gives about half the acceleration (and gravity pulls harder too)."},
  {q:"When the payload bay hits the ground, the ground pushes back on it with…",o:["The same size force the bay pushes on the ground","A smaller force, because the ground is not moving","A bigger force, because the ground is heavier","No force"],a:0,s:"8.PS2.1",w:"Equal and opposite forces, every time. The trick is making that force small."}],
 post:[{q:"Why does foam padding keep the egg from cracking?",o:["It makes the stop take longer, so the force on the egg is smaller","It makes the egg lighter","It makes the ground push back harder","It stops gravity from pulling on the egg"],a:0,s:"8.PS2.1",w:"Stopping over a longer time or distance means a smaller force. Bike helmets and car airbags work the same way."},
  {q:"An egg that lands at 4 m/s has how much kinetic energy compared with one landing at 2 m/s?",o:["4 times as much","2 times as much","The same","Half as much"],a:0,s:"7.PS3.1",w:"Kinetic energy grows with speed squared: twice the speed means 2 × 2 = 4 times the energy to soak up."}]},
{t:"Two-Stage Challenge",e:"🪜",sub:"Club rule: no D motors. Reach 500 m anyway.",kind:"motor",cats:"stage",wind:1,field:300,
 brief:"The club only allows motors up to size C, but the challenge is to reach 500 meters. Real rockets solve this with stages: when the bottom motor burns out, its empty tube drops off and the top motor lights. Land at 5 m/s or slower inside the field. The wind is calm today, only 1 m/s.",
 start:{body:"std",nose:"round",fins:"balsa",m1:"C",m2:"none",rec:"small"},
 goals:[{k:"alt",min:500,n:"Reach at least 500 m"},{k:"land",max:5,n:"Land at 5 m/s or slower"},{k:"drift",max:300,n:"Land inside the field (300 m)"}],
 pre:[{q:"Why does dropping the empty first stage help the rocket go higher?",o:["The rocket has less mass, so the next push speeds it up more","The empty stage pushes the rocket from below the whole way","Gravity stops pulling on the top stage","The rocket gets more air resistance"],a:0,s:"8.PS2.2",w:"An empty motor tube is dead weight. Drop it, and the same force gives the lighter rocket more acceleration."},
  {q:"When the stages separate, the two parts push apart. The forces on the two parts are…",o:["Equal in size and opposite in direction","Bigger on the lighter part","Bigger on the heavier part","Both in the same direction"],a:0,s:"8.PS2.1",w:"Third law pair: each part pushes the other equally hard. The lighter part's speed changes more."}],
 post:[{q:"At the very top of its flight the rocket stops for an instant. What force is still acting on it?",o:["Gravity, pulling it down","No force at all","The motor, pushing it up","Only air resistance"],a:0,s:"5.PS2.1",w:"Gravity never takes a break. That is why the rocket starts falling right after the top."},
  {q:"For a single-stage rocket with the same motor, which change would help it fly higher?",o:["A lighter body and a pointed nose","A heavier body","Taking off the fins","A flat nose"],a:0,s:"8.PS2.2",w:"Less mass means more acceleration from the same push, and a pointed nose means less drag slowing it down."}]},
{t:"Space Launch",e:"🛰️",sub:"Send 3 astronauts above 100 km on a $20 million budget.",kind:"engine",cats:"space",budget:20,maxG:6,
 brief:"Your company has a contract: carry a 10-ton capsule with three astronauts past the edge of space, 100 km up. You have $20 million. People can only handle so much: the push must never feel stronger than 6 g (6 times their normal weight). The capsule and frame weigh 13 t before you add engines and fuel.",
 start:{eng:"1",tank:"80",nose:"blunt",steer:"none"},
 goals:[{k:"alt",min:100000,n:"Reach space (100 km)"},{k:"g",max:6,n:"Astronauts feel 6 g or less"},{k:"cost",max:20,n:"Cost $20M or less"}],
 pre:[{q:"On the pad your rocket weighs 900 kN and the engines push up with 1,000 kN. What happens?",o:["It lifts off slowly, with a 100 kN net force up","It shoots up fast, with a 1,900 kN net force up","It stays on the pad","It falls over"],a:0,s:"8.PS2.2",w:"Thrust must be bigger than weight to lift off. 1,000 − 900 = 100 kN up, which is only a small acceleration for such a heavy rocket."},
  {q:"There is no air in space to push against. How can a rocket still speed up there?",o:["It pushes exhaust gas backward, and the gas pushes the rocket forward","It pushes on the stars","It can't; rockets only work in air","Gravity pushes it forward"],a:0,s:"8.PS2.1",w:"The rocket pushes on its own exhaust, and the exhaust pushes back. That works anywhere, even in empty space."}],
 post:[{q:"The engines push with the same force the whole burn, yet the astronauts feel heavier and heavier near the end. Why?",o:["Fuel burns away, so the mass drops and the same force gives more acceleration","The engines secretly push harder","Gravity gets stronger as they go up","The capsule gets heavier"],a:0,s:"8.PS2.2",w:"Acceleration = force ÷ mass. As tons of fuel burn off, the mass shrinks, so the same thrust speeds them up more and more."},
  {q:"At 100 km up, does Earth's gravity still pull on the capsule?",o:["Yes, about 97% as strongly as on the ground","No, gravity stops at the edge of space","Yes, but it pulls up there","No, because there is no air"],a:0,s:"5.PS2.1",w:"100 km is close compared with Earth's 6,371 km radius, so gravity is almost as strong. It pulls the capsule back down after the engines stop."}]},
{t:"Docking in Orbit",e:"🧑‍🚀",sub:"Push cargo across a spacewalk, then dock a capsule without a crash.",kind:"dock",
 brief:"Up at the space station there is no ground to stand on, so every push sends both things moving. First, an astronaut (120 kg with suit) shoves a 40 kg cargo bag toward the robot arm 20 m away. Then you design how a 9,000 kg capsule docks with the station without bouncing off or breaking the docking port.",
 goals:[{k:"push",n:"Cargo reaches the arm at 0.4–0.6 m/s"},{k:"tether",n:"Astronaut drifts back at 0.3 m/s or less"},{k:"dock",n:"Capsule latches with less than 1,000 N"}],
 pre:[{q:"The 120 kg astronaut pushes the 40 kg cargo bag. Which one feels the bigger force?",o:["They feel the same size force, in opposite directions","The bag, because it is lighter","The astronaut, because they did the pushing","Neither feels a force in space"],a:0,s:"8.PS2.1",w:"The astronaut's push on the bag and the bag's push on the astronaut are a third-law pair: always equal and opposite."},
  {q:"After the push, which one moves faster?",o:["The bag, because it has less mass","The astronaut, because they are bigger","They move at the same speed","Neither moves"],a:0,s:"8.PS2.2",w:"Same force for the same time on less mass gives a bigger change in speed. The bag has a third of the mass, so it moves 3 times faster."}],
 post:[{q:"When the capsule pushes on the station's docking port with 450 N, the station pushes on the capsule with…",o:["450 N, in the opposite direction","Less, because the station is so heavy","More, because the station is so heavy","0 N, because the station is not moving"],a:0,s:"8.PS2.1",w:"Equal and opposite, no matter how different the masses are."},
  {q:"Why does a spring with a shock absorber make docking safer than a hard metal ring?",o:["The stop takes longer, so the force is smaller, and the absorber keeps it from bouncing","It makes the capsule lighter","It makes the station push harder","It turns off the third law"],a:0,s:"8.PS2.1",w:"Spreading a stop over more time and distance lowers the force on both objects. The absorber soaks up the energy instead of springing it back."},
  {q:"The station has about 47 times the capsule's mass. The same docking force changes the station's speed…",o:["About 1/47 as much as the capsule's","47 times as much as the capsule's","The same amount","Not at all, ever"],a:0,s:"8.PS2.2",w:"Equal forces, very different masses: the huge station barely notices, while the capsule comes to a stop."}]}
];

/* Docking mission choices */
const DOCK={
 astro:120,bag:40,dist:20,
 force:[{id:"50",n:"Gentle push",F:50,d:"50 N, like lifting a 5 kg bag."},{id:"100",n:"Firm push",F:100,d:"100 N."},{id:"200",n:"Hard shove",F:200,d:"200 N."}],
 time:[{id:"0.1",n:"0.1 second",t:0.1,d:"A quick tap."},{id:"0.2",n:"0.2 second",t:0.2,d:"A short push."},{id:"0.4",n:"0.4 second",t:0.4,d:"A long push."},{id:"0.8",n:"0.8 second",t:0.8,d:"Push all the way to your arm's length."}],
 cap:9000,station:420000,limit:1000,latch:0.05,
 speed:[{id:"0.03",n:"0.03 m/s",v:0.03,d:"Super slow, 3 cm each second."},{id:"0.06",n:"0.06 m/s",v:0.06,d:"Slow, 6 cm each second."},{id:"0.1",n:"0.1 m/s",v:0.1,d:"Normal docking speed."},{id:"0.3",n:"0.3 m/s",v:0.3,d:"Fast, 30 cm each second."}],
 ring:[{id:"metal",n:"Hard metal ring",dist:0.01,bounce:true,d:"Stops the capsule in 1 cm. Metal springs back."},
  {id:"foam",n:"Foam pads",dist:0.03,bounce:false,d:"Squash 3 cm. No bounce."},
  {id:"spring",n:"Springs",dist:0.10,bounce:true,d:"Squash 10 cm, then spring back out."},
  {id:"damper",n:"Springs with shock absorbers",dist:0.10,bounce:false,d:"Squash 10 cm. The absorbers soak up the energy so it doesn't bounce."}]
};
if(typeof module!=="undefined")module.exports={MISSIONS,DESIGN,MOTORS,DOCK,MA,WA,SA};
