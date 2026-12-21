/* Oklahoma Tribal Nations hub: facts for the map, timeline, Cherokee spotlight and Challenge game.
   Checked Dec 2026 against: Oklahoma Historical Society (Tribal Nations list, Timeline of American Indian Removal,
   Encyclopedia of Oklahoma History and Culture), Oklahoma Department of Libraries (Tribal Nations in Oklahoma),
   OU Native Nations Center (tribal government addresses), Cherokee Nation (About the Nation, Our Government, Maps),
   National Park Service (Trail of Tears National Historic Trail, Major Ridge). */

/* Headquarters towns: [lat, lon] (used for distances from Marble City). */
window.TN_TOWNS = {
  "Tahlequah": [35.915, -94.970], "Ada": [34.775, -96.678], "Durant": [33.994, -96.371], "Okmulgee": [35.623, -95.960],
  "Wewoka": [35.158, -96.493], "Shawnee": [35.327, -96.925], "Wetumka": [35.238, -96.241], "Anadarko": [35.072, -98.244],
  "Binger": [35.309, -98.342], "Concho": [35.613, -97.989], "Lawton": [34.603, -98.396], "Bartlesville": [36.747, -95.980],
  "Wyandotte": [36.794, -94.724], "Apache": [34.893, -98.359], "Perkins": [35.974, -97.034], "Kaw City": [36.766, -96.865],
  "McLoud": [35.436, -97.091], "Carnegie": [35.104, -98.604], "Miami": [36.874, -94.877], "Pawhuska": [36.668, -96.337],
  "Red Rock": [36.459, -97.180], "Pawnee": [36.338, -96.804], "Ponca City": [36.707, -97.086], "Quapaw": [36.952, -94.788],
  "Stroud": [35.749, -96.659], "Grove": [36.594, -94.769], "Okemah": [35.433, -96.305], "Tonkawa": [36.678, -97.310]
};
window.TN_MC = [35.585, -94.818]; /* Marble City */

/* [name, headquarters town, group, fact]. group: "five" = one of the Five Tribes. */
window.TN_NATIONS = [
  ["Absentee Shawnee Tribe", "Shawnee", "", "One of three Shawnee tribes headquartered in Oklahoma."],
  ["Alabama-Quassarte Tribal Town", "Wetumka", "", "A Muscogee tribal town with its own federally recognized government."],
  ["Apache Tribe of Oklahoma", "Anadarko", "", "The Medicine Lodge Treaty of 1867 set aside land in southwestern Indian Territory for the Kiowa, Comanche and Apache."],
  ["Caddo Nation", "Binger", "", "The Caddo Nation is culturally affiliated with Spiro Mounds, a ceremonial center used about AD 850 to 1450."],
  ["Cherokee Nation", "Tahlequah", "five", "The largest tribal nation in the United States. Marble City is inside the Cherokee Nation Reservation."],
  ["Cheyenne and Arapaho Tribes", "Concho", "", "The Medicine Lodge Treaty of 1867 reassigned Cheyenne and Arapaho lands in western Indian Territory."],
  ["Chickasaw Nation", "Ada", "five", "The Chickasaw gave up their homeland in the Treaty of Pontotoc (1832) and moved west in 1837."],
  ["Choctaw Nation", "Durant", "five", "In 1831 the Choctaw became the first of the Five Tribes to be forcibly removed."],
  ["Citizen Potawatomi Nation", "Shawnee", "", "Moved from Kansas to Indian Territory in 1867."],
  ["Comanche Nation", "Lawton", "", "The Medicine Lodge Treaty of 1867 set aside land in southwestern Indian Territory for the Comanche, Kiowa and Apache."],
  ["Delaware Nation", "Anadarko", "", "One of two Delaware tribes headquartered in Oklahoma."],
  ["Delaware Tribe of Indians", "Bartlesville", "", "One of two Delaware tribes headquartered in Oklahoma."],
  ["Eastern Shawnee Tribe", "Wyandotte", "", "One of three Shawnee tribes headquartered in Oklahoma."],
  ["Fort Sill Apache Tribe", "Apache", "", "Chiricahua Apache families were held as prisoners of war at Fort Sill beginning in 1894."],
  ["Iowa Tribe of Oklahoma", "Perkins", "", "Moved to Indian Territory from Kansas in 1867, and more Iowa came from Nebraska and Kansas in 1878."],
  ["Kaw Nation", "Kaw City", "", "The Kaw, also called Kanza, gave their name to the state of Kansas."],
  ["Kialegee Tribal Town", "Wetumka", "", "A Muscogee tribal town with its own federally recognized government."],
  ["Kickapoo Tribe of Oklahoma", "McLoud", "", "Kickapoo families moved from Kansas to Indian Territory beginning in 1839."],
  ["Kiowa Tribe", "Carnegie", "", "The Medicine Lodge Treaty of 1867 set aside land in southwestern Indian Territory for the Kiowa, Comanche and Apache."],
  ["Miami Tribe of Oklahoma", "Miami", "", "The Miami left Indiana in 1846."],
  ["Modoc Nation", "Miami", "", "The Modoc were sent to Indian Territory from the Pacific Northwest in 1873."],
  ["Muscogee (Creek) Nation", "Okmulgee", "five", "Forced removal began in 1836. In 2020 the U.S. Supreme Court ruled that its reservation was never ended."],
  ["Osage Nation", "Pawhuska", "", "Osage homelands included parts of present-day Missouri, Kansas and northern Oklahoma."],
  ["Otoe-Missouria Tribe", "Red Rock", "", "Two peoples, the Otoe and the Missouria, who joined together as one tribe."],
  ["Ottawa Tribe of Oklahoma", "Miami", "", "Ottawa from Ohio signed a removal treaty in 1831."],
  ["Pawnee Nation", "Pawnee", "", "The Pawnee were removed from Nebraska in 1874."],
  ["Peoria Tribe of Indians", "Miami", "", "The Peoria gave up land in the 1830s for land farther west."],
  ["Ponca Tribe", "Ponca City", "", "The Ponca were removed from Nebraska in 1877."],
  ["Quapaw Nation", "Quapaw", "", "An 1833 treaty moved the Quapaw to northeastern Indian Territory."],
  ["Sac and Fox Nation", "Stroud", "", "Moved from Kansas to Indian Territory in 1867."],
  ["Seminole Nation", "Wewoka", "five", "Removal from Florida began in the 1830s and took nearly twenty years."],
  ["Seneca-Cayuga Nation", "Grove", "", "Seneca from Ohio signed a removal treaty in 1831."],
  ["Shawnee Tribe", "Miami", "", "One of three Shawnee tribes headquartered in Oklahoma."],
  ["Thlopthlocco Tribal Town", "Okemah", "", "A Muscogee tribal town with its own federally recognized government."],
  ["Tonkawa Tribe", "Tonkawa", "", "The town of Tonkawa is named for the tribe."],
  ["United Keetoowah Band of Cherokee Indians", "Tahlequah", "", "A separate federally recognized Cherokee tribe, also headquartered in Tahlequah."],
  ["Wichita and Affiliated Tribes", "Anadarko", "", "The Wichita are culturally affiliated with Spiro Mounds. The tribe includes the Wichita, Keechi, Waco and Tawakonie."],
  ["Wyandotte Nation", "Wyandotte", "", "The Wyandotte left Ohio in 1843."]
];

/* Removal of the Five Tribes, for the route map. */
window.TN_REMOVAL = [
  ["Choctaw", "Mississippi", "1831–1833", "Choctaw Nation", "More than 14,000 Choctaws left Mississippi in several groups, starting in 1831. Hundreds died in a harsh winter."],
  ["Muscogee", "Alabama and Georgia", "1834–1837", "Muscogee (Creek) Nation", "After the Creek War of 1836, more than 14,500 Muscogee people were forced to leave. Thousands died on the way or soon after they arrived."],
  ["Chickasaw", "Mississippi, Alabama and Tennessee", "1837", "Chickasaw Nation", "The Chickasaw moved west in 1837 and settled on the western edge of the Choctaw Nation. More than 500 died of smallpox."],
  ["Seminole", "Florida", "1836–1859", "Seminole Nation", "Many Seminoles fought removal. It took nearly twenty years, and some Seminoles stayed in Florida."],
  ["Cherokee", "Georgia, Tennessee, North Carolina and Alabama", "1838–1839", "Cherokee Nation", "About 16,000 Cherokees were rounded up in 1838. An estimated 4,000 or more died on the Trail of Tears."]
];

/* Timeline: [year sort, label, title, text, tags]. tags: c = Cherokee story, r = removal, t = nations today */
window.TN_TIMELINE = [
  [850, "About AD 850–1450", "Spiro Mounds", "People of the Caddoan Mississippian culture build a great ceremonial center in the Arkansas River Valley of eastern Oklahoma. The Caddo Nation and the Wichita and Affiliated Tribes are culturally affiliated with the site.", ""],
  [1821, "1821", "Sequoyah's syllabary", "Sequoyah shows the Cherokee Council his writing system, a syllabary of 85 characters where each one stands for a syllable. Thousands of Cherokees learn to read and write in their own language.", "c"],
  [1828, "1828", "Cherokee Phoenix", "The first newspaper published by an American Indian tribe prints its first issue at New Echota, Georgia, in English and Cherokee.", "c"],
  [1829, "1829", "Sequoyah moves near Sallisaw", "Sequoyah settles near present-day Sallisaw, close to Marble City. His cabin still stands and is owned by the Cherokee Nation.", "c"],
  [1830, "1830", "Indian Removal Act", "Congress passes a law to move American Indian nations from the East to lands west of the Mississippi River.", "r"],
  [1831, "1831", "Choctaw removal begins", "The Choctaw become the first of the Five Tribes to be forcibly removed. Nations in Ohio, including Seneca, Shawnee and Ottawa, also sign removal treaties.", "r"],
  [1832, "1832", "Worcester v. Georgia", "The U.S. Supreme Court rules that Georgia has no authority over the Cherokee Nation. The ruling does not stop the push for removal.", "c"],
  [1835, "1835", "Treaty of New Echota", "A small group of Cherokees, none of them elected leaders of the Nation, sign away the Cherokee homeland. Major Ridge is one of 20 signers. More than 15,000 Cherokees protest, but the U.S. Senate approves the treaty in 1836 by one vote.", "cr"],
  [1836, "1836", "Muscogee and Seminole removals", "Forced removal of the Muscogee (Creek) and Seminole peoples begins.", "r"],
  [1838, "1838–1839", "Trail of Tears", "Soldiers round up about 16,000 Cherokees in 1838. Most walk about 800 miles over land; others travel by river. An estimated 4,000 or more die. The last groups reach Indian Territory in March 1839.", "cr"],
  [1839, "1839", "A divided Nation rebuilds", "In June, Major Ridge is killed by Cherokees who opposed the treaty. In August, John Ross is elected Principal Chief of the reunited Cherokee Nation in Indian Territory.", "c"],
  [1844, "1844", "Tahlequah becomes the capital", "Tahlequah is incorporated under Cherokee law as the capital of the Cherokee Nation. It is still the capital today.", "c"],
  [1851, "1851", "Cherokee seminaries open", "The Cherokee Nation opens the Cherokee Male and Female Seminaries, schools for higher learning.", "c"],
  [1866, "1866", "Treaties after the Civil War", "New treaties with the Five Tribes take away much of their land and end slavery in Indian Territory.", "r"],
  [1867, "1867", "More nations move to Indian Territory", "The Medicine Lodge Treaty assigns lands to Plains nations. The Sac and Fox, Citizen Potawatomi and Iowa move from Kansas. The Pawnee (1874) and Ponca (1877) follow from Nebraska.", "r"],
  [1887, "1887", "Allotment", "The General Allotment Act, or Dawes Act, divides tribal land into individual plots. Much of the land left over is opened to settlers.", ""],
  [1889, "1889", "Land Run", "On April 22, settlers race to claim land in central Oklahoma. More land runs and lotteries follow until 1901.", ""],
  [1898, "1898", "Curtis Act", "This law forces the Five Tribes to work with the Dawes Commission on allotment and weakens their governments.", ""],
  [1907, "1907", "Statehood", "Indian Territory and Oklahoma Territory become the state of Oklahoma.", ""],
  [1924, "1924", "Indian Citizenship Act", "Congress makes all American Indians born in the United States U.S. citizens.", "t"],
  [1936, "1936", "Oklahoma Indian Welfare Act", "Tribes in Oklahoma can adopt constitutions and get credit and land, helping tribal governments grow stronger.", "t"],
  [1985, "1985", "Wilma Mankiller", "Wilma Mankiller becomes the first woman to serve as Principal Chief of the Cherokee Nation. She leads until 1995.", "ct"],
  [2020, "2020", "McGirt v. Oklahoma", "The U.S. Supreme Court rules that the Muscogee (Creek) Nation's reservation was never ended, so the state cannot prosecute major crimes by tribal citizens there. Courts later applied the same reasoning to other nations' reservations, including the Cherokee Nation's.", "t"],
  [2026, "Today", "38 tribal nations", "Oklahoma is home to 38 federally recognized tribal nations, each with its own government, citizens, history and culture.", "t"]
];

/* Words to know */
window.TN_WORDS = [
  ["Tribal nation", "A Native people with its own government, citizens and land."],
  ["Sovereignty", "The right of a nation to govern itself: make its own laws, run its own courts and choose its own leaders."],
  ["Federally recognized", "Officially recognized by the U.S. government as a nation it works with government to government."],
  ["Reservation", "Land set aside for a tribal nation, where its government has authority."],
  ["Treaty", "A formal agreement between nations."],
  ["Removal", "The forced movement of American Indian nations from their homelands, mostly in the 1830s."],
  ["Forced migration", "When people have no choice but to move, like the Trail of Tears."],
  ["Syllabary", "A writing system where each symbol stands for a syllable, like Sequoyah's Cherokee syllabary."],
  ["Allotment", "Dividing a nation's shared land into plots owned by single families."],
  ["Principal Chief", "The elected leader of the executive branch of the Cherokee Nation and some other nations."],
  ["Jurisdiction", "The power to make and enforce laws in a certain place."],
  ["Indian Territory", "The land, mostly in present-day Oklahoma, where the U.S. moved many nations in the 1800s."]
];

/* Challenge questions: [question, right answer, wrong, wrong, wrong, explanation, standard] */
window.TN_QUIZ = [
  ["What does it mean that a tribal nation is sovereign?", "It governs itself, with its own laws, courts and leaders", "It is a state of the United States", "It is part of the city government", "It has no government", "Tribal nations make their own laws and choose their own leaders.", "6.3.7"],
  ["How many federally recognized tribal nations are headquartered in Oklahoma?", "38", "5", "12", "100", "Oklahoma is home to 38 federally recognized tribal nations.", "6.3.7"],
  ["What is the capital of the Cherokee Nation?", "Tahlequah", "Oklahoma City", "Sallisaw", "Muskogee", "Tahlequah has been the Cherokee capital since the 1840s.", "6.3.7"],
  ["Marble City is inside which nation's reservation?", "Cherokee Nation", "Osage Nation", "Comanche Nation", "Chickasaw Nation", "The Cherokee Nation Reservation covers all or part of 14 counties, including Sequoyah County.", "6.3.7"],
  ["How many branches does the Cherokee Nation government have?", "Three: executive, legislative and judicial", "One: the Principal Chief", "Two: the Chief and the Council", "None", "Like the U.S. government, it has three branches.", "6.3.7"],
  ["How many members serve on the Cherokee Nation Tribal Council?", "17", "3", "50", "100", "The Tribal Council is a 17-member body that makes laws.", "6.3.7"],
  ["Which of these do tribal governments in Oklahoma run today?", "Schools, health clinics, courts and language programs", "The U.S. Army", "U.S. coins and paper money", "The U.S. Postal Service", "Tribal nations provide many services for their citizens.", "6.3.7"],
  ["In 2020, McGirt v. Oklahoma was about...", "Whether the Muscogee (Creek) reservation still exists", "Building a new highway", "Oklahoma becoming a state", "Spiro Mounds", "The Supreme Court ruled that the reservation was never ended.", "6.3.7"],
  ["What year did Congress pass the Indian Removal Act?", "1830", "1776", "1907", "1924", "The Indian Removal Act became law in 1830.", "6.3.4"],
  ["Which of the Five Tribes was the first to be forcibly removed?", "Choctaw", "Cherokee", "Seminole", "Chickasaw", "Choctaw removal began in 1831.", "6.3.4"],
  ["The Trail of Tears is an example of...", "Forced migration", "A vacation", "Moving for a better job", "Cultural diffusion by trade", "The Cherokee had no choice but to move.", "6.3.4"],
  ["About how many Cherokees died because of the Trail of Tears?", "An estimated 4,000 or more", "About 10", "About 100", "None", "A missionary doctor on the journey estimated more than 4,000 deaths, nearly a fifth of the Cherokee people.", "6.3.4"],
  ["Who signed the Treaty of New Echota in 1835?", "A small group of Cherokees who were not elected leaders", "Every Cherokee citizen", "Chief John Ross and the whole Council", "The King of England", "Major Ridge was one of 20 signers. More than 15,000 Cherokees protested.", "6.3.4"],
  ["Where were most of the Five Tribes forced to move?", "Indian Territory, now Oklahoma", "California", "Florida", "Canada", "Indian Territory is now part of Oklahoma.", "6.3.4"],
  ["What did Sequoyah create?", "A syllabary for writing the Cherokee language", "The first railroad", "The U.S. Constitution", "A map of Texas", "His syllabary has 85 characters, one for each syllable.", "6.3.2"],
  ["The Cherokee Phoenix (1828) was the first...", "Newspaper published by an American Indian tribe", "Railroad in Georgia", "Oklahoma state law", "School in Tahlequah", "It was printed in English and Cherokee.", "6.3.2"],
  ["Sequoyah's cabin, owned by the Cherokee Nation, is near which town close to Marble City?", "Sallisaw", "Lawton", "Ponca City", "Guymon", "Sequoyah settled near present-day Sallisaw in 1829.", "6.3.2"],
  ["Who was the first woman to serve as Principal Chief of the Cherokee Nation?", "Wilma Mankiller", "Sequoyah", "Major Ridge", "John Ross", "She led the Cherokee Nation from 1985 to 1995.", "6.3.2"],
  ["What is the most respectful way to refer to a Native people?", "By the nation's own name, like Muscogee (Creek) Nation", "With a sports team's name", "With a cartoon picture", "By guessing", "Each nation has its own name, culture and government.", "6.3.2"],
  ["Spiro Mounds in eastern Oklahoma is culturally affiliated with which nations?", "Caddo Nation and Wichita and Affiliated Tribes", "Cherokee and Seminole", "Kiowa and Comanche", "Osage and Kaw", "It was a ceremonial center used about AD 850 to 1450.", "6.3.2"],
  ["The Dawes Act of 1887 did what?", "Divided tribal land into plots for single families", "Created the Cherokee syllabary", "Made Oklahoma a state", "Ended the Civil War", "Much of the land left over was opened to settlers.", "6.5.2"],
  ["What did the Indian Citizenship Act of 1924 do?", "Made American Indians born in the U.S. citizens", "Created Indian Territory", "Moved the Choctaw", "Started the Land Run", "Tribal citizens are also U.S. citizens.", "6.5.2"]
];

/* Map rounds: nation to find by its headquarters town */
window.TN_MAPQ = [
  ["Cherokee Nation", "Tahlequah"], ["Choctaw Nation", "Durant"], ["Chickasaw Nation", "Ada"], ["Muscogee (Creek) Nation", "Okmulgee"],
  ["Seminole Nation", "Wewoka"], ["Osage Nation", "Pawhuska"], ["Comanche Nation", "Lawton"], ["Kiowa Tribe", "Carnegie"],
  ["Pawnee Nation", "Pawnee"], ["Ponca Tribe", "Ponca City"], ["Quapaw Nation", "Quapaw"], ["Cheyenne and Arapaho Tribes", "Concho"],
  ["Citizen Potawatomi Nation", "Shawnee"], ["Sac and Fox Nation", "Stroud"], ["Wyandotte Nation", "Wyandotte"]
];
