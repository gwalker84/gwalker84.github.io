/* Walker Labs Collections: catalogs and pictures for the Deep Time parks (Ice Age, Dinosaur, Ancient Seas, Cambrian),
   the Periodic Table, Space and Geodes. The aquarium's fish live in /shared/fish.js.
   Item ids are "<rarity>-<n>": the nth item of that rarity in the order listed here (1 = first).
   ONLY ADD NEW ITEMS AT THE END of a list, or saved ids will point to different items.
   Keep the counts per rarity in sync with COL_N in tests/teacher/apps-script-v30.txt (the test script checks this). */
(function () {
  var R = {
    common:    { n: "Common",    c: "#8f8f8f", k: "c" },
    uncommon:  { n: "Uncommon",  c: "#1aa31a", k: "u" },
    rare:      { n: "Rare",      c: "#0070dd", k: "r" },
    epic:      { n: "Epic",      c: "#a335ee", k: "e" },
    legendary: { n: "Legendary", c: "#ff8000", k: "l" },
    mythic:    { n: "Mythic",    c: "#c9a227", k: "m" }
  };
  var ORDER = ["common", "uncommon", "rare", "epic", "legendary", "mythic"], RK = {};
  ORDER.forEach(function (q) { RK[R[q].k] = q; });

  /* ---------- Deep Time parks: [name, look, rarity, wing, habitat (l land, a air, w water), fact, note] ----------
     look: an emoji, or "@shape:colorA:colorB" for a drawn picture */
  var PARKS = {
    ice: { name: "Ice Age Park", icon: "🦣", chain: 1, short: "Ice Age",
      when: "Cenozoic Era · 66 million to 11,700 years ago", blurb: "The Age of Mammals, after the dinosaurs were gone.",
      wings: [
        { id: "pal", name: "Early Cenozoic", when: "66 to 23 million years ago", bg: "linear-gradient(#9fd3f0,#cfe9c6 55%,#7fae5a 56%,#5f8a3e)" },
        { id: "neo", name: "Middle Cenozoic", when: "23 to 2.6 million years ago", bg: "linear-gradient(#f6d9a0,#f3e3b8 55%,#c9a25e 56%,#a07c3c)" },
        { id: "ice", name: "Ice Age", when: "2.6 million to 11,700 years ago", bg: "linear-gradient(#cfe6f7,#eef7fc 55%,#f8fbfd 56%,#d6e6ef)" }
      ],
      items: [
        ["Eohippus", "🐎", "c", "pal", "l", "Eohippus, the 'dawn horse', was about the size of a fox and had toes instead of hooves."],
        ["Mesohippus", "🐎", "c", "pal", "l", "Mesohippus was a horse about the size of a sheep, with three toes on each foot."],
        ["Plesiadapis", "🐒", "c", "pal", "l", "Plesiadapis was a squirrel-like animal related to early primates. It lived about 58 million years ago."],
        ["Icaronycteris", "🦇", "u", "pal", "a", "Icaronycteris is one of the oldest known bats. Its ear bones suggest it could already find food by echolocation."],
        ["Moeritherium", "🐘", "u", "pal", "w", "Moeritherium was a pig-sized early relative of elephants that probably spent a lot of time in water, like a hippo."],
        ["Hyaenodon", "🐺", "u", "pal", "l", "Hyaenodon was a meat eater with a long skull and slicing teeth. It was not a hyena or a dog."],
        ["Pakicetus", "🐺", "r", "pal", "l", "Pakicetus was a wolf-sized land mammal. Its ear bones show it was an early relative of whales."],
        ["Ambulocetus", "🐊", "r", "pal", "w", "Ambulocetus, the 'walking whale', could swim and walk on land. It hunted like a crocodile."],
        ["Gastornis", "@terrorbird:#5c4a3d:#d9a441", "r", "pal", "l", "Gastornis was a flightless bird over 6 feet tall with a huge beak. Scientists now think it may have eaten plants."],
        ["Uintatherium", "🦏", "r", "pal", "l", "Uintatherium was a rhino-sized plant eater with six knobby horns on its head."],
        ["Megacerops", "🦏", "u", "pal", "l", "Megacerops was a huge plant eater with a Y-shaped horn on its nose. Its fossils are found in the Great Plains."],
        ["Andrewsarchus", "🐺", "l", "pal", "l", "Andrewsarchus is known from one giant skull almost 3 feet long. It may be the biggest meat-eating land mammal ever."],
        ["Basilosaurus", "🐋", "e", "pal", "w", "Basilosaurus was an early whale about 60 feet long that still had tiny back legs. Its name means 'king lizard'."],
        ["Paraceratherium", "🦏", "l", "pal", "l", "Paraceratherium was a hornless rhino relative about 16 feet tall at the shoulder, one of the biggest land mammals ever."],
        ["Titanoboa", "🐍", "m", "pal", "w", "Titanoboa was a snake about 42 feet long that lived in hot rainforest swamps 60 million years ago."],
        ["Poebrotherium", "🐪", "c", "pal", "l", "Poebrotherium was an early camel about the size of a goat. Camels first evolved in North America."],
        ["Hipparion", "🐎", "c", "neo", "l", "Hipparion was a three-toed horse that spread from North America to Asia, Europe and Africa."],
        ["Aepycamelus", "🐪", "u", "neo", "l", "Aepycamelus was a camel with a very long neck, like a giraffe, that ate leaves from tall trees."],
        ["Teleoceras", "🦏", "c", "neo", "l", "Teleoceras was a short-legged rhino shaped like a hippo. A whole herd was buried by volcanic ash in Nebraska."],
        ["Gomphotherium", "🐘", "c", "neo", "l", "Gomphotherium was an elephant relative with four tusks: two on top and two on its lower jaw."],
        ["Platybelodon", "🐘", "u", "neo", "l", "Platybelodon had flat lower tusks shaped like a shovel. It may have used them to strip bark and cut plants."],
        ["Deinotherium", "🐘", "r", "neo", "l", "Deinotherium was an elephant relative with tusks that curved down from its lower jaw."],
        ["Chalicotherium", "🐴", "r", "neo", "l", "Chalicotherium was a relative of horses with long claws instead of hooves. It walked on its knuckles, like a gorilla."],
        ["Daeodon", "🐗", "u", "neo", "l", "Daeodon, nicknamed the 'hell pig', was about as tall as a person at the shoulder. It looked like a giant pig but was not a true pig."],
        ["Amphicyon", "🐻", "c", "neo", "l", "Amphicyon is called a 'bear-dog' because it looked like a mix of a bear and a wolf."],
        ["Stupendemys", "🐢", "r", "neo", "w", "Stupendemys was a river turtle with a shell up to 10 feet long. Males had horns on their shells."],
        ["Purussaurus", "🐊", "e", "neo", "w", "Purussaurus was a caiman over 30 feet long that lived in South American swamps."],
        ["Phorusrhacos", "@terrorbird:#6b5a4a:#e0c08a", "u", "neo", "l", "Phorusrhacos was a 'terror bird', a fast flightless hunter about 8 feet tall with a hooked beak."],
        ["Argentavis", "🦅", "e", "neo", "a", "Argentavis was one of the biggest flying birds ever, with wings about 20 feet across."],
        ["Thylacosmilus", "🐅", "r", "neo", "l", "Thylacosmilus had saber teeth like a saber-toothed cat, but it was a relative of marsupials like kangaroos."],
        ["Livyatan", "🐋", "l", "neo", "w", "Livyatan was a relative of sperm whales with teeth over a foot long. It may have hunted other whales."],
        ["Sivatherium", "🦌", "u", "neo", "l", "Sivatherium was a giraffe relative with a short neck and wide, antler-like horns."],
        ["Woolly Mammoth", "🦣", "c", "ice", "l", "Woolly mammoths had thick fur and small ears to stay warm. A few lived on an Arctic island until about 4,000 years ago."],
        ["Columbian Mammoth", "🦣", "u", "ice", "l", "Columbian mammoths were taller than woolly mammoths. One was found at the Domebo site in Caddo County, Oklahoma."],
        ["American Mastodon", "🐘", "c", "ice", "l", "Mastodons had cone-shaped teeth for chewing twigs and leaves, unlike a mammoth's flat grinding teeth."],
        ["Woolly Rhinoceros", "🦏", "e", "ice", "l", "The woolly rhinoceros had a front horn over 3 feet long that it may have used to sweep snow off plants."],
        ["Smilodon", "🐅", "m", "ice", "l", "Smilodon, the saber-toothed cat, had canine teeth up to 11 inches long. Many fossils come from the La Brea Tar Pits."],
        ["American Lion", "🦁", "r", "ice", "l", "The American lion was bigger than lions living today. It roamed North America until about 13,000 years ago."],
        ["Dire Wolf", "🐺", "c", "ice", "l", "Dire wolves were heavier than gray wolves. Thousands have been found in the La Brea Tar Pits."],
        ["Short-faced Bear", "🐻", "e", "ice", "l", "The giant short-faced bear could stand over 10 feet tall on its back legs."],
        ["Megatherium", "🦥", "l", "ice", "l", "Megatherium was a ground sloth as big as an elephant. It could stand on its back legs to reach leaves."],
        ["Glyptodon", "@glyptodont:#7a6248:#c9a77c", "e", "ice", "l", "Glyptodon was a car-sized relative of armadillos with a shell made of over 1,000 bony plates."],
        ["Irish Elk", "🦌", "r", "ice", "l", "The Irish elk was a giant deer with antlers up to 12 feet wide."],
        ["Giant Beaver", "🦫", "c", "ice", "w", "The giant beaver was about the size of a black bear and lived in lakes and swamps."],
        ["Bison antiquus", "🦬", "c", "ice", "l", "Bison antiquus was bigger than bison today. Ice Age hunters hunted it at the Cooper site in northwest Oklahoma."],
        ["Camelops", "🐪", "c", "ice", "l", "Camelops was a camel that lived in North America until about 13,000 years ago."],
        ["Diprotodon", "🦛", "u", "ice", "l", "Diprotodon was the biggest marsupial ever, about the size of a hippo. It lived in Australia."],
        ["Teratornis", "🦅", "u", "ice", "a", "Teratornis was a huge bird of prey with wings about 12 feet across. Many were trapped in the La Brea Tar Pits."]
      ] },
    dino: { name: "Dinosaur Park", icon: "🦖", chain: 2, short: "Dinosaurs",
      when: "Mesozoic Era · 252 to 66 million years ago", blurb: "Dinosaurs on land, with flying and swimming reptiles beside them.",
      wings: [
        { id: "tri", name: "Triassic", when: "252 to 201 million years ago", bg: "linear-gradient(#f7c98b,#f4dcae 55%,#c98a4b 56%,#a3632f)" },
        { id: "jur", name: "Jurassic", when: "201 to 145 million years ago", bg: "linear-gradient(#a8dcef,#d4efd0 55%,#6aa84f 56%,#3f7a2e)" },
        { id: "cre", name: "Cretaceous", when: "145 to 66 million years ago", bg: "linear-gradient(#ffc6a3,#ffe1b8 55%,#8db35a 56%,#5b7f33)" }
      ],
      items: [
        ["Coelophysis", "🦖", "c", "tri", "l", "Coelophysis was a fast, light dinosaur about 10 feet long. Hundreds were found together at Ghost Ranch, New Mexico."],
        ["Eoraptor", "🦖", "u", "tri", "l", "Eoraptor was one of the earliest dinosaurs, about 231 million years old and only about 3 feet long."],
        ["Herrerasaurus", "🦖", "r", "tri", "l", "Herrerasaurus was one of the first big meat-eating dinosaurs, about 20 feet long."],
        ["Plateosaurus", "🦕", "c", "tri", "l", "Plateosaurus was an early long-necked plant eater. It walked on two legs, unlike later giants."],
        ["Riojasaurus", "🦕", "u", "tri", "l", "Riojasaurus was a large early plant-eating dinosaur from Argentina that walked on four legs."],
        ["Postosuchus", "🐊", "r", "tri", "l", "Postosuchus was a top predator related to crocodiles, not a dinosaur. Its fossils come from Texas and Arizona."],
        ["Desmatosuchus", "🐊", "u", "tri", "l", "Desmatosuchus was an armored plant eater with long spikes on its shoulders. It was related to crocodiles."],
        ["Placerias", "🦛", "c", "tri", "l", "Placerias was a plant eater with a beak and two tusks. It was related to the ancestors of mammals."],
        ["Lystrosaurus", "🐖", "c", "tri", "l", "Lystrosaurus survived the biggest mass extinction ever and became one of the most common land animals of the early Triassic."],
        ["Cynognathus", "🐺", "r", "tri", "l", "Cynognathus was a wolf-sized hunter related to mammals' ancestors. Finding its fossils on different continents helped show the continents moved."],
        ["Morganucodon", "🐁", "u", "tri", "l", "Morganucodon was one of the first mammals. It was about the size of a mouse."],
        ["Tanystropheus", "🦎", "e", "tri", "w", "Tanystropheus had a neck about as long as the rest of its body and tail put together."],
        ["Nothosaurus", "🐊", "c", "tri", "w", "Nothosaurus was a sea reptile that hunted fish in the water and could rest on land, like a seal."],
        ["Henodus", "🐢", "c", "tri", "w", "Henodus was a sea reptile with a flat, turtle-like shell. It was not a real turtle."],
        ["Shonisaurus", "🐋", "l", "tri", "w", "Shonisaurus was a giant ichthyosaur, a sea reptile about 50 feet long. It is Nevada's state fossil."],
        ["Eudimorphodon", "@pterosaur:#7a5a3a:#e0b070", "e", "tri", "a", "Eudimorphodon was one of the first pterosaurs. Pterosaurs were flying reptiles, not dinosaurs."],
        ["Allosaurus", "🦖", "c", "jur", "l", "Allosaurus was the top predator of its time in North America, about 30 feet long."],
        ["Saurophaganax", "🦖", "e", "jur", "l", "Saurophaganax, a giant relative of Allosaurus, was found near Kenton in the Oklahoma Panhandle."],
        ["Ceratosaurus", "🦖", "u", "jur", "l", "Ceratosaurus had a horn on its nose and bony bumps above its eyes."],
        ["Dilophosaurus", "🦖", "r", "jur", "l", "Dilophosaurus had two thin crests on its head. There is no fossil proof that it could spit venom."],
        ["Compsognathus", "🦖", "u", "jur", "l", "Compsognathus was about the size of a turkey, one of the smallest dinosaurs known."],
        ["Stegosaurus", "@stegosaur:#5f7d3e:#d9823b", "c", "jur", "l", "Stegosaurus had plates on its back and spikes on its tail. The tail spikes are nicknamed a 'thagomizer'."],
        ["Kentrosaurus", "@stegosaur:#8a7a3a:#c9c18a", "u", "jur", "l", "Kentrosaurus was a smaller cousin of Stegosaurus with long spikes on its back and tail. It was found in Tanzania."],
        ["Brachiosaurus", "🦕", "r", "jur", "l", "Brachiosaurus had front legs longer than its back legs, so it stood tall like a giraffe."],
        ["Diplodocus", "🦕", "c", "jur", "l", "Diplodocus was about 85 feet long. Its long, thin tail may have cracked like a whip."],
        ["Apatosaurus", "🦕", "c", "jur", "l", "Apatosaurus was a huge long-necked plant eater with a very thick neck."],
        ["Camarasaurus", "🦕", "c", "jur", "l", "Camarasaurus is the most common big long-necked dinosaur found in the western United States."],
        ["Mamenchisaurus", "🦕", "r", "jur", "l", "Mamenchisaurus had one of the longest necks of any animal that has ever lived."],
        ["Archaeopteryx", "🐦", "m", "jur", "a", "Archaeopteryx had feathers and wings like a bird, but teeth and a bony tail like a dinosaur."],
        ["Rhamphorhynchus", "@pterosaur:#5a6b7a:#b9c9d6", "u", "jur", "a", "Rhamphorhynchus was a pterosaur with a long tail that ended in a diamond-shaped vane."],
        ["Ichthyosaurus", "🐬", "c", "jur", "w", "Ichthyosaurus looked like a dolphin but was a reptile. Mary Anning and her brother found one of the first in England."],
        ["Liopleurodon", "@pliosaur:#3d5466:#9bb3c4", "r", "jur", "w", "Liopleurodon was a pliosaur, a sea reptile with a big head, strong jaws and four flippers."],
        ["Tyrannosaurus", "🦖", "m", "cre", "l", "Tyrannosaurus rex had one of the strongest bites of any land animal ever."],
        ["Triceratops", "@ceratopsian:#8a6b4a:#d9b88a", "r", "cre", "l", "Triceratops had three horns and a bony frill. It lived at the same time as T. rex."],
        ["Velociraptor", "🦖", "u", "cre", "l", "Velociraptor was about the size of a turkey and had feathers. It had a big curved claw on each back foot."],
        ["Deinonychus", "🦖", "r", "cre", "l", "Deinonychus was a raptor about 11 feet long. Its fossils have been found in Oklahoma."],
        ["Acrocanthosaurus", "🦖", "e", "cre", "l", "Acrocanthosaurus is Oklahoma's state dinosaur. It had tall spines along its back."],
        ["Sauroposeidon", "🦕", "e", "cre", "l", "Sauroposeidon may have been one of the tallest dinosaurs, about 60 feet tall. It was found in Atoka County, Oklahoma."],
        ["Tenontosaurus", "@hadrosaur:#7d6a4f:#c9b48a", "c", "cre", "l", "Tenontosaurus was a common plant eater with a very long tail. In Oklahoma its fossils are often found near Deinonychus."],
        ["Spinosaurus", "@sailback:#7a4a3a:#d97b4a", "l", "cre", "w", "Spinosaurus had a tall sail on its back and probably hunted fish in rivers."],
        ["Ankylosaurus", "@ankylosaur:#6b5b45:#a8957a", "r", "cre", "l", "Ankylosaurus was covered in bony armor and had a heavy club at the end of its tail."],
        ["Parasaurolophus", "@hadrosaur:#4f7a5f:#d98a5a", "u", "cre", "l", "Parasaurolophus had a long hollow crest that may have made sounds like a trumpet."],
        ["Pachycephalosaurus", "@dome:#7a5a6b:#d9b0c4", "u", "cre", "l", "Pachycephalosaurus had a dome of bone on top of its head up to about 10 inches thick."],
        ["Argentinosaurus", "🦕", "l", "cre", "l", "Argentinosaurus may have been the heaviest land animal ever, maybe over 70 tons."],
        ["Pteranodon", "@pterosaur:#8a6a5a:#e8c9a8", "c", "cre", "a", "Pteranodon was a toothless pterosaur with a long crest. Many fossils come from Kansas, which was under a shallow sea."],
        ["Quetzalcoatlus", "@pterosaur:#a0524a:#f0b37a", "l", "cre", "a", "Quetzalcoatlus was one of the biggest flying animals ever, with wings about 35 feet across. It was found in Texas."],
        ["Mosasaurus", "🐊", "e", "cre", "w", "Mosasaurus was a giant sea reptile about 50 feet long, related to lizards and snakes."],
        ["Elasmosaurus", "@plesiosaur:#4a6a7a:#a8c9d6", "u", "cre", "w", "Elasmosaurus had 72 bones in its neck, more than any other animal known."]
      ] },
    seas: { name: "Ancient Seas", icon: "🦈", chain: 3, short: "Ancient Seas",
      when: "Devonian and Carboniferous Periods · 419 to 299 million years ago", blurb: "The Age of Fishes, then giant bugs in coal swamps.",
      wings: [
        { id: "dev", name: "Devonian", when: "419 to 359 million years ago (the Age of Fishes)", bg: "linear-gradient(#2a7fb0,#155a86 60%,#0b3a5c 88%,#c9b07a 89%,#9c8452)" },
        { id: "car", name: "Carboniferous", when: "359 to 299 million years ago (coal swamps)", bg: "linear-gradient(#b9d9a0,#8fbf6a 50%,#4a7a3a 56%,#3a5a6a 70%,#2a4050)" }
      ],
      items: [
        ["Dunkleosteus", "@placoderm:#4a5a6a:#c9b89a", "m", "dev", "w", "Dunkleosteus was an armored fish over 10 feet long. Instead of teeth it had sharp bony plates that cut like scissors."],
        ["Coccosteus", "@placoderm:#6a6a5a:#d6c9a8", "c", "dev", "w", "Coccosteus was a small armored fish related to Dunkleosteus. Its jaws could open very wide."],
        ["Bothriolepis", "@placoderm:#7a6a4a:#c9b07a", "u", "dev", "w", "Bothriolepis had armor on its front half and fins covered in bony plates, like little arms."],
        ["Titanichthys", "@placoderm:#3a4a5a:#9aaab9", "e", "dev", "w", "Titanichthys was a giant armored fish that probably ate tiny food by filtering water, like a whale shark."],
        ["Materpiscis", "@placoderm:#6a5a7a:#c9b9d9", "r", "dev", "w", "Materpiscis, the 'mother fish', was found with an unborn baby inside. It is one of the oldest signs of live birth."],
        ["Cephalaspis", "@placoderm:#5a5040:#c4b48c", "c", "dev", "w", "Cephalaspis was a fish with no jaws and a bony head shield shaped like a horseshoe."],
        ["Pteraspis", "@placoderm:#4a5a4a:#aab99a", "u", "dev", "w", "Pteraspis was a jawless fish with a pointed armored snout and a spine on its back."],
        ["Cladoselache", "🦈", "u", "dev", "w", "Cladoselache was one of the earliest sharks. Fossils from Ohio even show its muscles."],
        ["Eusthenopteron", "🐟", "c", "dev", "w", "Eusthenopteron was a lobe-finned fish with bones in its fins like the bones in your arms."],
        ["Panderichthys", "🐟", "u", "dev", "w", "Panderichthys was a fish with a flat head like a crocodile, a step toward four-legged animals."],
        ["Tiktaalik", "🐊", "l", "dev", "w", "Tiktaalik was a fish with a neck and strong fins it could prop itself up on. It lived about 375 million years ago."],
        ["Acanthostega", "🦎", "r", "dev", "w", "Acanthostega had four legs with eight fingers on each front foot, but it still lived in water."],
        ["Ichthyostega", "🦎", "r", "dev", "l", "Ichthyostega was one of the first animals with four legs that could crawl onto land."],
        ["Hyneria", "🐟", "r", "dev", "w", "Hyneria was a lobe-finned fish about 10 feet long. Its fossils were found in Pennsylvania."],
        ["Dipterus", "🐟", "c", "dev", "w", "Dipterus was an early lungfish. Lungfish living today can still breathe air."],
        ["Jaekelopterus", "🦂", "l", "dev", "w", "Jaekelopterus was a sea scorpion about 8 feet long, one of the biggest arthropods ever."],
        ["Phacops", "@trilobite:#6b5a45:#c9b48f", "c", "dev", "w", "Phacops was a trilobite with big eyes made of crystal lenses. It could roll up into a ball."],
        ["Walliserops", "@trilobite:#7a4a3a:#d9a07a", "e", "dev", "w", "Walliserops was a trilobite with a long three-pronged spike on its head, like a trident."],
        ["Manticoceras", "@ammonite:#9a7a5a:#e0c9a0", "u", "dev", "w", "Manticoceras was an early ammonoid with a coiled shell. Its fossils help scientists date Devonian rocks."],
        ["Sea Lily (crinoid)", "@crinoid:#a0526a:#f0a0b9", "c", "dev", "w", "Crinoids, or sea lilies, are animals, not plants. Pieces of their stems are common fossils in Oklahoma."],
        ["Favosites", "🪸", "c", "dev", "w", "Favosites was a coral that grew in a honeycomb pattern. It helped build ancient reefs."],
        ["Archaeopteris", "🌲", "u", "dev", "l", "Archaeopteris was one of the first trees with wood and leaves like modern trees. It formed the first forests."],
        ["Prototaxites", "🍄", "r", "dev", "l", "Prototaxites was a giant fungus up to 26 feet tall, taller than any plant on land at the time."],
        ["Rhynia", "🌱", "c", "dev", "l", "Rhynia was a small early land plant with no leaves or roots. Its fossils come from Scotland."],
        ["Meganeura", "@dragonfly:#3a7a6a:#9ad9c9", "m", "car", "a", "Meganeura was a dragonfly-like insect with wings over 2 feet across. The air then had more oxygen than today."],
        ["Arthropleura", "🐛", "l", "car", "l", "Arthropleura was a millipede relative over 8 feet long, the biggest bug-like animal ever on land."],
        ["Pulmonoscorpius", "🦂", "r", "car", "l", "Pulmonoscorpius was a scorpion about 2 feet long that lived on land."],
        ["Megarachne", "🕷️", "e", "car", "w", "Megarachne was first thought to be a giant spider. Scientists later showed it was a sea scorpion."],
        ["Hylonomus", "🦎", "e", "car", "l", "Hylonomus is one of the oldest known reptiles. Its fossils were found inside old tree stumps in Nova Scotia."],
        ["Petrolacosaurus", "🦎", "r", "car", "l", "Petrolacosaurus was a small reptile found in Kansas. It was an early relative of dinosaurs and lizards."],
        ["Archaeothyris", "🦎", "u", "car", "l", "Archaeothyris was a small animal on the family line that later led to mammals."],
        ["Edaphosaurus", "@sailback:#6a7a4a:#d9c06a", "e", "car", "l", "Edaphosaurus was a plant eater with a sail on its back. It was not a dinosaur; it lived long before them."],
        ["Diplocaulus", "🦎", "u", "car", "w", "Diplocaulus was an amphibian with a head shaped like a boomerang. Its fossils are common in Texas."],
        ["Amphibamus", "🐸", "c", "car", "w", "Amphibamus was a small amphibian that may be related to the ancestors of frogs and salamanders."],
        ["Crassigyrinus", "🐊", "r", "car", "w", "Crassigyrinus was a water-dwelling animal about 6 feet long with tiny legs and big jaws."],
        ["Proterogyrinus", "🐊", "u", "car", "w", "Proterogyrinus was an early four-legged animal that hunted in swamps. It is West Virginia's state fossil."],
        ["Edestus", "🦈", "e", "car", "w", "Edestus was a shark relative with teeth in a curved row like a saw blade."],
        ["Stethacanthus", "🦈", "u", "car", "w", "Stethacanthus was a shark with a fin on its back shaped like an anvil."],
        ["Falcatus", "🦈", "r", "car", "w", "Male Falcatus sharks had a long spine that curved forward over their heads."],
        ["Bandringa", "🦈", "c", "car", "w", "Bandringa was a shark with a long snout. Its young grew up in swamps and moved to the sea."],
        ["Rhizodus", "🐟", "r", "car", "w", "Rhizodus was a huge lobe-finned fish with fangs up to 9 inches long."],
        ["Tully Monster", "🪱", "l", "car", "w", "The Tully monster had eyes on a bar and a long snout with a claw. It is Illinois's state fossil, and scientists still debate what it was."],
        ["Essexella", "🪼", "c", "car", "w", "Essexella was a jellyfish. Soft animals are rare fossils, but many were found at Mazon Creek, Illinois."],
        ["Lepidodendron", "🌲", "c", "car", "l", "Lepidodendron was a 'scale tree' over 100 feet tall. Plants like it formed much of the coal we use today."],
        ["Calamites", "🎋", "c", "car", "l", "Calamites was a giant horsetail plant that grew as tall as a house in coal swamps."],
        ["Medullosa", "🌿", "u", "car", "l", "Medullosa was a seed fern, a plant with fern-like leaves that made seeds."],
        ["Archimylacris", "🪳", "c", "car", "l", "Archimylacris was a 'roachoid', an early relative of cockroaches. Roachoids were common in coal swamps."],
        ["Goniatites", "@ammonite:#8a6a4a:#d9b98a", "u", "car", "w", "Goniatites was an ammonoid with zig-zag lines on its shell. It helps scientists tell the age of Carboniferous rocks."]
      ] },
    cambrian: { name: "Cambrian Explosion", icon: "🦐", chain: 4, short: "Cambrian",
      when: "Cambrian Period · 539 to 485 million years ago", blurb: "When most big groups of animals first show up in the fossil record.",
      wings: [
        { id: "hunt", name: "Hunters and swimmers", when: "Cambrian seas", bg: "linear-gradient(#5fb0d0,#2f7fa6 60%,#1d5a7a 88%,#b9a77a 89%,#8f7f55)" },
        { id: "crawl", name: "Sea floor crawlers", when: "Cambrian sea floor", bg: "linear-gradient(#4f9fbf,#2a6f8f 55%,#c4b080 80%,#9c8a5a)" },
        { id: "filter", name: "Filter feeders and first fish", when: "Cambrian reefs, plus a few older surprises", bg: "linear-gradient(#7fc9d9,#3f8fa9 60%,#2a6a80 86%,#d0bf8a 87%,#a8955f)" }
      ],
      items: [
        ["Anomalocaris", "@radiodont:#a0523a:#f0a070", "m", "hunt", "w", "Anomalocaris was a top predator of the Cambrian seas, with two spiny grabbing arms and big eyes."],
        ["Amplectobelua", "@radiodont:#7a4a6a:#d9a0c9", "e", "hunt", "w", "Amplectobelua was a radiodont from China with front arms that worked like pincers."],
        ["Hurdia", "@radiodont:#4a6a7a:#a0c9d9", "r", "hunt", "w", "Hurdia had a big shell on its head shaped like a hood. Pieces of it were once thought to be different animals."],
        ["Peytoia", "@radiodont:#6a7a4a:#c9d9a0", "u", "hunt", "w", "Peytoia had a round mouth ringed with plates, like a pineapple slice."],
        ["Cambroraster", "@radiodont:#7a6a3a:#e0c97a", "r", "hunt", "w", "Cambroraster had a wide head shield like a horseshoe crab and raked through mud for food."],
        ["Titanokorys", "@radiodont:#5a3a2a:#c98a6a", "l", "hunt", "w", "Titanokorys was about 1.5 feet long, a giant compared to most Cambrian animals."],
        ["Opabinia", "@opabinia:#6a5a8a:#c9b9f0", "l", "hunt", "w", "Opabinia had five eyes and a long nozzle with a claw at the end. People laughed when they first saw a drawing of it."],
        ["Nectocaris", "🦑", "r", "hunt", "w", "Nectocaris had a flat body, fins and two tentacles. Scientists still debate whether it was related to squids."],
        ["Waptia", "🦐", "c", "hunt", "w", "Waptia was a shrimp-like animal. Fossils show it carried its eggs under its shell, one of the oldest signs of parents caring for young."],
        ["Isoxys", "🦐", "u", "hunt", "w", "Isoxys had a two-part shell and huge eyes for spotting prey while it swam."],
        ["Leanchoilia", "🦐", "c", "hunt", "w", "Leanchoilia had long whip-like feelers on its front claws."],
        ["Yohoia", "🦐", "c", "hunt", "w", "Yohoia was a small swimmer with a pair of grabbing claws near its head."],
        ["Odaraia", "🦐", "u", "hunt", "w", "Odaraia had a tube-shaped shell and a tail with three fins. It probably swam upside down."],
        ["Kylinxia", "🦐", "e", "hunt", "w", "Kylinxia had five eyes like Opabinia. It helped scientists learn how arthropods evolved."],
        ["Fuxianhuia", "🦐", "u", "hunt", "w", "Fuxianhuia is an early arthropod from China. One fossil even shows parts of its brain."],
        ["Kerygmachela", "🐛", "r", "hunt", "w", "Kerygmachela was a worm-like animal with flaps for swimming and long front arms. It was found in Greenland."],
        ["Olenoides", "@trilobite:#5a4a3a:#b9a080", "u", "crawl", "w", "Olenoides is a trilobite whose fossils show its legs and antennae, which are rarely preserved."],
        ["Elrathia", "@trilobite:#4a4a4a:#a0a0a0", "c", "crawl", "w", "Elrathia kingii is one of the most common trilobite fossils. Many come from Utah."],
        ["Paradoxides", "@trilobite:#6a4a3a:#c99a7a", "r", "crawl", "w", "Paradoxides was one of the biggest trilobites, sometimes over a foot long."],
        ["Redlichia", "@trilobite:#7a6a4a:#d9c99a", "c", "crawl", "w", "Redlichia was one of the earliest trilobites, with big crescent-shaped eyes."],
        ["Ogygopsis", "@trilobite:#3a4a5a:#9aaabb", "c", "crawl", "w", "Ogygopsis is a trilobite so common near the Burgess Shale in Canada that a mountain slope is covered with its fossils."],
        ["Naraoia", "@trilobite:#8a7a5a:#e0d0a8", "u", "crawl", "w", "Naraoia was a trilobite relative with a soft shell and no eyes."],
        ["Marrella", "🦐", "c", "crawl", "w", "Marrella is the most common animal in the Burgess Shale. Over 25,000 have been found."],
        ["Sidneyia", "🦂", "r", "crawl", "w", "Sidneyia was a predator. Fossils of its gut hold pieces of trilobites and shells it ate."],
        ["Burgessia", "🦐", "c", "crawl", "w", "Burgessia was a small arthropod with a round shield and a long tail spine."],
        ["Sanctacaris", "🦀", "e", "crawl", "w", "Sanctacaris, nicknamed 'Santa Claws', may be an early relative of spiders and scorpions."],
        ["Emeraldella", "🦐", "u", "crawl", "w", "Emeraldella was an arthropod with long antennae and a long tail spine."],
        ["Hallucigenia", "🐛", "l", "crawl", "w", "Hallucigenia was first drawn upside down, walking on its spines! Its legs were found later."],
        ["Aysheaia", "🐛", "u", "crawl", "w", "Aysheaia was a velvet worm relative that may have lived on and eaten sponges."],
        ["Wiwaxia", "@wiwaxia:#6a5a3a:#c9b07a", "r", "crawl", "w", "Wiwaxia was a small slug-like animal covered with scales and tall spines for protection."],
        ["Ottoia", "🪱", "c", "crawl", "w", "Ottoia was a burrowing worm. Some fossils have other Ottoia inside them, so it may have eaten its own kind."],
        ["Odontogriphus", "🐌", "r", "crawl", "w", "Odontogriphus was a flat, slug-like animal with a toothed tongue, like a snail's."],
        ["Archaeocyathid", "@sponge:#b0805a:#f0c9a0", "c", "filter", "w", "Archaeocyathids were cup-shaped sponges that built the first animal reefs."],
        ["Vauxia", "@sponge:#7a8a5a:#c9d9a0", "c", "filter", "w", "Vauxia was a branching sponge from the Burgess Shale in Canada."],
        ["Choia", "@sponge:#9a6a8a:#e0b0d0", "u", "filter", "w", "Choia was a small sponge with long spines that stuck out like a starburst."],
        ["Dinomischus", "@crinoid:#8a7a4a:#e0d090", "u", "filter", "w", "Dinomischus looked like a flower on a stalk and used its petals to catch food from the water."],
        ["Eldonia", "🪼", "c", "filter", "w", "Eldonia was a disk-shaped animal once thought to be a jellyfish. Scientists are still learning what it was related to."],
        ["Ctenorhabdotus", "🪼", "u", "filter", "w", "Ctenorhabdotus was a comb jelly. Comb jellies swim by beating rows of tiny hairs."],
        ["Lingulella", "🐚", "c", "filter", "w", "Lingulella was a brachiopod. Its close relative Lingula still lives today, over 500 million years later."],
        ["Helicoplacus", "🐚", "r", "filter", "w", "Helicoplacus was an early relative of sea stars with plates arranged in a spiral."],
        ["Pikaia", "🐟", "e", "filter", "w", "Pikaia had a notochord, a stiff rod along its back. Animals with backbones, including you, have one before birth too."],
        ["Metaspriggina", "🐟", "r", "filter", "w", "Metaspriggina was one of the earliest fish, with two eyes and gills held up by arches."],
        ["Haikouichthys", "🐟", "e", "filter", "w", "Haikouichthys is one of the oldest known fish, about 518 million years old. It had no jaws."],
        ["Myllokunmingia", "🐟", "u", "filter", "w", "Myllokunmingia was an early jawless fish from China, only about an inch long."],
        ["Canadaspis", "🦐", "c", "filter", "w", "Canadaspis was a shrimp-like animal that walked on the sea floor, stirring up mud to find food."],
        ["Dickinsonia", "@dickinsonia:#b07a5a:#f0c9a8", "l", "filter", "w", "Dickinsonia lived about 558 million years ago. Chemicals saved in its fossils show it was an animal.", "Ediacaran Period, before the Cambrian"],
        ["Charnia", "@frond:#7a8a4a:#c9d98a", "e", "filter", "w", "Charnia was a frond-shaped living thing. A 15-year-old girl first found it in England.", "Ediacaran Period, before the Cambrian"],
        ["Stromatolite", "🪨", "m", "filter", "w", "Stromatolites are layered rocks built by tiny bacteria. Some are about 3.5 billion years old, among the oldest signs of life.", "From 3.5 billion years ago to today"]
      ] }
  };

  /* ---------- Periodic Table: [Z, symbol, name, category, rarity, fact] ---------- */
  var CAT = { am: ["Alkali metal", "#ff8a65"], ae: ["Alkaline earth metal", "#ffcc80"], tm: ["Transition metal", "#f8bbd0"], pt: ["Post-transition metal", "#b0bec5"],
    ml: ["Metalloid", "#c5e1a5"], nm: ["Nonmetal", "#80deea"], hl: ["Halogen", "#fff59d"], ng: ["Noble gas", "#b39ddb"], la: ["Lanthanide", "#f48fb1"], ac: ["Actinide", "#ce93d8"], sh: ["Superheavy (made in a lab)", "#cfd8dc"] };
  var EL = [
    [1, "H", "Hydrogen", "nm", "c", "The lightest and most common element in the universe. Stars like the Sun shine by fusing hydrogen."],
    [2, "He", "Helium", "ng", "c", "Helium is lighter than air, so it makes balloons float. It was found in the Sun before it was found on Earth."],
    [3, "Li", "Lithium", "am", "u", "Lithium is a soft metal used in rechargeable batteries for phones and electric cars."],
    [4, "Be", "Beryllium", "ae", "u", "Beryllium is light and stiff. The James Webb Space Telescope's mirrors are made of it."],
    [5, "B", "Boron", "ml", "u", "Boron is used in heat-proof glass for baking dishes and lab beakers."],
    [6, "C", "Carbon", "nm", "c", "Carbon is in every living thing. Diamond and pencil graphite are both pure carbon."],
    [7, "N", "Nitrogen", "nm", "c", "Nitrogen makes up about 78% of the air you breathe."],
    [8, "O", "Oxygen", "nm", "c", "Oxygen makes up about 21% of air. Your cells use it to release energy from food."],
    [9, "F", "Fluorine", "hl", "u", "Fluorine is the most reactive element. Fluoride in toothpaste helps protect teeth."],
    [10, "Ne", "Neon", "ng", "c", "Neon glows red-orange in signs when electricity passes through it."],
    [11, "Na", "Sodium", "am", "c", "Sodium is a soft metal that reacts strongly with water. With chlorine it makes table salt."],
    [12, "Mg", "Magnesium", "ae", "c", "Magnesium burns with a bright white light and is used in fireworks."],
    [13, "Al", "Aluminum", "pt", "c", "Aluminum is the most common metal in Earth's crust. It is used in cans and foil."],
    [14, "Si", "Silicon", "ml", "c", "Silicon is the main element in sand and many rocks, and it is used to make computer chips."],
    [15, "P", "Phosphorus", "nm", "c", "Phosphorus is in your bones, teeth and DNA. It is also on the striking strip of matchboxes."],
    [16, "S", "Sulfur", "nm", "c", "Sulfur is a yellow element found near volcanoes. Rotten eggs smell because of sulfur compounds."],
    [17, "Cl", "Chlorine", "hl", "c", "Chlorine keeps swimming pools clean. With sodium it makes table salt."],
    [18, "Ar", "Argon", "ng", "c", "Argon is a noble gas that makes up almost 1% of air. It is used inside some light bulbs."],
    [19, "K", "Potassium", "am", "c", "Potassium helps your nerves and muscles work. Bananas have a lot of it."],
    [20, "Ca", "Calcium", "ae", "c", "Calcium makes your bones and teeth strong. It is also in limestone and seashells."],
    [21, "Sc", "Scandium", "tm", "r", "Scandium is mixed with aluminum to make light, strong parts for bikes and baseball bats."],
    [22, "Ti", "Titanium", "tm", "u", "Titanium is strong, light and doesn't rust. It is used in airplanes and artificial joints."],
    [23, "V", "Vanadium", "tm", "r", "Vanadium makes steel tougher. It is used in strong tools like wrenches."],
    [24, "Cr", "Chromium", "tm", "u", "Chromium makes stainless steel shiny and keeps it from rusting. It also makes rubies red."],
    [25, "Mn", "Manganese", "tm", "u", "Manganese is used to make steel and is in many batteries."],
    [26, "Fe", "Iron", "tm", "c", "Iron is the main metal in steel. Earth's core is mostly iron, and your blood uses it to carry oxygen."],
    [27, "Co", "Cobalt", "tm", "u", "Cobalt is used in batteries and magnets. Cobalt blue is a deep blue color for glass and paint."],
    [28, "Ni", "Nickel", "tm", "c", "Nickel is in the U.S. 5-cent coin and in Earth's core."],
    [29, "Cu", "Copper", "tm", "c", "Copper carries electricity well and is used in wires. The Statue of Liberty is covered in copper."],
    [30, "Zn", "Zinc", "tm", "c", "Zinc coats steel to keep it from rusting. Pennies made since 1982 are mostly zinc."],
    [31, "Ga", "Gallium", "pt", "r", "Gallium is a metal that can melt in your hand. It is used in LED lights."],
    [32, "Ge", "Germanium", "ml", "r", "Germanium was used in some of the first transistors, the tiny switches in electronics."],
    [33, "As", "Arsenic", "ml", "r", "Arsenic is a poison. Tiny amounts are used in some electronics."],
    [34, "Se", "Selenium", "nm", "r", "Selenium is used in solar cells. Your body needs a tiny amount of it."],
    [35, "Br", "Bromine", "hl", "u", "Bromine is one of only two elements that are liquid at room temperature. It is a red-brown liquid."],
    [36, "Kr", "Krypton", "ng", "u", "Krypton is a real noble gas used in some bright lights, not just a planet in comic books."],
    [37, "Rb", "Rubidium", "am", "r", "Rubidium is used in very accurate atomic clocks, including some in GPS satellites."],
    [38, "Sr", "Strontium", "ae", "u", "Strontium makes fireworks glow bright red."],
    [39, "Y", "Yttrium", "tm", "r", "Yttrium is used in LEDs and lasers. It is named after a village in Sweden."],
    [40, "Zr", "Zirconium", "tm", "r", "Zirconium resists heat and rust. Cubic zirconia is a gem made from it that looks like diamond."],
    [41, "Nb", "Niobium", "tm", "r", "Niobium is used in superconducting magnets, like the ones in MRI machines."],
    [42, "Mo", "Molybdenum", "tm", "r", "Molybdenum makes steel very strong and is used in jet engine parts."],
    [43, "Tc", "Technetium", "tm", "e", "Technetium was the first element made by people, in 1937. Doctors use it in medical scans."],
    [44, "Ru", "Ruthenium", "tm", "e", "Ruthenium is a hard, rare metal used in electronics and to make other metals harder."],
    [45, "Rh", "Rhodium", "tm", "e", "Rhodium is one of the most expensive metals. It helps clean car exhaust."],
    [46, "Pd", "Palladium", "tm", "r", "Palladium is used in catalytic converters to clean car exhaust."],
    [47, "Ag", "Silver", "tm", "u", "Silver carries electricity and heat better than any other element."],
    [48, "Cd", "Cadmium", "tm", "r", "Cadmium is used in some batteries and bright yellow paints. It is toxic."],
    [49, "In", "Indium", "pt", "r", "Indium is used in touchscreens. A thin clear layer of it lets the screen carry electricity."],
    [50, "Sn", "Tin", "pt", "u", "Tin mixed with copper makes bronze. 'Tin cans' are mostly steel with a thin tin coating."],
    [51, "Sb", "Antimony", "ml", "r", "Antimony helps make materials flame resistant. Ancient Egyptians used it in eye makeup."],
    [52, "Te", "Tellurium", "ml", "e", "Tellurium is a rare element used in some solar panels."],
    [53, "I", "Iodine", "hl", "u", "Iodine is added to table salt because your thyroid gland needs it."],
    [54, "Xe", "Xenon", "ng", "u", "Xenon is used in very bright lamps and in ion engines that push some spacecraft."],
    [55, "Cs", "Cesium", "am", "r", "Cesium atomic clocks are used to define the length of one second."],
    [56, "Ba", "Barium", "ae", "u", "Barium makes fireworks green. Doctors use a barium drink to see the stomach on X-rays."],
    [57, "La", "Lanthanum", "la", "r", "Lanthanum is used in camera lenses and in batteries for hybrid cars."],
    [58, "Ce", "Cerium", "la", "r", "Cerium is in the 'flint' of lighters that makes sparks."],
    [59, "Pr", "Praseodymium", "la", "e", "Praseodymium is used in welders' goggles to block bright yellow light."],
    [60, "Nd", "Neodymium", "la", "r", "Neodymium makes the strongest permanent magnets, used in earbuds and electric motors."],
    [61, "Pm", "Promethium", "la", "l", "Promethium is radioactive and almost never found in nature. It was once used in glowing paint."],
    [62, "Sm", "Samarium", "la", "e", "Samarium is used to make strong magnets that keep working when hot."],
    [63, "Eu", "Europium", "la", "e", "Europium glows red and is used in screens and in the anti-fake marks on euro bills."],
    [64, "Gd", "Gadolinium", "la", "e", "Gadolinium helps doctors see more clearly in MRI scans."],
    [65, "Tb", "Terbium", "la", "e", "Terbium glows green and is used in screens and lights."],
    [66, "Dy", "Dysprosium", "la", "e", "Dysprosium is added to magnets in electric car motors so they keep working when hot."],
    [67, "Ho", "Holmium", "la", "e", "Holmium can be used to make the strongest magnetic fields of any element."],
    [68, "Er", "Erbium", "la", "e", "Erbium is used in fiber-optic cables that carry internet signals."],
    [69, "Tm", "Thulium", "la", "e", "Thulium is one of the rarest lanthanides. It is used in some portable X-ray machines."],
    [70, "Yb", "Ytterbium", "la", "e", "Ytterbium is used in some of the most accurate clocks in the world."],
    [71, "Lu", "Lutetium", "la", "e", "Lutetium is one of the rarest lanthanides. It is used in some cancer treatments."],
    [72, "Hf", "Hafnium", "tm", "e", "Hafnium absorbs neutrons and is used in control rods in nuclear reactors."],
    [73, "Ta", "Tantalum", "tm", "r", "Tantalum is used in tiny parts called capacitors in phones and computers."],
    [74, "W", "Tungsten", "tm", "u", "Tungsten has the highest melting point of any metal. It was used in light bulb filaments."],
    [75, "Re", "Rhenium", "tm", "e", "Rhenium was one of the last natural elements found, in 1925. It is used in jet engines."],
    [76, "Os", "Osmium", "tm", "e", "Osmium is the densest element found in nature."],
    [77, "Ir", "Iridium", "tm", "e", "Iridium is rare on Earth but common in meteorites. A layer of it helped show that an asteroid hit Earth when the dinosaurs died out."],
    [78, "Pt", "Platinum", "tm", "r", "Platinum is a precious metal used in jewelry and to clean car exhaust."],
    [79, "Au", "Gold", "tm", "e", "Gold does not rust or tarnish. All the gold ever mined would fit in a cube about 72 feet on each side."],
    [80, "Hg", "Mercury", "tm", "u", "Mercury is the only metal that is liquid at room temperature."],
    [81, "Tl", "Thallium", "pt", "r", "Thallium is very toxic. It is used in some electronics and special glass."],
    [82, "Pb", "Lead", "pt", "u", "Lead is heavy and blocks X-rays. It is toxic, so it was taken out of paint and gasoline."],
    [83, "Bi", "Bismuth", "pt", "u", "Bismuth grows colorful stair-step crystals. It is in some stomach medicine."],
    [84, "Po", "Polonium", "pt", "l", "Polonium is very radioactive. Marie and Pierre Curie discovered it and named it after Poland."],
    [85, "At", "Astatine", "hl", "l", "Astatine is one of the rarest natural elements. Only a tiny amount exists in Earth's crust at any time."],
    [86, "Rn", "Radon", "ng", "r", "Radon is a radioactive gas that can seep into basements from the ground."],
    [87, "Fr", "Francium", "am", "l", "Francium is extremely rare and radioactive. Only tiny amounts have ever been made."],
    [88, "Ra", "Radium", "ae", "l", "Radium glows faintly. It was once used to paint glowing clock dials before people knew it was dangerous."],
    [89, "Ac", "Actinium", "ac", "l", "Actinium is so radioactive that it glows blue in the dark."],
    [90, "Th", "Thorium", "ac", "r", "Thorium is radioactive and could someday be used as fuel for nuclear power."],
    [91, "Pa", "Protactinium", "ac", "l", "Protactinium is one of the rarest and most expensive natural elements."],
    [92, "U", "Uranium", "ac", "e", "Uranium is the fuel used in most nuclear power plants."],
    [93, "Np", "Neptunium", "ac", "l", "Neptunium was the first element heavier than uranium to be made. It is named after Neptune."],
    [94, "Pu", "Plutonium", "ac", "l", "Plutonium powers some spacecraft, like the Curiosity rover on Mars."],
    [95, "Am", "Americium", "ac", "l", "Americium is used in most smoke detectors."],
    [96, "Cm", "Curium", "ac", "l", "Curium is named after Marie and Pierre Curie. It has powered science tools on Mars rovers."],
    [97, "Bk", "Berkelium", "ac", "l", "Berkelium is named after Berkeley, California, where it was first made."],
    [98, "Cf", "Californium", "ac", "l", "Californium is used to help start nuclear reactors and to search for gold and oil."],
    [99, "Es", "Einsteinium", "ac", "l", "Einsteinium was first found in the dust from the first hydrogen bomb test. It is named after Albert Einstein."],
    [100, "Fm", "Fermium", "ac", "l", "Fermium was also found in hydrogen bomb test dust. It is named after scientist Enrico Fermi."],
    [101, "Md", "Mendelevium", "ac", "m", "Mendelevium is named after Dmitri Mendeleev, who made the first periodic table."],
    [102, "No", "Nobelium", "ac", "m", "Nobelium is named after Alfred Nobel, who started the Nobel Prizes."],
    [103, "Lr", "Lawrencium", "ac", "m", "Lawrencium is named after Ernest Lawrence, who invented a machine called the cyclotron."],
    [104, "Rf", "Rutherfordium", "sh", "m", "Rutherfordium is named after Ernest Rutherford, who discovered the atom's nucleus."],
    [105, "Db", "Dubnium", "sh", "m", "Dubnium is named after Dubna, Russia. Scientists make only a few atoms of it at a time."],
    [106, "Sg", "Seaborgium", "sh", "m", "Seaborgium is named after Glenn Seaborg, who helped discover 10 elements."],
    [107, "Bh", "Bohrium", "sh", "m", "Bohrium is named after Niels Bohr, who made a famous model of the atom."],
    [108, "Hs", "Hassium", "sh", "m", "Hassium is named after Hesse, a state in Germany. It is made one atom at a time."],
    [109, "Mt", "Meitnerium", "sh", "m", "Meitnerium is named after Lise Meitner, who helped discover nuclear fission."],
    [110, "Ds", "Darmstadtium", "sh", "m", "Darmstadtium is named after the city of Darmstadt, Germany, where it was first made."],
    [111, "Rg", "Roentgenium", "sh", "m", "Roentgenium is named after Wilhelm Röntgen, who discovered X-rays."],
    [112, "Cn", "Copernicium", "sh", "m", "Copernicium is named after Copernicus, who said Earth goes around the Sun."],
    [113, "Nh", "Nihonium", "sh", "m", "Nihonium was the first element discovered in Asia. 'Nihon' means Japan."],
    [114, "Fl", "Flerovium", "sh", "m", "Flerovium is named after a lab in Russia. Its atoms fall apart within seconds."],
    [115, "Mc", "Moscovium", "sh", "m", "Moscovium is named after the Moscow region of Russia. It lasts less than a second."],
    [116, "Lv", "Livermorium", "sh", "m", "Livermorium is named after a lab in Livermore, California."],
    [117, "Ts", "Tennessine", "sh", "m", "Tennessine is named after Tennessee, home of a lab that helped make it."],
    [118, "Og", "Oganesson", "sh", "m", "Oganesson has the most protons of any known element, 118. Only a handful of its atoms have ever been made."]
  ];
  var GAS = { H: 1, He: 1, N: 1, O: 1, F: 1, Ne: 1, Cl: 1, Ar: 1, Kr: 1, Xe: 1, Rn: 1 }, LIQ = { Br: 1, Hg: 1 };
  /* grid spot: [row, column]; lanthanides and actinides go in rows 9 and 10 */
  function elPos(z) {
    if (z === 1) return [1, 1]; if (z === 2) return [1, 18];
    if (z <= 10) return [2, z <= 4 ? z - 2 : z + 8]; if (z <= 18) return [3, z <= 12 ? z - 10 : z];
    if (z <= 36) return [4, z - 18]; if (z <= 54) return [5, z - 36];
    if (z >= 57 && z <= 71) return [9, z - 54]; if (z >= 89 && z <= 103) return [10, z - 86];
    if (z <= 86) return [6, z <= 56 ? z - 54 : z - 68]; return [7, z <= 88 ? z - 86 : z - 100];
  }

  /* ---------- Space: [name, look, rarity, group, fact] ---------- */
  var SG = { ss: "The Sun and planets", mo: "Moons", sm: "Dwarf planets, asteroids and comets", st: "Stars and star patterns", ds: "Deep space", sc: "Telescopes and spacecraft" };
  var SPACE = [
    ["Sun", "@star:#ffb300:#fff176", "c", "ss", "The Sun is a star. About 1.3 million Earths could fit inside it."],
    ["Mercury", "@planet:#9e9e9e:#cfcfcf", "c", "ss", "Mercury is the closest planet to the Sun and the smallest planet. A year there is only 88 Earth days."],
    ["Venus", "@planet:#e0b96a:#f6dfa4", "c", "ss", "Venus is the hottest planet because its thick clouds trap heat. It spins the opposite way from most planets."],
    ["Earth", "@earth:#2f7ed8:#4caf50", "c", "ss", "Earth is the only planet known to have life. About 71% of it is covered by water."],
    ["Mars", "@planet:#c1440e:#e8774a", "c", "ss", "Mars is red because its soil has iron oxide, which is rust. It has the tallest volcano in the solar system."],
    ["Jupiter", "@banded:#c99a6a:#f0d9b5", "c", "ss", "Jupiter is the largest planet. Its Great Red Spot is a storm bigger than Earth."],
    ["Saturn", "@ringed:#e3c27a:#f6e3b0", "c", "ss", "Saturn's rings are made of ice and rock. It is so light for its size that it would float in a giant bathtub."],
    ["Uranus", "@ringed:#7fd6e0:#b9eef2", "c", "ss", "Uranus spins on its side, so it rolls around the Sun like a ball."],
    ["Neptune", "@planet:#2f5ccf:#6f8ff0", "c", "ss", "Neptune has the fastest winds in the solar system, over 1,200 miles per hour."],
    ["Moon", "@moon:#bdbdbd:#e8e8e8", "c", "mo", "The Moon's pull causes ocean tides. We always see the same side of it from Earth."],
    ["Polaris", "@star:#fff3c4:#ffffff", "c", "st", "Polaris, the North Star, sits almost right above Earth's North Pole, so it helps people find north."],
    ["Sirius", "@star:#cfe3ff:#ffffff", "c", "st", "Sirius is the brightest star in our night sky. It is about 8.6 light-years away."],
    ["Big Dipper", "@dipper:#ffffff:#9fc5ff", "c", "st", "The Big Dipper is part of the constellation Ursa Major. Its two end stars point to Polaris."],
    ["Orion", "@orion:#ffffff:#9fc5ff", "c", "st", "Orion is a constellation that looks like a hunter. You can see it on winter evenings."],
    ["Pluto", "@pluto:#c9a98a:#f0e0cc", "u", "sm", "Pluto was called a planet until 2006. Now it is a dwarf planet with a heart-shaped plain of ice."],
    ["Ceres", "@moon:#8f8f8f:#bdbdbd", "u", "sm", "Ceres is the biggest object in the asteroid belt and is a dwarf planet."],
    ["Io", "@moon:#e6c84a:#f5e68a", "u", "mo", "Io, a moon of Jupiter, has more active volcanoes than any other place in the solar system."],
    ["Europa", "@moon:#d9c9b0:#f5efe4", "u", "mo", "Europa, a moon of Jupiter, has an ocean under its icy crust. Scientists want to look for life there."],
    ["Ganymede", "@moon:#9a8a7a:#cfc2b0", "u", "mo", "Ganymede is the biggest moon in the solar system, larger than the planet Mercury."],
    ["Callisto", "@moon:#5f5a55:#9a948a", "u", "mo", "Callisto is covered in craters, one of the most cratered places in the solar system."],
    ["Titan", "@planet:#d9a05a:#f0c98a", "u", "mo", "Titan, Saturn's biggest moon, has lakes and rivers of liquid methane."],
    ["Phobos", "@rock:#7a6a5a:#a89a8a", "u", "mo", "Phobos is a small moon of Mars that is slowly moving closer to Mars."],
    ["Pleiades", "@cluster:#bcd7ff:#ffffff", "u", "st", "The Pleiades, or Seven Sisters, is a group of young, hot stars you can see without a telescope."],
    ["Betelgeuse", "@star:#ff6a3d:#ffb38a", "u", "st", "Betelgeuse is a red supergiant in Orion. If it took the Sun's place, it would reach past Mars."],
    ["Vega", "@star:#bcd7ff:#ffffff", "u", "st", "Vega is a bright blue-white star. In about 12,000 years it will be Earth's North Star."],
    ["Halley's Comet", "☄️", "u", "sm", "Halley's Comet comes near Earth about every 76 years. It will be back in 2061."],
    ["Enceladus", "@moon:#f0f6fa:#ffffff", "r", "mo", "Enceladus, a moon of Saturn, shoots jets of water ice into space from an ocean under its surface."],
    ["Triton", "@moon:#e0c9c9:#f5ebeb", "r", "mo", "Triton, Neptune's biggest moon, orbits backward and may be a captured dwarf planet."],
    ["Charon", "@moon:#8a8580:#bcb6ad", "r", "mo", "Charon is Pluto's biggest moon. It is so big that Pluto and Charon circle a point between them."],
    ["Eris", "@moon:#e8e8e8:#ffffff", "r", "sm", "Eris is a dwarf planet about as big as Pluto. Finding it led scientists to decide what counts as a planet."],
    ["Vesta", "@rock:#8a8a8a:#b9b9b9", "r", "sm", "Vesta is a big asteroid. Some meteorites found on Earth came from it."],
    ["Rigel", "@star:#9fc5ff:#e3efff", "r", "st", "Rigel is a blue supergiant in Orion, about 100,000 times brighter than the Sun."],
    ["Proxima Centauri", "@star:#ff7043:#ffab91", "r", "st", "Proxima Centauri is the closest star to the Sun, about 4.2 light-years away."],
    ["Orion Nebula", "@nebula:#e05a9a:#7ab8f5", "r", "ds", "The Orion Nebula is a cloud of gas and dust where new stars are forming. You can see it in Orion's sword."],
    ["Andromeda Galaxy", "@galaxy:#c9b9f0:#fff3d9", "r", "ds", "The Andromeda Galaxy is the nearest big galaxy, about 2.5 million light-years away."],
    ["Hubble Space Telescope", "🔭", "r", "sc", "The Hubble Space Telescope has orbited Earth since 1990. It helped measure how fast the universe is expanding."],
    ["Crab Nebula", "@nebula:#ff8a50:#7ae0f5", "e", "ds", "The Crab Nebula is what is left of an exploded star. People saw the explosion in the year 1054."],
    ["Pillars of Creation", "@pillars:#b0703a:#f5d08a", "e", "ds", "The Pillars of Creation are tall clouds of gas and dust in the Eagle Nebula where stars are being born."],
    ["Ring Nebula", "@ring:#5ad1c9:#f5a05a", "e", "ds", "The Ring Nebula is a glowing shell of gas pushed out by a dying star like our Sun."],
    ["Whirlpool Galaxy", "@galaxy:#9fc5ff:#ffe0b0", "e", "ds", "The Whirlpool Galaxy is a spiral galaxy pulling on a smaller galaxy next to it."],
    ["Voyager 1", "🛰️", "e", "sc", "Voyager 1, launched in 1977, is the farthest human-made object from Earth."],
    ["James Webb Space Telescope", "@jwst:#d4a017:#ffe27a", "e", "sc", "The James Webb Space Telescope sees infrared light and can spot some of the first galaxies."],
    ["Sagittarius A*", "@blackhole:#ff9f40:#fff0c0", "l", "ds", "Sagittarius A* is the black hole at the center of our Milky Way, about 4 million times the Sun's mass."],
    ["Crab Pulsar", "@pulsar:#9fc5ff:#ffffff", "l", "ds", "The Crab Pulsar is a neutron star, a city-sized ball that spins about 30 times a second."],
    ["Large Magellanic Cloud", "@galaxy:#d9c9f5:#ffffff", "l", "ds", "The Large Magellanic Cloud is a small galaxy that orbits the Milky Way. It can be seen from the Southern Hemisphere."],
    ["M87*", "@blackhole:#ff6a20:#ffd080", "l", "ds", "M87* was the first black hole ever photographed, in 2019. It is about 6.5 billion times the Sun's mass."],
    ["Apollo 11 Eagle", "🚀", "m", "sc", "The Eagle was the lunar module that landed Neil Armstrong and Buzz Aldrin on the Moon in 1969."],
    ["Voyager Golden Record", "📀", "m", "sc", "The Voyager Golden Records carry sounds and pictures of Earth in case anyone out in space ever finds them."]
  ];

  /* ---------- Geodes and gems: [name, shape, color A, color B, rarity, Mohs hardness, fact] ---------- */
  var GEMS = [
    ["Quartz", "point", "#e3eef3", "#ffffff", "c", "7", "Quartz is one of the most common minerals. Most sand is made of it."],
    ["Calcite", "rhomb", "#f3e6c9", "#fffaf0", "c", "3", "Calcite fizzes in acid. Limestone and seashells are made of it."],
    ["Halite", "cube", "#f2f2f2", "#d9e6ee", "c", "2.5", "Halite is rock salt. Its crystals grow in cubes."],
    ["Gypsum (selenite)", "blade", "#eeeae0", "#ffffff", "c", "2", "Gypsum is soft enough to scratch with a fingernail and is used to make drywall. Oklahoma is a top gypsum producer."],
    ["Feldspar", "cube", "#f0c4a6", "#f9e1d0", "c", "6", "Feldspar is the most common group of minerals in Earth's crust. Granite is full of it."],
    ["Mica", "sheet", "#c4ad80", "#ece0c4", "c", "2.5", "Mica splits into thin sheets you can see through. It adds sparkle to paint and makeup."],
    ["Talc", "oval", "#dfe9dc", "#f5faf3", "c", "1", "Talc is the softest mineral, number 1 on the Mohs hardness scale."],
    ["Pyrite", "cube", "#c9a227", "#f5e07a", "c", "6", "Pyrite is called 'fool's gold' because it looks like gold. Its crystals often grow as cubes."],
    ["Agate", "band", "#c8733c", "#f0d4b0", "c", "7", "Agate is quartz that forms in colorful bands, often inside hollow rocks."],
    ["Jasper", "oval", "#a8352a", "#d8685a", "c", "7", "Jasper is a colorful kind of quartz you can't see through. Iron often makes it red."],
    ["Obsidian", "glass", "#1d1d22", "#5a5a6a", "c", "5.5", "Obsidian is natural glass made when lava cools very fast. Its edges can be sharper than a razor."],
    ["Hematite", "nugget", "#55555d", "#9a3b32", "c", "5.5", "Hematite is an iron ore. Ground into powder it is red, and it helps give Mars its color."],
    ["Magnetite", "nugget", "#2a2a2e", "#6b6b73", "c", "6", "Magnetite is a natural magnet. Some animals have tiny bits of it that may help them sense direction."],
    ["Rose Rock", "rose", "#b07a48", "#dca878", "c", "3", "Rose rocks are barite crystals shaped like roses. They are Oklahoma's state rock."],
    ["Amethyst", "cluster", "#8e4fc9", "#d6b4f5", "u", "7", "Amethyst is purple quartz. Its color comes from iron and natural radiation."],
    ["Citrine", "point", "#e09a2e", "#f8d77f", "u", "7", "Citrine is yellow-orange quartz. Natural citrine is rare, so much of it is heated amethyst."],
    ["Rose Quartz", "oval", "#f2b2c2", "#fde2e8", "u", "7", "Rose quartz is pink quartz. It usually grows in big chunks instead of crystals."],
    ["Smoky Quartz", "point", "#6b5847", "#b39f8a", "u", "7", "Smoky quartz gets its brown-gray color from natural radiation in the ground."],
    ["Fluorite", "cube", "#7d5fd1", "#7fd1b9", "u", "4", "Fluorite glows under ultraviolet light. The word 'fluorescent' comes from its name."],
    ["Celestine", "point", "#9fc6ee", "#e3f0fd", "u", "3.5", "Celestine is a sky-blue mineral. Strontium from it makes red fireworks."],
    ["Galena", "cube", "#71767e", "#c0c5cc", "u", "2.5", "Galena is the main ore of lead. It forms heavy, shiny cubes and was mined in northeast Oklahoma."],
    ["Malachite", "band", "#1f8a4c", "#5fd18d", "u", "4", "Malachite is a bright green copper mineral with swirling bands."],
    ["Azurite", "cluster", "#1e3f9e", "#4f7be0", "u", "4", "Azurite is a deep blue copper mineral that was ground up to make blue paint."],
    ["Onyx", "band", "#1a1a1a", "#eeeeee", "u", "7", "Onyx is quartz with straight black and white bands."],
    ["Garnet", "cut", "#8b1a2b", "#d2475e", "u", "7", "Garnet is January's birthstone. Crushed garnet is used to make sandpaper."],
    ["Moonstone", "oval", "#dfe7f2", "#a9c3ec", "u", "6", "Moonstone is a feldspar that seems to glow with a soft blue light when it moves."],
    ["Turquoise", "oval", "#2fb8b0", "#8ce3d9", "r", "5.5", "Turquoise is a blue-green stone made with copper. People have used it in jewelry for thousands of years."],
    ["Lapis Lazuli", "oval", "#1f3a8a", "#3d63c9", "r", "5.5", "Lapis lazuli is a deep blue rock. Artists once ground it up to make a blue paint that cost more than gold."],
    ["Labradorite", "oval", "#3a4450", "#3fb6c9", "r", "6", "Labradorite flashes blue and green when you tilt it, like a peacock feather."],
    ["Peridot", "cut", "#8bbf2a", "#c8e86b", "r", "6.5", "Peridot is olivine from deep in Earth's mantle. Some peridot has been found in meteorites."],
    ["Topaz", "cut", "#f0a948", "#fad38c", "r", "8", "Topaz is very hard, number 8 on the Mohs scale. It comes in many colors."],
    ["Aquamarine", "point", "#7fd3e8", "#c7eef7", "r", "7.5", "Aquamarine is blue beryl, the same mineral as emerald in a different color."],
    ["Tourmaline", "point", "#e0558f", "#4cbf6b", "r", "7", "Tourmaline comes in more colors than almost any other gem. Some crystals are pink on one end and green on the other."],
    ["Jade", "oval", "#3f9e63", "#8ed1a3", "r", "6.5", "Jade is very tough. People in China have carved it for thousands of years."],
    ["Rhodochrosite", "band", "#e06b86", "#f5b4c3", "r", "4", "Rhodochrosite is a pink to red mineral with bands that look like candy."],
    ["Opal", "opal", "#e9f1f7", "#ffffff", "r", "6", "Opal is made of tiny balls of silica that bend light into flashes of rainbow colors."],
    ["Emerald", "emcut", "#149b55", "#4fd38a", "e", "7.5", "Emerald is green beryl. Its color comes from tiny amounts of chromium."],
    ["Ruby", "cut", "#c3112d", "#f0566f", "e", "9", "Ruby is red corundum, number 9 on the Mohs scale. Chromium makes it red."],
    ["Sapphire", "cut", "#1a3fb0", "#4f7bea", "e", "9", "Sapphire is corundum that comes in every color but red. Blue sapphires get their color from iron and titanium."],
    ["Tanzanite", "cut", "#4b3bb0", "#8b7ae8", "e", "6.5", "Tanzanite is found in only one place in the world, near Mount Kilimanjaro in Tanzania."],
    ["Alexandrite", "cut", "#1e8f6e", "#c2306f", "e", "8.5", "Alexandrite looks green in daylight and red under lamp light."],
    ["Gold Nugget", "nugget", "#d4a017", "#ffe27a", "e", "2.5", "Gold nuggets are found in rivers and rocks. Gold is so soft it can be pounded thinner than paper."],
    ["Diamond", "cut", "#e3f2fd", "#ffffff", "l", "10", "Diamond is the hardest natural mineral, number 10 on the Mohs scale. It forms deep in Earth's mantle."],
    ["Red Beryl", "point", "#c21f4a", "#f0607f", "l", "7.5", "Red beryl is one of the rarest gems. Most of it comes from one area in Utah."],
    ["Benitoite", "cut", "#2a62d8", "#7ea6f2", "l", "6.5", "Benitoite is a blue gem that glows under UV light. Gem-quality pieces come from one place in California."],
    ["Painite", "point", "#8b3a1e", "#d27a52", "l", "8", "Painite was once called the rarest mineral on Earth. For years only a few crystals were known."],
    ["Pallasite Meteorite", "pallasite", "#7a7d82", "#a8d93a", "m", "", "A pallasite is a meteorite made of iron metal filled with green olivine crystals, from deep inside an ancient asteroid."],
    ["Moldavite", "glass", "#4f7f2a", "#9fd06a", "m", "5.5", "Moldavite is green glass made when a meteorite hit Earth about 15 million years ago in what is now Germany."]
  ];

  /* ---------- the collections ---------- */
  var COL = {};
  function build(key, def, list, mk) {
    var by = {}; ORDER.forEach(function (q) { by[q] = []; });
    var all = list.map(function (row, i) { var it = mk(row, i); it.q = RK[it.r]; by[it.q].push(it); it.id = it.q + "-" + by[it.q].length; it.qn = R[it.q].n; it.qc = R[it.q].c; it.col = key; return it; });
    var c = Object.assign({ key: key, items: all, byId: {}, N: {} }, def);
    all.forEach(function (it) { c.byId[it.id] = it; }); ORDER.forEach(function (q) { c.N[q] = by[q].length; });
    COL[key] = c; return c;
  }
  Object.keys(PARKS).forEach(function (k) {
    var P = PARKS[k];
    build(k, { name: P.name, icon: P.icon, chain: P.chain, short: P.short, when: P.when, blurb: P.blurb, wings: P.wings, kind: "park" }, P.items,
      function (r) { return { name: r[0], look: r[1], r: r[2], wing: r[3], hab: r[4], fact: r[5], note: r[6] || "" }; });
  });
  build("elements", { name: "Periodic Table", icon: "⚛️", short: "Elements", when: "All 118 elements", blurb: "Collect every element. Rarer elements are rare in nature or made in a lab.", kind: "table" }, EL,
    function (r) { var p = elPos(r[0]); return { z: r[0], sym: r[1], name: r[2], cat: r[3], r: r[4], fact: r[5], row: p[0], colm: p[1],
      state: r[3] === "sh" ? "Unknown (made in a lab)" : GAS[r[1]] ? "Gas" : LIQ[r[1]] ? "Liquid" : "Solid", look: "" }; });
  build("space", { name: "Space", icon: "🪐", short: "Space", when: "From the Sun to faraway galaxies", blurb: "Planets, moons, stars, galaxies and the machines we send to see them.", kind: "space", groups: SG }, SPACE,
    function (r) { return { name: r[0], look: r[1], r: r[2], grp: r[3], fact: r[4] }; });
  build("gems", { name: "Geodes", icon: "💎", short: "Geodes", when: "Minerals, rocks and gems", blurb: "Crack open geodes to find minerals and rare gems.", kind: "gems" }, GEMS,
    function (r) { return { name: r[0], shape: r[1], a: r[2], b: r[3], r: r[4], hard: r[5], fact: r[6], look: "" }; });

  /* ---------- pictures ---------- */
  var uid = 0;
  function dk(hex, f) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; f = f == null ? 0.65 : f; return "rgb(" + Math.round(r * f) + "," + Math.round(g * f) + "," + Math.round(b * f) + ")"; }
  var SH = {
    trilobite: function (a, b) { var s = ""; for (var i = 0; i < 7; i++) s += '<path d="M' + (38 - i) + " " + (40 + i * 6) + " Q60 " + (36 + i * 6) + " " + (82 + i) + " " + (40 + i * 6) + '" stroke="' + dk(a, .5) + '" stroke-width="1.6" fill="none"/>';
      return '<path d="M60 14 C30 14 18 30 22 44 L36 44 C34 60 40 82 60 92 C80 82 86 60 84 44 L98 44 C102 30 90 14 60 14Z" fill="' + a + '"/><path d="M52 18 Q60 14 68 18 L66 88 Q60 92 54 88Z" fill="' + b + '" opacity=".55"/>' + s +
        '<ellipse cx="44" cy="30" rx="5" ry="3.5" fill="' + dk(a, .35) + '"/><ellipse cx="76" cy="30" rx="5" ry="3.5" fill="' + dk(a, .35) + '"/><path d="M22 44 L14 60 M98 44 L106 60" stroke="' + a + '" stroke-width="4" stroke-linecap="round"/>'; },
    ammonite: function (a, b) { var s = "", i; for (i = 0; i < 16; i++) { var t = i / 16 * Math.PI * 2, r1 = 14 + i * 1.3; s += '<line x1="' + (60 + Math.cos(t) * r1 * .55) + '" y1="' + (52 + Math.sin(t) * r1 * .55) + '" x2="' + (60 + Math.cos(t) * (r1 + 10)) + '" y2="' + (52 + Math.sin(t) * (r1 + 10)) + '" stroke="' + dk(a, .55) + '" stroke-width="1.8"/>'; }
      return '<circle cx="60" cy="52" r="38" fill="' + a + '"/>' + s + '<circle cx="60" cy="52" r="22" fill="' + b + '"/><circle cx="62" cy="52" r="12" fill="' + a + '"/><circle cx="63" cy="52" r="5" fill="' + b + '"/>'; },
    radiodont: function (a, b) { var f = ""; for (var i = 0; i < 9; i++) f += '<ellipse cx="' + (50 + i * 6) + '" cy="' + (52 + (i % 2)) + '" rx="5" ry="' + (18 - Math.abs(i - 3) * 1.6) + '" fill="' + (i % 2 ? b : a) + '" opacity=".9"/>';
      return f + '<ellipse cx="72" cy="52" rx="34" ry="11" fill="' + a + '"/><path d="M106 52 L118 40 L116 52 L118 64Z" fill="' + b + '"/><ellipse cx="38" cy="50" rx="12" ry="10" fill="' + a + '"/>' +
        '<path d="M30 46 C14 40 8 56 18 66 M30 56 C16 58 14 74 26 78" stroke="' + dk(a, .7) + '" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="38" cy="38" r="5" fill="#111"/><line x1="38" y1="43" x2="38" y2="47" stroke="' + a + '" stroke-width="3"/>'; },
    opabinia: function (a, b) { var f = ""; for (var i = 0; i < 8; i++) f += '<ellipse cx="' + (50 + i * 6) + '" cy="58" rx="5" ry="' + (14 - Math.abs(i - 3)) + '" fill="' + (i % 2 ? b : a) + '"/>';
      return f + '<ellipse cx="70" cy="58" rx="30" ry="9" fill="' + a + '"/><path d="M98 58 L114 46 L110 58 L114 70Z" fill="' + b + '"/><ellipse cx="38" cy="54" rx="10" ry="9" fill="' + a + '"/>' +
        '<path d="M30 56 C18 60 12 72 6 76" stroke="' + a + '" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M2 72 L8 80 M6 74 L12 72" stroke="' + dk(a, .5) + '" stroke-width="3" stroke-linecap="round"/>' +
        [30, 36, 42, 34, 40].map(function (x, i) { return '<line x1="' + x + '" y1="46" x2="' + x + '" y2="' + (36 - (i % 2) * 6) + '" stroke="' + a + '" stroke-width="2"/><circle cx="' + x + '" cy="' + (34 - (i % 2) * 6) + '" r="3.5" fill="#111"/>'; }).join(""); },
    pterosaur: function (a, b) { return '<path d="M60 50 L6 30 L22 52 L60 58 L98 52 L114 30Z" fill="' + b + '" stroke="' + a + '" stroke-width="2"/><ellipse cx="60" cy="54" rx="14" ry="7" fill="' + a + '"/>' +
        '<path d="M70 50 L86 38 L112 44 L86 46 L76 54Z" fill="' + a + '"/><path d="M86 38 L72 24 L84 40Z" fill="' + b + '" stroke="' + a + '" stroke-width="1.5"/><circle cx="86" cy="42" r="1.8" fill="#111"/><path d="M50 58 L44 70 M56 60 L54 72" stroke="' + a + '" stroke-width="3"/>'; },
    ceratopsian: function (a, b) { return '<ellipse cx="58" cy="56" rx="32" ry="18" fill="' + a + '"/><path d="M28 58 L6 62 L28 66Z" fill="' + a + '"/>' +
        ["34", "48", "66", "80"].map(function (x) { return '<rect x="' + x + '" y="64" width="9" height="20" rx="3" fill="' + dk(a, .8) + '"/>'; }).join("") +
        '<path d="M80 50 C78 24 100 20 108 34 C114 44 104 58 96 60Z" fill="' + b + '" stroke="' + a + '" stroke-width="2"/><path d="M88 48 C98 46 110 54 114 62 L104 66 C98 66 90 60 88 56Z" fill="' + a + '"/>' +
        '<path d="M96 44 L104 30 L100 46 M90 42 L96 28 L94 44 M110 58 L116 50 L112 60" fill="' + b + '" stroke="' + dk(b, .6) + '" stroke-width="2"/><circle cx="100" cy="52" r="2.4" fill="#111"/>'; },
    stegosaur: function (a, b) { var p = ""; [28, 40, 52, 64, 76, 88].forEach(function (x, i) { var h = 14 + (i > 1 && i < 4 ? 8 : 2); p += '<path d="M' + (x - 7) + " " + (48 - (i > 1 && i < 4 ? 6 : 0)) + " L" + x + " " + (30 - h / 2) + " L" + (x + 7) + " " + (48 - (i > 1 && i < 4 ? 6 : 0)) + 'Z" fill="' + b + '" stroke="' + dk(b, .6) + '" stroke-width="1.5"/>'; });
      return p + '<path d="M18 58 C30 34 80 30 98 52 C104 60 112 58 116 56 L114 62 C104 66 96 66 92 66 L30 68 C20 68 10 66 4 62Z" fill="' + a + '"/>' +
        '<path d="M8 60 L0 52 M10 62 L2 66" stroke="' + b + '" stroke-width="3" stroke-linecap="round"/>' + ["30", "44", "70", "84"].map(function (x) { return '<rect x="' + x + '" y="64" width="9" height="18" rx="3" fill="' + dk(a, .8) + '"/>'; }).join("") + '<circle cx="110" cy="57" r="1.8" fill="#111"/>'; },
    ankylosaur: function (a, b) { var k = ""; for (var i = 0; i < 6; i++) k += '<circle cx="' + (36 + i * 10) + '" cy="' + (46 + (i % 2) * 2) + '" r="3.2" fill="' + b + '"/>';
      return '<path d="M20 60 C24 40 90 34 100 52 C104 56 110 56 114 58 L112 64 L98 66 L28 68Z" fill="' + a + '"/>' + k + '<path d="M22 60 L6 58" stroke="' + a + '" stroke-width="7" stroke-linecap="round"/><ellipse cx="6" cy="58" rx="7" ry="6" fill="' + b + '"/>' +
        ["32", "46", "72", "86"].map(function (x) { return '<rect x="' + x + '" y="64" width="10" height="14" rx="3" fill="' + dk(a, .8) + '"/>'; }).join("") + '<circle cx="108" cy="57" r="1.8" fill="#111"/>'; },
    plesiosaur: function (a, b) { return '<ellipse cx="50" cy="60" rx="26" ry="12" fill="' + a + '"/><path d="M72 56 C88 40 96 26 104 22" stroke="' + a + '" stroke-width="8" fill="none" stroke-linecap="round"/><ellipse cx="108" cy="21" rx="8" ry="5" fill="' + a + '"/>' +
        '<path d="M36 66 L22 80 L42 70Z M62 66 L74 82 L70 66Z M36 54 L22 42 L42 52Z M62 54 L74 40 L70 54Z" fill="' + b + '"/><path d="M24 60 L6 62" stroke="' + a + '" stroke-width="5" stroke-linecap="round"/><circle cx="110" cy="20" r="1.6" fill="#111"/>'; },
    pliosaur: function (a, b) { return '<ellipse cx="52" cy="58" rx="32" ry="13" fill="' + a + '"/><path d="M78 50 C94 46 112 50 116 56 C110 64 94 66 80 64Z" fill="' + a + '"/><path d="M90 58 L114 57" stroke="' + dk(a, .4) + '" stroke-width="1.5"/>' +
        '<path d="M38 66 L24 80 L44 70Z M64 66 L78 82 L72 66Z M38 50 L24 38 L44 48Z M64 50 L78 36 L72 50Z" fill="' + b + '"/><path d="M22 58 L4 60" stroke="' + a + '" stroke-width="5" stroke-linecap="round"/><circle cx="98" cy="53" r="2" fill="#111"/>'; },
    dragonfly: function (a, b) { return '<ellipse cx="38" cy="40" rx="30" ry="9" fill="' + b + '" opacity=".75" transform="rotate(-12 38 40)"/><ellipse cx="82" cy="40" rx="30" ry="9" fill="' + b + '" opacity=".75" transform="rotate(12 82 40)"/>' +
        '<ellipse cx="38" cy="56" rx="26" ry="8" fill="' + b + '" opacity=".6" transform="rotate(14 38 56)"/><ellipse cx="82" cy="56" rx="26" ry="8" fill="' + b + '" opacity=".6" transform="rotate(-14 82 56)"/>' +
        '<rect x="56" y="34" width="8" height="54" rx="4" fill="' + a + '"/><circle cx="60" cy="30" r="8" fill="' + a + '"/><circle cx="56" cy="27" r="3" fill="' + dk(a, .4) + '"/><circle cx="64" cy="27" r="3" fill="' + dk(a, .4) + '"/>'; },
    placoderm: function (a, b) { return '<path d="M8 52 L24 38 L22 52 L24 66Z" fill="' + dk(a, .8) + '"/><path d="M20 52 C40 36 70 34 86 42 L86 64 C70 70 40 68 20 52Z" fill="' + b + '"/>' +
        '<path d="M70 34 C92 30 112 40 114 52 C112 62 96 70 74 68 C70 58 70 44 70 34Z" fill="' + a + '"/><path d="M84 60 L112 56 L106 64 Z" fill="' + dk(a, .55) + '"/><path d="M76 40 L80 66" stroke="' + dk(a, .5) + '" stroke-width="1.6"/>' +
        '<circle cx="100" cy="46" r="4" fill="#fff"/><circle cx="101" cy="46" r="2" fill="#111"/><path d="M52 40 L58 26 L62 40Z" fill="' + dk(b, .8) + '"/>'; },
    crinoid: function (a, b) { var arms = ""; for (var i = 0; i < 7; i++) { var ang = -150 + i * 20, x = 60 + Math.cos(ang * Math.PI / 180) * 34, y = 34 + Math.sin(ang * Math.PI / 180) * 30; arms += '<path d="M60 36 Q' + (60 + (x - 60) * .4) + " " + (20 + (y - 34) * .3) + " " + x + " " + y + '" stroke="' + b + '" stroke-width="4" fill="none" stroke-linecap="round"/>'; }
      return '<path d="M60 96 C58 80 62 62 60 44" stroke="' + a + '" stroke-width="5" fill="none"/>' + arms + '<path d="M50 44 Q60 28 70 44 Q60 50 50 44Z" fill="' + a + '"/>'; },
    sailback: function (a, b) { var r = ""; for (var i = 0; i < 9; i++) r += '<line x1="' + (34 + i * 7) + '" y1="48" x2="' + (34 + i * 7) + '" y2="' + (48 - 30 * Math.sin((i + 1) / 10 * Math.PI)) + '" stroke="' + dk(b, .6) + '" stroke-width="1.5"/>';
      return '<path d="M30 48 Q62 0 96 48Z" fill="' + b + '"/>' + r + '<path d="M10 58 C30 44 90 42 104 52 L116 54 L114 60 L100 62 L28 66 C18 64 10 62 2 62Z" fill="' + a + '"/>' +
        ["30", "46", "72", "86"].map(function (x) { return '<rect x="' + x + '" y="62" width="8" height="16" rx="3" fill="' + dk(a, .8) + '"/>'; }).join("") + '<circle cx="108" cy="54" r="1.8" fill="#111"/>'; },
    hadrosaur: function (a, b) { return '<path d="M12 50 C30 38 66 34 80 46 L84 56 C70 64 40 64 26 58 L4 46Z" fill="' + a + '"/><path d="M78 46 L90 28 L100 26 L114 32 L112 38 L98 36 L86 52Z" fill="' + a + '"/>' +
        '<path d="M96 28 C90 18 76 14 66 16" stroke="' + b + '" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M110 32 L118 35 L112 38Z" fill="' + b + '"/>' +
        '<path d="M56 60 L58 86 M66 60 L70 86" stroke="' + dk(a, .8) + '" stroke-width="8" stroke-linecap="round"/><path d="M84 52 L90 62" stroke="' + dk(a, .8) + '" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="30" r="1.8" fill="#111"/>'; },
    dome: function (a, b) { return '<path d="M8 52 C30 40 66 36 80 46 L84 58 C70 66 40 64 26 60 L2 50Z" fill="' + a + '"/><path d="M80 46 L88 34 C92 24 108 22 112 32 L114 42 L100 46 L88 56Z" fill="' + a + '"/>' +
        '<path d="M89 32 C92 18 110 16 113 32 Z" fill="' + b + '"/><path d="M56 60 L58 86 M66 60 L70 86" stroke="' + dk(a, .8) + '" stroke-width="8" stroke-linecap="round"/><circle cx="106" cy="36" r="1.8" fill="#111"/>'; },
    glyptodont: function (a, b) { var p = ""; for (var y = 0; y < 3; y++) for (var x = 0; x < 6; x++) p += '<circle cx="' + (34 + x * 10 + (y % 2) * 5) + '" cy="' + (38 + y * 10) + '" r="3.6" fill="' + b + '"/>';
      return '<path d="M20 68 C20 30 98 26 100 68Z" fill="' + a + '"/>' + p + '<path d="M22 62 L4 56" stroke="' + a + '" stroke-width="7" stroke-linecap="round"/><circle cx="4" cy="56" r="6" fill="' + b + '"/>' +
        '<ellipse cx="106" cy="64" rx="10" ry="8" fill="' + dk(a, .85) + '"/><circle cx="110" cy="62" r="1.8" fill="#111"/>' + ["30", "48", "68", "84"].map(function (x) { return '<rect x="' + x + '" y="66" width="10" height="12" rx="3" fill="' + dk(a, .7) + '"/>'; }).join(""); },
    terrorbird: function (a, b) { return '<path d="M30 52 C30 34 64 30 74 42 L80 30 C84 18 104 16 110 26 L112 40 L98 38 L88 54 C80 64 50 70 30 52Z" fill="' + a + '"/>' +
        '<path d="M100 22 C112 20 120 30 116 42 L106 40 L110 34 L100 34Z" fill="' + b + '"/><path d="M20 46 L34 48 L22 56Z" fill="' + dk(a, .7) + '"/><path d="M54 62 L50 90 M64 62 L68 90" stroke="' + b + '" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M44 90 L56 90 M62 90 L74 90" stroke="' + b + '" stroke-width="3" stroke-linecap="round"/><circle cx="98" cy="28" r="2.2" fill="#111"/>'; },
    sponge: function (a, b) { var d = ""; for (var y = 0; y < 4; y++) for (var x = 0; x < 3; x++) d += '<circle cx="' + (50 + x * 10) + '" cy="' + (40 + y * 12) + '" r="2.6" fill="' + dk(a, .55) + '"/>';
      return '<path d="M38 18 C36 50 44 80 52 92 L68 92 C76 80 84 50 82 18 C74 24 46 24 38 18Z" fill="' + a + '"/><ellipse cx="60" cy="19" rx="22" ry="6" fill="' + dk(a, .5) + '"/><ellipse cx="60" cy="19" rx="16" ry="3.5" fill="' + b + '"/>' + d; },
    wiwaxia: function (a, b) { var s = ""; for (var i = 0; i < 7; i++) s += '<path d="M' + (36 + i * 8) + ' 46 L' + (32 + i * 8) + ' 14 L' + (40 + i * 8) + ' 46Z" fill="' + b + '"/>';
      var c = ""; for (var y = 0; y < 3; y++) for (var x = 0; x < 7; x++) c += '<ellipse cx="' + (30 + x * 10 + (y % 2) * 5) + '" cy="' + (52 + y * 8) + '" rx="5" ry="3" fill="' + dk(a, .75) + '"/>';
      return s + '<ellipse cx="62" cy="60" rx="42" ry="18" fill="' + a + '"/>' + c; },
    dickinsonia: function (a, b) { var r = ""; for (var i = 0; i < 12; i++) r += '<path d="M60 ' + (20 + i * 5.5) + " Q" + (28 + Math.abs(i - 6) * 1.5) + " " + (20 + i * 5.5) + " 22 " + (24 + i * 5.2) + " M60 " + (20 + i * 5.5) + " Q" + (92 - Math.abs(i - 6) * 1.5) + " " + (20 + i * 5.5) + " 98 " + (24 + i * 5.2) + '" stroke="' + dk(a, .6) + '" stroke-width="1.6" fill="none"/>';
      return '<ellipse cx="60" cy="52" rx="40" ry="36" fill="' + a + '"/>' + r + '<line x1="60" y1="16" x2="60" y2="88" stroke="' + dk(a, .5) + '" stroke-width="2.2"/>'; },
    frond: function (a, b) { var r = ""; for (var i = 0; i < 11; i++) r += '<path d="M60 ' + (18 + i * 6) + " q-16 -2 -20 4 M60 " + (18 + i * 6) + ' q16 -2 20 4" stroke="' + dk(a, .55) + '" stroke-width="2" fill="none"/>';
      return '<path d="M60 8 C34 30 36 74 60 86 C84 74 86 30 60 8Z" fill="' + a + '"/>' + r + '<line x1="60" y1="10" x2="60" y2="96" stroke="' + dk(a, .5) + '" stroke-width="2.5"/><ellipse cx="60" cy="96" rx="8" ry="4" fill="' + b + '"/>'; },
    /* space */
    star: function (a, b) { uid++; return '<defs><radialGradient id="sg' + uid + '"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="' + b + '"/><stop offset=".7" stop-color="' + a + '" stop-opacity=".85"/><stop offset="1" stop-color="' + a + '" stop-opacity="0"/></radialGradient></defs><circle cx="60" cy="50" r="46" fill="url(#sg' + uid + ')"/>' +
        '<path d="M60 6 L64 46 L104 50 L64 54 L60 94 L56 54 L16 50 L56 46Z" fill="#fff" opacity=".55"/>'; },
    planet: function (a, b) { uid++; return '<defs><radialGradient id="pg' + uid + '" cx=".35" cy=".35"><stop offset="0" stop-color="' + b + '"/><stop offset="1" stop-color="' + a + '"/></radialGradient></defs><circle cx="60" cy="50" r="34" fill="url(#pg' + uid + ')"/><circle cx="60" cy="50" r="34" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="6" transform="translate(4 4)" clip-path="none"/>'; },
    earth: function (a, b) { return '<circle cx="60" cy="50" r="34" fill="' + a + '"/><path d="M40 30 C50 26 58 34 54 42 C50 48 40 46 36 54 C32 46 32 36 40 30Z M66 54 C76 50 86 58 82 68 C76 76 66 72 64 64Z M70 22 C78 22 84 28 80 32 C74 32 70 28 70 22Z" fill="' + b + '"/><path d="M34 40 C44 36 50 42 60 38 M60 72 C70 70 76 74 84 72" stroke="#fff" stroke-width="3" opacity=".7" fill="none" stroke-linecap="round"/>'; },
    banded: function (a, b) { uid++; return '<defs><clipPath id="bc' + uid + '"><circle cx="60" cy="50" r="36"/></clipPath></defs><circle cx="60" cy="50" r="36" fill="' + b + '"/><g clip-path="url(#bc' + uid + ')">' +
        [24, 36, 50, 62, 74].map(function (y, i) { return '<rect x="20" y="' + y + '" width="80" height="' + (i % 2 ? 5 : 7) + '" fill="' + a + '" opacity=".85"/>'; }).join("") + '<ellipse cx="74" cy="62" rx="8" ry="5" fill="#c1443a"/></g>'; },
    ringed: function (a, b) { return '<ellipse cx="60" cy="52" rx="52" ry="12" fill="none" stroke="' + b + '" stroke-width="6" opacity=".9"/><circle cx="60" cy="50" r="28" fill="' + a + '"/><path d="M32 46 L88 46 M33 56 L87 56" stroke="' + b + '" stroke-width="3" opacity=".6"/>' +
        '<path d="M10 52 A52 12 0 0 0 110 52" fill="none" stroke="' + b + '" stroke-width="6"/>'; },
    moon: function (a, b) { return '<circle cx="60" cy="50" r="30" fill="' + b + '"/><circle cx="48" cy="40" r="6" fill="' + a + '"/><circle cx="70" cy="58" r="8" fill="' + a + '"/><circle cx="66" cy="34" r="4" fill="' + a + '"/><circle cx="46" cy="62" r="3.5" fill="' + a + '"/>'; },
    pluto: function (a, b) { return '<circle cx="60" cy="50" r="30" fill="' + a + '"/><path d="M60 52 C52 42 40 48 46 58 C50 66 60 70 62 74 C66 66 78 62 78 54 C78 44 66 42 60 52Z" fill="' + b + '"/>'; },
    rock: function (a, b) { return '<path d="M30 46 C28 30 50 20 66 26 C86 22 96 40 90 56 C92 72 70 80 54 74 C36 78 26 62 30 46Z" fill="' + a + '"/><circle cx="52" cy="42" r="5" fill="' + b + '"/><circle cx="72" cy="58" r="6" fill="' + b + '"/><circle cx="70" cy="36" r="3" fill="' + b + '"/>'; },
    cluster: function (a, b) { return [[40, 40, 6], [62, 30, 7], [78, 46, 5], [54, 56, 8], [36, 64, 4.5], [80, 66, 5.5], [64, 74, 4]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] * 1.9 + '" fill="' + a + '" opacity=".35"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] * .7 + '" fill="' + b + '"/>'; }).join(""); },
    dipper: function (a, b) { var P = [[14, 32], [32, 36], [48, 42], [62, 50], [64, 70], [92, 72], [94, 52]]; return '<path d="M' + P.map(function (p) { return p.join(" "); }).join(" L") + ' L62 50" stroke="' + b + '" stroke-width="1.5" fill="none" opacity=".7"/>' + P.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="' + a + '"/>'; }).join(""); },
    orion: function (a, b) { var P = [[40, 18], [80, 22], [52, 50], [60, 48], [68, 46], [36, 84], [86, 80]]; return '<path d="M40 18 L52 50 L36 84 M80 22 L68 46 L86 80 M40 18 L80 22 M52 50 L68 46" stroke="' + b + '" stroke-width="1.5" fill="none" opacity=".7"/>' + P.map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i === 0 ? 5 : i === 6 ? 5 : 3.5) + '" fill="' + (i === 0 ? "#ff8a5a" : i === 6 ? "#9fc5ff" : a) + '"/>'; }).join(""); },
    nebula: function (a, b) { uid++; return '<defs><filter id="nb' + uid + '"><feGaussianBlur stdDeviation="6"/></filter></defs><g filter="url(#nb' + uid + ')"><ellipse cx="50" cy="46" rx="34" ry="24" fill="' + a + '" opacity=".8"/><ellipse cx="72" cy="58" rx="28" ry="20" fill="' + b + '" opacity=".75"/><ellipse cx="60" cy="50" rx="12" ry="10" fill="#fff" opacity=".7"/></g>' +
        '<circle cx="34" cy="30" r="1.6" fill="#fff"/><circle cx="90" cy="34" r="1.4" fill="#fff"/><circle cx="58" cy="50" r="2.2" fill="#fff"/>'; },
    galaxy: function (a, b) { uid++; return '<defs><radialGradient id="gx' + uid + '"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="' + b + '"/><stop offset="1" stop-color="' + a + '" stop-opacity="0"/></radialGradient></defs><g transform="rotate(-20 60 50)"><ellipse cx="60" cy="50" rx="50" ry="22" fill="url(#gx' + uid + ')"/>' +
        '<path d="M60 50 C80 40 96 50 90 62 M60 50 C40 60 24 50 30 38" stroke="' + a + '" stroke-width="4" fill="none" opacity=".8"/></g><circle cx="60" cy="50" r="6" fill="#fff"/>'; },
    pillars: function (a, b) { uid++; return '<defs><linearGradient id="pl' + uid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + b + '"/><stop offset="1" stop-color="' + a + '"/></linearGradient></defs><rect x="6" y="6" width="108" height="88" rx="10" fill="#2a4a6a" opacity=".6"/>' +
        '<path d="M24 94 C22 70 30 54 26 40 C30 34 38 36 38 44 C40 60 36 80 40 94Z M54 94 C52 64 58 40 54 18 C60 10 70 14 68 24 C66 48 70 74 72 94Z M84 94 C82 78 88 64 86 54 C90 50 96 54 94 62 C94 74 96 84 98 94Z" fill="url(#pl' + uid + ')"/>'; },
    ring: function (a, b) { return '<ellipse cx="60" cy="50" rx="40" ry="32" fill="' + b + '" opacity=".35"/><ellipse cx="60" cy="50" rx="34" ry="27" fill="none" stroke="' + b + '" stroke-width="9"/><ellipse cx="60" cy="50" rx="24" ry="19" fill="' + a + '" opacity=".75"/><circle cx="60" cy="50" r="3" fill="#fff"/>'; },
    blackhole: function (a, b) { uid++; return '<defs><radialGradient id="bh' + uid + '"><stop offset=".45" stop-color="#000"/><stop offset=".55" stop-color="' + b + '"/><stop offset=".8" stop-color="' + a + '"/><stop offset="1" stop-color="' + a + '" stop-opacity="0"/></radialGradient></defs><circle cx="60" cy="50" r="44" fill="url(#bh' + uid + ')"/><circle cx="60" cy="50" r="18" fill="#000"/>'; },
    pulsar: function (a, b) { return '<path d="M60 50 L30 0 L44 0Z M60 50 L90 100 L76 100Z" fill="' + a + '" opacity=".55"/><circle cx="60" cy="50" r="16" fill="' + a + '" opacity=".5"/><circle cx="60" cy="50" r="8" fill="' + b + '"/>'; },
    jwst: function (a, b) { var h = "", P = [[60, 30], [46, 38], [74, 38], [46, 54], [74, 54], [60, 62], [60, 46], [32, 46], [88, 46], [46, 22], [74, 22], [46, 70], [74, 70], [32, 30], [88, 30], [32, 62], [88, 62], [60, 14]];
      P.forEach(function (p) { h += '<path d="M' + (p[0] - 7) + " " + p[1] + " L" + (p[0] - 3.5) + " " + (p[1] - 6) + " L" + (p[0] + 3.5) + " " + (p[1] - 6) + " L" + (p[0] + 7) + " " + p[1] + " L" + (p[0] + 3.5) + " " + (p[1] + 6) + " L" + (p[0] - 3.5) + " " + (p[1] + 6) + 'Z" fill="' + a + '" stroke="' + b + '" stroke-width="1"/>'; });
      return '<path d="M8 88 L112 88 L96 78 L24 78Z" fill="#b39ddb" opacity=".8"/>' + h + '<line x1="60" y1="46" x2="60" y2="80" stroke="#888" stroke-width="2"/>'; }
  };
  function shapeSvg(look, size) {
    var p = String(look).slice(1).split(":"), f = SH[p[0]]; if (!f) return "";
    return '<svg viewBox="0 0 120 100" width="' + size + '" height="' + Math.round(size * 100 / 120) + '" aria-hidden="true">' + f(p[1] || "#888", p[2] || "#ccc") + "</svg>";
  }
  /* gems */
  function gemSvg(g, size) {
    uid++; var a = g.a, b = g.b, id = "gm" + uid, s = "";
    var grad = '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + b + '"/><stop offset="1" stop-color="' + a + '"/></linearGradient></defs>', F = 'url(#' + id + ")";
    switch (g.shape) {
      case "point": s = '<path d="M60 6 L78 28 L76 92 L44 92 L42 28Z" fill="' + F + '" stroke="' + dk(a, .7) + '" stroke-width="2"/><path d="M60 6 L60 92 M42 28 L78 28" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>' +
        '<path d="M28 92 L36 50 L48 40 L50 92Z M92 92 L86 56 L74 48 L70 92Z" fill="' + a + '" opacity=".75"/>'; break;
      case "cluster": s = [[30, 92, 70, 20], [60, 92, 50, 12], [90, 92, 66, 18], [46, 92, 30, 16], [76, 92, 38, 16]].map(function (c) { return '<path d="M' + (c[0] - c[3] / 2) + " " + c[1] + " L" + (c[0] - c[3] / 2) + " " + (c[2] + c[3] / 2) + " L" + c[0] + " " + c[2] + " L" + (c[0] + c[3] / 2) + " " + (c[2] + c[3] / 2) + " L" + (c[0] + c[3] / 2) + " " + c[1] + 'Z" fill="' + F + '" stroke="' + dk(a, .7) + '" stroke-width="1.5"/>'; }).join("") +
        '<path d="M14 92 Q60 80 106 92Z" fill="#8a7a6a"/>'; break;
      case "cube": s = '<path d="M30 36 L66 24 L98 36 L62 48Z" fill="' + b + '"/><path d="M30 36 L62 48 L62 92 L30 80Z" fill="' + a + '"/><path d="M62 48 L98 36 L98 80 L62 92Z" fill="' + dk(a, .8) + '"/><path d="M30 36 L62 48 L98 36" stroke="#fff" stroke-opacity=".5" stroke-width="1.5" fill="none"/>'; break;
      case "rhomb": s = '<path d="M30 30 L76 22 L94 62 L48 70Z" fill="' + b + '"/><path d="M30 30 L48 70 L44 92 L24 52Z" fill="' + a + '"/><path d="M48 70 L94 62 L88 84 L44 92Z" fill="' + dk(a, .85) + '"/>'; break;
      case "blade": s = [[40, 0], [56, -6], [72, 4]].map(function (c) { return '<rect x="' + c[0] + '" y="14" width="13" height="78" rx="3" fill="' + F + '" stroke="' + dk(a, .7) + '" stroke-width="1.5" transform="rotate(' + c[1] + ' 60 92)"/>'; }).join(""); break;
      case "sheet": s = [0, 6, 12, 18].map(function (d) { return '<path d="M' + (24 + d) + " " + (40 + d) + " L" + (84 + d) + " " + (30 + d) + " L" + (96 + d * .5) + " " + (70 + d * .3) + " L" + (36 + d * .5) + " " + (80 + d * .3) + 'Z" fill="' + (d % 12 ? a : b) + '" stroke="' + dk(a, .6) + '" stroke-width="1" opacity=".9"/>'; }).join(""); break;
      case "oval": s = '<ellipse cx="60" cy="52" rx="38" ry="30" fill="' + F + '" stroke="' + dk(a, .7) + '" stroke-width="2"/><ellipse cx="48" cy="40" rx="12" ry="7" fill="#fff" opacity=".45"/>' + (g.name === "Lapis Lazuli" ? '<circle cx="70" cy="60" r="2" fill="#f5d76e"/><circle cx="52" cy="64" r="1.6" fill="#f5d76e"/><circle cx="76" cy="44" r="1.4" fill="#f5d76e"/>' : ""); break;
      case "opal": s = '<ellipse cx="60" cy="52" rx="38" ry="30" fill="' + a + '" stroke="#c9d6e0" stroke-width="2"/>' + [["#ff6b6b", 46, 44], ["#ffd93d", 66, 40], ["#6bcB77", 56, 58], ["#4d96ff", 74, 58], ["#c77dff", 42, 60]].map(function (c) { return '<ellipse cx="' + c[1] + '" cy="' + c[2] + '" rx="9" ry="6" fill="' + c[0] + '" opacity=".55"/>'; }).join(""); break;
      case "band": s = '<path d="M20 52 C20 22 100 18 102 50 C104 82 22 88 20 52Z" fill="' + a + '"/>' + [30, 22, 14].map(function (r, i) { return '<ellipse cx="61" cy="52" rx="' + (r * 1.4) + '" ry="' + r + '" fill="none" stroke="' + (i % 2 ? a : b) + '" stroke-width="5"/>'; }).join("") + '<ellipse cx="61" cy="52" rx="8" ry="5" fill="' + b + '"/>'; break;
      case "glass": s = '<path d="M26 70 C20 44 44 20 70 24 C96 28 104 56 90 74 C76 90 36 92 26 70Z" fill="' + F + '"/><path d="M40 40 C50 30 64 30 72 34" stroke="#fff" stroke-opacity=".7" stroke-width="4" fill="none" stroke-linecap="round"/>'; break;
      case "nugget": s = '<path d="M28 60 C22 40 42 26 58 32 C70 20 92 30 90 46 C102 58 90 80 70 76 C56 88 30 80 28 60Z" fill="' + F + '" stroke="' + dk(a, .6) + '" stroke-width="2"/><circle cx="50" cy="46" r="5" fill="#fff" opacity=".4"/>'; break;
      case "rose": s = [0, 40, 80, 120, 160].map(function (r) { return '<ellipse cx="60" cy="52" rx="34" ry="11" fill="' + (r % 80 ? a : b) + '" stroke="' + dk(a, .6) + '" stroke-width="1.5" transform="rotate(' + r + ' 60 52)"/>'; }).join("") + '<circle cx="60" cy="52" r="8" fill="' + dk(a, .8) + '"/>'; break;
      case "pallasite": s = '<path d="M24 58 C18 34 46 18 66 24 C92 22 106 46 96 66 C88 86 40 88 24 58Z" fill="' + a + '" stroke="#555" stroke-width="2"/>' + [[44, 44], [62, 38], [78, 50], [52, 62], [70, 66], [38, 60], [84, 66]].map(function (p) { return '<path d="M' + p[0] + " " + (p[1] - 6) + " L" + (p[0] + 6) + " " + p[1] + " L" + p[0] + " " + (p[1] + 6) + " L" + (p[0] - 6) + " " + p[1] + 'Z" fill="' + b + '" opacity=".9"/>'; }).join(""); break;
      case "emcut": s = '<path d="M34 24 L86 24 L98 36 L98 70 L86 82 L34 82 L22 70 L22 36Z" fill="' + F + '" stroke="' + dk(a, .6) + '" stroke-width="2"/><path d="M42 34 L78 34 L86 42 L86 64 L78 72 L42 72 L34 64 L34 42Z" fill="' + b + '" opacity=".5"/><path d="M34 24 L42 34 M86 24 L78 34 M98 70 L86 64 M22 70 L34 64" stroke="#fff" stroke-opacity=".5"/>'; break;
      default: s = '<path d="M30 36 L44 20 L76 20 L90 36 L60 92Z" fill="' + F + '" stroke="' + dk(a, .6) + '" stroke-width="2"/><path d="M30 36 L90 36 M44 20 L52 36 L60 92 L68 36 L76 20 M52 36 L60 20 L68 36" stroke="#fff" stroke-opacity=".55" stroke-width="1.5" fill="none"/>';
    }
    return '<svg viewBox="0 0 120 100" width="' + size + '" height="' + Math.round(size * 100 / 120) + '" aria-hidden="true">' + grad + s + "</svg>";
  }
  function elTile(it, size, got) {
    var c = got ? CAT[it.cat][1] : "transparent";
    return '<span class="elt' + (got ? "" : " no") + '" style="--ec:' + c + ";width:" + size + "px;height:" + size + 'px"><small>' + it.z + "</small><b>" + it.sym + "</b>" + (size >= 56 ? "<i>" + it.name + "</i>" : "") + "</span>";
  }
  /* any item's picture */
  function pic(it, size) {
    size = size || 64;
    if (it.col === "gems") return gemSvg(it, size);
    if (it.col === "elements") return elTile(it, Math.round(size * .9), true);
    var lk = it.look || "";
    if (lk.charAt(0) === "@") return shapeSvg(lk, size);
    var glow = it.q === "common" ? 0 : it.q === "uncommon" ? 3 : 6;
    return '<span class="cemo" style="font-size:' + Math.round(size * .78) + "px;filter:drop-shadow(0 0 " + glow + "px " + it.qc + ')">' + lk + "</span>";
  }
  function card(col, id, opts) {
    var c = COL[col], it = c && c.byId[id]; if (!it) return ""; opts = opts || {};
    var extra = col === "elements" ? '<div class="fishFact">' + CAT[it.cat][0] + " · " + it.state + "</div>" : col === "gems" && it.hard ? '<div class="fishFact">Hardness ' + it.hard + " on the Mohs scale</div>" : "";
    return '<div class="fishCard" style="--qc:' + it.qc + '"><div class="fishPic">' + pic(it, opts.size || 72) + '</div><div><b>' + it.name + '</b><div class="fishQ">' + it.qn + "</div>" + extra + (opts.fact ? '<div class="fishFact">' + it.fact + "</div>" : "") + "</div></div>";
  }
  var CSS = ".cemo{line-height:1;display:inline-block}.elt{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;border:2px solid color-mix(in srgb,var(--ec) 60%,#555);background:var(--ec);color:#1b1b1b;border-radius:6px;box-sizing:border-box;line-height:1.05;font-family:Lexend,sans-serif}" +
    ".elt small{font-size:9px}.elt b{font-size:15px}.elt i{font-style:normal;font-size:8px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.elt.no{background:transparent;border:1.5px dashed #94a3b8;color:#94a3b8}";
  try { var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st); } catch (e) {}

  /* Deep Time: each park opens when the student has collected UNLOCK% of the one before it (the aquarium's fish for Ice Age) */
  var CHAIN = ["aq", "ice", "dino", "seas", "cambrian"], OPEN = ["elements", "space", "gems"];
  window.MW_COL = { R: R, ORDER: ORDER, COL: COL, CAT: CAT, CHAIN: CHAIN, OPEN: OPEN, pic: pic, card: card, gemSvg: gemSvg, shapeSvg: shapeSvg, elTile: elTile,
    item: function (col, id) { var c = COL[col]; return c ? c.byId[id] || null : null; },
    counts: function () { var o = {}; Object.keys(COL).forEach(function (k) { o[k] = COL[k].N; }); return o; } };
})();
