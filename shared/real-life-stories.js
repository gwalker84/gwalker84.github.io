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
    },
    26: {
      "5": {
        t: "The Hidden Lake Under the Panhandle", k: "Oklahoma connection", s: "5.ESS2.2", top: "Graphing Earth's Water",
        p: [
          "Farmers in the Oklahoma Panhandle grow wheat, corn and other crops in a dry place that gets little rain. So where does their water come from? Most of it comes from deep underground, from the Ogallala Aquifer.",
          "An aquifer is not an underground lake. It is a thick layer of sand, gravel and rock with water filling the tiny spaces between the grains. The Ogallala is one of the biggest aquifers in the United States. It stretches from South Dakota to Texas, and in Oklahoma it lies under Texas, Cimarron, Beaver and Ellis Counties. In the Panhandle it supplies more than 98 out of every 100 gallons of water people use, and most of that water goes to irrigate crops.",
          "Here is the problem: very little rain soaks down far enough to refill it. When wells pump water out faster than it comes back, the water level drops. In Texas County, the water level has dropped more than 70 feet since people started pumping. Scientists make graphs of well measurements year after year to see how fast the water is going down, and farmers use that data to plan how to save water."
        ],
        f: "Groundwater is the second-biggest store of fresh water on Earth, after ice and glaciers.",
        src: ["Oklahoma State University Extension, The Ogallala Aquifer", "Oklahoma Water Resources Board, Ogallala water level changes"],
        q: [
          { q: "What is an aquifer?", o: ["A large lake on top of the ground", "Rock and sand holding water in tiny spaces", "A tall tower that stores city water", "A cloud that is full of rain"], a: 1, w: "An aquifer is a layer of sand, gravel or rock with water in the spaces between the grains." },
          { q: "Why is the water level in the Ogallala dropping?", o: ["Water is pumped out faster than rain refills it", "The aquifer is slowly moving to Texas", "Plants on top drink all of the water", "The water is freezing into solid ice"], a: 0, w: "Little rain reaches the aquifer, so heavy pumping takes water out faster than it comes back." }
        ]
      },
      "6": {
        t: "The Invisible Fountain Inside a Tree", k: "Real discovery", s: "6.ESS2.4", top: "Water Cycle",
        p: [
          "When you think of the water cycle, you probably picture water evaporating from oceans and lakes. But plants move a huge amount of water into the air too. This is called transpiration.",
          "A plant's roots take in water from the soil. The water travels up through the stem or trunk to the leaves. Leaves have tiny openings, and water vapor escapes through them into the air, a bit like the plant is breathing out water. The U.S. Geological Survey says one large oak tree can give off about 40,000 gallons of water in a year. An acre of corn can give off 3,000 to 4,000 gallons in a single day.",
          "That water vapor rises, cools and condenses into clouds, and it can fall again as rain somewhere else. Energy from the Sun powers both evaporation and transpiration. Scientists group the two together and call it evapotranspiration. So a forest or a cornfield is not just sitting in the water cycle. It is helping to run it."
        ],
        f: "On a hot, dry, windy day, plants transpire faster, just like a wet towel dries faster on a hot, windy day.",
        src: ["U.S. Geological Survey, Evapotranspiration and the Water Cycle"],
        q: [
          { q: "What is transpiration?", o: ["Rain soaking down into the ground", "Rivers carrying water to the sea", "Ice melting into liquid water", "Plants giving off water vapor from leaves"], a: 3, w: "In transpiration, water moves up through a plant and escapes from its leaves as vapor." },
          { q: "What powers evaporation and transpiration?", o: ["Energy from the Sun", "Gravity pulling water down", "Wind from passing trucks", "Heat from inside Earth"], a: 0, w: "Sunlight provides the energy that turns liquid water into water vapor." }
        ]
      },
      "78": {
        t: "The Man Who Said Continents Move", k: "Real discovery", s: "6.ESS2.3", top: "Plate Tectonics / Fossils & Evidence",
        p: [
          "In 1912, a German scientist named Alfred Wegener stood up in front of other scientists with a bold idea. He said the continents had once been joined together in one giant landmass, and that over time they had drifted apart.",
          "Wegener had evidence. The coastlines of South America and Africa fit together like puzzle pieces. Matching kinds of rock showed up on both sides of the Atlantic Ocean. And the same kinds of fossil plants and animals were found on continents that are now separated by thousands of miles of ocean. These living things could not have swum or floated across an ocean. Fossils of a plant called Glossopteris were even found in places that are now near the poles, far too cold for it to grow.",
          "Most scientists rejected his idea. Wegener could not explain what force could push whole continents, and his guess about how fast they moved was much too fast. He died on an expedition in Greenland in 1930. In the 1950s and 1960s, scientists mapped the seafloor and found it spreading apart at mid-ocean ridges. That gave Wegener's idea the push it needed, and it grew into the theory of plate tectonics."
        ],
        f: "Plates move about as fast as your fingernails grow, a few centimeters a year.",
        src: ["Alfred Wegener, Wikipedia", "U.S. Geological Survey, This Dynamic Earth: Historical Perspective"],
        q: [
          { q: "Why was matching fossils on separate continents good evidence?", o: ["The fossils were all the same age as humans", "Those living things could not cross an ocean", "Fossils can only form under the ocean", "The fossils were carried there by ships"], a: 1, w: "Land plants and animals couldn't cross an ocean, so the continents must have been joined when they lived." },
          { q: "Why did most scientists reject Wegener's idea at first?", o: ["He had no fossils at all", "The continents' shapes did not match", "He couldn't explain what moved the continents", "He said Earth was flat"], a: 2, w: "Wegener had evidence that continents moved but no good explanation for the force that moved them." }
        ]
      }
    },
    27: {
      "5": {
        t: "Where Is Most of Earth's Fresh Water?", k: "Real discovery", s: "5.ESS2.2", top: "Water Distribution Performance Task",
        p: [
          "If you had to guess where most of Earth's fresh water is, you might say lakes or rivers. The real answer is much colder: it is frozen in giant ice sheets.",
          "An ice sheet is a huge layer of ice that covers land for thousands of years. Earth has two: one on Antarctica and one on Greenland. The Antarctic ice sheet covers almost 5.4 million square miles and is nearly 3 miles thick in its deepest spot. According to the National Snow and Ice Data Center, the two ice sheets together hold more than two-thirds of all the fresh water on Earth.",
          "Scientists measure ice sheets from satellites and from camps on the ice. If all of the Antarctic ice sheet melted, the oceans would rise about 190 feet. That will not happen anytime soon, but even small changes matter, so scientists watch the ice carefully. When you make a graph of Earth's water, the ice bar for fresh water is much, much taller than the lakes and rivers bar."
        ],
        f: "The ice on Antarctica is so heavy that it pushes the land underneath down into Earth.",
        src: ["National Snow and Ice Data Center, Quick Facts on Ice Sheets", "U.S. Geological Survey, How Much Water is There on Earth?"],
        q: [
          { q: "Where is most of Earth's fresh water stored?", o: ["In rivers like the Arkansas River", "In clouds above the oceans", "In ice sheets on Antarctica and Greenland", "In lakes like Tenkiller Lake"], a: 2, w: "The two ice sheets hold more than two-thirds of Earth's fresh water." },
          { q: "What is an ice sheet?", o: ["A thin layer of frost on a car window", "A huge layer of ice covering land for a long time", "A frozen pond in the winter", "Ice floating in a glass of water"], a: 1, w: "An ice sheet is a giant layer of ice that covers land and lasts for thousands of years." }
        ]
      },
      "6": {
        t: "Oklahoma's Waterfall and the Push of Gravity", k: "Oklahoma connection", s: "6.ESS2.4", top: "Energy, Gravity & Water",
        p: [
          "In the Arbuckle Mountains, about six miles south of Davis, Honey Creek tumbles over a cliff and drops 77 feet into a pool. This is Turner Falls, reported to be the largest waterfall in Oklahoma. It is named for Mazeppa Thomas Turner, who found it while living along Honey Creek in the 1870s.",
          "A waterfall shows one of the two forces that run the water cycle: gravity. Gravity pulls water downhill. It makes rain fall, makes creeks flow, makes water soak into the ground and makes every river eventually head toward the ocean. Honey Creek is fed by springs, where groundwater comes back out of the ground, and gravity carries that water down through the mountains.",
          "But if gravity only pulled water down, it would all end up in the ocean and stay there. The other force is energy from the Sun. Sunlight warms water so it evaporates and rises into the sky as vapor. Then it cools, forms clouds and falls again. The Sun lifts the water up, and gravity brings it back down. Together they keep the water cycle moving."
        ],
        f: "The city of Davis has owned Turner Falls Park since 1919, and it is called the oldest park in Oklahoma.",
        src: ["Oklahoma Historical Society, Encyclopedia of Oklahoma History and Culture: Turner Falls"],
        q: [
          { q: "Which force makes water flow down Turner Falls?", o: ["Gravity", "Magnetism", "Friction", "Sunlight"], a: 0, w: "Gravity pulls water downhill, over the falls and toward the ocean." },
          { q: "What lifts water back up into the sky?", o: ["Gravity pulling up on clouds", "Wind blowing water up waterfalls", "Fish splashing in the pool", "The Sun's energy causing evaporation"], a: 3, w: "Sunlight warms water so it evaporates and rises as vapor." }
        ]
      },
      "78": {
        t: "Heating Homes with a Crack in the Earth", k: "Real discovery", s: "7.ESS3.1", top: "Earth's Resources / Plate Tectonics",
        p: [
          "Iceland is an island in the North Atlantic Ocean that sits right on top of the Mid-Atlantic Ridge. That is the long crack where the North American Plate and the Eurasian Plate are slowly pulling apart. In Iceland, that crack runs across dry land.",
          "Where plates pull apart, hot rock and magma come close to the surface. Rainwater soaks into the ground, and the hot rock heats it to hundreds of degrees. People in Iceland drill wells to reach this hot water and steam. This is geothermal energy, heat from inside Earth. At least 90 out of every 100 homes in Iceland are heated with it, and it makes more than a quarter of the country's electricity. In the capital, Reykjavík, leftover warm water is even piped under some sidewalks to melt snow.",
          "Geothermal energy is a renewable resource, because Earth's heat keeps coming and rain keeps refilling the water underground, as long as people don't pull water out too fast. Coal and oil are nonrenewable, because they took millions of years to form. Iceland shows how the same plate movements that cause volcanoes and earthquakes can also give people a useful resource."
        ],
        f: "Iceland is slowly getting wider, about 2 centimeters a year, as the two plates pull apart.",
        src: ["Geothermal power in Iceland, Wikipedia", "U.S. Geological Survey, Understanding Plate Motions"],
        q: [
          { q: "Why does Iceland have so much geothermal heat?", o: ["It is close to the North Pole", "It sits where two plates are pulling apart", "It has many coal mines", "It gets more sunlight than other places"], a: 1, w: "At the Mid-Atlantic Ridge, hot rock and magma come close to the surface and heat underground water." },
          { q: "Why is geothermal energy called renewable?", o: ["It took millions of years to form", "It can only be used one time", "Earth's heat keeps coming and rain refills the water", "It is made from old plants and animals"], a: 2, w: "Earth keeps producing heat, and rain refills the underground water, so it doesn't run out like coal or oil." }
        ]
      }
    },
    28: {
      "5": {
        t: "Oklahoma's Spreading Cedar Trees", k: "Oklahoma connection", s: "5.ESS3.1", top: "Human Impacts",
        p: [
          "Drive across Oklahoma and you will see lots of small, dark green, cone-shaped trees in pastures and along roads. These are eastern redcedars. A few cedars are fine, but scientists at Oklahoma State University call their spread one of the state's biggest conservation problems.",
          "Long ago, wildfires swept across Oklahoma's prairies every few years. Fire burned up young cedar trees, while prairie grasses grew right back from their deep roots. When people settled the land, they started putting out fires to protect homes, crops and fences. Without fire, cedars could grow up and spread. OSU scientists say the cedar invasion is a direct result of stopping fires.",
          "Thick cedars shade out grass that cattle and wildlife eat, and they use a lot of water. Cedars also burn very hot, so they can make wildfires more dangerous. To protect the land, ranchers and wildlife workers now use prescribed fire: carefully planned, controlled burns on safe days. This is a good example of how a human choice can change an ecosystem in ways people did not expect."
        ],
        f: "Prescribed burns are planned for days with the right wind and humidity, with crews and equipment ready.",
        src: ["Oklahoma State University Extension, Eastern Redcedar Control and Management"],
        q: [
          { q: "Why did cedar trees spread across Oklahoma?", o: ["People stopped the fires that once burned young cedars", "Cedars were planted by birds on purpose", "The weather got colder every year", "Cattle carried cedar seeds into town"], a: 0, w: "Fire used to kill young cedars. When people put fires out, cedars could grow and spread." },
          { q: "What do land managers use to control cedars today?", o: ["Extra cattle feed", "Planned, controlled burns", "More fences", "Watering the pastures"], a: 1, w: "Prescribed fire is a carefully planned burn that kills young cedars and helps prairie grasses." }
        ]
      },
      "6": {
        t: "The First Tornado Forecast", k: "Oklahoma connection", s: "6.ESS2.5", top: "Air Masses & Weather",
        p: [
          "On March 20, 1948, a tornado tore across Tinker Air Force Base near Oklahoma City. It destroyed 54 aircraft and damaged about 50 more. No one had warned the base. Back then, forecasters did not issue tornado forecasts.",
          "Two Air Force weather officers at Tinker, Ernest Fawbush and Robert Miller, were asked to find out whether a tornado could be predicted. They studied the weather maps from that day. They looked at how warm, moist air from the Gulf of Mexico had met cooler, drier air, and at the winds high above the ground.",
          "Just five days later, on March 25, they saw a weather pattern that looked almost the same. They issued a forecast that a tornado was likely, and the base was warned. That evening, a second tornado really did hit Tinker. Damage was still heavy, but it was the first time a tornado had been forecast ahead of time. Weather forecasters still use the idea today: look for air masses and winds that set up storms."
        ],
        f: "The second tornado struck only about 100 yards from the path of the first one, just five days later.",
        src: ["National Weather Service Norman, The Tinker Air Force Base Tornadoes of March 1948"],
        q: [
          { q: "What were Fawbush and Miller the first to do?", o: ["Build a tornado shelter", "Measure a tornado's wind speed", "Successfully forecast a tornado", "Fly an airplane into a tornado"], a: 2, w: "On March 25, 1948, they forecast a tornado, and one struck the base that evening." },
          { q: "Which two kinds of air mass meeting can set up storms?", o: ["Warm, moist air and cooler, drier air", "Two calm, cold air masses", "Air from space and air from the ground", "Smoke from fires and morning fog"], a: 0, w: "When warm, moist Gulf air meets cooler, drier air, it can create the storms that make tornadoes." }
        ]
      },
      "78": {
        t: "The Clue in a Thin Layer of Clay", k: "Real discovery", s: "8.LS4.1", top: "Resource Management Challenge / Geologic Processes Investigation",
        p: [
          "In the 1970s, geologist Walter Alvarez was studying layers of rock in Italy. Between the older layers, full of tiny fossils, and the younger layers above them, was a thin layer of clay. That clay marks the end of the age of dinosaurs, about 66 million years ago. Walter wondered how long that layer had taken to form.",
          "He worked with his father, physicist Luis Alvarez, and two chemists. They measured a rare metal called iridium, which is scarce in Earth's crust but more common in asteroids. In 1980 they reported that this clay layer, found at sites around the world, had hundreds of times more iridium than normal. Their explanation: a huge asteroid, about 6 to 9 miles wide, had hit Earth. The dust from the crash spread around the planet and settled into that layer.",
          "Many scientists doubted it until a giant buried crater was found under the Yucatán Peninsula in Mexico, called Chicxulub, the right age to match. Today most scientists think the impact was the main cause of the extinction, though some think huge volcanic eruptions in India also played a role. Rock layers work like pages in a history book, and one thin layer told one of Earth's biggest stories."
        ],
        f: "Birds are the descendants of dinosaurs that survived, so not every dinosaur line ended 66 million years ago.",
        src: ["Alvarez hypothesis, Wikipedia (summarizing the 1980 Science paper)", "Chicxulub crater, Wikipedia"],
        q: [
          { q: "Why was the extra iridium an important clue?", o: ["Iridium comes from dinosaur bones", "Iridium is more common in asteroids than in Earth's crust", "Iridium only forms in volcanoes", "Iridium makes clay turn red"], a: 1, w: "Iridium is rare on Earth's surface but more common in asteroids, so lots of it pointed to an impact." },
          { q: "What did finding the Chicxulub crater add?", o: ["A crater of the right age to match the clay layer", "Proof that dinosaurs lived in Italy", "A new kind of rock with no fossils", "Evidence that the asteroid missed Earth"], a: 0, w: "A huge crater from the same time gave the asteroid idea strong physical evidence." }
        ]
      }
    },
    29: {
      "5": {
        t: "The Ladybugs That Saved the Orange Trees", k: "Real discovery", s: "5.ESS3.1", top: "Protecting Earth's Resources",
        p: [
          "In the 1880s, orange and lemon trees in California were dying. A tiny insect called the cottony cushion scale had arrived from Australia. It sucked the sap from the trees. Farmers tried everything, from spraying oil to burning branches, but nothing worked. In one year, citrus shipments dropped from about 2,000 train cars to 400.",
          "Scientists had an idea. In Australia, the scale insect was not a big problem. Something there must be eating it. In 1888, the U.S. Department of Agriculture sent an insect scientist named Albert Koebele to Australia to look. He found a small red and black ladybug, now called the vedalia beetle, eating the scale insects. He shipped some of them back to California.",
          "The ladybugs were released in an orchard in the spring of 1889. Within weeks, the trees were recovering. The ladybugs multiplied and spread, and within a short time the orange groves were saved. Using one living thing to control a pest is called biological pest control. It can protect crops without spraying chemicals, though scientists now test carefully first to make sure the new helper won't cause new problems."
        ],
        f: "Writer Rachel Carson called it the world's most famous and successful experiment in biological control.",
        src: ["Smithsonian Magazine, The Bug That Saved California"],
        q: [
          { q: "How did the ladybugs help the orange trees?", o: ["They pollinated the orange flowers", "They watered the trees with dew", "They ate the scale insects that were killing the trees", "They scared away the birds"], a: 2, w: "The ladybugs ate the scale insects, so the trees could recover." },
          { q: "What is biological pest control?", o: ["Using a living thing to control a pest", "Spraying chemicals on crops", "Covering plants with plastic", "Moving crops to a new state"], a: 0, w: "Biological pest control uses a natural enemy, like a ladybug, to control a pest." }
        ]
      },
      "6": {
        t: "The Day Radar Saw a Tornado Coming", k: "Oklahoma connection", s: "6.ESS2.5", top: "Weather Data & Prediction",
        p: [
          "On May 24, 1973, a team from the National Severe Storms Laboratory in Norman was watching a storm near Union City, west of Oklahoma City. Some scientists drove out to film the storm. Back in Norman, others pointed an experimental Doppler radar at it.",
          "A regular weather radar shows where rain is falling. A Doppler radar can also measure how fast the rain is moving toward or away from it. That lets it see wind, including spinning wind inside a storm. The film crew captured the whole life of a tornado that touched down near Union City. When scientists compared the film with the radar data, they found something amazing: the radar had shown a pattern of tight spinning winds before the tornado was ever seen on the ground. The radar had been watching the storm for 23 minutes before touchdown.",
          "Scientists named the pattern the tornado vortex signature. Today, the National Weather Service uses Doppler radars across the United States, and that signature is one of the clues that helps forecasters send tornado warnings before a tornado forms. The data from one storm in Oklahoma helps keep people safe everywhere."
        ],
        f: "The National Weather Center in Norman is home to many of the scientists who study severe storms.",
        src: ["1973 Union City tornado, Wikipedia", "NOAA National Severe Storms Laboratory, NSSL History"],
        q: [
          { q: "What can a Doppler radar measure that a regular radar cannot?", o: ["The color of the clouds", "How fast rain moves toward or away from it", "The temperature of the ground", "How many people are outside"], a: 1, w: "Doppler radar measures the motion of rain, which shows the winds inside a storm." },
          { q: "Why was the tornado vortex signature such a big discovery?", o: ["It showed spinning winds before the tornado touched down", "It proved tornadoes only happen in Oklahoma", "It could stop a tornado from forming", "It showed tornadoes have no wind"], a: 0, w: "Seeing rotation before touchdown means forecasters can warn people earlier." }
        ]
      },
      "78": {
        t: "800,000 Years of Weather in a Tube of Ice", k: "Real discovery", s: "7.ESS3.5", top: "Weather vs. Climate / Climate Evidence",
        p: [
          "Weather is what is happening outside today. Climate is the usual pattern of weather over many years. To learn about Earth's climate long ago, scientists in Antarctica drill deep into the ice and pull up long tubes of ice called ice cores.",
          "Snow falls on Antarctica and doesn't melt. Each year's snow gets buried by the next year's, and the layers get squeezed into ice. Tiny bubbles of air get trapped as the snow turns to ice, like little time capsules of the ancient atmosphere. At a place called Dome C, a European team called EPICA drilled down more than 2 miles, finishing in 2004. The ice at the bottom was hundreds of thousands of years old.",
          "By studying the ice and the air trapped in it, scientists can tell how warm or cold it was and how much carbon dioxide was in the air. The Dome C core showed eight cycles of ice ages and warmer times. Later work extended the record to about 800,000 years. It shows that when carbon dioxide was high, temperatures were warm, and that the carbon dioxide in the air today is higher than at any time in that whole record."
        ],
        f: "Some ice cores are so deep that they reach ice that was snow before the earliest humans of our species lived.",
        src: ["EPICA, Wikipedia", "NOAA, Global Monitoring Laboratory carbon dioxide trends"],
        q: [
          { q: "What is the difference between weather and climate?", o: ["Weather is in summer and climate is in winter", "Climate is only about rain", "Weather is day to day, climate is the long-term pattern", "They mean exactly the same thing"], a: 2, w: "Weather is the conditions right now. Climate is the usual pattern over many years." },
          { q: "What do the bubbles in ice cores preserve?", o: ["Samples of ancient air", "Ancient rainwater", "Dinosaur footprints", "Seeds from old plants"], a: 0, w: "Air gets trapped as snow turns to ice, so the bubbles hold samples of the ancient atmosphere." }
        ]
      }
    },
    30: {
      "5": {
        t: "Volunteers Who Check Oklahoma's Creeks", k: "Oklahoma connection", s: "5.ESS3.1", top: "Community Environmental Solution",
        p: [
          "How do you know if a creek is healthy? In Oklahoma, volunteers help find out. They are part of a program called Blue Thumb, run by the Oklahoma Conservation Commission. It started in Tulsa County in 1992 and spread across the whole state by 1997.",
          "Blue Thumb volunteers are students, retirees, scouts and families. Once a month, they visit their stream and test the water with kits. They check things like how much oxygen and how many nutrients are in it. Twice a year, they collect the tiny insects, snails and crayfish living on the creek bottom. Some of these animals can only live in clean water, so finding them is a good sign. Every few years, they help count the fish too.",
          "All of the data goes to scientists who watch for problems, like too much fertilizer or waste washing into a creek. Volunteers also teach their neighbors how to keep water clean, like picking up pet waste and not over-fertilizing lawns. Blue Thumb shows that a community can solve an environmental problem when regular people collect good evidence."
        ],
        f: "People who collect real scientific data as volunteers are called citizen scientists.",
        src: ["Oklahoma Conservation Commission, Blue Thumb", "Oklahoma Conservation Commission, Blue Thumb Exceeds 100 Stream Monitoring Sites"],
        q: [
          { q: "Why do Blue Thumb volunteers collect insects from the creek bottom?", o: ["To sell them as fish bait", "Some only live in clean water, so they show creek health", "To keep them as class pets", "To stop the creek from flooding"], a: 1, w: "Some creek animals need clean water, so finding them is evidence that the stream is healthy." },
          { q: "What is a citizen scientist?", o: ["A scientist who works for the city", "A person who studies only cities", "A volunteer who collects real science data", "A scientist who lives in space"], a: 2, w: "Citizen scientists are regular people who help collect data for real science projects." }
        ]
      },
      "6": {
        t: "Why the Wind Blows the Same Way Every Day", k: "Real discovery", s: "6.ESS2.6", top: "Unequal Heating of Earth",
        p: [
          "Long ago, sailors crossing the oceans near the equator noticed that the wind almost always blew from the east. They called these steady winds the trade winds, because they carried trading ships across the sea. But why did they always blow that way?",
          "In 1735, an English lawyer and scientist named George Hadley wrote an explanation. Sunlight hits Earth most directly near the equator, so the air there gets heated the most. Warm air rises. Cooler air from farther north and south moves in along the surface to take its place. That flow of air toward the equator is wind.",
          "Hadley also realized that Earth spins. Because of that spin, the air moving toward the equator gets turned toward the west, so the trade winds blow from the east. He pictured the warm air rising at the equator, flowing toward the poles high up, and sinking again farther away. Today these loops are called Hadley cells. Where that dry air sinks, around 25 to 30 degrees from the equator, you find many of Earth's great deserts."
        ],
        f: "Hadley's explanation was not perfect. He underestimated how much Earth's spin turns the wind, but his main idea was right.",
        src: ["Hadley cell, Wikipedia", "NOAA, Global Atmospheric Circulations"],
        q: [
          { q: "Why does air near the equator rise?", o: ["The ocean pushes it up", "Mountains block it", "It is heated the most by direct sunlight", "It is heavier than other air"], a: 2, w: "Direct sunlight heats the air at the equator the most, and warm air rises." },
          { q: "What turns the trade winds so they blow from the east?", o: ["Earth's spin", "The Moon's pull", "Ocean waves", "Tall buildings"], a: 0, w: "Earth's rotation turns air moving toward the equator toward the west, so the winds come from the east." }
        ]
      },
      "78": {
        t: "One Scientist, One Mountain, One Famous Graph", k: "Real discovery", s: "7.ESS3.5", top: "Factors Affecting Climate / Human Impacts",
        p: [
          "In March 1958, a scientist named Charles David Keeling began measuring carbon dioxide in the air at the Mauna Loa Observatory, high on a volcano in Hawaii. He picked that spot because the air there is far from cities and forests, so it shows what the whole atmosphere is like.",
          "His first measurement was about 313 parts per million. That means out of every million air molecules, about 313 were carbon dioxide. Keeling kept measuring, and the measurements have continued every day since. The graph of his data is called the Keeling Curve. It goes up every year. In November 2026, NOAA measured about 429 parts per million at Mauna Loa.",
          "The graph also wiggles up and down a little every year. In spring and summer, plants in the Northern Hemisphere grow and take in carbon dioxide, so the line dips. In fall and winter, leaves fall and decay, and the line rises again. The steady climb comes mostly from burning coal, oil and gas. Carbon dioxide traps heat, so the Keeling Curve is one of the most important pieces of evidence that people are changing Earth's climate."
        ],
        f: "The yearly wiggle in the Keeling Curve is like watching the Northern Hemisphere breathe in and out.",
        src: ["Keeling Curve, Wikipedia (Scripps Institution of Oceanography)", "NOAA Global Monitoring Laboratory, Trends in Atmospheric Carbon Dioxide"],
        q: [
          { q: "Why does the Keeling Curve dip a little every spring and summer?", o: ["Volcanoes go quiet in summer", "Growing plants take in carbon dioxide", "People burn more fuel in summer", "The ocean freezes in summer"], a: 1, w: "Plants growing in the Northern Hemisphere take in carbon dioxide, so the level dips." },
          { q: "What is the main cause of the steady climb in the graph?", o: ["Burning coal, oil and gas", "More rain falling every year", "Plants growing faster", "Hawaii's volcano erupting"], a: 0, w: "Burning fossil fuels releases carbon dioxide, which has made the curve climb since 1958." }
        ]
      }
    },
    31: {
      "5": {
        t: "Oklahoma's Hottest Summer", k: "Oklahoma connection", s: "5.ESS2.1", top: "Earth Systems Investigation",
        p: [
          "The summer of 2011 was the hottest summer ever recorded in Oklahoma. The average temperature across the state for June, July and August was 86.9 degrees, beating the old record from 1934, during the Dust Bowl. On August 3, Tulsa hit 113 degrees.",
          "Very little rain fell, so the land dried out. This was a drought, and it touched all four of Earth's systems. In the atmosphere, hot, dry air sat over the state for weeks. In the hydrosphere, farm ponds and creeks dried up, and towns asked people to save water. In the geosphere, the soil cracked and dried. In the biosphere, crops like hay and corn failed, grass turned brown, and many ranchers had to sell cattle they could not feed or water.",
          "The dry plants also made wildfires easy to start. Oklahoma Forestry Services fought more than 1,700 fires that year. Scientists at the Oklahoma Mesonet tracked the heat and dryness at their weather stations, and the data helped farmers, firefighters and towns plan what to do. A drought shows how a change in one system spreads to all the others."
        ],
        f: "Tulsa had 27 days of 100 degrees or hotter in July 2011 alone.",
        src: ["National Weather Service Tulsa, The 2011 Drought and Heat", "Oklahoma Mesonet"],
        q: [
          { q: "Ponds and creeks drying up shows the drought affecting which system?", o: ["The atmosphere", "The geosphere", "The biosphere", "The hydrosphere"], a: 3, w: "Ponds and creeks are water, so they are part of the hydrosphere." },
          { q: "Why did the drought make wildfires more likely?", o: ["Dry plants catch fire easily", "Hot weather makes lightning stop", "Cattle started the fires", "Rain makes fires grow"], a: 0, w: "Dry grass and plants burn easily, so fires start and spread more often." }
        ]
      },
      "6": {
        t: "28,800 Rubber Ducks Lost at Sea", k: "Real discovery", s: "6.ESS2.6", top: "Atmospheric & Oceanic Circulation",
        p: [
          "On January 10, 1992, a cargo ship crossing the North Pacific Ocean ran into a storm. A shipping container fell overboard and broke open. Out floated 28,800 plastic bath toys: yellow ducks, red beavers, blue turtles and green frogs.",
          "Most people would see a mess. Two oceanographers in Seattle, Curtis Ebbesmeyer and James Ingraham, saw a giant science experiment. Ocean currents are huge rivers of moving water inside the ocean, and they are hard to track. Scientists usually drop a few bottles with notes inside and hope someone finds them. Now there were thousands of floating toys, all starting from the same place on the same day.",
          "The scientists asked beachcombers to report any toys they found. The first ones washed up near Sitka, Alaska, about ten months later. Others were found years later in Washington State, and some drifted through the Arctic, got trapped in ice, and reached the Atlantic Ocean around 15 years after the spill. Each report helped the scientists check and improve their computer models of how ocean currents move water, heat and even trash around the world."
        ],
        f: "The same ocean currents that carried the ducks also carry warm and cold water around the planet, which shapes climate on land.",
        src: ["Friendly Floatees spill, Wikipedia"],
        q: [
          { q: "Why were the floating toys useful to scientists?", o: ["They showed how ocean currents move", "They measured the ocean's temperature", "They counted fish in the Pacific", "They cleaned up ocean trash"], a: 0, w: "Where and when the toys washed up showed the paths of the ocean currents." },
          { q: "What is an ocean current?", o: ["A wave that hits the beach", "The salt in seawater", "A large, steady flow of water in the ocean", "A storm that forms over the sea"], a: 2, w: "Currents are like huge rivers of moving water inside the ocean." }
        ]
      },
      "78": {
        t: "The Hole in the Sky That Is Healing", k: "Real discovery", s: "7.ESS3.3", top: "Climate Change & Evidence / Evaluating Solutions",
        p: [
          "High in the atmosphere is a layer of ozone gas. It works like sunscreen for the planet, blocking most of the Sun's harmful ultraviolet light, the kind that causes sunburn and skin cancer and harms plants and animals.",
          "In 1974, chemists Mario Molina and F. Sherwood Rowland warned that chemicals called CFCs, used in spray cans and refrigerators, could float up and destroy ozone. In 1985, three scientists from the British Antarctic Survey, Joe Farman, Brian Gardiner and Jonathan Shanklin, reported that ozone over Antarctica was dropping every spring, far more than anyone expected. This became known as the ozone hole.",
          "Countries acted quickly. In 1987 they signed the Montreal Protocol, an agreement to phase out CFCs, and over time every country in the world joined. Companies found safer chemicals to use instead. Ozone levels stopped falling, and scientists now expect the ozone layer over Antarctica to recover to 1980 levels around 2066. Many scientists call it the most successful environmental agreement ever. It shows that when evidence is clear, people can choose a solution that works."
        ],
        f: "Molina and Rowland, along with Paul Crutzen, won the 1995 Nobel Prize in Chemistry for their ozone research.",
        src: ["Ozone depletion, Wikipedia (summarizing the 2023 UN ozone assessment)"],
        q: [
          { q: "What does the ozone layer do?", o: ["It traps rain in clouds", "It blocks most harmful ultraviolet light", "It makes the sky blue", "It keeps the Moon in orbit"], a: 1, w: "Ozone high in the atmosphere absorbs most of the Sun's harmful UV light." },
          { q: "What made the Montreal Protocol a successful solution?", o: ["Countries stopped using air conditioners", "Scientists added ozone to the sky", "It moved people away from Antarctica", "Countries phased out CFCs and used safer chemicals"], a: 3, w: "Removing the chemicals that destroyed ozone let the ozone layer begin to recover." }
        ]
      }
    },
    32: {
      "5": {
        t: "Monarchs Need Milkweed", k: "Oklahoma connection", s: "5.ESS3.1", top: "Systems Model",
        p: [
          "Every fall, orange and black monarch butterflies fly south across Oklahoma on their way to forests in the mountains of Mexico. In central Oklahoma, their path follows about the same line as Interstate 35. The migration usually peaks in late September and early October.",
          "Monarchs depend on one kind of plant: milkweed. It is the only plant monarch caterpillars eat, and female monarchs lay their eggs only on milkweed. Eating milkweed even makes caterpillars taste bad to predators. Adult monarchs also need flowers full of nectar for energy on their long flight.",
          "Fewer monarchs are seen today than years ago. Scientists point to the loss of milkweed and wildflowers where land was cleared or mowed, sprays that kill insects, and changes in weather. This is a system: people change the land, milkweed disappears, and monarchs lose food and places to lay eggs. Schools and families in Oklahoma help by planting native milkweed and flowers and by avoiding bug sprays during the migration."
        ],
        f: "A monarch that flies to Mexico in the fall can live for many months, much longer than monarchs born in summer.",
        src: ["KGOU, Monarch butterflies are migrating through Oklahoma (2021)", "Oklahoma State University Extension, Planting for Pollinators"],
        q: [
          { q: "Why do monarchs need milkweed?", o: ["It is the only plant their caterpillars eat", "They sleep inside milkweed at night", "It keeps them warm in winter", "They use it to build nests"], a: 0, w: "Monarch caterpillars eat only milkweed, so females lay their eggs on it." },
          { q: "Which is a way people can help monarchs?", o: ["Mow down all the wildflowers", "Spray bug killer during migration", "Plant native milkweed and flowers", "Catch monarchs to keep as pets"], a: 2, w: "Milkweed gives caterpillars food, and flowers give adults the nectar they need." }
        ]
      },
      "6": {
        t: "Why Kenton and Idabel Have Such Different Weather", k: "Oklahoma connection", s: "6.ESS2.6", top: "Regional Climate",
        p: [
          "Oklahoma is one state, but it has very different climates. The far southeast corner, near Idabel, can get more than 50 inches of rain a year and has thick pine forests. Way out at the tip of the Panhandle, near Kenton, the yearly total is only about 17 inches, and the land is dry grassland and mesas.",
          "One big reason is the Gulf of Mexico. Winds from the south carry warm, moist air from the Gulf. Eastern Oklahoma is closer and gets more of that moisture, so it gets more rain and is more humid. By the time the air reaches far western Oklahoma, much less moisture is left.",
          "Altitude matters too. Oklahoma tilts up from southeast to northwest. The lowest point, on the Little River in the southeast, is less than 300 feet above sea level. The highest point is Black Mesa in the Panhandle, almost 5,000 feet high, topped by an old lava flow. Higher places are usually colder, and the Kenton area has some of the coldest, harshest weather in the state. Distance from the ocean and altitude are two big factors that shape a region's climate."
        ],
        f: "Black Mesa's top is covered by hard basalt rock from a lava flow that happened 3 to 5 million years ago.",
        src: ["Climate of Oklahoma, Wikipedia (Oklahoma Climatological Survey data)", "Black Mesa (Oklahoma), Wikipedia"],
        q: [
          { q: "Why does southeast Oklahoma get more rain than the Panhandle?", o: ["It is closer to moist air from the Gulf of Mexico", "It is higher in the mountains", "It has more wind farms", "It is closer to Canada"], a: 0, w: "Southerly winds carry moisture from the Gulf, and eastern Oklahoma gets more of it." },
          { q: "How does altitude usually affect climate?", o: ["Higher places get warmer", "Higher places are usually colder", "Altitude has no effect", "Higher places get more ocean air"], a: 1, w: "Air is usually colder at higher altitude, so the high Panhandle has colder weather." }
        ]
      },
      "78": {
        t: "Oklahoma Catches the Wind", k: "Oklahoma connection", s: "7.ESS3.3", top: "Engineering Solutions / Engineering Design",
        p: [
          "Drive through western Oklahoma and you will see rows of tall white wind turbines with spinning blades. Western Oklahoma sits in America's wind corridor, a band of strong, steady wind that stretches from Canada down to west Texas.",
          "A wind turbine is an engineering solution to a problem: how to make electricity without burning fuel. Wind pushes on the blades and spins them. The spinning turns a generator, which changes the motion energy into electrical energy. Engineers design the blades to be long and shaped like airplane wings so they catch as much wind as possible. They place turbines high up, where wind is stronger, and space them out so they don't block each other.",
          "Wind power has grown fast in Oklahoma. In 2021, wind made more than 40 percent of the electricity generated in the state, which put Oklahoma among the top wind states in the country. Wind has trade-offs too. Engineers and communities have to plan for days with no wind, for power lines to carry the electricity, and for effects on birds, bats and landscapes. Choosing the best solution means weighing benefits and costs."
        ],
        f: "Wind is a renewable resource because the Sun's uneven heating of Earth keeps making new wind.",
        src: ["Wind power in Oklahoma, Wikipedia (U.S. Energy Information Administration data)"],
        q: [
          { q: "What energy change happens in a wind turbine?", o: ["Electrical energy into wind", "Chemical energy into heat", "Motion energy of wind into electrical energy", "Light energy into sound"], a: 2, w: "Wind spins the blades, and the generator turns that motion into electricity." },
          { q: "What is one trade-off of wind power?", o: ["It burns a lot of coal", "It makes no electricity at all", "It only works underwater", "It doesn't make power when the wind stops"], a: 3, w: "Wind isn't always blowing, so planners need backup power or storage." }
        ]
      }
    },
    33: {
      "5": {
        t: "A Hammer and a Feather on the Moon", k: "Real discovery", s: "5.PS2.1", top: "Physical Science Review",
        p: [
          "Drop a hammer and a feather at the same time on Earth. The hammer hits the floor first, and the feather drifts down slowly. You might think heavy things always fall faster. But about 400 years ago, the scientist Galileo argued that without air in the way, all objects fall at the same rate.",
          "In 1971, astronaut David Scott tested Galileo's idea on the Moon during the Apollo 15 mission. The Moon has gravity but almost no air. With a TV camera rolling, he held up a hammer in one hand and a falcon feather in the other and let go of both at the same moment.",
          "They hit the ground at the same time. On Earth, air pushes up on the light, wide feather and slows it down. On the Moon, nothing slowed the feather, so gravity pulled both objects down together. The experiment showed that gravity pulls objects toward the center of the Moon, just as Earth's gravity pulls things down toward Earth's center."
        ],
        f: "The feather was a falcon feather, a fitting choice, since Scott's lunar module was named Falcon.",
        src: ["NASA, The Apollo 15 Hammer-Feather Drop"],
        q: [
          { q: "Why did the hammer and feather land together on the Moon?", o: ["The Moon has no gravity", "There was almost no air to slow the feather", "The feather was heavier on the Moon", "The astronaut threw the hammer up"], a: 1, w: "With no air pushing up on the feather, gravity pulled both objects down at the same rate." },
          { q: "Which way does gravity pull objects on Earth?", o: ["Toward the Moon at night", "Sideways, toward the east", "Up toward the sky", "Down toward Earth's center"], a: 3, w: "Gravity pulls objects toward the center of Earth, which we call down." }
        ]
      },
      "6": {
        t: "The Day Oklahoma Shook", k: "Oklahoma connection", s: "6.ESS3.2", top: "Natural Hazards & Evidence",
        p: [
          "At 7:02 in the morning on September 3, 2016, the ground shook near Pawnee, in north-central Oklahoma. It was a magnitude 5.8 earthquake, the strongest ever recorded in the state. People felt it as far away as San Antonio, Texas, and Fargo, North Dakota.",
          "For a long time, Oklahoma had only a few small earthquakes each year. From 1975 to 2008, the state averaged about one to three quakes a year. Then the number shot up. In 2014 alone, Oklahoma had 585 earthquakes of magnitude 3 or larger. Scientists from the U.S. Geological Survey and the Oklahoma Geological Survey studied the data. They say most of the increase is largely considered the result of wastewater from oil and gas production being pumped deep underground, where it can push on old faults and help them slip.",
          "After the Pawnee earthquake, state regulators ordered dozens of disposal wells nearby to shut down, and the state had already been working to reduce how much wastewater was injected. Since then, the number of earthquakes has dropped. This is an example of using evidence about a hazard to reduce the risk."
        ],
        f: "Scientists measure earthquakes with seismometers, the same kind of instrument Inge Lehmann used to discover Earth's inner core.",
        src: ["U.S. Geological Survey, Oklahoma experiences largest earthquake during ongoing regional wastewater injection hazard mitigation efforts", "2016 Oklahoma earthquake, Wikipedia"],
        q: [
          { q: "What did scientists say caused most of Oklahoma's increase in earthquakes?", o: ["The Moon pulling on Oklahoma", "Strong tornadoes shaking the ground", "Wastewater pumped deep underground", "Volcanoes under Oklahoma City"], a: 2, w: "USGS scientists link most of the increase to deep injection of wastewater from oil and gas production." },
          { q: "What did Oklahoma do to reduce the hazard?", o: ["Shut down and reduced wastewater injection wells", "Built walls around every town", "Moved Pawnee to another state", "Stopped measuring earthquakes"], a: 0, w: "Reducing injection lowered the pressure on faults, and earthquakes became less common." }
        ]
      },
      "78": {
        t: "Counting Birds for More Than 100 Years", k: "Real discovery", s: "7.ESS3.3", top: "Community Science Challenge / Integrated STEM Challenge",
        p: [
          "In the 1800s, some people had a holiday tradition called the side hunt. Teams went out on Christmas and shot as many birds as they could. A bird scientist named Frank Chapman thought there was a better way to spend the day. In December 1900, he suggested a new tradition: count the birds instead.",
          "That first Christmas Bird Count had 27 people in 25 places in the United States and Canada. Together they counted about 18,500 birds of 90 kinds. Each count happens inside a circle 15 miles across, and the same circles are counted every year. Over a hundred years later, tens of thousands of volunteers take part each winter, including groups in Oklahoma.",
          "Because the count has run for so long, it has become a giant data set. Scientists use it to see which birds are becoming more or less common and where birds spend the winter. It is one of the oldest citizen science projects in the world. A community idea that started as a simple swap, counting instead of hunting, now helps scientists protect birds."
        ],
        f: "Anyone can join a Christmas Bird Count, even beginners, by teaming up with experienced birders.",
        src: ["Christmas Bird Count, Wikipedia (National Audubon Society)"],
        q: [
          { q: "Why does counting the same circles every year matter?", o: ["It makes the count end faster", "It lets scientists compare data over many years", "It keeps birds inside the circle", "It means only one person can count"], a: 1, w: "Counting the same places every year lets scientists see real changes over time." },
          { q: "What tradition did the Christmas Bird Count replace?", o: ["A holiday side hunt that shot birds", "Christmas caroling", "Feeding birds in winter", "Building birdhouses"], a: 0, w: "Frank Chapman suggested counting birds instead of hunting them on Christmas." }
        ]
      }
    },
    34: {
      "5": {
        t: "A Tree That Grew from Water and Air", k: "Real discovery", s: "5.LS1.1", top: "Life Science Review",
        p: [
          "About 400 years ago, most people thought plants grew by eating soil. A scientist in Belgium named Jan Baptist van Helmont decided to test that idea.",
          "He dried 200 pounds of soil in an oven, weighed it and put it in a big pot. Then he planted a willow branch that weighed 5 pounds. For five years he gave it only rainwater, and he covered the pot so no dust could get in. At the end, the willow weighed about 169 pounds. Then he dried and weighed the soil again. It had lost only about 2 ounces!",
          "So where did more than 160 pounds of wood, bark and roots come from? Van Helmont decided it came from the water. He was partly right. Today we know plants also use carbon dioxide gas from the air. In photosynthesis, plants use energy from sunlight to turn water and carbon dioxide into sugar, which they use to build their bodies. So a tree is made mostly from air and water, not soil. Soil gives plants only small amounts of minerals."
        ],
        f: "Van Helmont is also the scientist who gave us the word gas.",
        src: ["College of Saint Benedict and Saint John's University, Van Helmont's willow experiment (biology course notes)", "Jan Baptist van Helmont, Wikipedia"],
        q: [
          { q: "What did van Helmont's experiment show about soil?", o: ["The tree used up half of the soil", "The soil lost only a tiny amount of weight", "The soil got heavier each year", "The soil turned into wood"], a: 1, w: "The soil lost only about 2 ounces, so the tree's weight could not have come from soil." },
          { q: "Where does most of a plant's material come from?", o: ["Water and carbon dioxide from the air", "Rocks in the soil", "Insects the plant traps", "Sunlight turning into wood"], a: 0, w: "Plants use sunlight's energy to make food from water and carbon dioxide." }
        ]
      },
      "6": {
        t: "Testing Safe Rooms with a Lumber Cannon", k: "Real discovery", s: "6.ESS3.2", top: "Mitigating Natural Hazards",
        p: [
          "In a strong tornado, the wind is dangerous, but flying debris is even more dangerous. Boards, branches and roof pieces can fly through the air like spears. So how do engineers know a storm shelter or safe room can protect the people inside?",
          "At Texas Tech University's Debris Impact Facility, engineers built an air cannon to find out. It shoots wooden boards at walls, doors and shelter panels to copy what debris does in a tornado. The cannon can fire a board at about 100 miles per hour, matching the kind of hit debris could make in a tornado with winds of 250 miles per hour. Engineers watch whether the board bounces off, cracks the wall or breaks all the way through.",
          "Designs that fail get changed and tested again. Tests like these led to stronger walls, doors and locks. This is how engineers reduce the risk from a natural hazard: they cannot stop tornadoes, but they can design, test and improve shelters so people stay safe. Safe rooms in homes and schools are built to standards that came from tests like these."
        ],
        f: "Engineers test the door and its locks too, because a shelter is only as strong as its weakest part.",
        src: ["Texas Tech University National Wind Institute, Debris Impact Facility"],
        q: [
          { q: "Why do engineers fire boards at shelter walls?", o: ["To see if walls can stop flying debris", "To build the walls faster and cheaper", "To clean dirt off the shelter walls", "To measure the wind speed outside"], a: 0, w: "The cannon copies flying debris so engineers can see whether a design protects people." },
          { q: "What happens after a shelter design fails a test?", o: ["It is used anyway", "Engineers stop building shelters", "The design is improved and tested again", "The cannon is made weaker"], a: 2, w: "Engineering is a cycle: test, find the weak spot, improve the design and test again." }
        ]
      },
      "78": {
        t: "The Rocket Everyone Laughed At", k: "Real discovery", s: "8.PS2.1", top: "Physical Science Review",
        p: [
          "In 1920, a newspaper editorial made fun of physics professor Robert Goddard. He believed rockets could one day fly in space. The newspaper said a rocket could not work in empty space, because there would be nothing for it to push against.",
          "Goddard kept working. On March 16, 1926, on a farm in Auburn, Massachusetts, he launched the world's first rocket powered by liquid fuel. It rose about 41 feet and flew for just 2.5 seconds before landing about 184 feet away. It was a tiny flight, but it was a giant first step.",
          "The newspaper was wrong because of Newton's third law: for every action force, there is an equal and opposite reaction force. A rocket doesn't push on the air. It pushes hot gas out its back, and the gas pushes the rocket forward. That works even better in empty space. In July 1969, the day after Apollo 11 launched toward the Moon, the same newspaper printed a short correction admitting the mistake."
        ],
        f: "Goddard died in 1945, so he never got to see his rocket ideas carry people to the Moon.",
        src: ["Robert H. Goddard, Wikipedia (NASA Goddard Space Flight Center history)"],
        q: [
          { q: "How does a rocket move forward in space?", o: ["It pushes against the air behind it", "Gravity pulls it forward", "It pushes gas out the back, and the gas pushes it forward", "Magnets in space pull it along"], a: 2, w: "By Newton's third law, pushing gas backward creates an equal force pushing the rocket forward." },
          { q: "Why was the 1920 newspaper wrong?", o: ["It didn't understand Newton's third law", "It said rockets would fly too high", "It thought liquid fuel was too cheap", "It said rockets needed wings"], a: 0, w: "A rocket pushes on its own exhaust, not on air, so it works in space." }
        ]
      }
    },
    35: {
      "5": {
        t: "How Far Away Is a Star?", k: "Real discovery", s: "5.ESS1.1", top: "Earth & Space Review",
        p: [
          "The Sun looks big and bright, while other stars look like tiny dots. For a long time, nobody knew how far away the stars were, so it was hard to tell whether they were small and dim or huge and far away.",
          "In 1838, a German astronomer named Friedrich Bessel measured the distance to a star for the first time. He used a trick you can try with your thumb. Hold your thumb out and look at it with one eye, then the other. Your thumb seems to jump compared with things far behind it. Bessel watched a faint star called 61 Cygni from opposite sides of Earth's orbit, six months apart, and measured how much it seemed to shift against stars much farther away. The shift was tiny, but it was enough to work out the distance.",
          "61 Cygni turned out to be about 11 light-years away. That means its light takes about 11 years to reach us. Light from the Sun takes only about 8 minutes. The stars are suns too. They look so small and dim mostly because they are so much farther away than our Sun."
        ],
        f: "You can see 61 Cygni without a telescope on a very dark night, in the constellation Cygnus, the Swan.",
        src: ["61 Cygni, Wikipedia", "University of St Andrews, MacTutor History of Mathematics: Friedrich Bessel"],
        q: [
          { q: "Why does the Sun look so much brighter than other stars?", o: ["It is the only star that makes light", "It is much closer to Earth", "Other stars are made of ice", "It is the biggest star in the universe"], a: 1, w: "The Sun is a star like the others, but it is much closer, so it looks bigger and brighter." },
          { q: "What did Bessel measure to find the star's distance?", o: ["How hot the star's surface was", "The color of the star's light", "How fast the star was spinning", "How much it seemed to shift as Earth moved"], a: 3, w: "Watching from opposite sides of Earth's orbit made the star seem to shift, and the shift gave its distance." }
        ]
      },
      "6": {
        t: "A Lake on Mars", k: "Real discovery", s: "6.ESS1.4", top: "Crosscutting Science Review",
        p: [
          "In August 2012, NASA's Curiosity rover landed inside Gale Crater on Mars. In the middle of the crater rises a mountain called Mount Sharp, made of layer upon layer of rock. Scientists sent Curiosity there to read those layers like the pages of a history book.",
          "As Curiosity drove and drilled, it found mudstone. That is a rock made of very fine mud that settles slowly in calm water, with thin flat layers like the mud at the bottom of a pond. On Earth, that kind of rock forms in lakes. Curiosity found that the bottom layers of Mount Sharp were laid down by lakes and streams more than 3 billion years ago. Scientists reported that the old lake water was fresh, not too salty or acidic, and could have supported tiny living things.",
          "This one story pulls together almost everything in sixth-grade science: matter and energy, rocks and the rock cycle, rock layers and Earth's history, water and weather. Mars is cold and dry today, but its rocks show its climate was very different long ago."
        ],
        f: "Curiosity is about the size of a small car and runs on heat from a nuclear power source, not solar panels.",
        src: ["Gale (crater), Wikipedia (NASA Jet Propulsion Laboratory findings)"],
        q: [
          { q: "Why did mudstone show there was once a lake?", o: ["Mudstone forms from fine mud in calm water", "Mudstone only forms in volcanoes", "Mudstone is made of ice", "Mudstone falls from space"], a: 0, w: "Fine mud settles in calm water like lakes, so mudstone is evidence of an old lake." },
          { q: "How do rock layers help scientists learn a planet's history?", o: ["Upper layers are always the oldest", "Each layer records conditions when it formed", "Layers show what the weather is today", "Rock layers never change"], a: 1, w: "Each layer forms at a different time and keeps clues about the conditions back then." }
        ]
      },
      "78": {
        t: "Hunting for a Fish with a Neck", k: "Real discovery", s: "8.LS4.1", top: "Life & Earth Science Review",
        p: [
          "The fossil record shows fish living in water for a long time before the first four-legged animals appeared on land. Paleontologists Neil Shubin, Ted Daeschler and Farish Jenkins wanted to find a fossil from the time in between. They made a prediction: look in rocks about 375 million years old that formed in shallow streams and river deltas.",
          "They found rocks of the right age and type on Ellesmere Island in the Canadian Arctic. It took several summer expeditions in the freezing cold. Finally, in 2004, they found what they were looking for, and in 2006 they announced it. They named it Tiktaalik, a word from the Inuktitut language of the local Inuit people.",
          "Tiktaalik had scales and gills like a fish. But it also had a flat head, a neck that could move, sturdy fin bones that worked a little like a wrist, and possibly simple lungs. It was a fish that could prop itself up in shallow water. Tiktaalik shows how scientists use rock layers, fossils and the ages of rocks to make predictions and then test them."
        ],
        f: "Tiktaalik is called a transitional fossil because it has features of both fish and four-legged animals.",
        src: ["University of California Museum of Paleontology, Understanding Evolution: Tiktaalik", "Tiktaalik, Wikipedia"],
        q: [
          { q: "How did the scientists decide where to search?", o: ["They dug in a random spot", "They followed animal tracks", "They looked for rocks of the right age and type", "They searched only in the ocean"], a: 2, w: "They predicted the in-between fossil would be in 375-million-year-old river rocks, then searched there." },
          { q: "Which feature made Tiktaalik like a land animal?", o: ["Scales covering its body", "Gills for breathing water", "Fin rays like other fish", "A neck that could move"], a: 3, w: "Fish don't have a movable neck. Tiktaalik's neck is a feature it shares with four-legged animals." }
        ]
      }
    },
    36: {
      "5": {
        t: "The Girl Who Found a Sea Dragon", k: "Real discovery", s: "Capstone", top: "5th Grade Science Capstone",
        p: [
          "Mary Anning was born in 1799 in Lyme Regis, a town on the southern coast of England. Her family was poor. They found fossils in the crumbling cliffs along the beach and sold them to tourists to earn money.",
          "In 1811, Mary's brother Joseph found a strange skull about four feet long. A few months later, when Mary was about 12 years old, she found the rest of the skeleton. It was an ichthyosaur, a sea reptile from the time of the dinosaurs that looked a bit like a dolphin. Mary kept searching. In 1823 she found the first complete skeleton of a plesiosaur, a long-necked sea reptile. She also figured out that certain stones found with the skeletons were actually fossilized poop!",
          "Mary was not allowed to join the Geological Society of London because she was a woman, and some scientists published her discoveries without giving her credit. But she kept asking questions, collecting evidence and studying her fossils carefully. Today she is remembered as one of the great fossil hunters in history. She shows that a scientist is anyone who asks good questions and follows the evidence."
        ],
        f: "Fossilized poop has a scientific name: coprolite. It can show what ancient animals ate.",
        src: ["Mary Anning, Wikipedia (Natural History Museum, London)"],
        q: [
          { q: "What did Mary Anning find when she was about 12?", o: ["A gold coin", "An ichthyosaur skeleton", "A dinosaur egg", "A shipwreck"], a: 1, w: "She found the rest of the ichthyosaur skeleton after her brother found its skull." },
          { q: "What does Mary Anning's story show about being a scientist?", o: ["Only adults can make discoveries", "Scientists never make mistakes", "You need a laboratory to do science", "Anyone who asks questions and follows evidence can do science"], a: 3, w: "Mary had no college degree, but her careful questions and evidence made her a great scientist." }
        ]
      },
      "6": {
        t: "A Young Inventor and Safe Water", k: "Real discovery", s: "Capstone", top: "6th Grade Science Capstone",
        p: [
          "When Gitanjali Rao was about 10 years old, she watched news reports about the water crisis in Flint, Michigan. Lead from old pipes had gotten into people's drinking water. Lead can harm the brain, especially for kids. Gitanjali learned that testing water for lead could be slow and expensive, and she wondered if there was a better way.",
          "She started researching. She read about carbon nanotubes, tiny tubes of carbon whose electrical properties change when lead is nearby. She designed a small device she called Tethys. It uses a sensor with carbon nanotubes to check water for lead and sends the results to a phone app by Bluetooth. Her first ideas didn't all work, so she kept testing and changing her design.",
          "In 2017, at age 11, she won the Discovery Education 3M Young Scientist Challenge. In 2020, TIME magazine named her its first Kid of the Year. Gitanjali's work follows the same steps as a science capstone: notice a problem, ask a question, research, design a model, test it, revise it and share it."
        ],
        f: "Tethys is named after a Greek goddess of fresh water.",
        src: ["Gitanjali Rao (inventor), Wikipedia (Discovery Education 3M Young Scientist Challenge, TIME)"],
        q: [
          { q: "What problem was Gitanjali trying to solve?", o: ["Finding lead in drinking water quickly", "Making water taste better", "Stopping floods in Michigan", "Making water boil faster"], a: 0, w: "She designed a faster, cheaper way to check water for lead." },
          { q: "What did Gitanjali do when her early ideas didn't work?", o: ["She gave up on the project", "She asked someone else to finish it", "She kept testing and changing her design", "She picked a new problem"], a: 2, w: "Testing and revising a design is a key part of engineering and science." }
        ]
      },
      "78": {
        t: "The Map That Stopped an Epidemic", k: "Real discovery", s: "Capstone", top: "7th & 8th Grade Science Capstone",
        p: [
          "In 1854, a deadly disease called cholera broke out in a neighborhood of London. Hundreds of people died in a few weeks. Most doctors believed diseases like cholera spread through bad-smelling air. A doctor named John Snow had a different idea. He thought cholera spread through dirty water.",
          "Snow gathered evidence. He marked every death on a map of the neighborhood. Most of the deaths clustered around one water pump on Broad Street. He also noticed exceptions that fit his idea. Workers at a nearby brewery did not get sick, because they drank beer from the brewery instead of pump water. On September 7, he presented his evidence to local officials, and the next day they removed the pump's handle so no one could use it.",
          "Later, a local clergyman, Henry Whitehead, who first doubted Snow, helped trace the source: a leaking cesspool right next to the pump's well. Snow's work helped start the science of epidemiology, the study of how diseases spread. He did what every scientist does in a capstone: asked a question, gathered and mapped evidence, built an explanation, and defended it, even when most experts disagreed."
        ],
        f: "Today a replica of the Broad Street pump, with no handle, stands in London to honor John Snow.",
        src: ["1854 Broad Street cholera outbreak, Wikipedia"],
        q: [
          { q: "What did Snow's map show?", o: ["Deaths were spread evenly across London", "Deaths clustered around one water pump", "Deaths happened only in the brewery", "Deaths followed the wind direction"], a: 1, w: "Most deaths were near the Broad Street pump, pointing to the water as the cause." },
          { q: "Why were the brewery workers important evidence?", o: ["They drank beer instead of pump water and stayed healthy", "They were the first to get sick", "They built the water pump", "They breathed the cleanest air"], a: 0, w: "People who didn't drink the pump water stayed healthy, which supported Snow's idea." }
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
