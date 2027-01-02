/* Games that fit what class is learning. One list for every place Walker Labs suggests what to do next:
   the student home (/labs), unit cards, Unit Hubs, Standard Explorers, My Progress, Benchmark Review,
   I Was Absent, lesson sheets and the teacher's Assign a Pacing Guide Week.
   Each game lists the standards it really practices, with one line on what the student does for that standard.
   To add a game: add one entry to G below. To retire one: delete its entry. No server change.
   window.MWGames = { list, forCodes, forWeek, thisWeek, classFor, weekNo, html, css } */
(function () {
  if (window.MWGames) return;
  var DASH = "5.PS1.1 5.PS1.2 5.PS1.3 5.PS1.4 5.PS2.1 5.PS3.1 5.LS1.1 5.LS2.1 5.ESS1.1 5.ESS1.2 5.ESS2.1 5.ESS2.2 5.ESS3.1 6.PS1.4 6.PS3.3 6.PS3.4 6.PS4.2 6.LS1.1 6.LS1.2 6.LS1.3 6.LS1.8 6.ESS1.4 6.ESS2.1 6.ESS2.2 6.ESS2.3 6.ESS2.4 6.ESS2.5 6.ESS2.6 6.ESS3.2 7.PS1.1 7.PS1.2 7.PS1.3 7.PS1.5 7.PS1.6 7.PS3.1 7.PS3.2 7.PS3.5 7.LS1.6 7.LS1.7 7.LS2.1 7.LS2.2 7.LS2.3 7.LS2.4 7.LS2.5 7.ESS3.1 7.ESS3.3 7.ESS3.4 7.ESS3.5 8.PS2.1 8.PS2.2 8.PS2.3 8.PS2.4 8.PS2.5 8.PS4.1 8.PS4.3 8.LS1.4 8.LS1.5 8.LS3.1 8.LS3.2 8.LS4.1 8.LS4.2 8.LS4.3 8.LS4.4 8.LS4.5 8.LS4.6 8.ESS1.1 8.ESS1.2 8.ESS1.3".split(" ");

  /* [id, icon, name, link, area, kind, {standard: what you do for it}] */
  var G = [
    ["ftruck", "🚚", "Food Truck Tycoon", "/math/food-truck-tycoon/", "math", "Game", {
      "5.N.2": "Split the crowd into equal groups to plan how many tacos and lemonades people will want.",
      "5.N.3": "Add up your supply bill, make change for customers and subtract costs to find your profit.",
      "6.N.3": "Plan with ratios, find the better buy with unit rates and work out percents of prices and orders.",
      "6.N.4": "Multiply the number you sold by your decimal price to find each day's sales.",
      "7.A.1": "Forecast your crowd with proportions and find the constant of proportionality in a cost table.",
      "7.A.2": "Set your percent markup, then give group discounts and figure tips on real orders.",
      "7.N.2": "Add sales and costs as positive and negative numbers to find a day's profit or loss.",
      "PA.A.1": "Use a sales function to predict how many customers will want today's special.",
      "PA.A.2": "Read the slope and y-intercept of your cost and profit lines and find your rate of sales.",
      "PA.A.3": "Solve an equation to find how many you must sell to break even." }],
    ["fws", "🦊", "Food Web Survival", "/virtual-labs/food-web-survival/", "sci", "Game", {
      "5.LS2.1": "Play as an animal and follow the matter in your food from plants to animals to decomposers.",
      "5.LS2.2": "Watch the food web shift when one species disappears, then predict what happens next.",
      "7.LS2.1": "Find out how much food and space a habitat has, and what happens when it runs short.",
      "7.LS2.2": "Meet your predators, prey and competitors and name each kind of interaction.",
      "7.LS2.3": "Trace energy and matter as they pass along the food web each time you eat.",
      "7.LS2.4": "Remove a species and predict how every other population changes." }],
    ["eco", "🌿", "Ecosystem Builder", "/virtual-labs/ecosystem-builder/", "sci", "Game", {
      "5.LS2.1": "Add plants, animals and decomposers and keep matter cycling so your habitat thrives.",
      "5.LS2.2": "Balance the populations so your ecosystem stays stable instead of crashing.",
      "7.LS2.1": "See what happens to populations when there isn't enough food or space.",
      "7.LS2.3": "Keep energy flowing and matter cycling through every level of your habitat.",
      "7.LS2.4": "Change one part of the habitat and watch how the rest responds.",
      "7.LS2.5": "Try different designs and find the one that keeps the most kinds of living things." }],
    ["pond", "🐟", "Mystery of the Dying Fish", "/virtual-labs/mystery-pond/", "sci", "Game", {
      "5.LS2.1": "Collect evidence from the pond and figure out why the fish are dying.",
      "7.LS2.4": "Follow the clues to see how one change in the pond spread through the ecosystem." }],
    ["owl", "🦉", "Owl Pellet Dissection", "/virtual-labs/dissect-owl-pellet/", "sci", "Lab", {
      "5.LS2.1": "Pull apart an owl pellet, name the bones, and build the food web they came from." }],
    ["detective", "🔎", "Science Detective", "/virtual-labs/science-detective/", "sci", "Game", {
      "5.PS1.3": "Solve The Mystery Powder by testing each material's properties.",
      "5.LS1.1": "Solve The Heavy Plant: find out where a plant's extra mass came from.",
      "5.LS2.1": "Solve The Missing Fish using food web clues.",
      "6.PS1.4": "Solve The Frozen Pipe by thinking about how particles move as water freezes.",
      "7.PS1.2": "Solve The Rusty Bike: decide whether a chemical reaction happened.",
      "8.PS2.2": "Solve The Runaway Cart using forces, mass and motion." }],
    ["cisle", "🏝️", "Compound Island", "/virtual-labs/compound-island/", "sci", "Game", {
      "5.PS1.1": "Collect atoms too small to see and join them into the molecules that every block on the island is made of.",
      "5.PS1.2": "See that rust weighs exactly as much as the iron and oxygen that made it.",
      "5.PS1.4": "Join sodium and chlorine into salt and see that a new substance has new properties.",
      "7.PS1.1": "Read formulas like H₂O, CaCO₃ and C₆H₁₂O₆, count the atoms, and build each molecule atom by atom at the Bonding Bench.",
      "7.PS1.2": "Compare the properties of elements before and after they join to tell when a new substance formed.",
      "7.PS1.3": "Turn natural resources into materials: sand into glass, natural gas into plastic, rocks into white paint.",
      "7.PS1.5": "Balance the equations for rusting and photosynthesis with a live atom count on both sides." }],
    ["ptable", "🧪", "Periodic Table Explorer", "/virtual-labs/periodic-table/", "sci", "Game", {
      "5.PS1.1": "Open any element to see the protons, neutrons and electrons that make up one of its atoms.",
      "5.PS1.3": "Sort elements and their properties into metals, nonmetals and metalloids, and color the table by state.",
      "7.PS1.1": "Tap all 118 elements to see each atom's particles and Bohr model, then play Find It, Symbol Match, Count the Particles and Mystery Element." }],
    ["elements", "⚛️", "Element Card Battles", "/virtual-labs/element-battles/", "sci", "Game", {
      "5.PS1.3": "Win battles by comparing real properties like melting point and density.",
      "7.PS1.1": "Collect element cards and learn what makes each kind of atom different.",
      "7.PS1.3": "Compare the properties of real elements that materials are made from." }],
    ["immune", "🛡️", "Immune System Defense", "/virtual-labs/immune-defense/", "sci", "Game", {
      "6.LS1.3": "Defend the body and see how the circulatory and immune systems work together." }],
    ["eye", "👁️", "Cow's Eye Dissection", "/virtual-labs/dissect-cow-eye/", "sci", "Lab", {
      "6.LS1.8": "Cut open a cow's eye and trace how light becomes a message sent to the brain." }],
    ["frog", "🐸", "Frog Dissection", "/virtual-labs/dissect-frog/", "sci", "Lab", {
      "6.LS1.3": "Open the frog and sort its organs into the body systems that work together." }],
    ["flower", "🌸", "Flower Dissection", "/virtual-labs/dissect-flower/", "sci", "Lab", {
      "8.LS1.4": "Cut a flower in half and find the parts that help it make seeds." }],
    ["wing", "🍗", "Chicken Wing Dissection", "/virtual-labs/dissect-chicken-wing/", "sci", "Lab", {
      "8.LS4.2": "Find the bones in a wing and compare them with your own arm." }],
    ["coaster", "🎢", "Roller Coaster Engineer", "/virtual-labs/roller-coaster/", "sci", "Game", {
      "7.PS3.1": "Run the Data Lab and graph how kinetic energy grows with mass and with speed.",
      "7.PS3.2": "Raise and lower hills and see how height sets the potential energy your cart can use.",
      "7.PS3.5": "Track the energy friction, air and brakes take out of the cart as it slows down.",
      "8.PS2.2": "Fix a cart that flies off a hill or falls out of a loop by changing speed and curves." }],
    ["grid", "⚡", "Power Grid Tycoon", "/virtual-labs/power-grid/", "sci", "Game", {
      "7.PS3.5": "Follow energy as it changes form on its way from power plants to the town.",
      "7.ESS3.1": "See why wind, sun, water and fuel resources are found in some places and not others.",
      "7.ESS3.3": "Keep the lights on while cutting the pollution your power plants make.",
      "7.ESS3.4": "Keep up as the town grows and needs more and more energy.",
      "7.ESS3.5": "Balance cost against the carbon dioxide your plants add to the air.",
      "5.ESS3.1": "Pick power sources that protect the town's air, water and land.",
      "6.2.4": "Power a town with renewable and nonrenewable resources and compare them.",
      "6.4.4": "Weigh a town's energy needs against the pollution they cause." }],
    ["ecotown", "🏘️", "Eco Town Planner", "/virtual-labs/eco-town/", "sci", "Game", {
      "5.ESS3.1": "Run a town for 20 years and see what your choices do to air, water and habitat.",
      "7.ESS3.3": "Test ways to lower your town's harm to the environment.",
      "7.ESS3.4": "Watch resource use climb as your town's population grows." }],
    ["wx", "📺", "Weather Forecaster", "/virtual-labs/weather-forecaster/", "sci", "Game", {
      "6.ESS2.5": "Read fronts, highs and lows on the map, forecast tomorrow, then see if you were right.",
      "5.ESS2.1": "See how the atmosphere and water work together to make tomorrow's weather." }],
    ["drop", "💧", "Water Drop Journey", "/virtual-labs/water-drop/", "sci", "Game", {
      "6.ESS2.4": "Travel as one drop of water and collect a badge for every water cycle process.",
      "5.ESS2.2": "Follow one drop through oceans, ice and groundwater to see where Earth's water is.",
      "5.ESS2.1": "Ride the water cycle through the ocean, air, land and living things." }],
    ["bugs", "🐞", "Natural Selection: Bug Hunt", "/virtual-labs/natural-selection/", "sci", "Game", {
      "8.LS4.6": "Be the bird and watch the best-hidden bugs take over the population.",
      "8.LS4.5": "Be the bird and see which bug traits get passed on over many generations.",
      "8.LS4.4": "See how one helpful trait helps bugs survive and have more young." }],
    ["ccrash", "💥", "Cart Crash Canyon", "/virtual-labs/cart-crash/", "sci", "Game", {
      "5.PS2.1": "Let go of a cart at the top of a hill and watch gravity pull it down the slope, then watch flying boxes and a jumping cart curve back down to the ground.",
      "7.PS3.2": "Find out that a cart can never climb higher than where it started: a higher start stores more potential energy for the climb up a mesa.",
      "7.PS3.1": "Add sandbags to shove heavy hay bales and use speed alone to smash an ice wall, comparing kinetic energy in a run log.",
      "7.PS3.5": "Watch the heat bar grow as rusty wheels turn the cart's kinetic energy into thermal energy on a long track.",
      "8.PS2.1": "Crash into a parked cart and read the equal and opposite forces, then design a bumper and seat belt that keep a test buddy safe in a crash.",
      "8.PS2.2": "See that heavy and light carts fly the same path off a jump, and that an unbelted rider keeps moving when the cart stops." }],
    ["mmaze", "🧲", "Magnet Maze", "/virtual-labs/magnet-maze/", "sci", "Game", {
      "8.PS2.3": "Steer a ball with electromagnets: see the pull fade with distance, add batteries and coil turns to make it stronger, and reverse the current to swap the poles.",
      "8.PS2.5": "Move a ball without touching it, pull it through wooden walls, and turn on compass needles to see the invisible field around each magnet." }],
    ["bridge", "🌉", "Bridge Builder", "/virtual-labs/bridge-builder/", "sci", "Game", {
      "8.PS2.2": "See that a bridge stands still because the pushes and pulls at every joint add up to zero, and watch it move the moment a piece breaks and the forces become unbalanced.",
      "8.PS2.1": "Read how hard the bridge pushes down on each bank, pier and tower and how hard each one pushes back, and see a cable and the road pull on each other.",
      "5.PS2.1": "Watch gravity pull every truck and every piece of the bridge straight down, and design a bridge that pushes back up." }],
    ["rocket", "🚀", "Rocket Launch Lab", "/virtual-labs/rocket-lab/", "sci", "Game", {
      "8.PS2.1": "See the rocket push exhaust down while the exhaust pushes the rocket up, then design a docking bumper so a capsule and the space station collide gently.",
      "8.PS2.2": "Compare thrust with weight, add mass and watch acceleration drop, and see why astronauts feel heavier as fuel burns off.",
      "5.PS2.1": "Watch gravity pull your rocket down the whole flight, even at the very top and 100 km up.",
      "7.PS3.1": "Land an egg gently and see why twice the landing speed means four times the kinetic energy." }],
    ["rover", "🚀", "Mars Rover Mission", "/virtual-labs/mars-rover/", "sci", "Game", {
      "5.PS2.1": "Learn that gravity pulls your lander down toward the center of Mars, then land it safely.",
      "7.PS3.1": "Read your touchdown kinetic energy from mass and speed and keep it under what your landing system can absorb.",
      "8.PS2.1": "Pick airbags, legs or a sky crane so the ground's equal and opposite push doesn't wreck the rover.",
      "8.PS2.2": "Balance parachute and rocket forces against weight, and see why the same rockets slow a heavier lander less.",
      "8.PS2.4": "Compare your rover's mass and weight on Earth and on Mars, where gravity is weaker.",
      "8.ESS1.3": "Use Mars's size, distance and year, including the radio delay that makes you plan a whole sol of moves.",
      "6.ESS1.4": "Read the rock layers of Mount Sharp and the Jezero delta with superposition and cross-cutting." }],
    ["fdig", "⛏️", "Fossil Dig", "/virtual-labs/fossil-dig/", "sci", "Game", {
      "6.ESS1.4": "Dig rock layers one at a time, then use superposition, cross-cutting dikes and faults, erosion gaps and index fossils to order and date them.",
      "8.LS4.1": "Find where ammonites and mosasaurs disappear, compare horse teeth through time, and read the fossil record graph in the Museum of Deep Time." }],
    ["rhound", "💎", "Rock Hound", "/virtual-labs/rock-hound/", "sci", "Game", {
      "5.PS1.3": "Identify 15 real minerals by their properties: luster, streak, hardness, magnetism, fizzing, dissolving, heft and how they break.",
      "6.ESS2.1": "Find the minerals that make up Wichita Mountains granite, sort 13 Oklahoma rocks into igneous, sedimentary and metamorphic, and trace how the rock cycle connects them.",
      "7.ESS3.1": "See why salt and gypsum lie under western Oklahoma, why lead and zinc ore formed near Picher, and why some places have mineral resources and others don't." }],
    ["pang", "🧩", "Pangaea Puzzle", "/virtual-labs/pangaea-puzzle/", "sci", "Game", {
      "6.ESS2.3": "Drag the continents back together by matching fossils, mountain belts, rocks and glacier scratches, then read the seafloor ages.",
      "6.ESS1.4": "Match rock layers across two continents and run a time machine from Pangaea 250 million years ago to today." }],
    ["rcr", "🪨", "Rock Cycle Run", "/virtual-labs/rock-cycle-run/", "sci", "Game", {
      "6.ESS2.1": "Pick weathering, compaction, heat and pressure, melting or cooling in the right order to turn your rock into the target rock.",
      "6.ESS2.2": "Weather and erode a rock, then choose where the river deposits it: gravel, sand or mud.",
      "5.ESS2.1": "See how water, air, living things and Earth's heat change rocks, and name which spheres interact." }],
    ["rocks", "🪨", "Rock Cycle Lab", "/virtual-labs/rock-cycle/", "sci", "Lab", {
      "6.ESS2.1": "Use heat, pressure, weathering and melting to turn one kind of rock into another.",
      "5.ESS2.1": "See how water, air and heat inside Earth change rocks over time." }],
    ["nsky", "🔭", "Night Sky Planetarium", "/virtual-labs/night-sky/", "sci", "Game", {
      "5.ESS1.1": "Compare Sirius, Rigel and the Sun, and slide the Sun out to Sirius's distance to see why closer stars look brighter.",
      "5.ESS1.2": "Play the night to watch the stars circle the North Star, and track Orion month by month to see which stars show up in each season.",
      "8.ESS1.1": "Use the orbit map to explain why the night side of Earth faces different constellations as Earth orbits the Sun.",
      "8.ESS1.3": "Find Venus, Mars, Jupiter and Saturn near the ecliptic and see why planets wander and why Venus stays near the Sun." }],
    ["lmaze", "🔦", "Laser Maze", "/virtual-labs/laser-maze/", "sci", "Game", {
      "6.PS4.2": "Steer laser beams with mirrors, send them through glass, soak them up with dark panels and filter colors with colored glass to light every crystal.",
      "8.PS4.2": "Solve light puzzles where mirrors reflect, glass transmits, dark panels absorb, and half mirrors reflect and transmit at the same time." }],
    ["sstudio", "🎛️", "Sound Studio", "/virtual-labs/sound-studio/", "sci", "Game", {
      "6.PS4.2": "Pump the air out of a bell jar to see that sound needs a medium, then test foam, brick, glass and more to see how each reflects, absorbs and transmits sound.",
      "8.PS4.1": "Turn the pitch and loudness knobs to match target waves, see that energy grows with amplitude squared, and tune wavelengths with wavelength = 343 / frequency.",
      "8.PS4.2": "Soundproof a recording booth by choosing wall layers that absorb echoes and transmit very little sound to the neighbor.",
      "8.PS4.3": "Sample a wave to make a digital copy, and compare 5 tape copies that pick up noise with 5 digital copies that stay exactly the same." }],
    ["dsd", "🌊", "Deep Sea Dive", "/virtual-labs/deep-sea-dive/", "sci", "Game", {
      "6.PS4.2": "Watch sunlight lose red, then orange, yellow and green as you sink, and use sonar echoes to find the seafloor and a hidden vent.",
      "5.LS2.1": "Follow marine snow, scavengers and decomposers as they move matter from the surface to the deep seafloor and a whale fall.",
      "7.LS1.6": "See why phytoplankton can only make food in the sunlight zone.",
      "7.LS2.1": "Find out how scarce food shapes the lives of gulper eels, tripod fish and vent crabs.",
      "7.LS2.2": "Spot predators and prey, and the partnership between an anglerfish and the bacteria that light its lure.",
      "7.LS2.3": "Discover a vent food web that runs on chemicals instead of sunlight.",
      "8.LS4.4": "Explain how traits like belly lights, red color and soft bodies help deep-sea animals survive.",
      "7.ESS3.3": "Find plastic in the deepest trench and decide how to keep it out of the ocean." }],
    ["kchem", "🍳", "Kitchen Chemistry", "/virtual-labs/kitchen-chemistry/", "sci", "Game", {
      "5.PS1.4": "Cook meals and test mixtures to decide when mixing only makes a mixture and when it makes a new substance.",
      "5.PS1.2": "Weigh the batter and the sugar water and find that the total weight stays the same when you mix, dissolve or react.",
      "6.PS1.4": "Describe what the particles do when butter melts, lemonade freezes and soup boils.",
      "7.PS1.2": "Read before-and-after property data for caramel, curds and more to decide if a chemical reaction happened.",
      "7.PS1.5": "Count atoms in the baking soda and vinegar reaction and compare an open cup with a sealed bag on a scale." }],
    ["bcrun", "🩸", "Blood Cell Run", "/virtual-labs/blood-cell-run/", "sci", "Game", {
      "6.LS1.3": "Guide a red blood cell through the heart, lungs and body and see the circulatory, respiratory, nervous, digestive, immune, skin and skeletal systems work together.",
      "6.LS1.2": "See how a red blood cell's shape and missing nucleus help it carry oxygen, and how one-cell-thick capillaries let oxygen through.",
      "7.LS1.7": "Deliver oxygen to cells that have sugar from lunch and watch them release energy and give off carbon dioxide and water." }],
    ["ddash", "🍎", "Digestive Dash", "/virtual-labs/digestive-dash/", "sci", "Game", {
      "6.LS1.3": "Ride a bite of food through the mouth, esophagus, stomach and intestines, see what each organ does, and follow the nutrients into the blood to a muscle cell.",
      "7.LS1.7": "Watch enzymes break starch, proteins and fats into small molecules, then see cells use glucose and oxygen to release energy.",
      "5.PS3.1": "Find out how food gives the body energy and the materials it needs to grow." }],
    ["outb", "🦠", "Outbreak HQ", "/virtual-labs/outbreak/", "sci", "Game", {
      "6.LS1.3": "Answer immune system questions (white blood cells, antibodies, fever, vaccines) while leading a health team against a made-up illness.",
      "7.LS2.4": "See how an illness changes a population, read the case graph, and use testing, staying home and vaccines to bend the curve.",
      "8.LS4.6": "Play a cartoon germ, then learn how random mutations and natural selection really change germs." }],
    ["volc", "🌋", "Volcano Watch", "/virtual-labs/volcano-watch/", "sci", "Game", {
      "6.ESS3.2": "Read earthquakes, quake depth, gas and ground swelling day by day to forecast eruptions, set the alert level, and design a warning system with sensors, sirens and lahar barriers.",
      "6.ESS2.2": "See a volcano change the land in hours, while the same process built Hawaiʻi over hundreds of thousands of years.",
      "6.ESS2.3": "Find out why so many volcanoes ring the Pacific where one plate sinks under another.",
      "5.ESS2.1": "See eruptions change all four spheres: ash in the air, melted ice in mudflows, and gas that kills trees." }],
    ["mcol", "🧑‍🚀", "Mars Colony", "/virtual-labs/mars-colony/", "sci", "Game", {
      "8.ESS1.3": "Use Mars data (distance from the Sun, sunlight, air, gravity, radiation, radio delay) to plan a colony and survive dust storms and solar flares.",
      "8.ESS1.2": "Find out why ships can leave for Mars only about every 26 months as Earth and Mars orbit the Sun.",
      "7.ESS3.1": "Pick a landing site by where buried ice and sunlight are found on Mars, and see why resources are spread unevenly.",
      "7.LS1.6": "Grow greenhouse crops that turn the crew's carbon dioxide, water and light into food and oxygen.",
      "7.LS1.7": "Track how the crew's cells use oxygen and breathe out carbon dioxide for the plants.",
      "5.LS2.1": "Close the colony's matter cycle: crew, plants and decomposers in a compost bioreactor.",
      "5.LS1.1": "Find out that a potato plant's mass comes mostly from air and water, not soil.",
      "6.PS3.3": "Keep the habitat warm with heaters and soil insulation through a Mars winter." }],
    ["scope", "🔬", "Microscope Simulator", "/virtual-labs/microscope/", "sci", "Lab", {
      "6.LS1.1": "Make slides and use a microscope to find evidence that onion, cheek, pond water and blood are made of cells, and that salt is not.",
      "6.LS1.2": "Focus to 400× and find cell walls, nuclei and chloroplasts, then answer how each part helps the cell.",
      "6.LS1.3": "Look at muscle tissue: many cells working together, the step between cells and organs." }],
    ["pets", "🐾", "Pet Genetics Lab", "/virtual-labs/pet-genetics/", "sci", "Game", {
      "8.LS3.1": "See how changing one DNA letter changes a protein and a pet's coat, and sort mutations as helpful, harmful or neutral.",
      "8.LS3.2": "Fill in Punnett squares to fill pet orders, and compare budding copies with bred babies." }],
    ["glorps", "🧬", "Traits & Heredity", "/virtual-labs/heredity/", "sci", "Lab", {
      "8.LS3.2": "Breed Glorps with Punnett squares and solve the mystery-parent challenge." }],
    ["egg", "🥚", "Egg Drop Design Challenge", "/virtual-labs/egg-drop/", "sci", "Game", {
      "8.PS2.1": "Design a carrier on a budget that keeps the egg safe in a crash.",
      "5.PS2.1": "Drop your design and see gravity pull it straight down every time." }],
    ["skate", "🛹", "Energy Skate Park", "/virtual-labs/energy-skate-park/", "sci", "Lab", {
      "7.PS3.1": "Change the skater's mass and speed and watch kinetic energy change.",
      "7.PS3.2": "Move the skater higher and see stored potential energy grow." }],
    ["solar", "☀️", "Solar Cooker Challenge", "/virtual-labs/solar-cooker/", "sci", "Game", {
      "6.PS3.3": "Design a solar oven that holds in heat, then test how hot it gets.",
      "7.PS3.5": "Design an oven that turns the most sunlight into thermal energy." }],
    /* social studies */
    ["mapmystery", "🕵️", "Map Mystery", "/geography/map-mystery/", "ss", "Game", {
      "6.1.1": "Use map clues to find each mystery country.",
      "6.1.2": "Read clues about climate, landmarks and flags, then find the country on the map.",
      "6.1.4": "Build your mental map of where each country is.",
      "6.2.1": "Use landform and river clues to track down the country.",
      "6.2.2": "Match climate clues to the right country.",
      "6.5.1": "Use clues about each region to find the country." }],
    ["tribal", "🏛️", "Oklahoma Tribal Nations", "/geography/tribal-nations/", "ss", "Game", {
      "6.3.2": "Learn about Sequoyah's syllabary and the Cherokee Nation's language and culture today.",
      "6.3.4": "Follow the forced removal of the Five Tribes to Indian Territory on the map and timeline.",
      "6.3.7": "Find out what tribal sovereignty means and map the capitals of Oklahoma's 38 tribal nations.",
      "6.5.2": "See how removal and allotment changed tribal nations' lands and cultures." }],
    ["where", "🧭", "Where in the Americas?", "/geography/where-am-i/", "ss", "Game", {
      "6.1.3": "Use location clues to name the mystery country.",
      "6.1.4": "Test your mental map of the Americas, one clue at a time.",
      "6.1.5": "Use clues about each region to find where you are." }],
    ["capitals", "🏛️", "Capital Finder", "/geography/capital-finder/", "ss", "Game", {
      "6.1.4": "Find the capitals of the Americas on the map as fast as you can.",
      "6.3.5": "Find each capital, the city where that country's government meets." }],
    ["city", "🏙️", "Build a City Challenge", "/geography/build-a-city/", "ss", "Game", {
      "6.2.3": "Pick the best town site, near water and the resources people need.",
      "6.3.3": "See why people settle in some places and not others.",
      "6.4.1": "Plan farms and industry around the land you have.",
      "6.4.2": "See how building a city changes the land around it." }],
    ["trade", "🚢", "Trade Game: Chile", "/geography/trade-game/", "ss", "Game", {
      "6.3.8": "Trade to get what Chile needs and can't make itself.",
      "6.3.9": "Trade goods and see how markets help countries get what they need.",
      "6.5.3": "Trade with other countries and see why they depend on each other.",
      "6.5.4": "Find out why countries buy goods made far away." }],
    ["tycoon", "🚢", "Trade Route Tycoon", "/geography/trade-route-tycoon/", "ss", "Game", {
      "6.2.2": "Plan trips around hurricane season, Hudson Bay ice and opposite seasons south of the equator.",
      "6.2.3": "Buy each region's natural resources where they are made and sell them where they are needed.",
      "6.2.4": "Trade oil and copper and see why nonrenewable resources change in price.",
      "6.3.8": "Run a shipping company and see primary, secondary and service jobs at each port.",
      "6.4.1": "Ship farm crops and factory goods, and keep bananas fresh with refrigerated containers.",
      "6.5.3": "Pay tariffs or skip them with USMCA and Mercosur, and see how trade makes regions depend on each other.",
      "6.5.4": "See car factories move to Mexico to cut costs (outsourcing).",
      "6.5.5": "Deal with a lumber tariff fight between the United States and Canada." }],
    ["n1450", "🌍", "Nations of 1450", "/geography/nations-1450/", "ss", "Game", {
      "5.1": "Lead the Caddo, Wichita, Cherokee or Haudenosaunee in 1450 and see how first contact with Europeans changed American Indian nations.",
      "6.1": "Use latitude and longitude to compare places as you explore a world map of 1450.",
      "6.3": "Lead the Mexica, the Inca or another nation of the Americas, and follow the Columbian Exchange of crops, animals and diseases.",
      "6.5": "Compare monarchies, empires, confederacies and chiefdoms of 1450 and make choices as a leader.",
      "6.6": "Open trade routes, use money like cacao and shells, and see why nations trade for what they lack.",
      "7.2": "Sail around Africa, across the Indian Ocean and through straits like Malacca to reach trade centers.",
      "7.5": "Watch printing, crops and ideas spread from nation to nation along trade routes.",
      "7.7": "Trade gold, salt, silk, spices and porcelain and see how trade made some nations rich." }],
    ["settle", "🏞️", "Settle the River", "/geography/settle-the-river/", "ss", "Game", {
      "6.2.1": "Read a river valley map of floodplains, bluffs, hills and confluences before you pick a town site.",
      "6.2.3": "Weigh water, farmland, forests and stone when you choose where your town will grow.",
      "6.3.3": "See why towns beside rivers and where two rivers meet grow bigger than towns far from water.",
      "6.3.4": "Answer why settlers chose rivers and coasts, and see drought and floods push people away.",
      "6.4.1": "Turn your valley into farms with canals and cleared land, and trade crops on the river.",
      "6.4.2": "Build levees, canals and dams and watch how they change the river and the land.",
      "6.4.3": "Lead your town through floods and droughts and see how high ground keeps people safe.",
      "7.2": "Found a town on the Nile, the Tigris and Euphrates, or the Yangtze and read their landforms.",
      "7.3": "Irrigate Mesopotamia, dam the Nile and survive Yangtze floods, then see what each choice costs.",
      "7.4": "See why people crowd into river valleys and deltas and leave the deserts nearly empty.",
      "7.5": "Find out why the first civilizations grew in river valleys." }],
    ["evoy", "🧭", "Explorer's Voyage", "/geography/explorers-voyage/", "ss", "Game", {
      "5.1": "Sail with Columbus and Cabot, meet the Taíno and Beothuk, and see how European voyages changed Native nations.",
      "6.1.2": "Steer a ship by latitude and longitude and answer navigator questions about direction and hemispheres.",
      "6.2.1": "Find the straits, bays, rivers and oceans the explorers sailed, from the Strait of Magellan to Hudson Bay.",
      "6.2.2": "Ride the trade winds west and the westerlies home, and cross the calm doldrums near the equator.",
      "6.3.2": "Meet the Taíno, Tupi, Tehuelche, St. Lawrence Iroquoians and Cree, and learn how Domagaya's cure saved Cartier's crew.",
      "6.5.2": "See the Columbian Exchange begin, and how disease, captivity and conquest followed the explorers." }],
    ["spiro", "🐚", "Spiro Mound Traders", "/geography/spiro-traders/", "ss", "Game", {
      "5.1": "Trade as a member of the Spiro community around 1200 and learn about the ancestors of the Caddo and Wichita nations.",
      "6.1.2": "Plan canoe trips on a map of North American rivers and tell which direction each trade partner is from Spiro.",
      "6.2.1": "Paddle the Arkansas, Mississippi, Ohio and Tennessee rivers to the Gulf of Mexico, the Appalachians and Lake Superior.",
      "6.2.3": "Trade for resources where they are found: bois d'arc wood, Gulf shells, Great Lakes copper and Appalachian mica.",
      "6.3.2": "Meet Caddoan towns, Plains bison hunters, Cahokia and Gulf Coast peoples, and read the Spiro Story.",
      "6.3.9": "Barter without money, and see how supply, demand and a drought change what goods are worth.",
      "6.5.3": "See how Spiro and its trade partners depended on each other for goods they could not get at home." }],
    ["rome", "🦅", "Rise of Rome", "/geography/rise-of-rome/", "ss", "Game", {
      "6.1.2": "Use directions and latitude to place Rome, Greece, Carthage and Egypt on a map of the Mediterranean.",
      "6.1.5": "See how geography shaped real events: Rome needed a navy to fight Carthage across the sea, and rivers became its borders.",
      "6.2.1": "March over the Alps and the Apennines, cross narrow straits and follow the Tiber, the Rhine, the Danube and the Nile.",
      "6.2.2": "Learn why a Mediterranean climate has hot, dry summers and mild, rainy winters, and what grows there.",
      "6.2.3": "Take lands for their resources: Sicily's wheat, Spain's silver, Britain's tin and Egypt's Nile farmland.",
      "6.3.3": "Keep a growing city fed and watered with grain from the provinces and aqueducts from the hills.",
      "6.3.5": "Lead the Roman Republic with its consuls and Senate, then decide if Rome should become an empire.",
      "7.6": "See the roots of representative government in the Roman Republic, its written laws and its Senate." }],
    ["migration", "🧳", "Migration Lab", "/geography/migration/", "ss", "Lab", {
      "6.3.4": "Sort push and pull factors and follow families during the Dust Bowl.",
      "6.3.3": "See what makes people move to a new place." }],
    ["landforms", "⛰️", "Landforms Lab", "/geography/landforms/", "ss", "Lab", {
      "6.2.1": "Label landforms and water features and see how they shape a place." }],
    ["ssdata", "📊", "Geography Data Detective", "/geography/data-detective/", "ss", "Lab", {
      "6.1.3": "Read population and density data and decide what it shows.",
      "6.3.1": "Compare population and density with real Oklahoma census numbers.",
      "6.3.10": "Use data to compare how people live in different places." }],
    ["fieldtrip", "🌎", "Americas Field Trip", "/geography/field-trip/", "ss", "Lab", {
      "6.3.2": "Visit ten wonders of the Americas and see the cultures that live there.",
      "6.2.1": "Tour mountains, rivers and rainforests across the Americas." }],
    ["mapskills", "🗺️", "Map Skills Lab", "/geography/map-skills/", "ss", "Lab", {
      "6.1.2": "Practice latitude and longitude, map scale and directions." }]
  ];
  /* broad games: they fit a whole subject area, so they come after the games made for a standard */
  var ALCH = { LS: ["life", "🧬 Life Science"], PS1: ["matter", "🧪 Energy & Matter"], PS3: ["matter", "🧪 Energy & Matter"], PS2: ["forces", "⚙️ Forces & Engineering"], PS4: ["waves", "🔊 Waves, Light & Sound"], ESS1: ["space", "🪐 Space Science"], ESS2: ["earth", "🌍 Earth Systems & Weather"], ESS3: ["earth", "🌍 Earth Systems & Weather"] };
  /* science escape rooms by unit (same units as the Test Center) */
  var ESC = [["g5-matter", "5.PS1.1 5.PS1.2 5.PS1.3 5.PS1.4"], ["g5-forces", "5.PS2.1"], ["g5-energy", "5.PS3.1 5.LS1.1"], ["g5-eco", "5.LS2.1 5.LS2.2"], ["g5-space", "5.ESS1.1 5.ESS1.2"], ["g5-spheres", "5.ESS2.1"], ["g5-water", "5.ESS2.2"], ["g5-impact", "5.ESS3.1"],
    ["g6-thermal", "6.PS1.4 6.PS3.3 6.PS3.4"], ["g6-waves", "6.PS4.2"], ["g6-cells", "6.LS1.1 6.LS1.2"], ["g6-body", "6.LS1.3 6.LS1.8"], ["g6-history", "6.ESS1.4 6.ESS2.3"], ["g6-earth", "6.ESS2.1 6.ESS2.2 6.ESS3.2"], ["g6-weather", "6.ESS2.4 6.ESS2.5 6.ESS2.6"],
    ["g7-atoms", "7.PS1.1 7.PS1.3"], ["g7-reactions", "7.PS1.2 7.PS1.5 7.PS1.6"], ["g7-energy", "7.PS3.1 7.PS3.2 7.PS3.5"], ["g7-photo", "7.LS1.6 7.LS1.7"], ["g7-eco", "7.LS2.1 7.LS2.2 7.LS2.3 7.LS2.4 7.LS2.5"], ["g7-resources", "7.ESS3.1 7.ESS3.3 7.ESS3.4 7.ESS3.5"],
    ["g8-newton", "8.PS2.1 8.PS2.2"], ["g8-fields", "8.PS2.3 8.PS2.4 8.PS2.5"], ["g8-waves", "8.PS4.1 8.PS4.2 8.PS4.3"], ["g8-growth", "8.LS1.4 8.LS1.5"], ["g8-heredity", "8.LS3.1 8.LS3.2"], ["g8-evolution", "8.LS4.1 8.LS4.2 8.LS4.3 8.LS4.4 8.LS4.5 8.LS4.6"], ["g8-space", "8.ESS1.1 8.ESS1.2 8.ESS1.3"]];
  var ESCN = { "g5-matter": "Matter & Chemical Changes", "g5-forces": "Forces & Gravity", "g5-energy": "Energy in Living Systems", "g5-eco": "Ecosystems & Matter Cycling", "g5-space": "Sun, Moon & Stars", "g5-spheres": "Earth's Interacting Systems", "g5-water": "Earth's Water", "g5-impact": "Human Impacts",
    "g6-thermal": "Particle Motion & Thermal Energy", "g6-waves": "Waves", "g6-cells": "Cells", "g6-body": "Body Systems & Senses", "g6-history": "Geologic Time & Plate Tectonics", "g6-earth": "Earth's Materials & Hazards", "g6-weather": "Water Cycle, Weather & Climate",
    "g7-atoms": "Atoms, Molecules & Materials", "g7-reactions": "Chemical Reactions", "g7-energy": "Kinetic & Potential Energy", "g7-photo": "Photosynthesis & Respiration", "g7-eco": "Ecosystems & Interactions", "g7-resources": "Earth's Resources & Human Impact",
    "g8-newton": "Newton's Laws & Collisions", "g8-fields": "Electric, Magnetic & Gravitational Forces", "g8-waves": "Waves & Digital Signals", "g8-growth": "Growth & Reproduction", "g8-heredity": "Heredity & Genetics", "g8-evolution": "Fossils, Evolution & Selection", "g8-space": "Earth, Moon & Solar System" };
  /* 6th geography escape rooms: matched by the week's topic, or by the state code */
  var SSESC = [[/south america/i, "geo6-south", "South America"], [/mexico|central america|caribbean/i, "geo6-mexico-ca", "Mexico, Central America & the Caribbean"], [/canada|united states|north america/i, "geo6-canada-us", "Canada & the United States"],
    [/govern|citizen/i, "geo6-gov", "Government & Citizens"], [/econom|trade|interdepend|globaliz|outsourc|development/i, "geo6-econ", "Economics & Trade"], [/climate|vegetation|environment|disaster|ecotourism|conservation|agricultur/i, "geo6-climate", "Climate & Environment"],
    [/landform|physical|resource/i, "geo6-land", "Land & Water"], [/population|migration|culture|settlement/i, "geo6-people", "People & Culture"], [/indigenous|histor|conflict/i, "geo6-history", "History of the Americas"], [/map|geograph|region|data/i, "geo6-maps", "Maps & Regions"]];
  var SSCODE = { "6.1": "geo6-maps", "6.2.1": "geo6-land", "6.2.2": "geo6-climate", "6.2.3": "geo6-land", "6.2.4": "geo6-land", "6.3.1": "geo6-people", "6.3.2": "geo6-people", "6.3.3": "geo6-people", "6.3.4": "geo6-people", "6.3.5": "geo6-gov", "6.3.6": "geo6-gov", "6.3.7": "geo6-history",
    "6.3.8": "geo6-econ", "6.3.9": "geo6-econ", "6.3.10": "geo6-econ", "6.4.1": "geo6-econ", "6.4": "geo6-climate", "6.5": "geo6-history" };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); }
  function codesOf(s) { return (Array.isArray(s) ? s : String(s || "").split(/[,\s]+/)).map(function (x) { return String(x).trim(); }).filter(Boolean); }
  function isSS(c) { return /^\d\.\d+(\.\d+)?$/.test(c); }
  function dom(c) { var m = String(c).match(/\.(PS|LS|ESS)(\d)/); return m ? (m[1] === "LS" ? "LS" : m[1] + m[2]) : ""; }
  function title(c) { var T = window.MW_STDT || {}; return T[c] || ""; }

  /* games for a set of standards. o: {max (3), area, skip: [links], escape (true), broad (true), topic (6th geography week topic), review (true on review weeks)} */
  function forCodes(codes, o) {
    o = o || {}; codes = codesOf(codes); var max = o.max || 3, out = [], seen = {};
    /* a social studies strand like "6.2" stands for every standard in it */
    codes.slice().forEach(function (c) { if (/^\d\.\d+$/.test(c)) G.forEach(function (g) { Object.keys(g[6]).forEach(function (k) { if (k.indexOf(c + ".") === 0 && codes.indexOf(k) < 0) codes.push(k); }); }); });
    (o.skip || []).forEach(function (h) { try { seen[new URL(h, location.href).pathname + (String(h).split("?")[1] ? "?" + String(h).split("?")[1] : "")] = 1; } catch (e) { seen[h] = 1; } });
    function add(x) { if (out.length >= max || seen[x.h]) return; seen[x.h] = 1; out.push(x); }
    var hits = G.map(function (g, i) { var m = codes.filter(function (c) { return g[6][c]; }); return { g: g, i: i, m: m }; })
      .filter(function (x) { return x.m.length; })
      .sort(function (a, b) { return (b.g[5] === "Game") - (a.g[5] === "Game") || b.m.length - a.m.length || codes.indexOf(a.m[0]) - codes.indexOf(b.m[0]) || a.i - b.i; });
    /* spread across the week's standards first: one game per standard, then the rest */
    var used = {};
    hits.forEach(function (x) { if (!used[x.m[0]]) { used[x.m[0]] = 1; add(one(x.g, x.m[0])); } });
    hits.forEach(function (x) { add(one(x.g, x.m[0])); });
    if (o.escape !== false) { var e = escFor(codes, o.topic); if (e) add(e); }
    if (o.broad !== false) {
      var sci = codes.filter(function (c) { return DASH.indexOf(c) >= 0; });
      if (sci.length && (!o.area || o.area === "sci")) add({ id: "dash", i: "🏃", n: "Science Dash", h: "/virtual-labs/science-dash/?focus=" + encodeURIComponent(sci[0]), k: "Game", c: sci[0], d: "Jump and dash through levels with questions only from " + sci[0] + (title(sci[0]) ? " (" + title(sci[0]) + ")" : "") + "." });
      var a = ALCH[dom(codes.filter(function (c) { return dom(c); })[0] || "")];
      if (a && (!o.area || o.area === "sci")) add({ id: "alchemy", i: "⚗️", n: "Science Alchemy", h: "/virtual-labs/science-alchemy/", k: "Game", c: "", d: "Combine elements to discover the " + a[1].replace(/^\S+ /, "") + " items, like a science recipe book." });
      if (o.review || out.length < 2) add({ id: "treasure", i: "💎", n: "Hidden Treasure Quest", h: "/hidden-treasure/", k: "Game", c: "", d: "Answer review questions to beat dungeon bosses and find the treasure." });
    }
    return out;
  }
  function one(g, c) { return { id: g[0], i: g[1], n: g[2], h: g[3], a: g[4], k: g[5], c: c, d: g[6][c] }; }
  /* math escape rooms: one per math standard (same units as the Math Test Center) */
  var MESC = {"5.N.1":["math5-n1","Decimals & Fractions"],"5.N.2":["math5-n2","Multi-Digit Division"],"5.N.3":["math5-n3","Adding & Subtracting Fractions and Decimals"],"5.A.1":["math5-a1","Patterns & the Coordinate Plane"],"5.A.2":["math5-a2","Expressions & Equations"],"5.GM.1":["math5-gm1","Triangles & 3-D Figures"],"5.GM.2":["math5-gm2","Volume & Perimeter"],"5.GM.3":["math5-gm3","Angles & Measurement"],"5.D.1":["math5-d1","Data: Mean, Median, Mode & Graphs"],"6.N.1":["math6-n1","Rational Numbers & Percents"],"6.N.2":["math6-n2","Integers, Exponents & Factors"],"6.N.3":["math6-n3","Ratios, Rates & Percents"],"6.N.4":["math6-n4","Fraction & Decimal Operations"],"6.A.1":["math6-a1","Variables, Tables & Graphs"],"6.A.2":["math6-a2","Equivalent Expressions"],"6.A.3":["math6-a3","Equations & Inequalities"],"6.GM.1":["math6-gm1","Transformations & Symmetry"],"6.GM.2":["math6-gm2","Area of Polygons"],"6.GM.3":["math6-gm3","Angle Relationships"],"6.GM.4":["math6-gm4","Measurement Conversions"],"6.D.1":["math6-d1","Measures of Center"],"6.D.2":["math6-d2","Probability"],"7.N.1":["math7-n1","Rational Numbers & Absolute Value"],"7.N.2":["math7-n2","Operations with Rational Numbers"],"7.A.1":["math7-a1","Proportional Relationships"],"7.A.2":["math7-a2","Proportions & Percent Problems"],"7.A.3":["math7-a3","Two-Step Equations & Inequalities"],"7.A.4":["math7-a4","Equivalent Expressions"],"7.GM.1":["math7-gm1","Surface Area & Volume of Prisms"],"7.GM.2":["math7-gm2","Trapezoids & Composite Figures"],"7.GM.3":["math7-gm3","Circles & Unit Conversions"],"7.GM.4":["math7-gm4","Similarity, Scale & Transformations"],"7.D.1":["math7-d1","Data Displays & Spread"],"7.D.2":["math7-d2","Probability & Predictions"],"PA.N.1":["math8-pan1","Real Numbers & Scientific Notation"],"PA.A.1":["math8-paa1","Functions"],"PA.A.2":["math8-paa2","Linear Functions & Slope"],"PA.A.3":["math8-paa3","Multi-Step Linear Equations"],"PA.A.4":["math8-paa4","Linear Inequalities"],"PA.GM.1":["math8-pagm1","The Pythagorean Theorem"],"PA.GM.2":["math8-pagm2","Cylinders, Cones & Spheres"],"PA.D.1":["math8-pad1","Scatterplots & Association"],"PA.D.2":["math8-pad2","Compound Probability"]};
  function escFor(codes, topic) {
    var sci = ESC.filter(function (u) { var uc = u[1].split(" "); return codes.some(function (c) { return uc.indexOf(c) >= 0; }); })
      .sort(function (a, b) { var f = function (u) { var uc = u[1].split(" "); return codes.filter(function (c) { return uc.indexOf(c) >= 0; }).length; }; return f(b) - f(a); })[0];
    if (sci) return { id: "esc", i: "🔐", n: "Escape Room: " + ESCN[sci[0]], h: "/virtual-labs/escape-rooms/room/?u=" + sci[0], k: "Game", c: "", d: "Five locks and one clock. Solve this unit's puzzles to break out." };
    var mc = codes.map(function (c) { return MESC[c.split(".").slice(0, 3).join(".")]; }).filter(Boolean)[0];
    if (mc) return { id: "esc", i: "🔐", n: "Escape Room: " + mc[1], h: "/math/escape-rooms/room/?u=" + mc[0], k: "Game", c: "", d: "Five locks and one clock. Solve this standard's math puzzles to break out." };
    var ss = codes.filter(isSS); if (!ss.length && !topic) return null;
    var u = null, nm = "";
    /* the week's topic first, then its unit name */
    String(topic || "").split("|").some(function (t) { for (var i = 0; i < SSESC.length; i++) if (t && SSESC[i][0].test(t)) { u = SSESC[i][1]; nm = SSESC[i][2]; return true; } return false; });
    if (!u && ss.length) { var c = ss[0]; u = SSCODE[c] || SSCODE[c.split(".").slice(0, 2).join(".")]; SSESC.forEach(function (r) { if (r[1] === u) nm = r[2]; }); }
    return u ? { id: "esc", i: "🗝️", n: "Escape Room: " + nm, h: "/geography/escape-rooms/room/?u=" + u, k: "Game", c: "", d: "Solve geography puzzles to open every lock before time runs out." } : null;
  }

  /* ---------- this week in class (same 2026–2027 calendar as the choice boards and Assign a Pacing Guide Week) ---------- */
  var CAL = { start: "2026-08-10", weeks: 36, off: ["2026-12-21", "2026-12-28"] };
  function pd(s) { var p = String(s).split("-"); return new Date(+p[0], p[1] - 1, +p[2], 12); }
  function ymd(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function add(s, n) { var d = pd(s); d.setDate(d.getDate() + n); return ymd(d); }
  function monOf(s) { var d = pd(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); }
  /* the school week a date belongs to: weekends and break weeks roll forward to the next school Monday */
  function schoolMon(s) { var d = pd(s), m = monOf(s); if (d.getDay() === 6 || d.getDay() === 0) m = add(m, 7); var g = 0; while (CAL.off.indexOf(m) >= 0 && g++ < 10) m = add(m, 7); return m; }
  function calWeek(m) { if (m < CAL.start || CAL.off.indexOf(m) >= 0) return null; var n = 0; for (var s = CAL.start; s <= m; s = add(s, 7)) if (CAL.off.indexOf(s) < 0) n++; return n <= CAL.weeks ? n : null; }
  function shifts() { try { var c = JSON.parse(localStorage.getItem("mwGmShift") || "null"); return c && c.s ? c.s : {}; } catch (e) { return {}; } }
  /* the guide week a class is on for a date (yyyy-mm-dd, default today), using Mr. Walker's choice board shift when this device has it */
  function weekNo(key, day) {
    var m = schoolMon(day || ymd(new Date())), cw = calWeek(m); if (!cw) return null;
    var base = key === "sci7" || key === "sci8" ? "sci78" : key, sh = Number(shifts()[base]) || 0, n = cw + sh;
    return n >= 1 && n <= CAL.weeks ? n : null;
  }
  /* refresh the shift from the choice board settings now and then (students can read it; it holds no names) */
  function loadShift() {
    try { var c = JSON.parse(localStorage.getItem("mwGmShift") || "null"); if (c && Date.now() - c.at < 6 * 36e5) return Promise.resolve(false); } catch (e) { }
    if (!window.RESULTS_URL || !window.fetch) return Promise.resolve(false);
    return fetch(window.RESULTS_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "docGet", key: "unit:cb-cfg" }) })
      .then(function (r) { return r.json(); }).then(function (j) {
        var s = j && j.ok && j.doc && j.doc.shift || {}, old = JSON.stringify(shifts());
        localStorage.setItem("mwGmShift", JSON.stringify({ at: Date.now(), s: s })); return old !== JSON.stringify(s);
      }).catch(function () { return false; });
  }
  function weeks(key) { return (window.MW_PACE_WEEKS && window.MW_PACE_WEEKS(key)) || []; }
  /* the class a student is in, from their grade: "sci6", "ss6" ... (7th and 8th use their own grade's guide) */
  function classFor(grade, area) { grade = String(grade || "").replace(/\D/g, ""); if (!grade) return null; return area === "ss" ? (grade === "6" ? "ss6" : null) : "sci" + grade; }
  /* games for one pacing guide week: {w, n, codes, games} */
  function forWeek(key, n, o) {
    o = o || {}; var ws = weeks(key), w = ws.filter(function (x) { return x.n === n; })[0]; if (!w) return null;
    var codes = (w.s || []).slice();
    /* a capstone week with no standards: review the whole year */
    if (!codes.length) ws.forEach(function (x) { (x.s || []).forEach(function (c) { if (codes.indexOf(c) < 0) codes.push(c); }); });
    var area = key.indexOf("ss") === 0 ? "ss" : "sci";
    return { w: w, n: n, key: key, codes: codes, games: forCodes(codes, { max: o.max || 3, area: area, topic: area === "ss" ? w.t + "|" + w.u : "", review: !!w.r || !(w.s || []).length, skip: o.skip, escape: o.escape }) };
  }
  /* the standards in one Test Center unit, like "g6-earth" */
  function unitCodes(id) { var u = ESC.filter(function (x) { return x[0] === id; })[0]; return u ? u[1].split(" ") : []; }
  function thisWeek(key, o) { var n = weekNo(key); return n ? forWeek(key, n, o) : null; }

  /* ---------- drawing ---------- */
  function css() {
    if (document.getElementById("mwg-css")) return;
    var st = document.createElement("style"); st.id = "mwg-css";
    st.textContent = ".mwg{display:grid;gap:8px;margin:8px 0 0}" +
      ".mwg a.mwg-a{display:flex;gap:12px;align-items:flex-start;padding:10px 12px;margin:0;border-radius:14px;background:var(--wl-gray-bg,var(--soft,light-dark(#eef2f8,#1b2436)));color:inherit !important;text-decoration:none;border:1px solid transparent;line-height:1.35;font-weight:400;white-space:normal}" +
      ".mwg a.mwg-a:hover,.mwg a.mwg-a:focus-visible{border-color:var(--wl-blue,#2f6fde);outline:none}" +
      ".mwg a.mwg-a span{margin:0;white-space:normal;font-size:inherit;color:inherit;font-weight:inherit}" +
      ".mwg a.mwg-a .e{font-size:26px;line-height:1;flex:none;width:32px;text-align:center}" +
      ".mwg a.mwg-a b{font-weight:700}.mwg a.mwg-a .k{display:inline-block;margin-left:6px;font-size:12px;font-weight:600;padding:1px 8px;border-radius:99px;background:light-dark(#dfe7f6,#2a3a5c);color:light-dark(#22406f,#c9d8f5);vertical-align:1px}" +
      ".mwg a.mwg-a .d{display:block;font-size:14px;color:var(--wl-mut,var(--mut,inherit));margin-top:2px}" +
      ".mwg-h{margin:14px 0 0;font-weight:700;font-size:16px}" +
      "@media (min-width:900px){.mwg.two{grid-template-columns:1fr 1fr}}" +
      "@media print{.mwg,.mwg-h,.mwg-wrap{display:none !important}}";
    document.head.appendChild(st);
  }
  /* rows: icon, name, Game/Lab label, and the one line on what you do */
  function html(list, o) {
    o = o || {}; if (!list || !list.length) return ""; css();
    return (o.head ? '<p class="mwg-h">' + o.head + "</p>" : "") + '<div class="mwg' + (o.two ? " two" : "") + '">' + list.map(function (x) {
      return '<a class="mwg-a" href="' + esc(x.h) + '"><span class="e" aria-hidden="true">' + x.i + '</span><span><b>' + esc(x.n) + '</b><span class="k">' + esc(x.k) + (x.c ? " · " + esc(x.c) : "") + '</span><span class="d">' + esc(x.d) + "</span></span></a>";
    }).join("") + "</div>";
  }

  window.MWGames = { list: G, forCodes: forCodes, forWeek: forWeek, thisWeek: thisWeek, unitCodes: unitCodes, classFor: classFor, weekNo: weekNo, loadShift: loadShift, html: html, css: css, title: title, cal: CAL };
})();
