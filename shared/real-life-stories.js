/* Science in Real Life: one short story a week for each science class, with two quick questions.
   Used by /labs/real-life/ and the assignable catalog (shared/catalog-reallife.js).
   Week numbers follow Mr. Walker's 2026-2027 school calendar (Week 1 = Aug 10; winter break weeks are not numbered),
   and each story ties to that week's topic in his pacing guide. Classes: "5" = 5th Science, "6" = 6th Science, "78" = 7th & 8th Science.
   Story fields: t title, k kind, s standard, top pacing-guide topic, p paragraphs, f fun fact, src sources (by name),
   q two questions {q, o choices, a index of the right choice, w why}. To add a week, copy a week block and change the number.
   Facts were checked against the sources listed with each story (Dec 2026). */
window.WL_RL = {
  start: "2026-08-10",
  off: ["2026-12-21", "2026-12-28"],
  classes: { "5": "5th Science", "6": "6th Science", "78": "7th & 8th Science" },
  weeks: {
    19: {
      "5": {
        t: "Measuring the Whole Earth with a Shadow", k: "Real discovery", s: "5.ESS1.2", top: "Shadows",
        p: [
          "About 2,200 years ago, a scholar named Eratosthenes lived in Alexandria, a city in Egypt. He heard about something strange in the town of Syene, far to the south. At noon on the longest day of the year, sunlight shone straight down to the bottom of a deep well. The Sun was directly overhead, so tall things cast no shadow at all.",
          "On that same day at noon, Eratosthenes looked at a tall stick standing straight up in Alexandria. It did cast a shadow! The Sun was not directly overhead there. He measured the angle of the shadow. It was about 7 degrees, which is about one-fiftieth of a full circle.",
          "Eratosthenes knew Earth is round. If the two cities were one-fiftieth of the way around Earth from each other, then the whole Earth must be about 50 times the distance between them. He used that idea to figure out how big around Earth is. His answer was surprisingly close to the real distance, about 25,000 miles, and he did it with a stick, a shadow, and careful thinking."
        ],
        f: "Schools in different cities can repeat his experiment by measuring a stick's shadow at noon on the same day and comparing the angles.",
        src: ["American Physical Society, This Month in Physics History"],
        q: [
          { q: "Why did tall things cast no shadow at noon in Syene?", o: ["Clouds blocked the sunlight that day", "The Sun was directly overhead", "The Sun had already gone down", "The well was too deep to see"], a: 1, w: "When the Sun is straight overhead, light comes straight down, so there is no shadow off to the side." },
          { q: "What did Eratosthenes use to figure out the size of Earth?", o: ["A trip all the way around the world", "A map drawn by sailors at sea", "A shadow angle and the distance between two cities", "A telescope pointed at the Moon"], a: 2, w: "The shadow angle told him what part of a circle separated the cities, and the distance between them let him scale that up to the whole Earth." }
        ]
      },
      "6": {
        t: "The Scientist Who Found a Ball Inside Earth", k: "Real discovery", s: "6.ESS2.1", top: "Earth's Systems & Energy",
        p: [
          "Nobody has ever drilled anywhere close to the center of Earth. So how do scientists know what is down there? In the 1930s, a Danish scientist named Inge Lehmann figured out a big part of the answer by studying earthquakes.",
          "When a large earthquake happens, waves of energy travel through Earth. Machines called seismographs around the world record when the waves arrive. Scientists already knew Earth had a liquid core that bends some waves so much that certain places should get almost none of them. In 1929, a big earthquake struck near New Zealand. Lehmann studied the records carefully and noticed that a few waves showed up in places where they should not have reached.",
          "In 1936, she explained why. Those waves had bounced off a boundary deep inside the core. That meant Earth's center has two parts: a liquid outer core and a solid inner core. More sensitive seismographs confirmed her idea around 1970. The heat stored deep inside Earth is one of the main energy sources that moves rock, melts it, and keeps Earth's systems changing. Lehmann lived to be 105 years old."
        ],
        f: "The boundary between the outer core and the inner core is sometimes called the Lehmann Discontinuity in her honor.",
        src: ["American Museum of Natural History, Inge Lehmann: Discoverer of the Earth's Inner Core"],
        q: [
          { q: "What did Inge Lehmann study to learn about Earth's core?", o: ["Earthquake waves recorded by seismographs", "Rock samples drilled up from the core", "Photos of Earth taken from space", "Lava that came out of volcanoes"], a: 0, w: "Seismographs record earthquake waves, and the way those waves travel shows what they passed through." },
          { q: "What did her discovery show about Earth's core?", o: ["It is hollow and full of air", "It is made only of liquid rock", "It is cooler than Earth's surface", "It has a solid inner part and a liquid outer part"], a: 3, w: "Waves bouncing off a boundary inside the core showed a solid inner core inside the liquid outer core." }
        ]
      },
      "78": {
        t: "The Boy Who Got the First Insulin Shot", k: "Real discovery", s: "6.LS1.3", top: "Regulation & Homeostasis",
        p: [
          "In January 1922, a 13-year-old boy named Leonard Thompson was very sick in Toronto General Hospital in Canada. He had type 1 diabetes. At that time there was no treatment, and young people with this disease usually did not live long.",
          "Diabetes is a problem with homeostasis, the way your body keeps conditions inside it steady. After you eat, sugar from food moves into your blood. An organ called the pancreas releases a hormone called insulin, which helps your cells take in that sugar and use it for energy. That keeps blood sugar in a healthy range. In type 1 diabetes, the pancreas stops making enough insulin. Sugar builds up in the blood while the cells go without fuel.",
          "In 1921, Frederick Banting and Charles Best at the University of Toronto had found a way to collect insulin from animals. Leonard's first injection, on January 11, 1922, was not pure enough and caused an allergic reaction. The team improved the process, and on January 23 he started daily injections. He got better quickly. Since then, insulin has helped millions of people with diabetes live full lives. The story shows body systems working together: the endocrine system makes insulin, the circulatory system carries it, and every cell depends on it."
        ],
        f: "A first try that doesn't work is normal in science. The team fixed the problem in just 12 days.",
        src: ["Leonard Thompson, University of Toronto Libraries, Insulin 100", "Leonard Thompson (diabetic), Wikipedia"],
        q: [
          { q: "What job does insulin do in the body?", o: ["It helps cells take in sugar from the blood", "It carries oxygen from the lungs", "It breaks down food in the stomach", "It sends messages along the nerves"], a: 0, w: "Insulin lets cells take in sugar from the blood, which keeps blood sugar in a healthy range." },
          { q: "Why is type 1 diabetes a problem with homeostasis?", o: ["The heart beats too slowly to move blood", "The body cannot keep blood sugar steady", "The lungs cannot take in enough air", "The bones stop growing during childhood"], a: 1, w: "Homeostasis means keeping conditions steady. Without enough insulin, blood sugar climbs too high." }
        ]
      }
    },
    20: {
      "5": {
        t: "The Day the Sun Went Dark in Oklahoma", k: "Oklahoma connection", s: "5.ESS1.2", top: "Sky Pattern Performance Task",
        p: [
          "On April 8, 2024, people in the far southeastern corner of Oklahoma, around the town of Idabel, saw something they may never forget: a total solar eclipse. In the early afternoon the sky turned dark, the air felt cooler, and many birds got quiet as if night had come.",
          "A solar eclipse happens when the Moon moves exactly between the Sun and Earth. The Moon is much smaller than the Sun, but it is also much closer to us, so from Earth it can look just big enough to cover the Sun. The Moon's shadow falls on a narrow path across Earth. Only people inside that path see a total eclipse. People outside the path, like most of Oklahoma, saw only part of the Sun covered.",
          "Eclipses follow patterns. Scientists can predict them many years ahead because they know exactly how the Moon moves around Earth and how Earth moves around the Sun. Remember: never look straight at the Sun, even during an eclipse. Special eclipse glasses are the safe way to watch."
        ],
        f: "The Sun is about 400 times wider than the Moon, but it is also about 400 times farther away. That is why they look about the same size in our sky.",
        src: ["City of Idabel, Eclipse 2024", "Oklahoma Office of Emergency Management, Statewide Eclipse Preparation", "NASA, Eclipse 2024"],
        q: [
          { q: "What blocks the Sun during a solar eclipse?", o: ["Earth's shadow falling on the Sun", "Thick storm clouds over the state", "The Moon passing between the Sun and Earth", "The Sun turning off for a few minutes"], a: 2, w: "In a solar eclipse, the Moon lines up between the Sun and Earth and blocks the Sun's light." },
          { q: "Why did most of Oklahoma see only part of the Sun covered?", o: ["They were outside the Moon's narrow shadow path", "They were looking at the wrong part of the sky", "The eclipse happened at night in those towns", "Their eclipse glasses were much too dark"], a: 0, w: "Only places inside the Moon's narrow shadow path see a total eclipse. Everywhere else sees a partial one." }
        ]
      },
      "6": {
        t: "Oklahoma's Rose Rocks", k: "Oklahoma connection", s: "6.ESS2.1", top: "Rock Cycle",
        p: [
          "Oklahoma's state rock looks like a reddish-brown flower made of stone. It is called a rose rock, and it became the official state rock in 1968. The town of Noble, near Norman, calls itself the rose rock capital.",
          "Rose rocks are made of the mineral barite. Each 'petal' is a flat, disc-shaped barite crystal, and many crystals grow together in a circle like the petals of a rose. The crystals are packed with grains of sand, and a small amount of an iron mineral called hematite gives them their red color.",
          "Rose rocks grow inside the Garber Sandstone, a red sedimentary rock about 250 million years old. First, sand was deposited, then pressed and cemented into sandstone. Much later, groundwater carrying dissolved minerals seeped through the tiny spaces between the sand grains. Barite came out of the water and grew crystals right in those spaces. Scientists are not sure exactly when this happened, and some think rose rocks may still be growing today."
        ],
        f: "Because each rose rock grew around sand grains, it is part crystal and part sandstone.",
        src: ["Oklahoma Geological Survey (University of Oklahoma), Rose Rocks"],
        q: [
          { q: "What kind of rock do Oklahoma's rose rocks grow inside?", o: ["Granite, an igneous rock", "Marble, a metamorphic rock", "Obsidian, a volcanic glass", "Sandstone, a sedimentary rock"], a: 3, w: "Rose rocks grow inside the Garber Sandstone, a sedimentary rock made of cemented sand." },
          { q: "How did the barite crystals form inside the sandstone?", o: ["Lava cooled quickly at the surface", "Groundwater left minerals between sand grains", "Heat and pressure melted the sand", "Wind stacked crystals into piles"], a: 1, w: "Groundwater carried dissolved minerals into the spaces between sand grains, and barite crystals grew there." }
        ]
      },
      "78": {
        t: "Gregor Mendel and 28,000 Pea Plants", k: "Real discovery", s: "8.LS3.2", top: "Genetics Investigation / Body Systems Investigation",
        p: [
          "From 1856 to 1863, a monk named Gregor Mendel grew pea plants in the garden of a monastery in what is now Brno, in the Czech Republic. Over eight years he grew about 28,000 plants and kept careful records of them.",
          "Mendel studied seven traits that came in two clear forms, such as round or wrinkled seeds, yellow or green seeds, and tall or short stems. When he crossed a purebred tall plant with a purebred short plant, all of the offspring were tall. But when he crossed those tall offspring with each other, about one out of every four plants in the next generation was short. The short trait had been hidden, not lost.",
          "Mendel explained that each plant gets two 'factors' for every trait, one from each parent, and one factor can hide the other. Today we call those factors genes, and their different forms alleles. The one that hides the other is dominant, and the hidden one is recessive. Mendel published his work in 1866, but few people paid attention. In 1900, three other scientists rediscovered it, and Mendel became known as the father of genetics."
        ],
        f: "Peas were a smart choice: they grow fast, have many offspring, and their traits are easy to see.",
        src: ["National Geographic, How Gregor Mendel's pea plant experiments created modern genetics"],
        q: [
          { q: "What happened when Mendel crossed purebred tall plants with purebred short plants?", o: ["All of the offspring were tall", "All of the offspring were short", "Half were tall and half were short", "The offspring were all medium height"], a: 0, w: "The tall allele is dominant, so every offspring that got one tall allele was tall." },
          { q: "Why did short plants show up again in the next generation?", o: ["The soil in the garden changed that year", "Some tall plants shrank as they got older", "Both parents passed on a hidden short allele", "Mendel planted short seeds by mistake"], a: 2, w: "The tall offspring each carried a hidden recessive short allele. A plant that got the short allele from both parents was short." }
        ]
      }
    },
    21: {
      "5": {
        t: "120 Weather Stations Watching Oklahoma", k: "Oklahoma connection", s: "5.ESS2.1", top: "Earth's Four Major Systems",
        p: [
          "Every five minutes, day and night, weather stations all over Oklahoma send new measurements to scientists. This network is called the Oklahoma Mesonet. It has about 120 stations, and every one of Oklahoma's 77 counties has at least one, so there is one in Sequoyah County too. The Mesonet started in 1994, and it is run by the University of Oklahoma and Oklahoma State University.",
          "A Mesonet station measures much more than the air. It records air temperature, humidity, wind, rain, and sunlight. It also has sensors buried in the ground that measure how warm the soil is and how much water is in it.",
          "That makes the Mesonet a great way to see Earth's systems working together. Rain falls from the atmosphere (air) and becomes part of the hydrosphere (water). It soaks into the geosphere (soil and rock). Then the biosphere (plants, animals, and people) uses that water. Farmers check Mesonet soil data to decide when to plant, and firefighters check wind and dry weather to stay safe."
        ],
        f: "Anyone can look at Mesonet weather data for free, including students doing science projects.",
        src: ["Oklahoma Mesonet fact sheet", "Oklahoma Mesonet, Wikipedia"],
        q: [
          { q: "Rain soaking into the soil is an example of which two systems interacting?", o: ["The biosphere and the atmosphere", "The atmosphere and outer space", "The hydrosphere and the geosphere", "The geosphere and the Sun"], a: 2, w: "Rain is water (hydrosphere) and soil is part of the geosphere." },
          { q: "Which Mesonet measurement comes from sensors under the ground?", o: ["Wind speed", "Soil moisture", "Sunlight", "Air temperature"], a: 1, w: "Soil moisture is measured by sensors buried in the ground. The others are measured in the air." }
        ]
      },
      "6": {
        t: "A Cave Carved Out of an Ancient Sea", k: "Oklahoma connection", s: "6.ESS2.1", top: "Earth's Materials & Energy",
        p: [
          "Near the town of Freedom, in Woodward County, you can walk through one of the world's largest gypsum caves open to the public: Alabaster Caverns State Park. The main cavern is about three-quarters of a mile long and up to 50 feet high.",
          "The story starts in the Permian Period, more than 250 million years ago, when an inland sea covered this area. As the seawater evaporated, the minerals dissolved in it were left behind and built up thick layers of gypsum. Later, forces inside Earth raised those gypsum layers closer to the surface.",
          "Then water went to work. Gypsum dissolves in water much more easily than most rocks. Water flowing underground slowly dissolved the gypsum and carried it away, carving out the cave. Energy from the Sun drove the evaporation that made the gypsum, Earth's internal energy lifted it, and gravity pulled water down through it. The cave holds rare black alabaster and selenite crystals, and it is home to as many as 10,000 bats of five different kinds."
        ],
        f: "Alabaster is a kind of gypsum. The black alabaster in this cave is especially rare.",
        src: ["Oklahoma Historical Society, Encyclopedia of Oklahoma History and Culture: Alabaster Caverns State Park"],
        q: [
          { q: "How did the thick gypsum layers form?", o: ["Seawater evaporated and left minerals behind", "Lava from a volcano cooled into gypsum", "Bats carried minerals into the cave", "Glaciers ground rocks into white powder"], a: 0, w: "When the inland sea evaporated, dissolved minerals were left behind as layers of gypsum." },
          { q: "Which energy source drove the evaporation of the ancient sea?", o: ["Heat from lightning strikes", "Light reflected by the Moon", "Electricity from power lines", "Energy from the Sun"], a: 3, w: "Sunlight heats water and makes it evaporate. That is the Sun's energy at work in the rock cycle." }
        ]
      },
      "78": {
        t: "Life Without Sunlight", k: "Real discovery", s: "7.LS2.3", top: "Matter & Energy in Ecosystems / Variation in Populations",
        p: [
          "In February 1977, scientists dove to the bottom of the Pacific Ocean near the Galápagos Islands in a small submarine called Alvin. The seafloor there is more than a mile and a half deep, completely dark, and near freezing. They were looking for hot springs on the seafloor called hydrothermal vents. No biologists were on the trip, because nobody expected to find much life.",
          "Instead, they found a crowded community. There were white clams up to a foot long, brown mussels, white crabs, an octopus, and tubeworms with bright red tops. The water around the vents was much warmer than the icy water nearby.",
          "How could so much life survive with no sunlight for photosynthesis? Scientists learned that bacteria at the vents get energy from a chemical called hydrogen sulfide that comes out of the vents, and they use it to make food. This is called chemosynthesis. The bacteria are the producers, and other animals eat them or, like the tubeworms, live with them. The discovery showed that a food web can run on chemical energy instead of sunlight, and it changed how scientists think about where life can exist."
        ],
        f: "Scientists named one of the first vent sites they explored the Garden of Eden because it was so full of life.",
        src: ["Woods Hole Oceanographic Institution, History of Hydrothermal Vent Discoveries: 1977"],
        q: [
          { q: "What do the bacteria at vents use instead of sunlight to make food?", o: ["Heat from warm ocean currents", "Energy from chemicals like hydrogen sulfide", "Light from glowing deep-sea fish", "Sugar that sinks down from the surface"], a: 1, w: "Vent bacteria use the chemical energy in hydrogen sulfide to make food. This is chemosynthesis." },
          { q: "What role do the bacteria play in the vent food web?", o: ["Top predators", "Decomposers only", "Producers", "Consumers that eat clams"], a: 2, w: "The bacteria make food from chemical energy, so they are the producers at the base of the food web." }
        ]
      }
    },
    22: {
      "5": {
        t: "Digging for Hourglass Crystals", k: "Oklahoma connection", s: "5.ESS2.1", top: "Geosphere & Hydrosphere",
        p: [
          "In northwest Oklahoma, near the town of Jet, there is a wide, flat area that looks almost like it is covered in snow. It is the Great Salt Plains, and the white crust is salt.",
          "The salt comes from an ancient sea. About 250 to 300 million years ago, a shallow sea here dried up and left a layer of salt underground. Today, groundwater slowly dissolves that buried salt. When the salty water rises to the surface, the water evaporates into the air and the salt is left behind as a white crust.",
          "Just under the surface, something else forms: selenite crystals, a clear crystal form of the mineral gypsum. As the crystals grow in the wet, salty ground, they trap tiny bits of sand and clay. That gives many of them a brown hourglass shape inside. The Great Salt Plains is the only place in the world where people can dig for selenite crystals with this hourglass pattern. It is the geosphere (rock and minerals) and the hydrosphere (water) working together."
        ],
        f: "Crystals can dissolve if the ground gets too wet, so the conditions have to be just right for them to grow.",
        src: ["NASA Earth Observatory, Searching for Selenite"],
        q: [
          { q: "Where does the salt at the Great Salt Plains come from?", o: ["Salt that people spread on roads", "An ancient sea that dried up long ago", "Ocean waves that wash in each spring", "Snow that fell and never melted"], a: 1, w: "A shallow sea dried up hundreds of millions of years ago and left a salt layer underground." },
          { q: "How does water help make the white salt crust?", o: ["Groundwater dissolves salt, then evaporates at the top", "Rivers carry salt up from the Gulf of Mexico", "Rain freezes into salt crystals on the ground", "Clouds drop salt instead of rain over Jet"], a: 0, w: "Groundwater dissolves the buried salt. At the surface the water evaporates and the salt stays behind." }
        ]
      },
      "6": {
        t: "Sand Dunes in Oklahoma? The Wind Did It", k: "Oklahoma connection", s: "6.ESS2.2", top: "Weathering, Erosion & Deposition",
        p: [
          "South of Waynoka, in northwest Oklahoma, there are sand dunes that look like they belong in a desert. Little Sahara State Park covers about 1,400 acres, and the sand there is commonly 25 to 75 feet thick.",
          "The sand came from the Cimarron River. During the last Ice Age, the river left sandy deposits along its valley. Over a very long time, wind picked up that loose sand and carried it away. That is erosion. Where the wind slowed down, it dropped the sand in big piles. That is deposition.",
          "The dunes are still moving. Winds there mostly blow from the south and southwest. The wind pushes sand grains up the gentle south side of each dune, and then the grains tumble down the steep north side. Grain by grain, the dunes creep toward the northeast. They have moved so much that U.S. Highway 281 had to be moved three times in about 70 years."
        ],
        f: "A dune moves without anyone carrying it. Each windy day shifts millions of tiny grains a little farther.",
        src: ["Oklahoma Historical Society, Encyclopedia of Oklahoma History and Culture: Little Sahara State Park"],
        q: [
          { q: "Which direction are the Little Sahara dunes moving?", o: ["Toward the southwest", "Toward the northeast", "Straight down into the ground", "They have stopped moving"], a: 1, w: "Winds from the south and southwest push the sand, so the dunes creep toward the northeast." },
          { q: "Wind carrying sand away from the river valley is an example of what?", o: ["Deposition", "Melting", "Erosion", "Cementation"], a: 2, w: "Erosion is when wind, water, or ice moves weathered material away. Deposition is when it is dropped." }
        ]
      },
      "78": {
        t: "Wolves Come Back to Yellowstone", k: "Real discovery", s: "7.LS2.1", top: "Population Relationships / Natural Selection",
        p: [
          "Gray wolves were wiped out of Yellowstone National Park in the early 1900s and were gone for most of the 20th century. Without wolves, elk had few predators. The elk herd on the park's northern range grew to more than 20,000 at its peak, and the elk ate so many young aspen trees that for decades almost none grew tall.",
          "In 1995 and 1996, wildlife scientists brought wolves back. Yellowstone received 41 wolves, and 31 of them came from Canada. The wolves formed packs and began hunting elk, their main prey. Wolf numbers grew to a high of 174, then settled at around 100 in the park.",
          "The elk herd got much smaller. In 2025, scientists reported that young aspen trees were growing tall in northern Yellowstone for the first time in about 80 years. Many scientists think wolves helped by lowering elk numbers. Others point out that bears, human hunters, and other animals also cut elk numbers, and that the ecosystem is still recovering. Scientists keep studying it, because changing one population can ripple through a whole ecosystem."
        ],
        f: "A chain of effects that starts with a predator and reaches all the way to plants is called a trophic cascade.",
        src: ["National Park Service, Wolf Restoration in Yellowstone: Reintroduction to Recovery", "Smithsonian Magazine, Reintroduced wolves are helping baby aspen trees flourish (2025)"],
        q: [
          { q: "What kind of relationship do wolves and elk have?", o: ["Predator and prey", "Producer and consumer", "Two kinds of decomposers", "Mutualism, where both benefit"], a: 0, w: "Wolves hunt and eat elk, so wolves are the predator and elk are the prey." },
          { q: "Why did the elk herd grow so large before 1995?", o: ["Elk had very few predators", "The park added more grass", "Elk moved in from Canada", "Winters got much colder"], a: 0, w: "With wolves gone, fewer elk were killed by predators, so the population grew." }
        ]
      }
    },
    23: {
      "5": {
        t: "Black Sunday", k: "Oklahoma connection", s: "5.ESS2.1", top: "Atmosphere & Biosphere",
        p: [
          "On the afternoon of April 14, 1935, a giant wall of dust rolled across the Oklahoma Panhandle. The wind blew 40 miles per hour or more, and up to about 60 miles per hour in the Panhandle. People said it got so dark that they could not see their own hands. The storm reached Oklahoma City that evening. The day became known as Black Sunday.",
          "Why was there so much dust? For years, the southern Great Plains had very little rain. Before farming, deep-rooted prairie grasses held the soil in place. Much of that grass had been plowed up to plant crops. When the drought killed the crops, bare, dry soil was left with nothing to hold it down.",
          "The atmosphere (wind), the biosphere (plants), and the geosphere (soil) were all connected. Losing the plants let the wind carry the soil away. That same year, Congress passed the Soil Conservation Act, and farmers learned better ways to protect soil, like planting rows of trees to slow the wind and keeping plants growing on the land."
        ],
        f: "A news reporter's stories about Black Sunday helped make the name 'Dust Bowl' famous.",
        src: ["National Weather Service Norman, The Black Sunday Dust Storm of April 14, 1935", "PBS American Experience, The Dust Bowl"],
        q: [
          { q: "What held the soil in place before the prairie was plowed?", o: ["Concrete laid by early settlers", "Deep roots of prairie grasses", "Snow that covered the ground all year", "Fences built around every farm"], a: 1, w: "Prairie grass roots grow deep and hold soil together, even in dry, windy weather." },
          { q: "Which change in the biosphere made the dust storms worse?", o: ["Too many trees blocked the wind", "Birds ate all of the farm seeds", "Fish left the rivers and lakes", "Losing the plants that held the soil"], a: 3, w: "Without plants, bare soil was easy for the wind to pick up and carry away." }
        ]
      },
      "6": {
        t: "The Morning a Mountain Lost Its Top", k: "Real discovery", s: "6.ESS2.2", top: "Earth's Surface Changes",
        p: [
          "At 8:32 in the morning on May 18, 1980, Mount St. Helens in Washington State changed in seconds. For weeks, rising magma had pushed the volcano's north side outward into a huge bulge, about 450 feet. That morning a magnitude 5.1 earthquake struck, and at the same moment the whole bulge and the top of the mountain slid away.",
          "It was the largest landslide on Earth in recorded history. With that rock gone, the gas and magma inside blasted out sideways. The blast flattened about 230 square miles of forest. In less than 15 minutes, the ash cloud rose more than 15 miles into the sky. The eruption removed nearly 1,000 feet from the top of the volcano.",
          "Not every change to Earth's surface is fast like this. Rivers carve canyons and wind moves sand dunes over thousands or even millions of years. Mount St. Helens shows that Earth's surface can change both ways: suddenly in minutes, and slowly over ages. Scientists used what they learned there to watch other volcanoes and warn people earlier."
        ],
        f: "Plants and animals began returning to the blast zone within a few years, and scientists have studied that comeback ever since.",
        src: ["U.S. Geological Survey, Mount St. Helens: 1980 Cataclysmic Eruption"],
        q: [
          { q: "What happened right before the volcano blasted out sideways?", o: ["The volcano filled up with rainwater", "The north side slid away in a huge landslide", "A glacier pushed the mountain over", "The magma cooled and turned into granite"], a: 1, w: "When the bulging north side slid away, the pressure inside was released all at once in a sideways blast." },
          { q: "Which of these changes happens slowly over a very long time?", o: ["A landslide", "A volcanic blast", "An earthquake", "A river carving a canyon"], a: 3, w: "Rivers wear away rock a tiny bit at a time, so carving a canyon takes thousands to millions of years." }
        ]
      },
      "78": {
        t: "The Moths That Changed Color", k: "Real discovery", s: "8.LS4.6", top: "Ecosystem Change / Adaptation Over Time",
        p: [
          "In the 1800s, factories in England burned huge amounts of coal. Soot coated the trees, and pollution killed the light-colored lichens that grew on tree bark. Around cities like Manchester, the bark turned dark.",
          "Peppered moths rest on tree bark during the day. Most were pale with dark speckles, which blended in with lichen-covered bark. A rare dark form also existed. The first live dark one was caught in Manchester in 1848. On sooty bark, the pale moths stood out, and birds ate more of them. The dark moths were hidden, survived more often, and passed on their dark color to their offspring. By 1895, about 98 out of every 100 peppered moths around Manchester were dark.",
          "Then England passed laws to clean up the air. Lichens grew back, bark got lighter, and since the 1960s the dark form has become rare again. A long study by scientist Michael Majerus, from 2001 to 2007, gave strong evidence that birds eating the easier-to-spot moths drove these changes. That is natural selection: when the environment changed, the trait that helped moths survive changed too."
        ],
        f: "The moths did not change color during their lives. The population changed because more of one color survived to have offspring.",
        src: ["Peppered moth evolution, Wikipedia (summarizing published studies)", "Christ's College Cambridge, Peppered Moths & Melanism"],
        q: [
          { q: "Why did dark moths become common near Manchester in the 1800s?", o: ["Birds spotted pale moths on sooty bark more easily", "Pale moths turned dark by rolling in soot", "Dark moths flew in from other countries", "Factories painted the moths to match trees"], a: 0, w: "Dark moths were better hidden from birds, so more of them survived and reproduced." },
          { q: "What happened to the moth population after the air got cleaner?", o: ["All the moths disappeared from England", "Dark moths became even more common", "Pale moths became common again", "Every moth turned a new color"], a: 2, w: "On clean, lichen-covered bark, pale moths were hidden again, so they survived more often." }
        ]
      }
    },
    24: {
      "5": {
        t: "Bison Are Back on the Prairie", k: "Oklahoma connection", s: "5.ESS2.1", top: "Earth's Systems Performance Task",
        p: [
          "In the fall of 1993, 300 bison were released onto the Tallgrass Prairie Preserve north of Pawhuska, in Osage County. Bison once roamed the Great Plains by the millions, but they had been gone from this prairie for a long time. Today the herd has more than 2,000 bison.",
          "The preserve is owned by The Nature Conservancy and covers about 40,000 acres. The bison help the prairie. They mostly eat grass and leave many wildflowers alone. They roll in the dirt and make shallow dips called wallows. When it rains, wallows fill with water and become tiny ponds for frogs and insects.",
          "Fire is part of the system too. Every year, workers carefully burn part of the prairie. Fire clears away old, dead grass and keeps trees from taking over. Fresh green grass sprouts in the burned areas, and the bison move in to eat it. Sunlight, rain, soil, grass, animals, and fire all work together. The prairie is Earth's four systems in action."
        ],
        f: "Bison like to graze where the prairie burned recently, because the new grass is young and tender.",
        src: ["The Nature Conservancy, Bison History in Oklahoma", "Oklahoma Historical Society, Encyclopedia of Oklahoma History and Culture: Tallgrass Prairie Preserve"],
        q: [
          { q: "What is a bison wallow?", o: ["A shallow dip that can fill with rainwater", "A burrow where bison sleep underground", "A fence that keeps bison on the prairie", "A kind of tall grass that bison eat"], a: 0, w: "Bison roll in the dirt and make shallow dips. Rain fills them and they become small ponds." },
          { q: "Why do workers burn part of the prairie each year?", o: ["To keep the bison warm in winter", "To turn the soil into rock faster", "To clear dead grass and stop trees from taking over", "To keep rain from falling on the prairie"], a: 2, w: "Fire removes dead grass and young trees, so fresh prairie grass can grow." }
        ]
      },
      "6": {
        t: "Marie Tharp's Map of the Ocean Floor", k: "Real discovery", s: "6.ESS2.3", top: "Evidence for Plate Motion",
        p: [
          "In the early 1950s, most scientists did not believe continents could move. Marie Tharp, a scientist at Columbia University's Lamont lab in New York, had a huge job: turn thousands of ocean depth measurements into maps of the seafloor. Ships measured depth by sending sound down to the bottom and timing how long the echo took to come back.",
          "In 1952, while mapping the Atlantic Ocean, Tharp noticed a deep valley running right down the middle of the Mid-Atlantic Ridge, a long chain of underwater mountains. She thought it was a rift valley, a place where the seafloor is being pulled apart. Her partner, Bruce Heezen, first thought she had made a mistake.",
          "Then they compared her map with a map of earthquakes. The earthquakes lined up right along the same valley. This evidence helped convince scientists that Earth's surface is broken into plates that move. Tharp and Heezen went on to map the floors of all the world's oceans. Their world ocean floor map was published in 1977."
        ],
        f: "Tharp was not allowed on research ships for many years, so she built her maps from data other people collected.",
        src: ["American Institute of Physics, Marie Tharp's Discovery of the Mid-Ocean Ridge Rift Valley in 1952", "NOAA NCEI, Marie Tharp"],
        q: [
          { q: "How did ships measure how deep the ocean was?", o: ["By lowering a long tape measure", "By timing sound echoes off the seafloor", "By counting how long divers swam down", "By weighing buckets of seawater"], a: 1, w: "Sound travels down, bounces off the bottom, and comes back. The longer the echo takes, the deeper the water." },
          { q: "What evidence lined up with the rift valley Tharp found?", o: ["Locations of shipwrecks", "Routes of whales", "Locations of earthquakes", "Places with the saltiest water"], a: 2, w: "Earthquakes happened along the rift valley, which pointed to plates moving apart there." }
        ]
      },
      "78": {
        t: "Finches, a Drought, and Bigger Beaks", k: "Real discovery", s: "8.LS4.6", top: "Ecosystem Modeling Challenge / Natural Selection Performance Task",
        p: [
          "Starting in 1973, scientists Peter and Rosemary Grant spent part of every year on Daphne Major, a tiny island of about 100 acres in the Galápagos Islands. They caught, measured, and banded the island's finches, year after year, so they knew the beak size of almost every bird.",
          "In 1977, a severe drought hit the island. Plants dried up and seeds became scarce. The finches ate the small, soft seeds first. What was left were mostly large, tough seeds that finches usually skip. Birds with bigger, stronger beaks could crack them. Many finches with smaller beaks died.",
          "The offspring of the survivors tended to have bigger beaks than the birds from before the drought. The Grants had measured natural selection happening in just one generation. Their work shows how variation in a population (some beaks bigger, some smaller), plus a change in the ecosystem (less food), can change a population over time."
        ],
        f: "Charles Darwin visited the Galápagos in 1835, but he never saw natural selection happen this quickly. The Grants watched it happen.",
        src: ["PBS Evolution, Evolution in Action: The Grants' Finches", "National Geographic, A Career Among the Finches"],
        q: [
          { q: "What kind of seeds were mostly left during the drought?", o: ["Small, soft seeds", "Large, tough seeds", "Seeds floating in water", "No seeds at all"], a: 1, w: "Finches ate the small, soft seeds first, so mostly large, tough seeds were left." },
          { q: "Why did the next generation tend to have bigger beaks?", o: ["Finches stretched their beaks by eating hard seeds", "The Grants fed the young birds extra food", "Survivors with bigger beaks passed the trait on", "Bigger-beaked birds flew in from other islands"], a: 2, w: "Birds with bigger beaks survived and reproduced, and beak size is inherited." }
        ]
      }
    },
    25: {
      "5": {
        t: "A Lake Made by People, Close to Home", k: "Oklahoma connection", s: "5.ESS2.2", top: "Where Is Earth's Water?",
        p: [
          "Imagine pouring all of Earth's water into 100 buckets. About 97 of them would be salty ocean water. Only about 2 or 3 buckets would be fresh water, and most of that is frozen in ice and glaciers or hidden underground as groundwater. All the water in lakes and rivers would not even fill one bucket!",
          "That tiny share of lake and river water is what many people use every day. Near Marble City is Tenkiller Ferry Lake, in Cherokee and Sequoyah Counties. It was not always a lake. The U.S. Army Corps of Engineers built an earth dam across the Illinois River from 1947 to 1952. River water backed up behind the dam and filled the valley.",
          "Today the lake covers about 12,900 acres and is up to 132 feet deep. It helps control floods, makes electricity at the dam, supplies water, and is a favorite place for fishing and boating. A lake made by building a dam is called a reservoir, and most of Oklahoma's big lakes are reservoirs."
        ],
        f: "The ocean holds about 96.5 percent of all of Earth's water, according to the U.S. Geological Survey.",
        src: ["U.S. Geological Survey, How Much Water is There on Earth?", "Tenkiller Ferry Lake, Wikipedia (U.S. Army Corps of Engineers data)"],
        q: [
          { q: "Where is most of Earth's water?", o: ["In lakes and rivers", "In clouds in the sky", "Frozen in glaciers", "In the salty oceans"], a: 3, w: "About 97 out of every 100 parts of Earth's water are in the oceans." },
          { q: "How was Tenkiller Ferry Lake made?", o: ["A dam was built across the Illinois River", "A meteor crashed and left a big hole", "A glacier melted there long ago", "Rain filled a cave that collapsed"], a: 0, w: "The Army Corps of Engineers dammed the Illinois River, and the water filled the valley behind the dam." }
        ]
      },
      "6": {
        t: "Mountains Made by a Crash: The Ouachitas", k: "Oklahoma connection", s: "6.ESS2.3", top: "Plate Motion & Earth Systems",
        p: [
          "South of Marble City, across the Arkansas River, the Ouachita Mountains stretch across southeastern Oklahoma and western Arkansas. If you look at rocks in road cuts there, you can see layers that are bent, folded, and broken. What could bend solid rock like that?",
          "For millions of years, sand and mud piled up on the floor of an ocean that lay south of ancient North America. Those layers hardened into sandstone, shale, and chert. Then the ocean slowly closed as a huge southern landmass called Gondwana moved toward North America. About 280 million years ago they collided. The seafloor layers were scraped off, shoved onto the edge of North America, and squeezed into folds, like a rug pushed against a wall.",
          "Since then, weathering and erosion have worn the Ouachitas down a lot. Today they are far from any plate boundary, but their folded rock layers are still evidence of that ancient plate collision. Plates are still moving today, usually just a few centimeters a year. That is slow, but over millions of years it is enough to build mountains."
        ],
        f: "Many mountain ranges in the United States run north and south, but the Ouachitas mostly run east and west.",
        src: ["National Park Service, Convergent Plate Boundaries: Collisional Mountain Ranges", "Ouachita orogeny, Wikipedia"],
        q: [
          { q: "What bent and folded the rock layers in the Ouachita Mountains?", o: ["Two landmasses colliding as plates moved", "Rivers flowing over the rocks for years", "Tornadoes that twisted the hills", "Ice that froze in cracks each winter"], a: 0, w: "When Gondwana and North America collided, the rock layers were squeezed into folds." },
          { q: "About how fast do plates usually move today?", o: ["Several miles every day", "A few centimeters each year", "One meter every second", "They do not move anymore"], a: 1, w: "Plates move a few centimeters a year. That adds up over millions of years." }
        ]
      },
      "78": {
        t: "Oklahoma's State Fossil Turned Out to Be Three Dinosaurs", k: "Oklahoma connection", s: "8.LS4.1", top: "Earth's Internal Processes / Earth's History",
        p: [
          "In the early 1930s, fossil hunters dug up huge dinosaur bones in the Oklahoma Panhandle, from layers of Jurassic rock called the Morrison Formation. For decades, scientists thought the bones belonged to one giant meat-eating dinosaur. In 1995 it got the name Saurophaganax maximus, and it became Oklahoma's official state fossil.",
          "Then a scientist took a closer look. Andy Danison, a graduate student at Oklahoma State University's Center for Health Sciences in Tulsa, studied the bones again, including the tiny structures inside a bone. He found that the bones came from at least three different dinosaurs: one meat-eater and two long-necked plant-eaters.",
          "The meat-eater turned out to be a new species of Allosaurus, now named Allosaurus anax. At about 40 feet long and up to five tons, it is the largest kind of Allosaurus known. The study was published in December 2024. This is how science works: when new evidence comes in, scientists change their explanations. Fossils are evidence of life long ago, but that evidence has to be read carefully."
        ],
        f: "Anax means 'lord' in ancient Greek, so Allosaurus anax means 'different lizard lord.'",
        src: ["Oklahoma State University, OSU-CHS student's research finds Saurophaganax fossils belong to multiple dinosaurs (2025)"],
        q: [
          { q: "What did the new study find about the Saurophaganax bones?", o: ["They were made of plastic", "They came from at least three dinosaurs", "They were only 100 years old", "They belonged to a giant bird"], a: 1, w: "The bones came from one meat-eater and two long-necked plant-eaters, not one dinosaur." },
          { q: "What does this story show about science?", o: ["Scientists never change their minds", "Old ideas are always correct", "Fossils cannot tell us anything", "Scientists update ideas with new evidence"], a: 3, w: "When a closer look gave new evidence, scientists changed their explanation. That is how science improves." }
        ]
      }
    }
  }
};
/* School week number for a date (null before Week 1 or during an unnumbered break week). */
window.WL_RL.weekOf = function (d) {
  var R = window.WL_RL; d = d || new Date();
  var s = new Date(R.start + "T00:00:00"), day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  var mon = new Date(day); mon.setDate(day.getDate() - ((day.getDay() + 6) % 7));
  if (mon < s) return null;
  var n = 0, m = new Date(s);
  while (m <= mon) {
    var k = m.getFullYear() + "-" + String(m.getMonth() + 1).padStart(2, "0") + "-" + String(m.getDate()).padStart(2, "0");
    var isOff = R.off.indexOf(k) >= 0;
    if (!isOff) n++;
    if (+m === +mon) return isOff ? null : n;
    m.setDate(m.getDate() + 7);
  }
  return n;
};
/* The newest week that has stories and has started (during a break, the week before it). */
window.WL_RL.latest = function (d) {
  var R = window.WL_RL, ks = Object.keys(R.weeks).map(Number).sort(function (a, b) { return a - b; });
  d = d || new Date(); var w = R.weekOf(d);
  if (w == null) { var p = new Date(d); for (var i = 0; i < 4 && w == null; i++) { p.setDate(p.getDate() - 7); w = R.weekOf(p); } }
  if (w == null) return ks[0];
  var best = null; ks.forEach(function (k) { if (k <= w) best = k; });
  return best == null ? ks[0] : best;
};
