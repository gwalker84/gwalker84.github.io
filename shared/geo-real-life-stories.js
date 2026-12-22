/* Geography in Real Life: one short true story a week for each social studies class, with two quick questions.
   Used by /geography/real-life/ and the assignable catalog (shared/catalog-georeallife.js).
   Week numbers follow Mr. Walker's 2026-2027 school calendar (Week 1 = Aug 10; winter break weeks are not numbered).
   6th Geography follows the 6th Grade Social Studies Pacing Guide week by week (shared/pacing-data.js, ss6).
   5th U.S. History, 7th Geography (Eastern Hemisphere) and 8th U.S. History have no week-by-week guide on the site,
   so their stories follow the order of the site's units (tests/data/us5.js, east7.js, us8.js) across Weeks 19-36.
   Classes: "5" = 5th U.S. History, "6" = 6th Geography, "7" = 7th Geography, "8" = 8th U.S. History.
   Story fields: t title, k kind, s standard, top topic, p paragraphs, f fun fact, src sources (by name),
   q two questions {q, o choices, a index of the right choice, w why}. To add a week, copy a week block and change the number.
   Facts were checked against the sources listed with each story (Dec 2026). */
window.WL_GRL = {
  start: "2026-08-10",
  off: ["2026-12-21", "2026-12-28"],
  classes: { "5": "5th U.S. History", "6": "6th Geography", "7": "7th Geography", "8": "8th U.S. History" },
  weeks: {
 "19": {
  "5": {
   "t": "Digging Up the Real Jamestown Fort",
   "k": "Real discovery",
   "s": "5.1",
   "top": "Jamestown & Plymouth",
   "p": [
    "In 1607, English colonists built a wooden fort along the James River in Virginia. It was the first permanent English settlement in North America. For hundreds of years, many people believed the river had washed the fort away.",
    "In 1994, an archaeologist named William Kelso started digging anyway. His team found dark stains in the soil where the fort's wooden walls had once stood. Since then, they have dug up more than two million artifacts, from armor and coins to beads traded with the Powhatan people.",
    "The discoveries changed what we know about Jamestown. The objects show how hard life was, how colonists depended on trade with American Indians, and how they tried to make money for the Virginia Company back in England."
   ],
   "f": "Archaeologists at Jamestown even found the remains of the colony's first church, where Pocahontas married John Rolfe in 1614.",
   "src": [
    "Jamestown Rediscovery (Historic Jamestowne)",
    "National Park Service, Historic Jamestowne"
   ],
   "q": [
    {
     "q": "What did many people believe had happened to the Jamestown fort?",
     "o": [
      "It was moved to England",
      "The river washed it away",
      "It became a city",
      "It was never built"
     ],
     "a": 1,
     "w": "People thought the fort had washed into the James River until archaeologists found it."
    },
    {
     "q": "What do the artifacts tell us?",
     "o": [
      "How colonists lived and traded with American Indians",
      "What the weather is today",
      "Who won the Super Bowl",
      "Nothing useful"
     ],
     "a": 0,
     "w": "Objects like trade beads show daily life and trade at Jamestown."
    }
   ]
  },
  "6": {
   "t": "The Day Canada Brought Its Constitution Home",
   "k": "Real event",
   "s": "6.3.5",
   "top": "Comparing Governments",
   "p": [
    "For more than 100 years after Canada became a country in 1867, its most important law was still an act passed by the British Parliament. If Canadians wanted to change the basic rules of their own government, they had to ask Britain to do it for them.",
    "That changed on April 17, 1982. On a rainy day in Ottawa, Canada's capital, Queen Elizabeth II signed the Constitution Act. From then on, Canada could change its own constitution without asking Britain. The new law also added the Canadian Charter of Rights and Freedoms, a list of rights like freedom of religion and freedom of speech.",
    "Canada is still a constitutional monarchy. The British king or queen is Canada's head of state, but elected leaders make the laws. Canadians vote for members of Parliament, and the leader of the party with the most seats usually becomes prime minister. The United States works differently, because Americans elect a president separately from Congress."
   ],
   "f": "Canada has two official languages, so the 1982 Constitution was written in both English and French, and both versions count equally.",
   "src": [
    "Library and Archives Canada",
    "Government of Canada, Canadian Heritage"
   ],
   "q": [
    {
     "q": "What changed for Canada in 1982?",
     "o": [
      "Canada became a country for the first time",
      "Canada stopped holding elections",
      "Canada joined the United States",
      "Canada could change its own constitution without Britain"
     ],
     "a": 3,
     "w": "Before 1982, Britain's Parliament had to approve changes. After the Constitution Act, Canada could do it itself."
    },
    {
     "q": "How is the head of Canada's government usually chosen?",
     "o": [
      "The king picks anyone he likes",
      "Voters elect a president by direct vote",
      "The leader of the party with the most seats in Parliament becomes prime minister",
      "The army chooses a leader"
     ],
     "a": 2,
     "w": "In a parliamentary system, the party with the most seats usually forms the government, and its leader becomes prime minister."
    }
   ]
  },
  "7": {
   "t": "How Tall Is Mount Everest, Really?",
   "k": "Real event",
   "s": "7.1",
   "top": "The Geographer's Tools",
   "p": [
    "Mount Everest, on the border of Nepal and China, is the tallest mountain above sea level. But measuring it is tricky. Snow on top changes depth, earthquakes can shift the ground, and the two countries used to publish different heights.",
    "In 2019 and 2020, teams from both countries climbed to the summit carrying GPS equipment and other surveying tools. They measured the peak and compared their results. In December 2020, Nepal and China announced a new official height together: 8,848.86 meters, or about 29,032 feet.",
    "Geographers use tools like GPS, satellites, and maps to measure the world. Even something as big as Everest has to be measured carefully, and the measurement can change as tools get better."
   ],
   "f": "Nepal calls Everest Sagarmatha, and Tibetans call it Chomolungma.",
   "src": [
    "National Geographic (Dec. 2020)",
    "BBC News (Dec. 2020)"
   ],
   "q": [
    {
     "q": "What tool helped the teams measure Everest?",
     "o": [
      "A ruler",
      "GPS equipment",
      "A thermometer",
      "A compass only"
     ],
     "a": 1,
     "w": "Surveyors carried GPS equipment to the summit to measure its height."
    },
    {
     "q": "Which two countries announced Everest's new height together?",
     "o": [
      "Nepal and China",
      "India and Pakistan",
      "Japan and Korea",
      "Russia and Mongolia"
     ],
     "a": 0,
     "w": "Everest sits on the border of Nepal and China, and they announced the height together in 2020."
    }
   ]
  },
  "8": {
   "t": "The 22-Year-Old Who Helped Start a World War",
   "k": "Real event",
   "s": "8.1",
   "top": "Causes of the Revolution",
   "p": [
    "In 1754, Britain and France both claimed the Ohio River valley. Virginia's governor sent a young militia officer named George Washington, only 22 years old, to push the French out.",
    "Washington's men clashed with a small French force, and a French officer was killed. Washington quickly built a small fort, called Fort Necessity, in what is now Pennsylvania. On July 3, 1754, a larger French and American Indian force attacked. After a day of fighting in the rain, Washington surrendered and marched his men home.",
    "These clashes helped start the French and Indian War, which spread into a world war between Britain and France. Britain won in 1763, but the war left it deeply in debt. To pay that debt, Britain began taxing the colonies, which led to the Revolution."
   ],
   "f": "Fort Necessity was the only time George Washington ever surrendered in battle. His men marched away on July 4, 1754, exactly 22 years before the Declaration of Independence.",
   "src": [
    "National Park Service, Fort Necessity National Battlefield",
    "Mount Vernon (George Washington's Mount Vernon)"
   ],
   "q": [
    {
     "q": "What were Britain and France fighting over in 1754?",
     "o": [
      "Florida",
      "The city of Boston",
      "Who would own Oklahoma",
      "The Ohio River valley"
     ],
     "a": 3,
     "w": "Both countries claimed the Ohio River valley."
    },
    {
     "q": "How did the French and Indian War lead to the Revolution?",
     "o": [
      "France gave the colonies freedom",
      "It ended all taxes",
      "Britain taxed the colonies to pay its war debt",
      "It made Washington king"
     ],
     "a": 2,
     "w": "The war's debt led Britain to tax the colonies, which angered colonists."
    }
   ]
  }
 },
 "20": {
  "5": {
   "t": "The Real Pocahontas",
   "k": "Real person",
   "s": "5.1",
   "top": "Jamestown & Plymouth",
   "p": [
    "Pocahontas was a real person, the daughter of Powhatan, the leader of many Algonquian-speaking tribes in the area where the English built Jamestown. As a girl, she visited the fort and was known for being lively and curious.",
    "In 1613, the English captured Pocahontas and held her to bargain with her father. While she was held, she learned English and became a Christian. In 1614 she married a colonist named John Rolfe. Their marriage brought a few years of peace between the Powhatan people and the colonists.",
    "In 1616, she traveled to England with Rolfe and their young son. The English treated her as a celebrity. Sadly, she became sick and died in 1617 at Gravesend, England, before she could sail home. She was only about 21."
   ],
   "f": "Pocahontas was a nickname that is often translated as \"playful one.\" Her other names were Matoaka and, later, Rebecca.",
   "src": [
    "National Park Service, Historic Jamestowne",
    "Smithsonian National Portrait Gallery"
   ],
   "q": [
    {
     "q": "What happened after Pocahontas married John Rolfe?",
     "o": [
      "Jamestown was abandoned",
      "A few years of peace between the Powhatan and the colonists",
      "The Revolutionary War started",
      "She became queen of England"
     ],
     "a": 1,
     "w": "Their marriage helped bring a period of peace."
    },
    {
     "q": "Where did Pocahontas die?",
     "o": [
      "In England",
      "In Jamestown",
      "In Plymouth",
      "In Oklahoma"
     ],
     "a": 0,
     "w": "She died at Gravesend, England, in 1617."
    }
   ]
  },
  "6": {
   "t": "From an Oklahoma Wheat Field to Your Sandwich",
   "k": "Oklahoma connection",
   "s": "6.3.8",
   "top": "Economic Activities",
   "p": [
    "Oklahoma is one of the biggest winter wheat states in the country. Farmers plant winter wheat in the fall. The young plants stay small through the cold months, grow again in spring, and turn golden by early summer, when combines roll across the fields for harvest.",
    "Growing the wheat is a primary economic activity, because it takes something straight from the land. Next the grain goes to a mill, where machines grind it into flour. Turning a raw material into a new product is a secondary economic activity.",
    "Then a bakery turns the flour into bread, trucks carry it to stores, and a cashier sells it to your family. Those jobs are services, called tertiary activities. One loaf of bread on your table connects farmers, factory workers, truck drivers, and store clerks."
   ],
   "f": "Many Oklahoma wheat fields do double duty: cattle graze on the green winter wheat for a few months before the plants grow tall for grain.",
   "src": [
    "Oklahoma Wheat Commission",
    "USDA National Agricultural Statistics Service"
   ],
   "q": [
    {
     "q": "Grinding wheat into flour at a mill is which kind of economic activity?",
     "o": [
      "Primary",
      "Tertiary",
      "None, because no money is made",
      "Secondary"
     ],
     "a": 3,
     "w": "Secondary activities turn raw materials into new products, like wheat into flour."
    },
    {
     "q": "When do Oklahoma farmers plant winter wheat?",
     "o": [
      "In the middle of summer",
      "Only every other year",
      "In the fall",
      "Right after the harvest in June"
     ],
     "a": 2,
     "w": "Winter wheat is planted in the fall, lives through winter, and is harvested in early summer."
    }
   ]
  },
  "7": {
   "t": "Why Greenland Looks Bigger Than It Is",
   "k": "Real discovery",
   "s": "7.1",
   "top": "The Geographer's Tools",
   "p": [
    "In 1569, a mapmaker named Gerardus Mercator made a world map that helped sailors. On his map, a straight line showed a steady compass direction, which made planning a voyage easier. His map became one of the most famous in history.",
    "But there was a problem. Earth is round, and a flat map has to stretch something. The Mercator map stretches places near the North and South Poles. On it, Greenland looks about as big as Africa. In reality, Africa is about 14 times bigger than Greenland.",
    "Every flat map is a projection, a way of showing the round Earth on a flat surface, and every projection bends something: size, shape, distance, or direction. Geographers choose the projection that fits the job."
   ],
   "f": "Africa is so big that the United States, China, and India could all fit inside it with room to spare.",
   "src": [
    "NOAA, Map Projections",
    "Library of Congress, Geography and Map Division"
   ],
   "q": [
    {
     "q": "On a Mercator map, which places look too big?",
     "o": [
      "Places near the equator",
      "Places near the poles",
      "Only islands",
      "Only oceans"
     ],
     "a": 1,
     "w": "Mercator maps stretch places near the poles, like Greenland."
    },
    {
     "q": "What is a map projection?",
     "o": [
      "A way to show the round Earth on a flat surface",
      "A movie about maps",
      "A map of only one city",
      "A globe that spins"
     ],
     "a": 0,
     "w": "A projection turns the round Earth into a flat map, which always bends something."
    }
   ]
  },
  "8": {
   "t": "The Tax on Every Piece of Paper",
   "k": "Real event",
   "s": "8.1",
   "top": "Causes of the Revolution",
   "p": [
    "In 1765, Parliament passed the Stamp Act. Colonists had to buy special stamped paper for newspapers, legal papers, playing cards, and more. It was the first direct tax Parliament put on the colonies.",
    "Colonists were furious. They had no representatives in Parliament, so they argued that Parliament had no right to tax them. Their slogan became \"No taxation without representation.\" Delegates from nine colonies met at the Stamp Act Congress, and many colonists refused to buy British goods.",
    "The boycott hurt British merchants, and in 1766 Parliament repealed the Stamp Act. But on the same day, it passed another law saying it could make laws for the colonies \"in all cases whatsoever.\" The argument over who had power was far from over."
   ],
   "f": "Some tax collectors were so frightened by angry crowds that they quit their jobs before the tax even started.",
   "src": [
    "Library of Congress",
    "Colonial Williamsburg Foundation"
   ],
   "q": [
    {
     "q": "What does \"No taxation without representation\" mean?",
     "o": [
      "No one should ever pay taxes",
      "Only kings can be taxed",
      "Taxes should be paid in tea",
      "Colonists shouldn't be taxed by a Parliament they didn't elect"
     ],
     "a": 3,
     "w": "Colonists believed only their own elected representatives should tax them."
    },
    {
     "q": "Why did Parliament repeal the Stamp Act?",
     "o": [
      "The king forgot about it",
      "France asked it to",
      "Boycotts hurt British merchants",
      "The colonies paid it all"
     ],
     "a": 2,
     "w": "Colonial boycotts hurt British businesses, so Parliament backed down."
    }
   ]
  }
 },
 "21": {
  "5": {
   "t": "A Promise Signed on a Ship",
   "k": "Real event",
   "s": "5.1",
   "top": "Jamestown & Plymouth",
   "p": [
    "In November 1620, the Mayflower reached Cape Cod after more than two months at sea. The Pilgrims had planned to land in Virginia, where they had permission to settle. Now they were far north of it, with no rules to govern them.",
    "Before going ashore, 41 men signed an agreement called the Mayflower Compact. They promised to make fair laws for the good of the colony and to obey them. It was one of the first times colonists in America agreed to govern themselves.",
    "The first winter was terrible, and about half the settlers died. In the spring, Wampanoag people helped them, including Tisquantum, also called Squanto, who already spoke English. He showed them how to plant corn and where to fish."
   ],
   "f": "Tisquantum spoke English because he had been kidnapped years earlier and taken to Europe before finding his way home.",
   "src": [
    "National Archives",
    "Plimoth Patuxet Museums"
   ],
   "q": [
    {
     "q": "What did the Mayflower Compact promise?",
     "o": [
      "To return to England right away",
      "To make fair laws and obey them",
      "To never plant crops",
      "To make the king rule the colony directly"
     ],
     "a": 1,
     "w": "The signers agreed to make and follow laws for the good of the colony, an early step in self-government."
    },
    {
     "q": "Who helped the Pilgrims learn to plant corn?",
     "o": [
      "Tisquantum (Squanto)",
      "George Washington",
      "Pocahontas",
      "King James"
     ],
     "a": 0,
     "w": "Tisquantum, a Wampanoag man who spoke English, helped the Pilgrims."
    }
   ]
  },
  "6": {
   "t": "Cuba Opens the Door to Small Businesses",
   "k": "Real event",
   "s": "6.3.9",
   "top": "Economic Systems",
   "p": [
    "After a revolution in 1959, Cuba's new government took over almost all businesses on the island, from sugar mills to small shops. Cuba became a command economy. The government decided what got made, what it cost, and where most people worked.",
    "Over time, shortages of food and other goods made life hard for many Cubans. Little by little, the government allowed some people to work for themselves, such as running a home restaurant or fixing cars. In August 2021, Cuba went further and allowed small and medium-sized private businesses to open legally for the first time in decades.",
    "Today Cuba has a mixed system, but the government still controls the biggest parts of the economy. Most countries in the Western Hemisphere, including the United States, have market economies, where businesses and shoppers make most decisions about what to buy and sell."
   ],
   "f": "Classic American cars from the 1950s still roll through Havana's streets, because new cars were very hard for Cubans to buy for many years.",
   "src": [
    "Reuters (Aug. 2021)",
    "U.S. Library of Congress, Country Studies: Cuba"
   ],
   "q": [
    {
     "q": "In a command economy, who makes most decisions about what gets made?",
     "o": [
      "Shoppers",
      "Private business owners",
      "Other countries",
      "The government"
     ],
     "a": 3,
     "w": "In a command economy, the government controls production and prices."
    },
    {
     "q": "What did Cuba allow in August 2021?",
     "o": [
      "Free elections with many parties",
      "The U.S. dollar as its only money",
      "Small and medium-sized private businesses",
      "All farms to be owned by the government"
     ],
     "a": 2,
     "w": "In 2021, Cuba legalized small and medium-sized private businesses, a step toward a mixed economy."
    }
   ]
  },
  "7": {
   "t": "When the Sahara Was Green",
   "k": "Real discovery",
   "s": "7.2",
   "top": "Physical Geography of the Eastern Hemisphere",
   "p": [
    "The Sahara in northern Africa is the largest hot desert in the world. It is about as big as the United States. Today much of it is sand, rock, and very little rain.",
    "But the Sahara has not always been a desert. Thousands of years ago, it got much more rain. Scientists have found ancient lake beds, fish bones, and rock paintings of giraffes, cattle, and swimming people in places that are now bone-dry. This wet time is called the Green Sahara.",
    "Small changes in Earth's tilt and orbit shifted the monsoon rains that reached North Africa. When the rains moved away, the grasslands dried out and people moved toward rivers like the Nile. Physical geography can change people's lives in big ways."
   ],
   "f": "Rock art in the Sahara includes pictures of hippos, animals that need water to live.",
   "src": [
    "NOAA Climate.gov",
    "Smithsonian Magazine"
   ],
   "q": [
    {
     "q": "What evidence shows the Sahara was once wetter?",
     "o": [
      "New skyscrapers",
      "Ancient lake beds and rock paintings of water animals",
      "Snow on the sand dunes",
      "Polar bears"
     ],
     "a": 1,
     "w": "Old lake beds, fish bones, and rock art show the Sahara once had more water."
    },
    {
     "q": "Where did many people move when the Sahara dried out?",
     "o": [
      "Toward rivers like the Nile",
      "To the North Pole",
      "Into the middle of the desert",
      "Onto ships to America"
     ],
     "a": 0,
     "w": "As the land dried, people moved toward water sources like the Nile."
    }
   ]
  },
  "8": {
   "t": "Saratoga: The Turning Point",
   "k": "Real event",
   "s": "8.2",
   "top": "The Revolutionary War",
   "p": [
    "In 1777, British general John Burgoyne marched south from Canada into New York. His plan was to cut New England off from the other colonies.",
    "Things went wrong for Burgoyne. His supply lines stretched thin through the forests, and American soldiers kept arriving. In two battles near Saratoga, the Americans beat back his army. On October 17, 1777, Burgoyne surrendered about 6,000 soldiers.",
    "The victory showed the world that the Americans could win. France had been secretly helping the Patriots, and in early 1778 it signed a treaty and openly joined the war. French money, soldiers, and ships would help the Americans win."
   ],
   "f": "Benjamin Franklin, who was in Paris at the time, used the news of Saratoga to help convince France to sign the alliance.",
   "src": [
    "National Park Service, Saratoga National Historical Park",
    "U.S. Department of State, Office of the Historian"
   ],
   "q": [
    {
     "q": "Why is Saratoga called a turning point?",
     "o": [
      "It ended the war",
      "It was the first battle",
      "It was fought in Canada",
      "It convinced France to join the war"
     ],
     "a": 3,
     "w": "The American win led France to openly ally with the United States."
    },
    {
     "q": "What was Burgoyne's plan?",
     "o": [
      "To capture Paris",
      "To build a canal",
      "To cut New England off from the other colonies",
      "To sail to Florida"
     ],
     "a": 2,
     "w": "Burgoyne wanted to split the colonies by taking control of New York."
    }
   ]
  }
 },
 "22": {
  "5": {
   "t": "William Penn's Holy Experiment",
   "k": "Real person",
   "s": "5.2",
   "top": "The Thirteen Colonies",
   "p": [
    "In 1681, King Charles II gave William Penn a huge piece of land in America to pay off a debt the king owed Penn's father. The colony was named Pennsylvania, which means \"Penn's woods.\"",
    "Penn was a Quaker, a member of a religious group that was often treated badly in England. He wanted his colony to be a place where people of many faiths could live in peace. He called it his \"holy experiment.\" He planned the city of Philadelphia, a name that means \"city of brotherly love.\"",
    "Penn also tried to treat the Lenape people fairly. He met with their leaders and made agreements to buy land rather than simply taking it. Pennsylvania grew quickly as people from England, Germany, and other places came for religious freedom and good farmland."
   ],
   "f": "Philadelphia's streets were laid out in a neat grid, and Penn named many of them after trees, like Walnut, Chestnut, and Spruce.",
   "src": [
    "Pennsylvania Historical and Museum Commission",
    "National Park Service, Independence National Historical Park"
   ],
   "q": [
    {
     "q": "Why did William Penn start Pennsylvania?",
     "o": [
      "To find gold",
      "To be a place of religious freedom",
      "To build a fort for the army",
      "To grow only tobacco"
     ],
     "a": 1,
     "w": "Penn, a Quaker, wanted a colony where people of many faiths could live in peace."
    },
    {
     "q": "What does Philadelphia mean?",
     "o": [
      "City of brotherly love",
      "City of gold",
      "Land of the free",
      "Penn's woods"
     ],
     "a": 0,
     "w": "Philadelphia means \"city of brotherly love.\" Pennsylvania means \"Penn's woods.\""
    }
   ]
  },
  "6": {
   "t": "One Island, Two Countries",
   "k": "Real place",
   "s": "6.3.10",
   "top": "Development & Quality of Life",
   "p": [
    "The Caribbean island of Hispaniola is shared by two countries. Haiti covers the western third, and the Dominican Republic covers the eastern part. They have the same sunshine and the same hurricanes, but life in the two countries can look very different.",
    "Haiti is the poorest country in the Western Hemisphere, according to the World Bank. Many people there do not have steady electricity or clean running water, and many children cannot finish school. Earthquakes, hurricanes, and years of unstable government have made it harder for Haiti to build roads, schools, and businesses.",
    "The Dominican Republic has grown faster, partly because of tourism, mining, and factories. Visitors fill its beach resorts, and more people have jobs. Geographers compare countries like these using measures such as income, life expectancy, and how many years children spend in school."
   ],
   "f": "Haiti became independent in 1804 after enslaved people won a revolution against France, making it the first independent Black republic in the world.",
   "src": [
    "World Bank, Haiti Overview",
    "CIA World Factbook"
   ],
   "q": [
    {
     "q": "Which two countries share the island of Hispaniola?",
     "o": [
      "Cuba and Jamaica",
      "Mexico and Guatemala",
      "Puerto Rico and the Bahamas",
      "Haiti and the Dominican Republic"
     ],
     "a": 3,
     "w": "Haiti is on the western third of Hispaniola, and the Dominican Republic is on the east."
    },
    {
     "q": "Which of these is a way geographers measure quality of life?",
     "o": [
      "How many mountains a country has",
      "The color of a country's flag",
      "Life expectancy",
      "How close a country is to the equator"
     ],
     "a": 2,
     "w": "Life expectancy, income, and years of school are common measures of development."
    }
   ]
  },
  "7": {
   "t": "The Mountains That Are Still Growing",
   "k": "Real discovery",
   "s": "7.2",
   "top": "Physical Geography of the Eastern Hemisphere",
   "p": [
    "The Himalayas stretch across Asia through countries like India, Nepal, Bhutan, and China. They hold the highest mountains on Earth, including Mount Everest.",
    "These mountains formed because of plate tectonics. Millions of years ago, the plate carrying India moved north and crashed into Asia. The land between them crumpled and pushed upward, like a rug pushed against a wall.",
    "The collision has not stopped. India is still pushing north, so the Himalayas are still rising a tiny bit each year, a few millimeters, about the thickness of a coin. The same pressure also causes earthquakes in the region, like the one that shook Nepal in 2015."
   ],
   "f": "Rocks near the top of Mount Everest contain fossils of sea creatures, because that rock was once at the bottom of an ocean.",
   "src": [
    "U.S. Geological Survey",
    "NASA Earth Observatory"
   ],
   "q": [
    {
     "q": "How did the Himalayas form?",
     "o": [
      "A volcano erupted once",
      "The plate carrying India crashed into Asia",
      "Glaciers piled up rocks",
      "People built them"
     ],
     "a": 1,
     "w": "The Indian plate pushed into Asia, crumpling the land upward."
    },
    {
     "q": "Why are there sea fossils near the top of Everest?",
     "o": [
      "The rock was once at the bottom of an ocean",
      "Birds dropped them",
      "Climbers left them",
      "Rain carried them up"
     ],
     "a": 0,
     "w": "Plate movement lifted old seafloor rock high into the mountains."
    }
   ]
  },
  "8": {
   "t": "The Spy at Yorktown",
   "k": "Real person",
   "s": "8.2",
   "top": "The Revolutionary War",
   "p": [
    "James Armistead was an enslaved man in Virginia. In 1781, with his enslaver's permission, he joined the American side and worked for the Marquis de Lafayette, a young French general helping the Patriots.",
    "Armistead went into the British camp pretending to be a runaway who wanted to help them. The British trusted him so much that they asked him to spy on the Americans. Instead, he brought secret information about British plans back to Lafayette. His reports helped the Americans and French trap the British at Yorktown.",
    "After the war, Armistead was still enslaved, because the law freed only enslaved people who had served as soldiers. Lafayette wrote a letter praising his work, and in 1787 Virginia's legislature granted him his freedom. He took the name James Armistead Lafayette."
   ],
   "f": "When Lafayette visited the United States in 1824, he recognized James Armistead Lafayette in a crowd and greeted him like an old friend.",
   "src": [
    "Museum of the American Revolution",
    "Mount Vernon (George Washington's Mount Vernon)"
   ],
   "q": [
    {
     "q": "What kind of spy was James Armistead?",
     "o": [
      "A spy for the British only",
      "A spy for France against America",
      "He was never a spy",
      "A double agent who fooled the British"
     ],
     "a": 3,
     "w": "He pretended to spy for the British while really bringing information to the Americans."
    },
    {
     "q": "How did James Armistead gain his freedom?",
     "o": [
      "He was freed at the start of the war",
      "He escaped to Canada",
      "Virginia's legislature freed him in 1787",
      "The king freed him"
     ],
     "a": 2,
     "w": "With Lafayette's support, Virginia granted his freedom in 1787."
    }
   ]
  }
 },
 "23": {
  "5": {
   "t": "Georgia: The Last of the Thirteen",
   "k": "Real event",
   "s": "5.2",
   "top": "The Thirteen Colonies",
   "p": [
    "Georgia was the last of the thirteen English colonies. In 1733, James Oglethorpe and the first settlers arrived and founded the town of Savannah on a bluff above the Savannah River.",
    "Oglethorpe had worked to help people in England who were thrown in prison because they owed money. Georgia was meant to give poor people a fresh start. It was also a buffer, a protective zone between the Carolinas and Spanish Florida to the south.",
    "Oglethorpe made friends with Tomochichi, a Yamacraw leader, who helped the settlers. Oglethorpe laid out Savannah with streets and open public squares. Many of those squares are still there today."
   ],
   "f": "Georgia was named after King George II of Great Britain.",
   "src": [
    "New Georgia Encyclopedia",
    "City of Savannah"
   ],
   "q": [
    {
     "q": "What was one reason Georgia was founded?",
     "o": [
      "To find a path to China",
      "To protect the Carolinas from Spanish Florida",
      "To grow wheat for Canada",
      "To build a capital for all colonies"
     ],
     "a": 1,
     "w": "Georgia served as a buffer between the Carolinas and Spanish Florida."
    },
    {
     "q": "Who helped Oglethorpe's settlers in Georgia?",
     "o": [
      "Tomochichi, a Yamacraw leader",
      "Pocahontas",
      "King Charles II",
      "Paul Revere"
     ],
     "a": 0,
     "w": "Tomochichi became a friend and helper to the settlers."
    }
   ]
  },
  "6": {
   "t": "The Country That Got Rid of Its Army",
   "k": "Real event",
   "s": "6.3.5",
   "top": "Government & Economics Assessment",
   "p": [
    "In 1948, Costa Rica, a small country in Central America, had a short civil war. When it ended, the new leader, José Figueres Ferrer, did something surprising. On December 1, 1948, he announced that Costa Rica would no longer have an army. The next year, the country's new constitution made it official.",
    "Costa Rica still has police to keep order, but no military. Leaders decided to spend the money on schools and health care instead. Today Costa Rica is known as one of the most stable democracies in Latin America, with high literacy and long life expectancy.",
    "This story connects government and economics. A government's choices about how to spend money, like soldiers or teachers, affect people's quality of life for years to come."
   ],
   "f": "Costa Rica celebrates December 1 as the Day of the Abolition of the Army.",
   "src": [
    "Government of Costa Rica, Ministry of Foreign Affairs",
    "Britannica, Costa Rica"
   ],
   "q": [
    {
     "q": "What did Costa Rica decide to stop having in 1948?",
     "o": [
      "Schools",
      "A president",
      "Elections",
      "An army"
     ],
     "a": 3,
     "w": "Costa Rica abolished its army in 1948 and made it official in its 1949 constitution."
    },
    {
     "q": "What did Costa Rica choose to spend more on instead?",
     "o": [
      "Warships",
      "A bigger palace for the president",
      "Education and health care",
      "Nothing at all"
     ],
     "a": 2,
     "w": "Money that would have gone to an army helped pay for schools and health care."
    }
   ]
  },
  "7": {
   "t": "The River That Flows North",
   "k": "Real place",
   "s": "7.2",
   "top": "Physical Geography of the Eastern Hemisphere",
   "p": [
    "The Nile is one of the longest rivers in the world, about 4,100 miles long. Unlike many rivers on maps, it flows north. It starts in East Africa and empties into the Mediterranean Sea in Egypt.",
    "For thousands of years, the Nile flooded every summer. The floods spread rich mud over the fields, which made Egypt's farms some of the best in the ancient world. That is why the ancient Egyptians built their cities along the river in the middle of a desert.",
    "In 1970, Egypt finished the Aswan High Dam. It stopped the yearly floods and created Lake Nasser, which stores water and makes electricity. But without the floods, farmers now use fertilizer, and less mud reaches the Nile Delta."
   ],
   "f": "The Nile has two main branches: the White Nile and the Blue Nile, which meet in Khartoum, Sudan.",
   "src": [
    "Britannica, Nile River",
    "National Geographic"
   ],
   "q": [
    {
     "q": "Which direction does the Nile flow?",
     "o": [
      "South",
      "North",
      "West",
      "In a circle"
     ],
     "a": 1,
     "w": "The Nile flows north from East Africa to the Mediterranean Sea."
    },
    {
     "q": "What did the Aswan High Dam stop?",
     "o": [
      "The yearly floods",
      "All boats on the river",
      "The river from flowing at all",
      "People from fishing"
     ],
     "a": 0,
     "w": "The dam stopped the Nile's yearly floods and created Lake Nasser."
    }
   ]
  },
  "8": {
   "t": "The Farmers' Rebellion That Changed the Government",
   "k": "Real event",
   "s": "8.3",
   "top": "The Constitution",
   "p": [
    "After the Revolution, the United States was governed by the Articles of Confederation. The national government had no power to tax and no real army. States had their own money and their own debts.",
    "In 1786, farmers in western Massachusetts were losing their farms because they could not pay their debts and taxes. Led by Daniel Shays, a former Revolutionary War captain, they closed courts to stop farm takeovers. In early 1787, they marched on a weapons storehouse in Springfield before the state's militia stopped them.",
    "Congress could do almost nothing to help. Shays' Rebellion scared many leaders, and it showed how weak the national government was. Just a few months later, delegates met in Philadelphia and wrote a new Constitution with a stronger national government."
   ],
   "f": "Massachusetts had to raise money from private citizens to pay the militia that stopped the rebellion.",
   "src": [
    "National Archives",
    "Springfield Armory National Historic Site (NPS)"
   ],
   "q": [
    {
     "q": "What did Shays' Rebellion show?",
     "o": [
      "The king still ruled America",
      "Farmers were rich",
      "The army was too strong",
      "The national government under the Articles was too weak"
     ],
     "a": 3,
     "w": "Congress couldn't respond, which showed the Articles' weakness."
    },
    {
     "q": "Why were the farmers upset?",
     "o": [
      "They wanted more holidays",
      "They didn't like the weather",
      "They were losing their farms over debts and taxes",
      "They wanted a king"
     ],
     "a": 2,
     "w": "Debts and taxes were costing farmers their land."
    }
   ]
  }
 },
 "24": {
  "5": {
   "t": "Ben Franklin's Library for Everyone",
   "k": "Real person",
   "s": "5.2",
   "top": "The Thirteen Colonies",
   "p": [
    "In the 1700s, books were expensive, and most colonists could not afford many of them. Benjamin Franklin, a young printer in Philadelphia, loved to read. He and his friends had an idea: what if they pooled their money to buy books and share them?",
    "In 1731, Franklin and his friends started the Library Company of Philadelphia. Members paid to join, and the money bought books from England that all the members could borrow. Soon other colonies started libraries of their own.",
    "Franklin also helped start a fire company, a hospital, and a school that became the University of Pennsylvania. His projects show how colonists in the Middle Colonies worked together to improve their towns."
   ],
   "f": "The Library Company of Philadelphia still exists today, almost 300 years later.",
   "src": [
    "Library Company of Philadelphia",
    "The Franklin Institute"
   ],
   "q": [
    {
     "q": "How did the Library Company get its books?",
     "o": [
      "The king gave them away",
      "Members pooled their money to buy them",
      "They were found in a shipwreck",
      "Students wrote them"
     ],
     "a": 1,
     "w": "Members paid to join, and the money bought books everyone could borrow."
    },
    {
     "q": "Which of these did Ben Franklin also help start?",
     "o": [
      "A fire company",
      "A pizza restaurant",
      "A railroad",
      "A movie theater"
     ],
     "a": 0,
     "w": "Franklin helped start a fire company, a hospital, and a school."
    }
   ]
  },
  "6": {
   "t": "The Pampas: Argentina's Sea of Grass",
   "k": "Real place",
   "s": "6.4.1",
   "top": "Agriculture & Industry",
   "p": [
    "In the middle of Argentina lies the Pampas, a huge, flat grassland with deep, rich soil. For hundreds of years, cowboys called gauchos rode across it on horseback, herding cattle. Beef from the Pampas made Argentina famous for its grilled meat, called asado.",
    "Today much of the Pampas is planted with crops like soybeans, wheat, and corn. Argentina is one of the world's biggest exporters of soybean meal, which is used to feed farm animals in other countries. Factories near the city of Rosario crush the beans, and ships carry the products down the Paraná River to the ocean.",
    "The Pampas shows how geography shapes the way people make a living. Flat land, good soil, and enough rain make it a perfect place to farm, and rivers make it easy to ship crops around the world."
   ],
   "f": "The Pampas is so flat that early travelers compared crossing it to sailing on an ocean of grass.",
   "src": [
    "USDA Foreign Agricultural Service, Argentina",
    "Britannica, Pampas"
   ],
   "q": [
    {
     "q": "Why is the Pampas good for farming?",
     "o": [
      "It is covered in ice",
      "It is high in the mountains",
      "It never rains there",
      "It has flat land and rich soil"
     ],
     "a": 3,
     "w": "Flat land, rich soil, and enough rain make the Pampas great for crops and cattle."
    },
    {
     "q": "What were the cowboys of the Pampas called?",
     "o": [
      "Vaqueros of Alaska",
      "Sherpas",
      "Gauchos",
      "Samurai"
     ],
     "a": 2,
     "w": "Gauchos were the horse-riding cattle herders of the Argentine Pampas."
    }
   ]
  },
  "7": {
   "t": "The Sea That Dried Up",
   "k": "Real place",
   "s": "7.3",
   "top": "People & the Environment",
   "p": [
    "The Aral Sea, between Kazakhstan and Uzbekistan in Central Asia, was once one of the four largest lakes in the world. Fishing towns lined its shores, and boats brought in tons of fish.",
    "In the 1960s, the Soviet Union decided to grow cotton in the dry land nearby. Workers dug canals to take water from the two rivers that fed the sea. The cotton grew, but the Aral Sea began to shrink. Over the next decades, it lost most of its water and split into smaller lakes.",
    "Old fishing boats now sit rusting in the sand, miles from any water. Dust from the dry seabed blows across the region. Kazakhstan built a dam in 2005 to save the northern part, and that part has started to recover. The Aral Sea shows how changing the environment can have results people did not plan."
   ],
   "f": "Photos taken from space show the Aral Sea shrinking year after year, so it is used in classrooms to teach about environmental change.",
   "src": [
    "NASA Earth Observatory, The Shrinking Aral Sea",
    "World Bank"
   ],
   "q": [
    {
     "q": "Why did the Aral Sea shrink?",
     "o": [
      "It was too cold",
      "Water was taken from its rivers to grow cotton",
      "Too many fish lived in it",
      "A volcano drank it"
     ],
     "a": 1,
     "w": "Canals took river water to irrigate cotton, so less water reached the sea."
    },
    {
     "q": "What did Kazakhstan do in 2005?",
     "o": [
      "Built a dam to save the northern part",
      "Filled it with sand",
      "Moved it to another country",
      "Planted more cotton"
     ],
     "a": 0,
     "w": "A dam built in 2005 helped the northern part of the sea recover."
    }
   ]
  },
  "8": {
   "t": "85 Essays Signed \"Publius\"",
   "k": "Real event",
   "s": "8.4",
   "top": "The Constitution",
   "p": [
    "After the Constitution was written in 1787, nine states had to approve it. Many people opposed it, fearing a strong national government would take away their rights. They were called Anti-Federalists.",
    "To win support, Alexander Hamilton, James Madison, and John Jay wrote a series of 85 essays for New York newspapers. They all signed the same made-up name, Publius. The essays explained how the Constitution would work and why it would protect liberty. Today they are called the Federalist Papers.",
    "In 1788, the ninth state approved the Constitution, and it went into effect. The Anti-Federalists also had an effect: their worries led to the Bill of Rights. Judges and lawyers still read the Federalist Papers to understand what the Constitution's writers meant."
   ],
   "f": "Hamilton wrote about 51 of the 85 essays, more than Madison and Jay put together.",
   "src": [
    "Library of Congress, The Federalist Papers",
    "National Archives"
   ],
   "q": [
    {
     "q": "Why were the Federalist Papers written?",
     "o": [
      "To declare independence",
      "To start a newspaper",
      "To end the Bill of Rights",
      "To convince people to approve the Constitution"
     ],
     "a": 3,
     "w": "Hamilton, Madison, and Jay wrote them to win support for the Constitution."
    },
    {
     "q": "What did the Anti-Federalists' worries lead to?",
     "o": [
      "The Stamp Act",
      "The Articles of Confederation",
      "The Bill of Rights",
      "A king"
     ],
     "a": 2,
     "w": "Their fears about losing rights led to the Bill of Rights being added."
    }
   ]
  }
 },
 "25": {
  "5": {
   "t": "342 Chests of Tea in the Harbor",
   "k": "Real event",
   "s": "5.3",
   "top": "Road to Independence",
   "p": [
    "In 1773, Britain passed the Tea Act. Many colonists were angry, because it kept a tax on tea that they had no say in. They believed only their own elected leaders should tax them.",
    "On the night of December 16, 1773, a group of colonists, some dressed as Mohawk Indians, boarded three ships in Boston Harbor. They broke open 342 chests of tea and dumped it all into the water. The event became known as the Boston Tea Party.",
    "Britain answered with harsh laws that closed Boston Harbor until the tea was paid for. Instead of scaring the colonists, the punishment brought the colonies closer together and moved them one step closer to revolution."
   ],
   "f": "The tea dumped that night would be worth more than a million dollars in today's money.",
   "src": [
    "Boston Tea Party Ships & Museum",
    "Massachusetts Historical Society"
   ],
   "q": [
    {
     "q": "Why were colonists angry about the tax on tea?",
     "o": [
      "They didn't like tea",
      "They had no say in the tax",
      "Tea was free",
      "The tea was cold"
     ],
     "a": 1,
     "w": "Colonists believed in no taxation without representation."
    },
    {
     "q": "How did Britain respond to the Boston Tea Party?",
     "o": [
      "It closed Boston Harbor",
      "It said thank you",
      "It removed all taxes forever",
      "It gave the colonies independence"
     ],
     "a": 0,
     "w": "Britain closed Boston Harbor until the tea was paid for."
    }
   ]
  },
  "6": {
   "t": "The Canal That Lifts Ships Over a Country",
   "k": "Real place",
   "s": "6.4.2",
   "top": "Humans Modify the Environment",
   "p": [
    "Before 1914, a ship going from New York to California had to sail all the way around the tip of South America. Then the Panama Canal opened on August 15, 1914. It cut thousands of miles off the trip by letting ships cross the narrow country of Panama.",
    "Builders could not simply dig a ditch, because Panama has hills and rain forest in the middle. Instead, they dammed a river to make Gatun Lake, one of the largest human-made lakes of its time. Giant water-filled boxes called locks raise ships about 85 feet up to the lake, and other locks lower them back down to the sea on the other side.",
    "The canal changed the environment in big ways. Forests were flooded, mountains were cut through, and people fought diseases like yellow fever and malaria spread by mosquitoes. Today thousands of ships a year still squeeze through the canal."
   ],
   "f": "Every ship that goes through the canal uses millions of gallons of fresh water from the lake, so dry years can mean fewer ships can pass.",
   "src": [
    "Panama Canal Authority",
    "U.S. Department of State, Office of the Historian"
   ],
   "q": [
    {
     "q": "What do the canal's locks do?",
     "o": [
      "Lock ships in place so they can't leave",
      "Make fresh water salty",
      "Keep fish out of the canal",
      "Raise and lower ships between the sea and the lake"
     ],
     "a": 3,
     "w": "Locks fill and drain with water to lift ships up to Gatun Lake and lower them back down."
    },
    {
     "q": "How did the Panama Canal change the environment?",
     "o": [
      "It made Panama a desert",
      "It moved Panama to Africa",
      "It created a huge lake by flooding land",
      "It had no effect at all"
     ],
     "a": 2,
     "w": "Damming a river created Gatun Lake, flooding forests and valleys."
    }
   ]
  },
  "7": {
   "t": "The Country That Took Land from the Sea",
   "k": "Real place",
   "s": "7.3",
   "top": "People & the Environment",
   "p": [
    "About a quarter of the Netherlands lies below sea level. For hundreds of years, the Dutch have built walls of earth called dikes to hold back the sea. They pumped water out of low areas, using windmills at first, to make new dry land called polders.",
    "In 1953, a terrible storm pushed seawater over the dikes in the southwest, and about 1,800 people died. The country decided to build the Delta Works, a huge system of dams, barriers, and gates. One giant barrier can close during storms and stay open on calm days so tides and sea life can pass.",
    "The Netherlands shows how people change their environment to live in risky places. Today Dutch engineers help other countries plan for rising seas and floods."
   ],
   "f": "The name Netherlands means \"low lands.\"",
   "src": [
    "Government of the Netherlands, Rijkswaterstaat",
    "Britannica, Delta Works"
   ],
   "q": [
    {
     "q": "What is a polder?",
     "o": [
      "A type of Dutch cheese",
      "Land made dry by pumping out water",
      "A mountain",
      "A sailboat"
     ],
     "a": 1,
     "w": "Polders are low areas drained and protected by dikes."
    },
    {
     "q": "What caused the Dutch to build the Delta Works?",
     "o": [
      "A deadly storm flood in 1953",
      "A desert drought",
      "An earthquake",
      "A volcano"
     ],
     "a": 0,
     "w": "The 1953 flood led the country to build a huge system of storm barriers."
    }
   ]
  },
  "8": {
   "t": "The President Who Gave Up Power",
   "k": "Real event",
   "s": "8.5",
   "top": "Washington to Jefferson",
   "p": [
    "George Washington could probably have stayed president for as long as he wanted. Instead, after two terms, he decided to step down. In September 1796, his Farewell Address was printed in newspapers across the country.",
    "In it, Washington warned Americans about dangers he saw ahead. He worried that political parties would divide the country. He also advised the nation to avoid permanent alliances with foreign countries.",
    "By stepping down after eight years, Washington set an example that presidents followed for almost 150 years. After Franklin D. Roosevelt was elected four times, the 22nd Amendment, ratified in 1951, made the two-term limit official."
   ],
   "f": "When King George III heard Washington might give up power, he reportedly said that if he did, he would be \"the greatest man in the world.\"",
   "src": [
    "Mount Vernon (George Washington's Mount Vernon)",
    "National Archives"
   ],
   "q": [
    {
     "q": "What tradition did Washington start?",
     "o": [
      "Presidents serving for life",
      "Presidents living in Philadelphia",
      "Presidents being chosen by the king",
      "Presidents serving only two terms"
     ],
     "a": 3,
     "w": "Washington stepped down after two terms, a tradition later made law."
    },
    {
     "q": "What did Washington warn about in his Farewell Address?",
     "o": [
      "Too many schools",
      "The weather",
      "Political parties dividing the country",
      "Trains"
     ],
     "a": 2,
     "w": "He warned that political parties could divide Americans."
    }
   ]
  }
 },
 "26": {
  "5": {
   "t": "Paul Revere Wasn't Riding Alone",
   "k": "Real event",
   "s": "5.3",
   "top": "Road to Independence",
   "p": [
    "On the night of April 18, 1775, British soldiers began marching out of Boston. Patriots learned they were heading toward Lexington and Concord to arrest leaders and seize weapons.",
    "Paul Revere rode off to warn people, but he wasn't alone. Another rider, William Dawes, took a different road. Later, a young doctor named Samuel Prescott joined them. A British patrol stopped Revere before he reached Concord, but Prescott escaped and carried the warning there.",
    "Thanks to the riders, local militia were ready when the British arrived. The next morning, April 19, 1775, the first shots of the American Revolution were fired at Lexington and Concord."
   ],
   "f": "Lanterns hung in the steeple of Boston's Old North Church signaled how the British were coming: one if by land, two if by sea. Two lanterns were hung.",
   "src": [
    "Paul Revere House",
    "National Park Service, Minute Man National Historical Park"
   ],
   "q": [
    {
     "q": "Who carried the warning all the way to Concord?",
     "o": [
      "King George III",
      "Samuel Prescott",
      "Paul Revere",
      "Benjamin Franklin"
     ],
     "a": 1,
     "w": "Revere was stopped, but Prescott escaped and warned Concord."
    },
    {
     "q": "What happened on April 19, 1775?",
     "o": [
      "The first battles of the Revolution",
      "The Constitution was signed",
      "The Boston Tea Party",
      "Jamestown was founded"
     ],
     "a": 0,
     "w": "The battles of Lexington and Concord began the Revolutionary War."
    }
   ]
  },
  "6": {
   "t": "The Storm That Turned Off Puerto Rico's Lights",
   "k": "Real event",
   "s": "6.4.3",
   "top": "Climate & Natural Disasters",
   "p": [
    "On September 20, 2017, Hurricane Maria slammed into Puerto Rico as a powerful Category 4 storm. Winds above 150 miles per hour tore off roofs and snapped power poles. Within hours, the entire island lost electricity.",
    "Puerto Rico is a U.S. territory in the warm Caribbean Sea, right in the path where many hurricanes form. Warm ocean water gives hurricanes their energy. After Maria, some neighborhoods waited months for the power to come back, making it one of the longest blackouts in U.S. history.",
    "The storm showed how climate and location can put people at risk, and how important it is to prepare. Since then, Puerto Rico has worked on stronger power lines, solar panels, and emergency plans for the next big storm."
   ],
   "f": "Hurricane season in the Atlantic runs from June 1 to November 30, with the most storms usually in August and September.",
   "src": [
    "National Hurricane Center, Hurricane Maria report",
    "NOAA"
   ],
   "q": [
    {
     "q": "What gives hurricanes their energy?",
     "o": [
      "Cold mountain air",
      "Desert sand",
      "Snow",
      "Warm ocean water"
     ],
     "a": 3,
     "w": "Hurricanes form and grow strong over warm ocean water."
    },
    {
     "q": "What happened to Puerto Rico's electricity after Hurricane Maria?",
     "o": [
      "Nothing changed",
      "Only one town lost power",
      "The whole island lost power",
      "The island got more power than before"
     ],
     "a": 2,
     "w": "Maria knocked out power across the entire island, and some places waited months for it to return."
    }
   ]
  },
  "7": {
   "t": "Japan's Graying Population",
   "k": "Real event",
   "s": "7.4",
   "top": "Population & Migration",
   "p": [
    "Japan has one of the oldest populations in the world. Nearly 3 out of every 10 people in Japan are 65 or older. Japan also has a record number of people who are 100 years old or more.",
    "At the same time, fewer babies are being born. When a country has more deaths than births each year, its population shrinks. Japan's population has been getting smaller for more than a decade.",
    "An older, shrinking population creates new challenges. There are fewer young workers to fill jobs and pay taxes, and more people need care. Japan uses robots in some nursing homes and factories, and some rural schools have closed because there are not enough children."
   ],
   "f": "Japan's people have some of the longest life expectancies on Earth, partly because of healthy diets and good health care.",
   "src": [
    "Japan Ministry of Internal Affairs and Communications, Statistics Bureau",
    "Nippon.com"
   ],
   "q": [
    {
     "q": "What happens to a population when deaths outnumber births?",
     "o": [
      "It grows fast",
      "It shrinks",
      "It stays exactly the same",
      "It moves to another country"
     ],
     "a": 1,
     "w": "More deaths than births means fewer people each year."
    },
    {
     "q": "What is one challenge of an older population?",
     "o": [
      "Fewer young workers to fill jobs",
      "Too many new schools",
      "Too many babies",
      "No one needs health care"
     ],
     "a": 0,
     "w": "With fewer young people, there are fewer workers and more people needing care."
    }
   ]
  },
  "8": {
   "t": "The Land Deal That Included Oklahoma",
   "k": "Oklahoma connection",
   "s": "8.6",
   "top": "Washington to Jefferson",
   "p": [
    "In 1803, President Thomas Jefferson sent diplomats to France to buy the port city of New Orleans. To their surprise, the French leader Napoleon offered to sell the entire Louisiana Territory, more than 800,000 square miles.",
    "The United States paid $15 million, less than 3 cents an acre. The purchase doubled the size of the country. It stretched from the Mississippi River to the Rocky Mountains and included land that became all or part of 15 states.",
    "Most of present-day Oklahoma was part of the Louisiana Purchase. Its exact southern edge was settled later, in an 1819 treaty with Spain. Soon the U.S. government would use this land as Indian Territory, where it forced eastern tribes to move."
   ],
   "f": "Jefferson wasn't sure the Constitution allowed the government to buy land, but he decided the deal was too good to pass up.",
   "src": [
    "Oklahoma Historical Society, Encyclopedia of Oklahoma History and Culture",
    "National Archives"
   ],
   "q": [
    {
     "q": "How did the Louisiana Purchase change the United States?",
     "o": [
      "It made the country smaller",
      "It gave land to France",
      "It created Canada",
      "It doubled the country's size"
     ],
     "a": 3,
     "w": "The purchase doubled the size of the United States."
    },
    {
     "q": "What was the U.S. first trying to buy?",
     "o": [
      "All of Canada",
      "The Rocky Mountains",
      "The port city of New Orleans",
      "Oklahoma City"
     ],
     "a": 2,
     "w": "Jefferson's diplomats first went to buy New Orleans, then Napoleon offered all of Louisiana."
    }
   ]
  }
 },
 "27": {
  "5": {
   "t": "July 4 or August 2?",
   "k": "Real event",
   "s": "5.3",
   "top": "Road to Independence",
   "p": [
    "In June 1776, the Continental Congress asked Thomas Jefferson to write a statement explaining why the colonies should be free. Jefferson worked on it for about two weeks, and John Adams and Benjamin Franklin suggested changes.",
    "On July 2, 1776, Congress voted for independence. On July 4, it approved the final words of the Declaration of Independence. That is the date we celebrate.",
    "But most members did not sign the famous handwritten copy until August 2, 1776. Signing was dangerous, because Britain could treat the signers as traitors. John Hancock, the president of Congress, signed first, with his famous large signature."
   ],
   "f": "John Adams thought July 2 would be the day Americans celebrated forever with \"bonfires and illuminations.\"",
   "src": [
    "National Archives, Declaration of Independence",
    "Library of Congress"
   ],
   "q": [
    {
     "q": "Who wrote the first draft of the Declaration of Independence?",
     "o": [
      "George Washington",
      "Thomas Jefferson",
      "Paul Revere",
      "King George III"
     ],
     "a": 1,
     "w": "Congress chose Thomas Jefferson to write the draft."
    },
    {
     "q": "Why was signing the Declaration dangerous?",
     "o": [
      "Britain could treat the signers as traitors",
      "The ink was poisonous",
      "It was signed in a storm",
      "Only kings could sign papers"
     ],
     "a": 0,
     "w": "Declaring independence was treason in Britain's eyes."
    }
   ]
  },
  "6": {
   "t": "Black Sunday and the Dust Bowl",
   "k": "Oklahoma connection",
   "s": "6.4.4",
   "top": "Environmental Challenges",
   "p": [
    "In the 1920s, farmers plowed up millions of acres of grassland on the southern Great Plains, including the Oklahoma Panhandle, to plant wheat. The native grasses had held the soil in place for thousands of years. Once they were gone, the soil was bare.",
    "Then came the 1930s, with years of drought. Strong winds picked up the dry, loose dirt and blew it away in giant clouds. On April 14, 1935, a huge dust storm rolled across Oklahoma and nearby states. The sky turned so dark in the middle of the day that people called it Black Sunday.",
    "The Dust Bowl was an environmental disaster caused partly by people and partly by nature. The government began teaching farmers new methods, like plowing along the curves of the land and planting rows of trees as windbreaks, called shelterbelts. Many of those trees still stand in western Oklahoma today."
   ],
   "f": "A reporter who saw a 1935 storm wrote about the \"dust bowl,\" and the name stuck for the whole region.",
   "src": [
    "Oklahoma Historical Society, Encyclopedia of Oklahoma History and Culture",
    "National Weather Service"
   ],
   "q": [
    {
     "q": "What helped cause the Dust Bowl?",
     "o": [
      "Too much rain",
      "An earthquake",
      "Too many trees",
      "Plowing up the grasses that held the soil, then drought"
     ],
     "a": 3,
     "w": "Without grass roots to hold it, dry soil blew away during the drought."
    },
    {
     "q": "What are shelterbelts?",
     "o": [
      "Underground storm shelters",
      "Belts that farmers wore",
      "Rows of trees planted to block the wind",
      "Fences to keep cattle in"
     ],
     "a": 2,
     "w": "Shelterbelts are rows of trees that slow the wind and protect soil."
    }
   ]
  },
  "7": {
   "t": "India Becomes the World's Most Populous Country",
   "k": "Real event",
   "s": "7.4",
   "top": "Population & Migration",
   "p": [
    "For hundreds of years, China had more people than any other country. In 2023, the United Nations estimated that India had passed China. Both countries have more than 1.4 billion people, but India's population is still growing while China's has started to shrink.",
    "India's population is also young. A large share of its people are under 30. That means many new workers and many new families in the years ahead.",
    "A huge, young population brings opportunities and challenges. India needs schools, jobs, housing, and clean water for millions of people. Many people also move from villages to fast-growing cities like Mumbai and Delhi, looking for work."
   ],
   "f": "More than one out of every six people on Earth lives in India.",
   "src": [
    "United Nations Population Fund (April 2023)",
    "Pew Research Center"
   ],
   "q": [
    {
     "q": "Which country passed China as the most populous in 2023, according to the UN?",
     "o": [
      "United States",
      "India",
      "Indonesia",
      "Russia"
     ],
     "a": 1,
     "w": "The UN estimated India passed China in 2023."
    },
    {
     "q": "Why do many people in India move to cities?",
     "o": [
      "To look for work",
      "To find snow",
      "Because villages are underwater",
      "To avoid school"
     ],
     "a": 0,
     "w": "Many people move from villages to cities for jobs, a kind of migration."
    }
   ]
  },
  "8": {
   "t": "The Ditch That Built New York",
   "k": "Real event",
   "s": "8.7",
   "top": "Good Feelings & the Age of Jackson",
   "p": [
    "In the early 1800s, moving goods from the Great Lakes to the East Coast was slow and expensive. Wagons bumped over rough roads through the mountains.",
    "New York decided to dig a canal. Workers, including many Irish immigrants, dug by hand and with simple tools for eight years. In 1825, the Erie Canal opened. It stretched 363 miles from Buffalo on Lake Erie to the Hudson River, which flows to New York City.",
    "Shipping costs dropped dramatically, and farm goods from the Midwest flowed east while settlers and goods flowed west. New York City grew into the country's biggest port and city. The canal is an example of how new transportation connected the growing nation."
   ],
   "f": "People nicknamed the canal \"Clinton's Ditch\" after Governor DeWitt Clinton, who pushed for it. Some meant it as a joke, until it became a huge success.",
   "src": [
    "New York State Canal Corporation",
    "Smithsonian National Museum of American History"
   ],
   "q": [
    {
     "q": "What did the Erie Canal connect?",
     "o": [
      "The Atlantic and Pacific Oceans",
      "Texas and Mexico",
      "The Mississippi and the Rio Grande",
      "Lake Erie and the Hudson River"
     ],
     "a": 3,
     "w": "The canal ran from Buffalo on Lake Erie to the Hudson River."
    },
    {
     "q": "What was one effect of the Erie Canal?",
     "o": [
      "Farming stopped in the Midwest",
      "Travel became slower",
      "Shipping costs dropped and New York City grew",
      "People moved away from New York"
     ],
     "a": 2,
     "w": "Cheaper shipping helped trade and made New York a huge port."
    }
   ]
  }
 },
 "28": {
  "5": {
   "t": "A Surprise Attack on a Winter Night",
   "k": "Real event",
   "s": "5.4",
   "top": "The Revolutionary War",
   "p": [
    "By December 1776, the Continental Army was losing. Soldiers were cold, hungry, and many planned to go home when their time was up at the end of the year. George Washington needed a win.",
    "On the night of December 25, he led his soldiers across the icy Delaware River in boats during a freezing storm. The crossing took hours. Early on December 26, they marched to Trenton, New Jersey, and surprised the Hessian soldiers fighting for Britain.",
    "The battle was short, and Washington's army captured about 900 prisoners. The victory gave the Patriots new hope and convinced many soldiers to stay in the army. A few days later, Washington won again at Princeton."
   ],
   "f": "Henry Knox, Washington's artillery officer, had a booming voice that helped organize the crossing in the dark storm.",
   "src": [
    "Mount Vernon (George Washington's Mount Vernon)",
    "Washington Crossing Historic Park"
   ],
   "q": [
    {
     "q": "Why was the victory at Trenton important?",
     "o": [
      "It ended the war",
      "It gave the Patriots new hope",
      "It was the first battle ever",
      "It made Washington king"
     ],
     "a": 1,
     "w": "After many losses, the win at Trenton raised spirits and kept soldiers in the army."
    },
    {
     "q": "How did Washington surprise the Hessians?",
     "o": [
      "He crossed the icy river at night",
      "He sent them a letter",
      "He waited until summer",
      "He used airplanes"
     ],
     "a": 0,
     "w": "Crossing the Delaware at night in a storm let him attack by surprise."
    }
   ]
  },
  "6": {
   "t": "The Galápagos: Protecting Islands Like No Other",
   "k": "Real place",
   "s": "6.4.5",
   "top": "Ecotourism & Conservation",
   "p": [
    "About 600 miles off the coast of Ecuador sit the Galápagos Islands. Giant tortoises, swimming iguanas, and birds with bright blue feet live there. Many of these animals live nowhere else on Earth. Charles Darwin visited in 1835, and what he saw helped shape his ideas about how living things change over time.",
    "In 1959, Ecuador made about 97 percent of the islands' land a national park. Visitors can only go to certain places, and they must stay on marked trails with trained guides. Each visitor also pays a park fee that helps pay for protecting the islands.",
    "This kind of travel is called ecotourism. It lets people see nature up close while trying to protect it. The challenge is balance: tourism brings money and jobs to Ecuador, but too many visitors could harm the very animals they come to see."
   ],
   "f": "Galápagos giant tortoises can live well over 100 years.",
   "src": [
    "Galápagos Conservancy",
    "UNESCO World Heritage Centre"
   ],
   "q": [
    {
     "q": "What is ecotourism?",
     "o": [
      "Travel only by airplane",
      "Building big hotels on beaches",
      "Hunting rare animals",
      "Travel to see nature while trying to protect it"
     ],
     "a": 3,
     "w": "Ecotourism means visiting natural places in ways that help protect them."
    },
    {
     "q": "Which country do the Galápagos Islands belong to?",
     "o": [
      "Brazil",
      "Mexico",
      "Ecuador",
      "Chile"
     ],
     "a": 2,
     "w": "The Galápagos Islands are part of Ecuador."
    }
   ]
  },
  "7": {
   "t": "Angkor Wat: A Temple of Two Religions",
   "k": "Real place",
   "s": "7.5",
   "top": "Culture & World Religions",
   "p": [
    "In the jungles of Cambodia stands Angkor Wat, the largest religious monument in the world. It was built in the early 1100s by King Suryavarman II of the Khmer Empire, which ruled much of Southeast Asia.",
    "Angkor Wat was first built as a Hindu temple honoring the god Vishnu. Its towers stand for Mount Meru, the home of the gods in Hindu belief. Over time, Buddhism spread through the region, and Angkor Wat became a Buddhist temple. Buddhist monks still worship there today.",
    "The temple shows how culture and religion spread and change. Ideas from India traveled to Southeast Asia along trade routes and blended with local traditions. Angkor Wat is so important to Cambodians that it appears on their national flag."
   ],
   "f": "Angkor Wat faces west, which is unusual for temples in the region, and the sunrise behind its towers draws visitors from around the world.",
   "src": [
    "UNESCO World Heritage Centre, Angkor",
    "Smithsonian Magazine"
   ],
   "q": [
    {
     "q": "Angkor Wat was first built for which religion?",
     "o": [
      "Christianity",
      "Hinduism",
      "Islam",
      "Judaism"
     ],
     "a": 1,
     "w": "It was first a Hindu temple for Vishnu, then became Buddhist."
    },
    {
     "q": "What does this story show about culture?",
     "o": [
      "Religions and ideas can spread and blend over time",
      "Culture never changes",
      "Temples can only belong to one religion",
      "Trade stops ideas from spreading"
     ],
     "a": 0,
     "w": "Hinduism and Buddhism both came to Cambodia along trade routes and changed the temple's use."
    }
   ]
  },
  "8": {
   "t": "Sequoyah's Gift: Writing for the Cherokee",
   "k": "Oklahoma connection",
   "s": "8.8",
   "top": "Good Feelings & the Age of Jackson",
   "p": [
    "Sequoyah was a Cherokee silversmith who could not read or write any language. He noticed that white settlers used marks on paper to send messages, and he decided the Cherokee should have a way to write their own language.",
    "He worked for years and created a syllabary, a set of symbols where each one stands for a syllable. He settled on 86 symbols, later 85. In 1821, he showed it to the Cherokee leaders. It was so easy to learn that thousands of Cherokee people learned to read and write within a few years, and the Cherokee Nation soon printed its own newspaper.",
    "In 1829, Sequoyah moved west and settled near present-day Sallisaw, Oklahoma. His cabin still stands there today and is open to visitors. In the years that followed, the U.S. government forced most Cherokee people west on the Trail of Tears, and they brought their written language with them."
   ],
   "f": "Sequoyah is one of the only people known to have created a complete writing system on his own without first knowing how to read another language.",
   "src": [
    "Oklahoma Historical Society, Encyclopedia of Oklahoma History and Culture",
    "Cherokee Nation"
   ],
   "q": [
    {
     "q": "What is a syllabary?",
     "o": [
      "A kind of song",
      "A map of the Cherokee Nation",
      "A silver bracelet",
      "Symbols that each stand for a syllable"
     ],
     "a": 3,
     "w": "In Sequoyah's syllabary, each symbol stands for a syllable."
    },
    {
     "q": "Where did Sequoyah settle in 1829?",
     "o": [
      "In Boston",
      "In Mexico City",
      "Near present-day Sallisaw, Oklahoma",
      "On the Erie Canal"
     ],
     "a": 2,
     "w": "He settled near Sallisaw, where his cabin still stands."
    }
   ]
  }
 },
 "29": {
  "5": {
   "t": "Turning Soldiers into an Army at Valley Forge",
   "k": "Real event",
   "s": "5.4",
   "top": "The Revolutionary War",
   "p": [
    "In December 1777, Washington's army set up winter camp at Valley Forge, Pennsylvania. Soldiers built log huts, but they were short on food, blankets, and shoes. Disease spread through the camp, and many soldiers died that winter.",
    "In February 1778, a Prussian officer named Baron Friedrich von Steuben arrived. He spoke little English, but he knew how to train soldiers. He drilled a small group of men, who then taught others, until the whole army could march, load muskets, and use bayonets together.",
    "When spring came, the army that left Valley Forge was stronger and better trained. Around the same time, news arrived that France would help the Americans, another reason for hope."
   ],
   "f": "Von Steuben wrote a training manual for the army that was used for decades. It was nicknamed the Blue Book.",
   "src": [
    "National Park Service, Valley Forge National Historical Park",
    "Museum of the American Revolution"
   ],
   "q": [
    {
     "q": "What problem did soldiers face at Valley Forge?",
     "o": [
      "Too much food",
      "Not enough food, blankets, and shoes",
      "It was too hot",
      "They had nothing to do"
     ],
     "a": 1,
     "w": "Shortages and disease made the winter very hard."
    },
    {
     "q": "What did Baron von Steuben do?",
     "o": [
      "Trained the army to fight together",
      "Became king of America",
      "Wrote the Declaration of Independence",
      "Built the White House"
     ],
     "a": 0,
     "w": "Von Steuben drilled the soldiers into a well-trained army."
    }
   ]
  },
  "6": {
   "t": "Picher: The Oklahoma Town That Mining Emptied",
   "k": "Oklahoma connection",
   "s": "6.4.2",
   "top": "Human-Environment Assessment",
   "p": [
    "In the far northeast corner of Oklahoma, near the town of Picher, miners once dug huge amounts of lead and zinc out of the ground. The metals helped make bullets during both World Wars. For a while, the area was one of the busiest mining districts in the world.",
    "When the mines closed, they left behind tall gray hills of crushed rock called chat. The chat held lead and other metals. Water filled the old tunnels and turned orange as it seeped into Tar Creek. In 1983, the area became a Superfund site, a place the U.S. government lists for cleanup because it is dangerous to people's health.",
    "Lead is especially harmful to children. Between 2006 and 2010, the state and federal governments bought out hundreds of homes so families could move away safely. Today Picher is nearly empty, a reminder that changing the land can affect people for generations."
   ],
   "f": "Some of Picher's chat piles were more than 100 feet tall, and kids used to play on them before people understood the danger.",
   "src": [
    "Oklahoma Department of Environmental Quality, Tar Creek Superfund Site",
    "U.S. Environmental Protection Agency"
   ],
   "q": [
    {
     "q": "What were the gray hills near Picher made of?",
     "o": [
      "Snow",
      "Wheat",
      "Sand from a beach",
      "Chat, crushed rock left from mining"
     ],
     "a": 3,
     "w": "Chat is the crushed rock left over from lead and zinc mining."
    },
    {
     "q": "Why did families move away from Picher?",
     "o": [
      "The town got too crowded",
      "A new highway was built",
      "Lead pollution from mining was a health danger",
      "The school closed for summer"
     ],
     "a": 2,
     "w": "Lead from mining waste is harmful, especially to children, so many families were helped to move."
    }
   ]
  },
  "7": {
   "t": "Swahili: A Language Built by Trade",
   "k": "Real place",
   "s": "7.5",
   "top": "Culture & World Religions",
   "p": [
    "Along the coast of East Africa, in countries like Kenya and Tanzania, many people speak Swahili, also called Kiswahili. Tens of millions of people use it, many as a second language that helps people from different groups talk to each other.",
    "Swahili grew out of trade. For centuries, ships sailed across the Indian Ocean between East Africa, Arabia, Persia, and India, carried by seasonal winds. Swahili is a Bantu language from Africa, but it borrowed many words from Arabic and other languages of the traders.",
    "A language that people from different backgrounds share is called a lingua franca. Swahili shows how trade and contact can shape culture. Today it is an official language of the African Union."
   ],
   "f": "The word safari comes from Swahili and means \"journey.\"",
   "src": [
    "Britannica, Swahili language",
    "African Union"
   ],
   "q": [
    {
     "q": "How did Swahili get many Arabic words?",
     "o": [
      "From television",
      "From trade across the Indian Ocean",
      "From a book written in Europe",
      "It didn't"
     ],
     "a": 1,
     "w": "Centuries of trade with Arab and other merchants added many borrowed words."
    },
    {
     "q": "What is a lingua franca?",
     "o": [
      "A shared language used by people from different groups",
      "A type of pasta",
      "A French city",
      "A secret code"
     ],
     "a": 0,
     "w": "A lingua franca lets people who speak different languages communicate."
    }
   ]
  },
  "8": {
   "t": "2,000 Miles by Wagon",
   "k": "Real event",
   "s": "8.9",
   "top": "Westward Expansion",
   "p": [
    "Beginning in the early 1840s, hundreds of thousands of Americans packed their belongings into covered wagons and headed west on the Oregon Trail. The trail ran about 2,000 miles from Missouri to Oregon's Willamette Valley.",
    "The trip took about four to six months. Most people walked beside their wagons to keep the load light. They crossed prairies, rivers, and the Rocky Mountains. Disease, especially cholera, was the biggest danger, much more than the conflicts often shown in movies.",
    "People went west for farmland, gold, and a fresh start. Many believed in Manifest Destiny, the idea that the United States was meant to stretch across the continent. But the land was already home to American Indian nations, whose lives were changed forever."
   ],
   "f": "Wagon wheels cut ruts so deep into soft rock along parts of the trail that you can still see them today in Wyoming.",
   "src": [
    "National Park Service, Oregon National Historic Trail",
    "Oregon Historical Society"
   ],
   "q": [
    {
     "q": "What was the biggest danger on the Oregon Trail?",
     "o": [
      "Traffic jams",
      "Snakes only",
      "Tornadoes every day",
      "Disease like cholera"
     ],
     "a": 3,
     "w": "Disease, especially cholera, killed more travelers than anything else."
    },
    {
     "q": "What was Manifest Destiny?",
     "o": [
      "A wagon company",
      "A famous ship",
      "The idea that the U.S. should stretch across the continent",
      "A treaty with Britain"
     ],
     "a": 2,
     "w": "Many Americans believed the nation was meant to expand from coast to coast."
    }
   ]
  }
 },
 "30": {
  "5": {
   "t": "The World Turned Upside Down at Yorktown",
   "k": "Real event",
   "s": "5.4",
   "top": "The Revolutionary War",
   "p": [
    "In 1781, British general Charles Cornwallis moved his army to Yorktown, Virginia, near the coast. He expected British ships to bring supplies or carry his soldiers away.",
    "Instead, a French fleet sailed in and blocked the bay. American and French armies, led by George Washington and the French general Rochambeau, surrounded Yorktown on land. They dug trenches closer and closer and fired cannons day and night.",
    "Trapped, Cornwallis surrendered on October 19, 1781. It was the last major battle of the war. The fighting mostly ended, and in 1783 the Treaty of Paris made American independence official."
   ],
   "f": "Cornwallis claimed to be sick and sent another officer to hand over his sword at the surrender.",
   "src": [
    "National Park Service, Yorktown Battlefield",
    "American Battlefield Trust"
   ],
   "q": [
    {
     "q": "Who helped the Americans trap the British at Yorktown?",
     "o": [
      "Spain's king in person",
      "France",
      "Canada",
      "Japan"
     ],
     "a": 1,
     "w": "The French navy blocked the bay, and French soldiers joined Washington's army."
    },
    {
     "q": "What made American independence official in 1783?",
     "o": [
      "The Treaty of Paris",
      "The Mayflower Compact",
      "The Bill of Rights",
      "The Boston Tea Party"
     ],
     "a": 0,
     "w": "The Treaty of Paris ended the war and recognized independence."
    }
   ]
  },
  "6": {
   "t": "Quebec: A French Region in North America",
   "k": "Real place",
   "s": "6.5.1",
   "top": "Regions & Cultural Diffusion",
   "p": [
    "In 1608, the French explorer Samuel de Champlain founded Quebec City on the St. Lawrence River. French settlers farmed, fished, and traded furs with First Nations peoples. Even after Britain took control in 1763, the French-speaking people kept their language, religion, and traditions.",
    "Today the province of Quebec is home to most of Canada's French speakers. French is the official language of the province. Signs, schools, and street names are in French, and Montreal is one of the largest French-speaking cities in the world.",
    "Geographers call Quebec a cultural region, an area where people share a language and way of life. It shows how culture can spread with settlers and stay strong for hundreds of years, even when the people around it speak another language."
   ],
   "f": "Quebec's license plates carry the motto \"Je me souviens,\" which means \"I remember.\"",
   "src": [
    "Government of Quebec",
    "Canadian Encyclopedia"
   ],
   "q": [
    {
     "q": "What makes Quebec a cultural region?",
     "o": [
      "It has the tallest mountains in Canada",
      "It is the coldest place on Earth",
      "It has no cities",
      "Most people share the French language and traditions"
     ],
     "a": 3,
     "w": "A cultural region is an area where people share things like language and customs."
    },
    {
     "q": "Who founded Quebec City in 1608?",
     "o": [
      "Christopher Columbus",
      "George Washington",
      "Samuel de Champlain",
      "Simón Bolívar"
     ],
     "a": 2,
     "w": "French explorer Samuel de Champlain founded Quebec City in 1608."
    }
   ]
  },
  "7": {
   "t": "A King Who Doesn't Make the Laws",
   "k": "Real event",
   "s": "7.6",
   "top": "Governments of the Eastern Hemisphere",
   "p": [
    "On May 6, 2023, King Charles III was crowned at Westminster Abbey in London. There were golden carriages, crowns, and centuries-old traditions. Millions of people watched around the world.",
    "But the king of the United Kingdom does not make the country's laws. The UK is a constitutional monarchy. Voters elect members of Parliament, and Parliament makes the laws. The leader of the party with the most seats becomes prime minister and runs the government.",
    "The king's job is mostly ceremonial. He opens Parliament, signs laws after Parliament passes them, and represents the country. Comparing the UK with countries where one ruler has all the power helps show how governments differ."
   ],
   "f": "The UK has no single written constitution. Its rules come from laws, court decisions, and long-held traditions.",
   "src": [
    "The Royal Family (official website)",
    "UK Parliament"
   ],
   "q": [
    {
     "q": "In the United Kingdom, who makes the laws?",
     "o": [
      "The king alone",
      "Parliament",
      "The army",
      "The Church"
     ],
     "a": 1,
     "w": "In a constitutional monarchy, elected Parliament makes the laws."
    },
    {
     "q": "What kind of government does the UK have?",
     "o": [
      "Constitutional monarchy",
      "Absolute monarchy",
      "Military dictatorship",
      "No government"
     ],
     "a": 0,
     "w": "The UK has a monarch with limited power and an elected Parliament."
    }
   ]
  },
  "8": {
   "t": "Gold in the Mill Race",
   "k": "Real event",
   "s": "8.9",
   "top": "Westward Expansion",
   "p": [
    "On January 24, 1848, a carpenter named James Marshall was building a sawmill for John Sutter in California. He spotted shiny flakes in the water channel and realized they were gold.",
    "The news spread around the world. In 1849, tens of thousands of people rushed to California. They were called forty-niners. They came from the eastern states, Mexico, China, Chile, and Europe. San Francisco grew from a small town into a booming city almost overnight.",
    "Few miners got rich, but many store owners did by selling supplies at high prices. The rush brought so many people that California became a state in 1850. It also brought violence and disease that devastated California's American Indian population."
   ],
   "f": "A blue-jeans maker named Levi Strauss moved to San Francisco during the gold rush years and later sold sturdy work pants to miners.",
   "src": [
    "California State Parks, Marshall Gold Discovery",
    "Library of Congress"
   ],
   "q": [
    {
     "q": "What were the forty-niners?",
     "o": [
      "A sports team only",
      "Soldiers in the Civil War",
      "Members of Congress",
      "People who rushed to California for gold in 1849"
     ],
     "a": 3,
     "w": "Gold seekers who arrived in 1849 were called forty-niners."
    },
    {
     "q": "Who often made the most money during the gold rush?",
     "o": [
      "Every single miner",
      "The king of Spain",
      "Store owners selling supplies",
      "Nobody"
     ],
     "a": 2,
     "w": "Merchants selling supplies at high prices often did better than miners."
    }
   ]
  }
 },
 "31": {
  "5": {
   "t": "A Hot, Secret Summer in Philadelphia",
   "k": "Real event",
   "s": "5.5",
   "top": "Creating the Constitution",
   "p": [
    "In May 1787, delegates from the states met in Philadelphia. The government under the Articles of Confederation was too weak to pay its debts or settle problems between states. The delegates were supposed to fix the Articles, but they ended up writing a whole new plan.",
    "The meetings were kept secret so delegates could speak freely and change their minds. They often kept the windows closed, even in the summer heat, so people outside could not hear. George Washington was chosen to lead the meetings.",
    "After almost four months of arguing and compromising, 39 delegates signed the Constitution on September 17, 1787. Then the states had to approve it before it could take effect."
   ],
   "f": "At 81, Benjamin Franklin was the oldest delegate. Jonathan Dayton of New Jersey, the youngest signer, was 26.",
   "src": [
    "National Archives, Constitution of the United States",
    "National Constitution Center"
   ],
   "q": [
    {
     "q": "Why did the delegates meet in 1787?",
     "o": [
      "To declare war on France",
      "The government under the Articles was too weak",
      "To pick a new king",
      "To write the Mayflower Compact"
     ],
     "a": 1,
     "w": "The Articles of Confederation left the national government too weak."
    },
    {
     "q": "Why were the meetings kept secret?",
     "o": [
      "So delegates could speak freely",
      "Because they were planning a party",
      "Because it was against the law to meet",
      "So no one would know about Philadelphia"
     ],
     "a": 0,
     "w": "Secrecy let delegates debate and change their minds freely."
    }
   ]
  },
  "6": {
   "t": "Oklahoma's Seaport, 400 Miles from the Sea",
   "k": "Oklahoma connection",
   "s": "6.5.3",
   "top": "Global Trade & Interdependence",
   "p": [
    "Oklahoma has a seaport, even though it is hundreds of miles from the ocean. The Tulsa Port of Catoosa opened in 1971 at the head of the McClellan-Kerr Arkansas River Navigation System, a 445-mile waterway of rivers, locks, and dams that links Oklahoma to the Mississippi River.",
    "Barges loaded with wheat, fertilizer, steel, and big machines float from Catoosa down to the Mississippi. From there, goods can reach New Orleans and ships headed all over the world. Other barges bring products back to Oklahoma.",
    "One barge can carry as much as many semi-trucks. Moving heavy goods by water saves fuel and money. The port connects Oklahoma farms and factories to buyers in other countries, a good example of how places depend on each other through trade."
   ],
   "f": "When the port turned 50 in 2021, Oklahoma celebrated the waterway as its \"marine highway.\"",
   "src": [
    "Oklahoma Historical Society, Encyclopedia of Oklahoma History and Culture",
    "Oklahoma Department of Transportation"
   ],
   "q": [
    {
     "q": "How do goods travel from the Port of Catoosa to the rest of the world?",
     "o": [
      "Only by airplane",
      "Through a tunnel to the Pacific",
      "By horse and wagon",
      "On barges down rivers to the Mississippi"
     ],
     "a": 3,
     "w": "The navigation system connects Catoosa to the Mississippi River and then the Gulf of Mexico."
    },
    {
     "q": "Why do companies ship heavy goods by barge?",
     "o": [
      "It is the fastest way",
      "Barges can fly",
      "One barge carries a lot and saves fuel and money",
      "Trucks are not allowed in Oklahoma"
     ],
     "a": 2,
     "w": "A single barge can carry as much as many trucks, so it costs less to move heavy loads."
    }
   ]
  },
  "7": {
   "t": "The Day Everyone in South Africa Could Vote",
   "k": "Real event",
   "s": "7.6",
   "top": "Governments of the Eastern Hemisphere",
   "p": [
    "For decades, South Africa had a system called apartheid. Laws separated people by race, and Black South Africans, the large majority, were not allowed to vote for the national government.",
    "After years of protest and pressure from around the world, apartheid ended. On April 27, 1994, South Africa held its first election in which people of all races could vote. Lines of voters stretched for miles, and some people waited all day.",
    "Nelson Mandela, who had spent 27 years in prison for fighting apartheid, was elected president. South Africa became a democracy for all its people. April 27 is now a national holiday called Freedom Day."
   ],
   "f": "Nelson Mandela won the Nobel Peace Prize in 1993, together with F. W. de Klerk, the president who helped end apartheid.",
   "src": [
    "South African Government, Freedom Day",
    "Nobel Prize Organization"
   ],
   "q": [
    {
     "q": "What was apartheid?",
     "o": [
      "A type of election",
      "A system of laws that separated people by race",
      "A sports team",
      "A river in Africa"
     ],
     "a": 1,
     "w": "Apartheid laws separated people by race and denied most South Africans the vote."
    },
    {
     "q": "Who was elected president after the 1994 election?",
     "o": [
      "Nelson Mandela",
      "King Charles",
      "Gandhi",
      "Queen Elizabeth"
     ],
     "a": 0,
     "w": "Nelson Mandela became South Africa's first president elected by all races."
    }
   ]
  },
  "8": {
   "t": "The Mill Girls of Lowell",
   "k": "Real event",
   "s": "8.10",
   "top": "Industry, Slavery & Reform",
   "p": [
    "In the 1820s, the town of Lowell, Massachusetts, became home to huge textile mills. Machines powered by the Merrimack River spun cotton into thread and wove it into cloth.",
    "Most of the workers were young women from New England farms, many in their teens. They lived in company boardinghouses and worked about 12 to 13 hours a day, six days a week. For many, it was their first chance to earn their own money.",
    "When the mill owners cut wages, the workers protested. In 1834 and 1836, some walked out on strike. In the 1840s, they asked for a 10-hour workday. Their protests were early steps in the labor movement, and they show how the Industrial Revolution changed work in America."
   ],
   "f": "The Lowell mill workers published their own magazine of stories and poems, called the Lowell Offering.",
   "src": [
    "National Park Service, Lowell National Historical Park",
    "Smithsonian National Museum of American History"
   ],
   "q": [
    {
     "q": "Who were most of the early Lowell mill workers?",
     "o": [
      "Retired soldiers",
      "Children under 5",
      "Kings and queens",
      "Young women from New England farms"
     ],
     "a": 3,
     "w": "Most early workers were young women from farm families."
    },
    {
     "q": "What did the workers ask for in the 1840s?",
     "o": [
      "A 20-hour workday",
      "No pay",
      "A 10-hour workday",
      "To close the mills"
     ],
     "a": 2,
     "w": "Workers petitioned for a 10-hour workday."
    }
   ]
  }
 },
 "32": {
  "5": {
   "t": "The Great Compromise",
   "k": "Real event",
   "s": "5.5",
   "top": "Creating the Constitution",
   "p": [
    "At the Constitutional Convention, big states and small states had a serious argument. Big states like Virginia wanted the number of representatives in Congress to be based on population. Small states like Delaware wanted every state to have the same number.",
    "Roger Sherman of Connecticut helped come up with a middle path. Congress would have two parts. In the House of Representatives, states with more people would get more members. In the Senate, every state would get two senators, no matter its size.",
    "This plan became known as the Great Compromise, or the Connecticut Compromise. It is still how Congress works today. Oklahoma, for example, has two senators, just like California, but fewer representatives in the House."
   ],
   "f": "Roger Sherman is the only person who signed all four of these: the Continental Association, the Declaration of Independence, the Articles of Confederation, and the Constitution.",
   "src": [
    "U.S. Senate, Historical Office",
    "National Archives"
   ],
   "q": [
    {
     "q": "How many senators does each state get?",
     "o": [
      "One",
      "Two",
      "It depends on population",
      "Ten"
     ],
     "a": 1,
     "w": "Under the Great Compromise, every state has two senators."
    },
    {
     "q": "In the House of Representatives, what decides how many members a state gets?",
     "o": [
      "Its population",
      "Its size in square miles",
      "Its age",
      "Its number of rivers"
     ],
     "a": 0,
     "w": "States with more people get more representatives."
    }
   ]
  },
  "6": {
   "t": "Made in Mexico, Sold in Oklahoma",
   "k": "Real event",
   "s": "6.5.4",
   "top": "Outsourcing & Globalization",
   "p": [
    "On January 1, 1994, the North American Free Trade Agreement, called NAFTA, took effect. It removed most taxes on goods traded between the United States, Canada, and Mexico. In 2020, a newer deal called the USMCA replaced it.",
    "After NAFTA, many companies opened factories in Mexico, especially in cities near the U.S. border. These factories, often called maquiladoras, put together cars, TVs, and appliances that are shipped north to American stores. Companies moved work there partly because wages were lower.",
    "Moving work to another country is called outsourcing. It can mean lower prices for shoppers and new jobs in Mexico, but some workers in the United States lost their factory jobs. Globalization has winners and losers, and people still argue about how to balance them."
   ],
   "f": "Mexico is one of the United States' largest trading partners, and many cars sold in the U.S. include parts that crossed the border several times before the car was finished.",
   "src": [
    "Office of the U.S. Trade Representative",
    "U.S. Census Bureau, Foreign Trade"
   ],
   "q": [
    {
     "q": "What is outsourcing?",
     "o": [
      "Selling only to your own town",
      "Closing all stores",
      "Growing your own food",
      "Moving work to another country or company"
     ],
     "a": 3,
     "w": "Outsourcing means having work done somewhere else, often in another country."
    },
    {
     "q": "Which three countries were part of NAFTA?",
     "o": [
      "Brazil, Argentina, and Chile",
      "United States, Cuba, and Haiti",
      "United States, Canada, and Mexico",
      "Canada, France, and Britain"
     ],
     "a": 2,
     "w": "NAFTA connected the United States, Canada, and Mexico."
    }
   ]
  },
  "7": {
   "t": "The Miracle on the Han River",
   "k": "Real event",
   "s": "7.7",
   "top": "Economic Systems",
   "p": [
    "After the Korean War ended in 1953, South Korea was one of the poorest countries in the world. Cities were damaged, and most people were farmers.",
    "Over the next few decades, South Korea changed fast. Its government and companies invested in schools, factories, roads, and ports. Workers built ships, then cars, then electronics. Companies like Samsung and Hyundai grew into world-famous brands.",
    "Today South Korea is one of the world's richest and most high-tech countries. People call its rise the Miracle on the Han River, after the river that runs through Seoul. North Korea, with a command economy, stayed much poorer, which makes the two Koreas a powerful comparison of economic systems."
   ],
   "f": "Satellite photos of the Korean Peninsula at night show South Korea glowing with lights while North Korea is mostly dark.",
   "src": [
    "World Bank, Korea Overview",
    "NASA Earth Observatory"
   ],
   "q": [
    {
     "q": "What helped South Korea's economy grow?",
     "o": [
      "Closing all its ports",
      "Investing in schools, factories, and trade",
      "Stopping all education",
      "Banning companies"
     ],
     "a": 1,
     "w": "Education, factories, and trade helped South Korea grow quickly."
    },
    {
     "q": "What do night satellite photos of Korea show?",
     "o": [
      "South Korea is bright and North Korea is mostly dark",
      "Both are equally bright",
      "Only the ocean glows",
      "North Korea is brighter"
     ],
     "a": 0,
     "w": "The difference in lights shows the difference in the two economies."
    }
   ]
  },
  "8": {
   "t": "\"I Never Lost a Passenger\"",
   "k": "Real person",
   "s": "8.10",
   "top": "Industry, Slavery & Reform",
   "p": [
    "Harriet Tubman was born into slavery in Maryland. In 1849, she escaped and walked about 90 miles to freedom in Pennsylvania. But she did not stay safe. She went back.",
    "Over about 11 years, Tubman made around 13 trips back to Maryland, guiding about 70 enslaved people to freedom, including members of her own family. She traveled at night, used disguises, and followed the North Star. She was a conductor on the Underground Railroad, a secret network of people and safe houses that helped freedom seekers.",
    "Tubman later said she never lost a passenger. During the Civil War, she worked as a scout, spy, and nurse for the Union Army, and she helped lead a raid that freed more than 700 people in South Carolina."
   ],
   "f": "Tubman's birth name was Araminta Ross. She took the name Harriet, her mother's name, around the time she married.",
   "src": [
    "National Park Service, Harriet Tubman Underground Railroad National Historical Park",
    "Smithsonian National Museum of African American History and Culture"
   ],
   "q": [
    {
     "q": "What was the Underground Railroad?",
     "o": [
      "A real train under the ground",
      "A railroad company",
      "A road in the South",
      "A secret network that helped enslaved people escape"
     ],
     "a": 3,
     "w": "It was a secret network of people and safe houses, not a real railroad."
    },
    {
     "q": "What did Tubman do during the Civil War?",
     "o": [
      "Fought for the Confederacy",
      "Ran for president",
      "Served as a scout, spy, and nurse for the Union",
      "Moved to England"
     ],
     "a": 2,
     "w": "She worked for the Union Army and helped lead the Combahee River Raid."
    }
   ]
  }
 },
 "33": {
  "5": {
   "t": "The Bill of Rights Almost Didn't Happen",
   "k": "Real event",
   "s": "5.6",
   "top": "Our Government & Citizens",
   "p": [
    "When the Constitution was written in 1787, it did not include a list of the people's rights. Many Americans were worried. They had just fought a war against a government that took away their freedoms.",
    "Some states agreed to approve the Constitution only if a bill of rights would be added. James Madison, a congressman from Virginia, wrote a list of amendments. The states approved ten of them, and on December 15, 1791, the Bill of Rights became part of the Constitution.",
    "The Bill of Rights protects freedoms such as speech, religion, the press, and the right to a fair trial. These rights apply to every American citizen, including students, and they are still debated in courts today."
   ],
   "f": "Madison first proposed more amendments than the ten that were approved. One of the leftovers, about pay raises for Congress, was finally approved in 1992.",
   "src": [
    "National Archives, Bill of Rights",
    "Bill of Rights Institute"
   ],
   "q": [
    {
     "q": "Why did many Americans want a bill of rights?",
     "o": [
      "To make taxes higher",
      "To protect their freedoms from the government",
      "To choose a king",
      "To end the Revolution"
     ],
     "a": 1,
     "w": "They wanted their rights written down so the government could not take them away."
    },
    {
     "q": "Which freedom is protected by the Bill of Rights?",
     "o": [
      "Freedom of speech",
      "Freedom from homework",
      "Freedom to never pay taxes",
      "Freedom to drive at age 10"
     ],
     "a": 0,
     "w": "The First Amendment protects freedom of speech, religion, and the press."
    }
   ]
  },
  "6": {
   "t": "The Long, Peaceful Border Between Canada and the U.S.",
   "k": "Real place",
   "s": "6.5.5",
   "top": "Conflict & Cooperation",
   "p": [
    "The border between Canada and the United States stretches 5,525 miles, counting Alaska. It is the longest border between two countries in the world. For most of its length, there are no walls or fences.",
    "The two countries work together to keep it clear. A group called the International Boundary Commission, with members from both countries, keeps a strip of land 20 feet wide cleared of trees along the land border, so everyone can see where it is. They also take care of more than 8,000 markers.",
    "The two countries fought each other in the War of 1812, but they have been at peace for more than 200 years. Today they trade huge amounts of goods every day and work together on things like shared lakes and rivers, an example of cooperation between nations."
   ],
   "f": "In the forests, the cleared border strip is so long and straight that it can be seen from airplanes as a line cut through the trees.",
   "src": [
    "International Boundary Commission",
    "U.S. Department of State"
   ],
   "q": [
    {
     "q": "What does the International Boundary Commission do?",
     "o": [
      "Builds walls on the border",
      "Collects taxes on candy",
      "Plans wars",
      "Keeps the border clear and marked"
     ],
     "a": 3,
     "w": "The commission keeps a 20-foot strip cleared and takes care of border markers."
    },
    {
     "q": "This story is mostly an example of…",
     "o": [
      "Conflict",
      "Natural disaster",
      "Cooperation",
      "Migration"
     ],
     "a": 2,
     "w": "Two countries working together peacefully on their border is cooperation."
    }
   ]
  },
  "7": {
   "t": "One Money for Many Countries",
   "k": "Real event",
   "s": "7.7",
   "top": "Economic Systems",
   "p": [
    "Imagine if Oklahoma and Texas used different money. Every time you crossed the Red River, you would have to trade dollars for something else. That is what traveling in Europe used to be like.",
    "On January 1, 2002, people in 12 European countries started using the same coins and bills: the euro. Since then, more countries have joined. On January 1, 2026, Bulgaria became the 21st country to use the euro.",
    "A shared currency makes trade and travel easier, because prices are easy to compare and there is no need to change money. But countries also give up some control, because one central bank in Frankfurt, Germany, makes decisions for all of them."
   ],
   "f": "Euro coins have the same design on one side everywhere, but each country puts its own design on the other side.",
   "src": [
    "European Central Bank",
    "European Commission"
   ],
   "q": [
    {
     "q": "What is one benefit of a shared currency?",
     "o": [
      "Prices become secret",
      "Trade and travel are easier",
      "Countries can't trade",
      "Coins get heavier"
     ],
     "a": 1,
     "w": "Using the same money makes buying and selling across borders simpler."
    },
    {
     "q": "Which country joined the euro on January 1, 2026?",
     "o": [
      "Bulgaria",
      "Japan",
      "Brazil",
      "Canada"
     ],
     "a": 0,
     "w": "Bulgaria became the 21st country to use the euro in 2026."
    }
   ]
  },
  "8": {
   "t": "The Biggest Battle in Oklahoma",
   "k": "Oklahoma connection",
   "s": "8.12",
   "top": "The Road to War & the Civil War",
   "p": [
    "The Civil War reached Indian Territory, which is now Oklahoma. Some American Indian nations signed treaties with the Confederacy, while others sided with the Union. The war divided tribes and families.",
    "On July 17, 1863, Union and Confederate armies clashed at Honey Springs, along the Texas Road near present-day Checotah and Rentiesville. It was the largest battle ever fought in Oklahoma. The Union side included the First Kansas Colored Infantry, a regiment of Black soldiers, and regiments of American Indian Home Guards. The Confederate side included Cherokee, Creek, Choctaw, and Chickasaw soldiers, as well as Texas troops.",
    "The Union won. The Confederates lost control of Indian Territory north of the Arkansas River. Today the Honey Springs Battlefield is a historic site where visitors can walk the trails and learn about the battle."
   ],
   "f": "Wet gunpowder was one problem for the Confederate soldiers at Honey Springs, because rain the day before had soaked their supplies.",
   "src": [
    "Oklahoma Historical Society, Encyclopedia of Oklahoma History and Culture",
    "American Battlefield Trust"
   ],
   "q": [
    {
     "q": "What made Honey Springs important?",
     "o": [
      "It ended the Civil War",
      "It was fought in Virginia",
      "No one fought there",
      "It was the largest battle ever fought in Oklahoma"
     ],
     "a": 3,
     "w": "Honey Springs was the largest military clash in Oklahoma, and the Union won."
    },
    {
     "q": "Who fought for the Union at Honey Springs?",
     "o": [
      "Only British soldiers",
      "Only Texas troops",
      "The First Kansas Colored Infantry and Indian Home Guards",
      "French sailors"
     ],
     "a": 2,
     "w": "Black soldiers and American Indian regiments fought on the Union side."
    }
   ]
  }
 },
 "34": {
  "5": {
   "t": "Oklahoma's Capitol Finally Gets Its Dome",
   "k": "Oklahoma connection",
   "s": "5.6",
   "top": "Our Government & Citizens",
   "p": [
    "Like the United States, Oklahoma's government has three branches. The legislature makes the state's laws, the governor carries them out, and the courts decide what the laws mean. All of this happens at the State Capitol in Oklahoma City.",
    "The Capitol building was finished in 1917, but it had a strange problem: no dome. The plans called for one, but money ran short during World War I. For more than 80 years, the building had a flat top.",
    "In 2002, a dome was finally added. On top stands a bronze statue called The Guardian, an American Indian figure holding a spear, made by artist Enoch Kelly Haney, who is Seminole and Muscogee and served in the state legislature. The Capitol is a place where citizens can visit, watch lawmakers, and share their opinions."
   ],
   "f": "The Oklahoma State Capitol is one of the only capitols in the country that once had working oil wells on its grounds.",
   "src": [
    "Oklahoma Historical Society, Encyclopedia of Oklahoma History and Culture",
    "Oklahoma State Capitol"
   ],
   "q": [
    {
     "q": "Which branch of Oklahoma's government makes the laws?",
     "o": [
      "The governor",
      "The legislature",
      "The courts",
      "The mayor"
     ],
     "a": 1,
     "w": "The legislature is the lawmaking branch, just like Congress for the nation."
    },
    {
     "q": "Why didn't the Capitol get its dome in 1917?",
     "o": [
      "Money ran short during World War I",
      "A tornado blew it away",
      "People voted for no dome",
      "Domes were against the law"
     ],
     "a": 0,
     "w": "Money ran short, and the dome waited until 2002."
    }
   ]
  },
  "6": {
   "t": "Brasília: A Capital Built from Scratch",
   "k": "Real place",
   "s": "6.5.1",
   "top": "Western Hemisphere Comparative Study",
   "p": [
    "For a long time, most Brazilians lived near the Atlantic coast, and the capital was Rio de Janeiro. Brazil's huge interior had few people. In the 1950s, President Juscelino Kubitschek decided to build a brand-new capital in the middle of the country.",
    "Workers cleared land and built the city in only about four years. Brasília opened as the capital on April 21, 1960. Planner Lúcio Costa laid out the city in a shape that looks like an airplane or a bird from above, and architect Oscar Niemeyer designed its curvy, modern buildings.",
    "Moving the capital helped pull people and roads into Brazil's interior. Comparing Brasília with Washington, D.C., which was also planned as a capital, shows how countries use their capitals to shape where people live and how a nation grows."
   ],
   "f": "Brasília is so unusual that UNESCO named the whole city a World Heritage Site in 1987.",
   "src": [
    "UNESCO World Heritage Centre, Brasília",
    "Britannica, Brasília"
   ],
   "q": [
    {
     "q": "Why did Brazil build Brasília in the middle of the country?",
     "o": [
      "Because Rio fell into the ocean",
      "To be closer to Europe",
      "Because the coast was too cold",
      "To pull people and growth into the interior"
     ],
     "a": 3,
     "w": "Leaders wanted to develop Brazil's interior, where few people lived."
    },
    {
     "q": "Which U.S. city was also planned to be a capital?",
     "o": [
      "Chicago",
      "Los Angeles",
      "Washington, D.C.",
      "Tulsa"
     ],
     "a": 2,
     "w": "Washington, D.C., was planned as the U.S. capital, like Brasília for Brazil."
    }
   ]
  },
  "7": {
   "t": "The Ship That Blocked the Suez Canal",
   "k": "Real event",
   "s": "7.8",
   "top": "Regions & Global Connections",
   "p": [
    "The Suez Canal in Egypt connects the Mediterranean Sea and the Red Sea. Ships use it to travel between Europe and Asia without sailing all the way around Africa. About one-tenth of world trade passes through it.",
    "On March 23, 2021, a giant container ship called the Ever Given got stuck sideways in the canal during strong winds. It was nearly as long as four football fields. Hundreds of ships lined up on both sides, waiting.",
    "Diggers and tugboats worked for six days before the ship floated free. The delay held up goods worth billions of dollars. The event showed how connected the world is: one stuck ship in Egypt slowed deliveries to stores around the world."
   ],
   "f": "The Suez Canal opened in 1869 and has no locks, because the seas at both ends are close to the same level.",
   "src": [
    "BBC News (March 2021)",
    "Suez Canal Authority"
   ],
   "q": [
    {
     "q": "Which two seas does the Suez Canal connect?",
     "o": [
      "Black Sea and Caspian Sea",
      "Mediterranean Sea and Red Sea",
      "Arctic Ocean and Pacific Ocean",
      "Gulf of Mexico and Caribbean Sea"
     ],
     "a": 1,
     "w": "The canal links the Mediterranean and the Red Sea through Egypt."
    },
    {
     "q": "What did the Ever Given event show?",
     "o": [
      "How connected world trade is",
      "That ships are not needed",
      "That Egypt has no canals",
      "That trade only happens by airplane"
     ],
     "a": 0,
     "w": "One blocked canal delayed goods worldwide, showing global connections."
    }
   ]
  },
  "8": {
   "t": "Two Minutes That Defined a Nation",
   "k": "Real event",
   "s": "8.12",
   "top": "The Road to War & the Civil War",
   "p": [
    "In July 1863, the Battle of Gettysburg in Pennsylvania left more than 50,000 soldiers killed, wounded, captured, or missing over three days. It was a turning point of the Civil War.",
    "That November, a cemetery was dedicated at Gettysburg for the Union soldiers who died. The main speaker, Edward Everett, talked for about two hours. Then President Abraham Lincoln stood up and spoke for about two minutes. His speech was only about 272 words.",
    "In the Gettysburg Address, Lincoln said the nation was \"dedicated to the proposition that all men are created equal.\" He asked Americans to make sure that government \"of the people, by the people, for the people\" would not perish. It became one of the most famous speeches in history."
   ],
   "f": "Everett later wrote to Lincoln that he wished he had come as close to the main idea of the day in two hours as Lincoln did in two minutes.",
   "src": [
    "Library of Congress, Gettysburg Address",
    "National Park Service, Gettysburg National Military Park"
   ],
   "q": [
    {
     "q": "How long was Lincoln's Gettysburg Address?",
     "o": [
      "About two hours",
      "Two days",
      "Ten seconds",
      "About two minutes"
     ],
     "a": 3,
     "w": "Lincoln spoke for about two minutes, about 272 words."
    },
    {
     "q": "What idea did Lincoln stress in the speech?",
     "o": [
      "Taxes should be higher",
      "The war should never end",
      "All men are created equal and government by the people",
      "The South should win"
     ],
     "a": 2,
     "w": "He spoke about equality and government \"of the people, by the people, for the people.\""
    }
   ]
  }
 },
 "35": {
  "5": {
   "t": "The Woman Who Helped Guide Lewis and Clark",
   "k": "Real person",
   "s": "5.7",
   "top": "The New Nation",
   "p": [
    "In 1803, the United States bought the huge Louisiana Territory from France. President Thomas Jefferson sent Meriwether Lewis and William Clark to explore it and find a water route to the Pacific Ocean.",
    "Their group, called the Corps of Discovery, set out in 1804. That winter they met Sacagawea, a young Lemhi Shoshone woman, and her husband, who joined as interpreters. She carried her baby son on the journey. Sacagawea helped the explorers talk with other tribes, and her presence showed tribes that the group was not a war party.",
    "When the explorers reached Shoshone land, Sacagawea discovered that the chief was her own brother. He helped the group get the horses they needed to cross the Rocky Mountains. The Corps reached the Pacific Ocean in 1805 and returned in 1806."
   ],
   "f": "Sacagawea's picture appears on a U.S. one-dollar coin first made in 2000.",
   "src": [
    "National Park Service, Lewis & Clark National Historic Trail",
    "Monticello (Thomas Jefferson Foundation)"
   ],
   "q": [
    {
     "q": "Why did Jefferson send Lewis and Clark west?",
     "o": [
      "To fight the British",
      "To explore the Louisiana Territory and find a route to the Pacific",
      "To start a new country",
      "To find Jamestown"
     ],
     "a": 1,
     "w": "Jefferson wanted to learn about the new land and find a water route west."
    },
    {
     "q": "How did Sacagawea help the expedition?",
     "o": [
      "She helped them talk with tribes and get horses",
      "She steered a steamboat",
      "She drew the first map of Oklahoma",
      "She built a fort"
     ],
     "a": 0,
     "w": "She interpreted and helped get horses from the Shoshone, led by her brother."
    }
   ]
  },
  "6": {
   "t": "The Road from Alaska to Argentina, Almost",
   "k": "Real place",
   "s": "6.5.3",
   "top": "Cumulative Review & Student Project",
   "p": [
    "The Pan-American Highway is a network of roads that runs from Alaska all the way to the southern tip of South America. It is about 19,000 miles long and passes through more than a dozen countries. Some people call it the longest road in the world.",
    "There is one catch. In the jungle where Panama meets Colombia, there is a gap of about 60 miles with no road. This area, called the Darién Gap, is thick rain forest and swamp. Building a road there would damage the forest and the homes of Indigenous peoples, so it has never been finished.",
    "Travelers who drive the highway put their cars on a ship to get around the gap. The highway connects many of the places you studied this year: deserts, mountains, rain forests, and big cities across the Western Hemisphere."
   ],
   "f": "Drivers on the Pan-American Highway can start in the Arctic and end near Antarctica, crossing every climate zone along the way.",
   "src": [
    "Britannica, Pan-American Highway",
    "National Geographic"
   ],
   "q": [
    {
     "q": "What is the Darién Gap?",
     "o": [
      "A mountain pass in Alaska",
      "A bridge in Argentina",
      "A desert in Mexico",
      "A gap in the highway through rain forest between Panama and Colombia"
     ],
     "a": 3,
     "w": "The Darién Gap is a stretch of jungle with no road between Panama and Colombia."
    },
    {
     "q": "Why hasn't the road been built through the gap?",
     "o": [
      "Nobody knows it is there",
      "It is under the ocean",
      "It would harm the forest and the people who live there",
      "Cars are not allowed in Panama"
     ],
     "a": 2,
     "w": "Building there would damage rain forest and Indigenous communities."
    }
   ]
  },
  "7": {
   "t": "The Tunnel Under the Sea",
   "k": "Real place",
   "s": "7.8",
   "top": "Regions & Global Connections",
   "p": [
    "For thousands of years, Great Britain was cut off from mainland Europe by the English Channel. People had to cross by boat, and later by plane.",
    "In 1994, the Channel Tunnel opened. It runs about 31 miles between England and France, and about 23 miles of it is under the sea, deeper than the seabed. High-speed trains carry passengers from London to Paris in a little over two hours, and special trains carry cars and trucks.",
    "The tunnel tied Britain more closely to the rest of Europe for trade, travel, and tourism. It is a great example of how transportation connects regions and changes how people live and work."
   ],
   "f": "Workers digging from England and from France met in the middle in 1990 and shook hands through a small hole in the rock.",
   "src": [
    "Getlink (Eurotunnel)",
    "Britannica, Channel Tunnel"
   ],
   "q": [
    {
     "q": "Which two countries does the Channel Tunnel connect?",
     "o": [
      "Spain and Morocco",
      "England and France",
      "Italy and Greece",
      "Japan and Korea"
     ],
     "a": 1,
     "w": "The tunnel runs under the English Channel between England and France."
    },
    {
     "q": "How did the tunnel affect the region?",
     "o": [
      "It made trade and travel easier",
      "It stopped all travel",
      "It split Europe apart",
      "It flooded England"
     ],
     "a": 0,
     "w": "Faster connections helped trade, tourism, and travel."
    }
   ]
  },
  "8": {
   "t": "Juneteenth: When Freedom Reached Texas",
   "k": "Real event",
   "s": "8.13",
   "top": "Reconstruction",
   "p": [
    "President Lincoln's Emancipation Proclamation took effect on January 1, 1863. It declared enslaved people in Confederate states free. But it could only be enforced where Union troops took control.",
    "Texas was far from most of the fighting. On June 19, 1865, about two months after the main Confederate army surrendered, Union General Gordon Granger arrived in Galveston, Texas. He announced that all enslaved people were free. About 250,000 enslaved people in Texas learned that freedom had come.",
    "Formerly enslaved people began celebrating June 19 the very next year, calling it Juneteenth. That December, the 13th Amendment ended slavery everywhere in the United States. In 2021, Juneteenth became a national holiday."
   ],
   "f": "In the early years, some Black communities in Texas pooled money to buy land for Juneteenth celebrations, and some of those places are still called Emancipation Park.",
   "src": [
    "National Museum of African American History and Culture",
    "National Archives"
   ],
   "q": [
    {
     "q": "What happened in Galveston on June 19, 1865?",
     "o": [
      "The Civil War started",
      "Texas left the United States",
      "Lincoln gave a speech",
      "General Granger announced enslaved people in Texas were free"
     ],
     "a": 3,
     "w": "Granger announced freedom for enslaved people in Texas."
    },
    {
     "q": "What did the 13th Amendment do?",
     "o": [
      "Gave women the vote",
      "Created the Senate",
      "Ended slavery in the United States",
      "Made Juneteenth a holiday"
     ],
     "a": 2,
     "w": "Ratified in December 1865, the 13th Amendment ended slavery."
    }
   ]
  }
 },
 "36": {
  "5": {
   "t": "The First Family Moves into the White House",
   "k": "Real event",
   "s": "5.7",
   "top": "The New Nation",
   "p": [
    "In 1790, Congress passed a law to build a permanent capital city on the Potomac River. George Washington helped choose the spot. The new city was named Washington, in his honor.",
    "Washington never lived in the White House. The second president, John Adams, moved in on November 1, 1800, before it was even finished. Rooms were still being plastered, and his wife, Abigail Adams, hung the family's wet laundry in the big, unfinished East Room.",
    "The young nation was growing. It now had a Constitution, a new capital, and peaceful changes of power from one president to the next. That peaceful transfer of power is one of the most important traditions in American government."
   ],
   "f": "On his second night in the White House, John Adams wrote a prayer that it be home only to \"honest and wise men.\" Those words are carved on a fireplace there today.",
   "src": [
    "White House Historical Association",
    "National Archives"
   ],
   "q": [
    {
     "q": "Who was the first president to live in the White House?",
     "o": [
      "George Washington",
      "John Adams",
      "Thomas Jefferson",
      "Abraham Lincoln"
     ],
     "a": 1,
     "w": "John Adams moved in in 1800. Washington never lived there."
    },
    {
     "q": "Why is a peaceful transfer of power important?",
     "o": [
      "It lets leaders change without fighting",
      "It lets one leader rule forever",
      "It ends elections",
      "It makes taxes disappear"
     ],
     "a": 0,
     "w": "Peaceful changes of leadership keep a democracy stable."
    }
   ]
  },
  "6": {
   "t": "The Amazon: One River, Many Countries",
   "k": "Real place",
   "s": "6.5.5",
   "top": "Final Assessment & Reflection",
   "p": [
    "The Amazon River starts high in the Andes Mountains of Peru and flows east across South America to the Atlantic Ocean in Brazil. Along the way, thousands of streams and rivers from several countries flow into it.",
    "No river on Earth carries more water. The Amazon pours about one-fifth of all the river water that flows into the world's oceans. The rain forest around it is the largest on the planet and is home to millions of kinds of plants and animals, as well as many Indigenous communities.",
    "Because the rain forest stretches across several countries, protecting it takes cooperation. Countries such as Brazil, Peru, and Colombia have agreed to work together on the forest. The Amazon ties together many big ideas from this year: physical geography, how people use land, and how countries cooperate."
   ],
   "f": "At its mouth, the Amazon is so wide and powerful that sailors long ago found fresh water far out at sea before they could see land.",
   "src": [
    "Britannica, Amazon River",
    "Smithsonian Magazine"
   ],
   "q": [
    {
     "q": "Where does the Amazon River begin?",
     "o": [
      "In the Rocky Mountains",
      "In the Atlantic Ocean",
      "In Oklahoma",
      "In the Andes Mountains of Peru"
     ],
     "a": 3,
     "w": "The Amazon starts in the Andes of Peru and flows east to the Atlantic."
    },
    {
     "q": "Why does protecting the Amazon take cooperation?",
     "o": [
      "Only one person lives there",
      "The river is very short",
      "The rain forest crosses several countries",
      "It is all in one city"
     ],
     "a": 2,
     "w": "The forest spreads across several countries, so they have to work together."
    }
   ]
  },
  "7": {
   "t": "The Monsoon: India's Most Important Season",
   "k": "Real place",
   "s": "7.8",
   "top": "Regions & Global Connections",
   "p": [
    "Every summer, winds blowing off the Indian Ocean carry warm, wet air over India. This is the summer monsoon. Most of India gets the majority of its yearly rain during these few months, usually from June to September.",
    "Farmers depend on the monsoon to water rice and other crops. A good monsoon can mean a good harvest and a strong economy. A weak monsoon can mean drought, while a very strong one can bring floods and landslides.",
    "Some places get enormous amounts of rain. Towns in the hills of northeast India, like Mawsynram and Cherrapunji, are among the wettest places on Earth. The monsoon shows how physical geography, climate, and people's lives are all connected."
   ],
   "f": "In India, the first monsoon rains are so welcome that people celebrate in the streets and newspapers report the date the rains arrive.",
   "src": [
    "India Meteorological Department",
    "NOAA Climate.gov"
   ],
   "q": [
    {
     "q": "What is the summer monsoon?",
     "o": [
      "A type of mountain",
      "Seasonal winds that bring heavy rain",
      "A winter snowstorm",
      "A desert"
     ],
     "a": 1,
     "w": "The monsoon is a seasonal wind shift that brings most of India's rain."
    },
    {
     "q": "Why do farmers in India care so much about the monsoon?",
     "o": [
      "Their crops need the rain",
      "It brings snow for skiing",
      "It makes the days longer",
      "It stops all rain"
     ],
     "a": 0,
     "w": "Crops like rice depend on monsoon rain."
    }
   ]
  },
  "8": {
   "t": "The First Black U.S. Senator",
   "k": "Real person",
   "s": "8.13",
   "top": "Reconstruction",
   "p": [
    "During Reconstruction, after the Civil War, new amendments to the Constitution made formerly enslaved men citizens and gave Black men the right to vote. For the first time, Black Americans were elected to state legislatures and to Congress.",
    "In 1870, Hiram Revels, a minister and teacher from Mississippi, became the first Black American to serve in the U.S. Senate. Some senators tried to keep him out, but the Senate voted to seat him. Ironically, the seat he filled had once belonged to Jefferson Davis, who left to become president of the Confederacy.",
    "Revels served about a year and later became president of a college for Black students in Mississippi. After Reconstruction ended in 1877, Southern states passed laws that took voting rights away from most Black citizens, and it would be decades before those rights were protected again."
   ],
   "f": "Revels was born free in North Carolina and went to school in Indiana, Ohio, and Illinois before the Civil War.",
   "src": [
    "U.S. Senate, Historical Office",
    "History, Art & Archives, U.S. House of Representatives"
   ],
   "q": [
    {
     "q": "Who was the first Black American to serve in the U.S. Senate?",
     "o": [
      "Frederick Douglass",
      "Abraham Lincoln",
      "Jefferson Davis",
      "Hiram Revels"
     ],
     "a": 3,
     "w": "Hiram Revels of Mississippi took his seat in 1870."
    },
    {
     "q": "What happened after Reconstruction ended in 1877?",
     "o": [
      "Everyone could vote freely",
      "Slavery returned by law",
      "Southern states took voting rights away from most Black citizens",
      "The Senate was closed"
     ],
     "a": 2,
     "w": "Southern states passed laws that kept most Black citizens from voting."
    }
   ]
  }
 }
}
};
/* School week number for a date (null before Week 1 or during an unnumbered break week). */
window.WL_GRL.weekOf = function (d) {
  var R = window.WL_GRL; d = d || new Date();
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
window.WL_GRL.latest = function (d) {
  var R = window.WL_GRL, ks = Object.keys(R.weeks).map(Number).sort(function (a, b) { return a - b; });
  d = d || new Date(); var w = R.weekOf(d);
  if (w == null) { var p = new Date(d); for (var i = 0; i < 4 && w == null; i++) { p.setDate(p.getDate() - 7); w = R.weekOf(p); } }
  if (w == null) return ks[0];
  var best = null; ks.forEach(function (k) { if (k <= w) best = k; });
  return best == null ? ks[0] : best;
};
