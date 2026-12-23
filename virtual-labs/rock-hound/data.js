/* Rock Hound data: minerals, tests, dig sites, rocks and questions. Logic is in game.js.
   Mineral facts are standard textbook values (Mohs hardness rounded). Oklahoma places are real; the specimens in the game are made up. */

/* luster kinds */
const LU={
  metallic:{n:"Metallic",d:"shines like a metal spoon or foil"},
  glassy:{n:"Glassy",d:"shines like a window or a glass bottle"},
  pearly:{n:"Pearly",d:"has a soft, milky shine like the inside of a seashell"},
  resinous:{n:"Resinous",d:"looks like hard tree sap or dried honey"},
  dull:{n:"Dull (earthy)",d:"looks like dried mud or chalk, with almost no shine"}
};
/* streak colors: c = color drawn on the plate, w = how the line is described in words */
const SK={
  white:{n:"White or colorless",c:"#f4f4f0",w:"a faint white line of powder that is hard to see on the white plate"},
  none:{n:"White or colorless",c:null,w:"no powder at all. The mineral cut a scratch into the plate instead"},
  yellow:{n:"Pale yellow-brown",c:"#cfa85a",w:"a pale yellowish-brown line, about the color of light mustard"},
  red:{n:"Red-brown",c:"#8e3a22",w:"a reddish-brown line, the color of rust or Oklahoma red dirt"},
  green:{n:"Greenish-black",c:"#2c3a1e",w:"a very dark line with a green tint"},
  gray:{n:"Gray-black",c:"#5a5e63",w:"a dark lead-gray line"},
  black:{n:"Black",c:"#141414",w:"a jet-black line"}
};
const SK_OPTS=["white","yellow","red","green","gray","black"]; /* "none" is recorded as white or colorless */
const skKey=k=>k==="none"?"white":k;

/* scratch tools (Mohs hardness). A tool scratches a mineral that is softer than the tool. */
const TOOLS=[
  {k:"nail",n:"Fingernail",i:"💅",h:2.5},
  {k:"penny",n:"Copper penny",i:"🪙",h:3.5},
  {k:"steel",n:"Steel nail",i:"🔩",h:5.5}
];
const PLATE_H=6.5; /* a streak plate is about 6.5: harder minerals scratch it and leave no streak */
/* hardness ranges the notebook can record */
const HR=[
  {k:"h1",n:"Less than 2.5",d:"A fingernail scratches it",lo:0,hi:2.5},
  {k:"h2",n:"2.5 to 3.5",d:"Fingernail can't, penny can",lo:2.5,hi:3.5},
  {k:"h3",n:"3.5 to 5.5",d:"Penny can't, steel nail can",lo:3.5,hi:5.5},
  {k:"h4",n:"5.5 to 6.5",d:"Steel nail can't scratch it, but it can't scratch the streak plate",lo:5.5,hi:6.5},
  {k:"h5",n:"More than 6.5",d:"It scratches the streak plate",lo:6.5,hi:10}
];
const hrOf=h=>h<2.5?"h1":h<3.5?"h2":h<5.5?"h3":h<=6.5?"h4":"h5";

/* break kinds (cleavage or fracture) */
const BR={
  cubes:{n:"Cubes",d:"breaks into little cubes with flat, square sides"},
  rhombs:{n:"Slanted boxes",d:"breaks into slanted boxes (rhombs) with smooth flat sides"},
  sheets:{n:"Thin sheets",d:"peels into thin, bendy sheets you can see through"},
  plates:{n:"Flat plates",d:"splits into thin flat plates that bend a little before they snap"},
  flakes:{n:"Soft flakes",d:"rubs off in soft, slippery flakes"},
  shell:{n:"Curved, like glass",d:"breaks with smooth curved surfaces, like broken glass (no flat sides)"},
  blocky:{n:"Blocks",d:"breaks into blocks with two flat sides that meet at right angles"},
  uneven:{n:"Rough, uneven",d:"breaks into rough, uneven pieces with no flat sides"},
  octa:{n:"8-sided",d:"breaks into 8-sided diamond shapes"},
  faces:{n:"Many small faces",d:"breaks with many small, shiny flat faces"},
  blades:{n:"Thin blades",d:"breaks along flat faces into thin bladed plates"}
};

/* minerals
   c: main color, c2: second color, cw: color in words, lu: luster, sk: streak, h: Mohs hardness,
   heavy: heavy for its size, mag: magnetic, fizz: fizzes in vinegar, dis: dissolves in water, br: break kind,
   feel: extra feel note, sh: drawing shape, ok: where in Oklahoma, use: what people use it for, fun: one more fact */
const M={
  quartz:{n:"Quartz",f:"SiO₂",c:"#e9eef2",c2:"#b9c6d3",cw:"clear to milky white",lu:"glassy",sk:"none",h:7,br:"shell",sh:"hex",
    ok:"Quartz is everywhere in Oklahoma: it is most of the sand in our rivers and sandstone, and the glassy gray grains in Wichita Mountains granite.",
    use:"Glass, sandpaper and the silicon in computer chips.",fun:"Quartz is so hard it scratches glass, a steel nail and even the streak plate."},
  calcite:{n:"Calcite",f:"CaCO₃",c:"#f3ecd9",c2:"#d9c9a0",cw:"white to honey-colored",lu:"glassy",sk:"white",h:3,fizz:1,br:"rhombs",sh:"rhomb",
    ok:"Calcite makes up the limestone of the Arbuckle Mountains and the marble near Marble City.",
    use:"Cement, chalk, white paint and antacid tablets for upset stomachs.",fun:"Look through a clear piece of calcite and you see everything twice."},
  talc:{n:"Talc",f:"Mg₃Si₄O₁₀(OH)₂",c:"#e6ecdf",c2:"#bccab2",cw:"white to pale green",lu:"pearly",sk:"white",h:1,br:"flakes",feel:"It feels soapy and slippery.",sh:"lump",
    ok:"Talc is not mined in Oklahoma. It forms when certain rocks are heated and squeezed deep underground.",
    use:"Baby powder, makeup and the clay in pottery.",fun:"Talc is number 1 on the Mohs scale, the softest mineral on it."},
  gypsum:{n:"Gypsum",f:"CaSO₄·2H₂O",c:"#efe9de",c2:"#c9b59a",cw:"clear to white, sometimes with brown sand inside",lu:"pearly",sk:"white",h:2,br:"plates",sh:"blade",
    ok:"The Great Salt Plains are famous for clear gypsum crystals called selenite, some with an hourglass of sand inside. Alabaster Caverns is a cave carved into gypsum rock.",
    use:"Drywall for the walls of houses, plaster casts and fertilizer.",fun:"Gypsum is so soft your fingernail scratches it."},
  halite:{n:"Halite",f:"NaCl",c:"#f2eeee",c2:"#d8c3c3",cw:"clear to white or pale pink",lu:"glassy",sk:"white",h:2.5,dis:1,br:"cubes",sh:"cube",
    ok:"Halite is rock salt. It crusts the flats at the Great Salt Plains and lies in thick beds underground in western Oklahoma.",
    use:"Table salt, road salt in winter and making chemicals.",fun:"Halite dissolves in water. (Never taste minerals in a lab.)"},
  galena:{n:"Galena",f:"PbS",c:"#8d949b",c2:"#4f555c",cw:"shiny lead gray",lu:"metallic",sk:"gray",h:2.5,heavy:1,br:"cubes",sh:"cube",
    ok:"Galena was mined around Picher in the Tri-State Mining District of northeast Oklahoma, one of the biggest lead and zinc districts in the world.",
    use:"Lead for car batteries and for shields against X-rays.",fun:"Galena is heavy because it is mostly lead. Mining left huge piles of waste rock called chat around Picher, and the lead pollution made most people move away."},
  sphalerite:{n:"Sphalerite",f:"ZnS",c:"#8a5a1f",c2:"#3b2410",cw:"yellow-brown to nearly black",lu:"resinous",sk:"yellow",h:3.8,br:"faces",sh:"lump",
    ok:"Sphalerite, the main zinc ore, came out of the same Picher mines as galena.",
    use:"Zinc to coat steel so it won't rust, and zinc for batteries and sunscreen.",fun:"Its streak is a pale yellow-brown, much lighter than the dark mineral looks."},
  pyrite:{n:"Pyrite",f:"FeS₂",c:"#d7bd5e",c2:"#8f7a2c",cw:"brassy gold",lu:"metallic",sk:"green",h:6.3,heavy:1,br:"uneven",sh:"cube",
    ok:"Pyrite shows up in the coal beds and black shale of eastern Oklahoma and in the Picher mines.",
    use:"Making sulfuric acid in the past. Today it is mostly a collector's mineral.",fun:"It is called fool's gold. Real gold is soft and leaves a gold streak; pyrite is hard and leaves a greenish-black streak."},
  hematite:{n:"Hematite",f:"Fe₂O₃",c:"#6d6f74",c2:"#3d3434",cw:"silver-gray to reddish black",lu:"metallic",sk:"red",h:6,heavy:1,br:"uneven",sh:"lump",
    ok:"Tiny bits of hematite coat the sand and clay of Oklahoma's red dirt and red-bed sandstone. That's where the red comes from.",
    use:"The world's most important iron ore for steel, and red paint pigment.",fun:"Hematite can look silver, but its streak is always red-brown. Its name comes from the Greek word for blood."},
  magnetite:{n:"Magnetite",f:"Fe₃O₄",c:"#2d2f33",c2:"#121315",cw:"black",lu:"metallic",sk:"black",h:6,heavy:1,mag:1,br:"uneven",sh:"octa",
    ok:"Magnetite grains are in the dark rocks of the Wichita Mountains in southwest Oklahoma.",
    use:"Iron ore for steel.",fun:"Magnetite is the most magnetic mineral on Earth. A magnet snaps right onto it."},
  feldspar:{n:"Feldspar",f:"KAlSi₃O₈",c:"#e7a79a",c2:"#b86f61",cw:"salmon pink",lu:"glassy",sk:"white",h:6,br:"blocky",sh:"block",
    ok:"Pink feldspar gives the granite of the Wichita Mountains its pink color.",
    use:"Glass, dishes, tiles and the shiny glaze on pottery.",fun:"Feldspar is the most common mineral in Earth's crust."},
  mica:{n:"Mica",f:"KAl₃Si₃O₁₀(OH)₂",c:"#d9d2c0",c2:"#8f8672",cw:"silvery to pale brown",lu:"pearly",sk:"white",h:2.5,br:"sheets",sh:"sheets",
    ok:"Shiny flakes of mica sparkle in Oklahoma granite.",
    use:"The sparkle in makeup and car paint, and electrical insulation.",fun:"You can peel mica into sheets thinner than paper."},
  barite:{n:"Barite (rose rock)",f:"BaSO₄",c:"#b8714a",c2:"#7a4329",cw:"reddish-brown and sandy",lu:"dull",sk:"white",h:3.3,heavy:1,br:"blades",sh:"rose",
    ok:"Rose rocks are Oklahoma's state rock (since 1968). They are barite crystals that grew in the red sandstone of central Oklahoma and trapped red sand grains as they grew.",
    use:"Ground barite makes the heavy mud that oil and gas drillers pump down wells, a big use in Oklahoma.",fun:"Its name comes from the Greek word for heavy."},
  fluorite:{n:"Fluorite",f:"CaF₂",c:"#9b7ad1",c2:"#5b3f97",cw:"purple to green",lu:"glassy",sk:"white",h:4,br:"octa",sh:"octa",
    ok:"Fluorite is rare in Oklahoma. It is the state mineral of Illinois.",
    use:"Fluoride for toothpaste and for making steel and aluminum.",fun:"Some fluorite glows under black light."},
  graphite:{n:"Graphite",f:"C",c:"#4a4c50",c2:"#1f2023",cw:"dark steel gray",lu:"metallic",sk:"black",h:1.5,br:"flakes",feel:"It feels greasy and leaves black marks on your fingers.",sh:"lump",
    ok:"Graphite is not mined in Oklahoma. It forms when rocks rich in carbon are heated and squeezed.",
    use:"Pencil \"lead\", batteries and grease for machines.",fun:"Graphite and diamond are both pure carbon, but graphite is one of the softest minerals and diamond is the hardest."}
};
const MIDS=Object.keys(M);

/* tests on the bench. core: needed before naming. */
const TESTS=[
  {k:"lens",i:"🔍",n:"Hand lens",what:"Look closely at the luster: how the surface shines."},
  {k:"streak",i:"⬜",n:"Streak plate",what:"Rub the mineral on the white plate to see the color of its powder."},
  {k:"nail",i:"💅",n:"Fingernail",what:"Try to scratch the mineral with your fingernail (hardness 2.5)."},
  {k:"penny",i:"🪙",n:"Copper penny",what:"Try to scratch it with a copper penny (hardness 3.5)."},
  {k:"steel",i:"🔩",n:"Steel nail",what:"Try to scratch it with a steel nail (hardness 5.5)."},
  {k:"magnet",i:"🧲",n:"Magnet",what:"Hold a magnet next to it."},
  {k:"acid",i:"🧪",n:"Vinegar drop",what:"Put a drop of vinegar on it and watch for bubbles."},
  {k:"water",i:"💧",n:"Water drop",what:"Leave a drop of water on a corner for a minute."},
  {k:"heft",i:"⚖️",n:"Heft",what:"Compare its weight with a same-size piece of quartz."},
  {k:"break",i:"🔨",n:"Break it",what:"Tap off a small piece and look at the shape it breaks into."}
];

/* dig sites. x,y = map pin. sp = specimens (in order), key = minerals listed in the field key. q = site questions. */
const SITES=[
  {id:"s0",e:"🎒",t:"Field Kit Training",where:"Mr. Walker's science room, Marble City",x:497,y:114,train:1,
    blurb:"Learn the tests with three practice minerals before you head out.",
    sp:["quartz","calcite","talc"],key:["quartz","calcite","talc","gypsum","halite","fluorite"],
    q:[{q:"Why can't you name a mineral by its color alone?",o:["The same mineral can come in many colors, and different minerals can share a color.","Minerals change color every day.","Only metals have a color.","Color is the best test, so you can."],a:0,std:"5.PS1.3",why:"Quartz can be clear, white, pink or purple. Color is a clue, but streak, hardness and luster are better evidence."},
       {q:"A streak test shows the color of a mineral's...",o:["powder","outside surface","shadow","crystal shape"],a:0,std:"5.PS1.3",why:"Rubbing the mineral on the plate grinds a little powder off. The powder's color stays the same even when the outside color changes."},
       {q:"Your fingernail (hardness 2.5) scratches a mineral. What do you know?",o:["Its hardness is less than 2.5.","Its hardness is more than 2.5.","It must be metallic.","It must be heavy."],a:0,std:"5.PS1.3",why:"A tool can only scratch something softer than itself. So the mineral is softer than 2.5."}]},
  {id:"s1",e:"🧂",t:"Great Salt Plains",where:"Alfalfa County, northwest Oklahoma",x:291,y:30,
    blurb:"Dig in the salty mud of an old seabed for crystals.",
    sp:["gypsum","halite","calcite"],key:["gypsum","halite","calcite","quartz","mica","talc"],
    q:[{q:"Why are there thick beds of salt and gypsum under western Oklahoma?",o:["Shallow seas covered the area long ago, and when the water evaporated, the minerals were left behind.","A volcano erupted salt and gypsum.","People brought salt there to keep the roads clear.","Rivers carried them down from the Rocky Mountains last year."],a:0,std:"7.ESS3.1",why:"About 260 million years ago, warm shallow seas covered western Oklahoma. As the water dried up, halite and gypsum crystals formed and piled up in thick layers."},
       {q:"Halite and calcite are both glassy, white-streaked and about 2.5 to 3.5 hard. Which test tells them apart?",o:["A drop of water or vinegar: halite dissolves, calcite fizzes.","The streak plate.","The fingernail.","Their color."],a:0,std:"5.PS1.3",why:"When the main tests match, use a special property. Halite dissolves in water, calcite fizzes in vinegar, and they also break into different shapes."},
       {q:"Why can't every state mine gypsum like western Oklahoma does?",o:["Gypsum only forms where special conditions happened, like a sea drying up, so deposits are spread unevenly.","Gypsum is in every state, but only Oklahoma has shovels.","Gypsum grows back every year in Oklahoma only.","It is against the law in other states."],a:0,std:"7.ESS3.1",why:"Minerals form where certain geologic processes happened. Those places are spread unevenly across Earth, so some states have a resource and others don't."}]},
  {id:"s2",e:"⛏️",t:"Tri-State Mines",where:"Picher, Ottawa County, northeast Oklahoma",x:494,y:14,
    blurb:"Sort the shiny ores that came out of an old lead and zinc mine.",
    sp:["galena","sphalerite","pyrite"],key:["galena","sphalerite","pyrite","hematite","magnetite","graphite"],
    q:[{q:"How did the lead and zinc ores near Picher form?",o:["Hot, mineral-rich water moved through cracks in limestone deep underground and left the minerals behind.","Lava flowed across the land and cooled into ore.","Shells piled up on the bottom of a sea.","Ice sheets carried the ore from Canada."],a:0,std:"7.ESS3.1",why:"Long ago, hot salty water carrying dissolved lead and zinc moved through cracks and caves in the limestone. As it cooled, galena and sphalerite crystals grew. That only happened in a few places."},
       {q:"Pyrite is called fool's gold. Which test proves it isn't gold?",o:["Streak: pyrite leaves a greenish-black streak, but gold leaves a gold streak.","Color: pyrite is not yellow.","Luster: pyrite is not shiny.","Magnet: pyrite sticks to a magnet."],a:0,std:"5.PS1.3",why:"Pyrite and gold are both shiny and golden, but their powder is very different. Gold is also so soft a steel nail scratches it, and pyrite is harder than the nail."},
       {q:"Galena felt much heavier than quartz of the same size. Why?",o:["It is made mostly of lead, a very dense element.","It has air bubbles inside.","It is wet.","Metallic minerals are always heavy."],a:0,std:"5.PS1.3",why:"Galena is lead sulfide. Lead atoms are heavy, so galena is about three times as heavy as the same size piece of quartz."}]},
  {id:"s3",e:"⛰️",t:"Wichita Mountains",where:"near Lawton, southwest Oklahoma",x:270,y:176,
    blurb:"Find the minerals that make up pink granite, then read the granite.",
    sp:["feldspar","mica","magnetite"],key:["feldspar","quartz","mica","magnetite","hematite","calcite"],granite:1,
    q:[{q:"The granite of the Wichita Mountains has crystals big enough to see. What does that tell you?",o:["The magma cooled slowly, deep underground.","It cooled in a few seconds on the surface.","It was pressed together from sand.","It formed from shells."],a:0,std:"6.ESS2.1",why:"Slow cooling gives crystals time to grow big. Granite cooled deep underground over thousands of years."},
       {q:"If the granite formed deep underground, how is it at the surface now?",o:["Weathering and erosion wore away the rock that was on top of it over millions of years.","It floated up like a balloon.","People dug it up.","It grew upward like a plant."],a:0,std:"6.ESS2.1",why:"Rain, wind, ice and gravity slowly carried the rock above it away, until the granite was uncovered. The Sun's energy drives that weathering."},
       {q:"What energy melted rock into the magma that became this granite?",o:["Heat from inside Earth","Sunlight","Wind","The Moon's gravity"],a:0,std:"6.ESS2.1",why:"Earth's internal heat melts rock deep underground. Energy from the Sun drives weathering and erosion at the surface. Both power the rock cycle."}]},
  {id:"s4",e:"🌹",t:"Rose Rock Country",where:"Cleveland and Noble Counties, central Oklahoma",x:340,y:141,
    blurb:"Hunt for Oklahoma's state rock in red sandstone.",
    sp:["barite","hematite","quartz"],key:["barite","hematite","quartz","calcite","gypsum","magnetite"],
    q:[{q:"Why do rose rocks look reddish and sandy instead of clear like pure barite?",o:["They grew inside red sandstone and trapped red sand grains as they grew.","Someone painted them.","Barite is always red.","They rusted in the rain."],a:0,std:"5.PS1.3",why:"Barite crystals grew in the sandstone like petals and wrapped around sand grains, which are coated with red hematite."},
       {q:"Where does Oklahoma's red dirt get its color?",o:["Hematite, an iron mineral that coats the sand and clay grains","Red clay from volcanoes","Rose rocks","Dead plants"],a:0,std:"6.ESS2.1",why:"The iron mineral hematite forms when iron in the rocks reacts with oxygen, a lot like rust. A thin coat of it turns the sand red."},
       {q:"Oil and gas drillers in Oklahoma mix ground barite into their drilling mud. Why?",o:["Heavy mud pushes back on the oil and gas deep underground so they don't burst up the well.","Barite makes the oil smell better.","Barite dissolves the rock.","It turns the mud pink."],a:0,std:"7.ESS3.1",why:"Barite is very heavy for its size. Heavy mud holds back the high pressure of oil and gas until the well is ready."}]}
];
/* the granite challenge in the Wichita Mountains: label spots in a granite picture */
const GRANITE=[
  {spot:"A",d:"pink, blocky grains with flat sides",a:"feldspar"},
  {spot:"B",d:"glassy gray grains with no flat sides",a:"quartz"},
  {spot:"C",d:"shiny flakes that peel off in thin sheets",a:"mica"}
];

/* Rock Sort Station */
const RT={I:{n:"Igneous",e:"🌋",d:"Forms when melted rock (magma or lava) cools and hardens."},S:{n:"Sedimentary",e:"🏜️",d:"Forms when bits of rock, shells or minerals are laid down in layers, pressed and cemented."},M:{n:"Metamorphic",e:"🔥",d:"Forms when a rock is changed by heat and pressure without melting."}};
const ROCKS=[
  {k:"granite",n:"Granite",t:"I",ok:"Wichita Mountains",look:"Big interlocking crystals of pink, gray and black that you can see without a lens. No layers.",tex:"crystals",c:["#d99482","#9aa3ab","#2b2b2b","#efe6dc"],
    why:"Interlocking crystals that grew from slowly cooling magma mean igneous rock."},
  {k:"rhyolite",n:"Rhyolite",t:"I",ok:"Wichita and Arbuckle Mountains",look:"Fine-grained reddish rock with a few small crystals scattered in it. No layers.",tex:"fine",c:["#a65a48","#c98b73","#e9d6c3"],
    why:"Rhyolite is made of the same stuff as granite, but it cooled fast as lava at the surface, so its crystals are tiny."},
  {k:"basalt",n:"Basalt",t:"I",ok:"the cap of Black Mesa in the Panhandle",look:"Dark gray to black rock with tiny crystals and small round holes left by gas bubbles.",tex:"holes",c:["#3d3f44","#25272b","#55585e"],
    why:"Gas bubbles and tiny crystals mean lava that cooled quickly at the surface. Black Mesa is topped by an old lava flow."},
  {k:"obsidian",n:"Obsidian",t:"I",ok:"not found in Oklahoma (it comes from volcanoes out west)",look:"Shiny black glass with curved, sharp edges. No crystals at all.",tex:"glass",c:["#151518","#2c2c33","#6a6a78"],
    why:"Obsidian is lava that cooled so fast no crystals could form at all."},
  {k:"limestone",n:"Limestone",t:"S",ok:"the Arbuckle Mountains",look:"Gray rock with bits of fossil shells in it. It fizzes in vinegar.",tex:"fossils",c:["#b9b5a8","#8f8a7d","#e2ddcf"],
    why:"Fossil shells mean it formed on the floor of a sea, where shells and calcite mud piled up in layers."},
  {k:"sandstone",n:"Red sandstone",t:"S",ok:"the red hills of central and western Oklahoma",look:"Sand grains you can feel, glued together in thin layers. Red from hematite.",tex:"sand",c:["#b0553a","#cf7c5c","#8c3f2a"],
    why:"Sand grains pressed and cemented in layers make sedimentary rock."},
  {k:"shale",n:"Shale",t:"S",ok:"all over eastern Oklahoma",look:"Smooth gray rock made of mud, in very thin layers that split apart easily.",tex:"layers",c:["#6f747a","#5a5f65","#868b91"],
    why:"Mud that settled in thin layers and was pressed into rock is sedimentary."},
  {k:"coal",n:"Coal",t:"S",ok:"eastern Oklahoma",look:"Black, light-weight rock in layers. It smudges your fingers. Sometimes you can see plant prints.",tex:"coal",c:["#1d1d1f","#38383c","#0f0f10"],
    why:"Coal formed from layers of swamp plants that were buried and pressed for millions of years."},
  {k:"rockgyp",n:"Rock gypsum",t:"S",ok:"the Gloss Mountains and Alabaster Caverns",look:"White to pinkish rock made of small gypsum crystals, in layers. Your fingernail scratches it.",tex:"sugar",c:["#efe7dc","#d9c9b6","#fff9f0"],
    why:"Rock gypsum formed in layers when seawater evaporated, so it is a sedimentary rock."},
  {k:"marble",n:"Marble",t:"M",ok:"near Marble City, home to Oklahoma's only true marble",look:"White to gray rock of sparkly, sugar-like calcite crystals all locked together. It fizzes in vinegar. No fossils left.",tex:"sugar",c:["#ecebe6","#cfd0cc","#ffffff"],
    why:"Marble is limestone that heat and pressure changed. The fossils got squeezed away and the calcite grew into new crystals."},
  {k:"slate",n:"Slate",t:"M",ok:"the Ouachita Mountains of southeast Oklahoma",look:"Hard, dark gray rock that splits into flat smooth sheets. It rings when you tap it.",tex:"slate",c:["#4a5058","#3a3f46","#5d646d"],
    why:"Slate is shale that was squeezed when mountains were pushed up. The pressure lined up its minerals into flat sheets."},
  {k:"quartzite",n:"Quartzite",t:"M",ok:"in old mountain cores in many places",look:"Very hard, glassy rock. When it breaks, it breaks right through the sand grains, not around them.",tex:"quartzite",c:["#e8dcd2","#cdb9aa","#f6efe8"],
    why:"Quartzite is sandstone that heat and pressure fused so tightly that the grains became one solid rock."},
  {k:"gneiss",n:"Gneiss",t:"M",ok:"deep under Oklahoma, below the layers we see",look:"Crystals lined up in light and dark stripes, sometimes bent and wavy.",tex:"bands",c:["#e3dbd2","#3b3a3d","#b5a89c"],
    why:"Stripes of lined-up crystals mean heat and pressure squeezed the rock. Gneiss is often granite that was changed."}
];
const SORTQ=[
  {q:"Granite is made mostly of which three minerals you found?",o:["Feldspar, quartz and mica","Halite, gypsum and calcite","Galena, pyrite and sphalerite","Talc, graphite and fluorite"],a:0,std:"6.ESS2.1",why:"Rocks are made of minerals. Granite's pink feldspar, gray quartz and shiny mica are the minerals you tested in the Wichita Mountains."},
  {q:"Limestone and the marble near Marble City are both made mostly of which mineral?",o:["Calcite","Quartz","Halite","Hematite"],a:0,std:"6.ESS2.1",why:"Both fizz in vinegar because both are calcite. Heat and pressure changed limestone into marble without changing its mineral."},
  {q:"The limestone near Marble City turned into marble. What changed it?",o:["Heat and pressure deep underground, without melting it","Lava cooling on the surface","Rain dissolving it","Sand blowing onto it"],a:0,std:"6.ESS2.1",why:"Metamorphic rocks form when heat and pressure change a rock while it stays solid. If it melted, it would become magma, then igneous rock."},
  {q:"Red sandstone weathers into sand. Rivers carry the sand to a lake, where it piles up and gets buried. What can it become?",o:["New sandstone, a sedimentary rock","Granite right away","Obsidian","A mineral crystal of halite"],a:0,std:"6.ESS2.1",why:"That is the rock cycle: weathering, erosion, deposition, then compaction and cementation make new sedimentary rock."},
  {q:"Which energy source drives weathering and erosion at Earth's surface?",o:["The Sun (it powers wind, rain and the water cycle)","Heat from Earth's core","Magnets","The Moon"],a:0,std:"6.ESS2.1",why:"The Sun's energy drives wind and the water cycle that break rock down and move it. Earth's internal heat drives melting and metamorphism deep underground."}
];
