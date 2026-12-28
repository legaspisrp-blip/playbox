/* All fixed content. Add more lines any time: the no-repeat memory picks new entries up automatically. */
const lines = s => s.trim().split('\n').map(x => x.trim()).filter(Boolean);
const words = s => s.trim().split(/\s+/);

/* Word Hunt themes: "Theme: WORDS" */
const THEMES = lines(`
Fruit basket: APPLE MANGO BANANA PAPAYA CHERRY GRAPE LEMON ORANGE PEACH PLUM GUAVA MELON KIWI LYCHEE COCONUT APRICOT AVOCADO PINEAPPLE FIG PEAR
Under the sea: SHARK WHALE CORAL SQUID OCTOPUS DOLPHIN SEAWEED LOBSTER STARFISH TURTLE CLAM OYSTER SHRIMP STINGRAY SEAL PEARL REEF TIDE
Outer space: PLANET COMET GALAXY ROCKET SATURN ORBIT METEOR NEBULA ECLIPSE MARS VENUS PLUTO JUPITER ASTEROID CRATER LUNAR SOLAR ALIEN
In the kitchen: SPOON KNIFE OVEN KETTLE LADLE PLATE WHISK BLENDER SPATULA TOASTER FRIDGE GRATER APRON TEAPOT FREEZER STOVE BOWL FORK
On the farm: TRACTOR COW GOAT BARN SHEEP HORSE ROOSTER PIG HAY FENCE DUCK CORN WHEAT PLOW DONKEY STABLE HARVEST FARMER
Music room: GUITAR PIANO DRUM VIOLIN FLUTE TRUMPET CELLO HARP BANJO MELODY RHYTHM CHORUS TEMPO CHORD SINGER UKULELE BASS TUBA
Rainy day: UMBRELLA PUDDLE THUNDER CLOUD STORM BOOTS RAINCOAT DRIZZLE LIGHTNING RAINBOW WIND FLOOD DROPS MUD WET GREY SPLASH
World cities: PARIS LONDON TOKYO MANILA ROME CAIRO DUBAI MADRID SYDNEY SEOUL BERLIN LIMA OSLO ATHENS NAIROBI TORONTO MOSCOW DELHI
Sports day: TENNIS SOCCER HOCKEY RUGBY GOLF BOXING ROWING ARCHERY KARATE SKIING FENCING JUDO CYCLING SURFING DIVING CRICKET CHESS POLO
In the garden: ROSE TULIP DAISY SHOVEL SOIL SEEDS WATER ORCHID LILY FERN WEEDS BLOOM PETAL ROOTS HEDGE COMPOST SUNFLOWER BEETLE
Jobs people do: NURSE DOCTOR TEACHER PILOT CHEF BAKER LAWYER ARTIST FARMER DENTIST ACTOR WRITER PLUMBER SAILOR BARBER TAILOR JUDGE WAITER
Sweet tooth: CANDY CAKE COOKIE BROWNIE FUDGE TOFFEE DONUT PUDDING SYRUP CARAMEL CUPCAKE GELATO WAFFLE HONEY TART TRUFFLE NOUGAT PIE
At the beach: SAND WAVES SHELL TOWEL SURFER BUCKET SUNSET SANDALS CRAB PALM CASTLE LAGOON SEAGULL SUNTAN ISLAND BIKINI PIER
Wild animals: LION TIGER ZEBRA GIRAFFE MONKEY ELEPHANT CHEETAH HIPPO RHINO GORILLA LEOPARD BEAR WOLF PANDA KANGAROO JACKAL OTTER MOOSE
Birds: EAGLE PARROT ROBIN SPARROW PELICAN SWAN OWL FALCON PENGUIN PIGEON TOUCAN FLAMINGO CRANE HERON OSTRICH RAVEN MAGPIE FINCH
School bag: PENCIL ERASER RULER BOOK CRAYON SCISSORS NOTEBOOK GLUE PAPER MARKER LUNCH FOLDER STAPLER COMPASS ATLAS TABLET CHALK
Colours: PURPLE YELLOW ORANGE GREEN VIOLET INDIGO MAROON SILVER GOLD TEAL CRIMSON BEIGE PINK BROWN WHITE BLACK SCARLET IVORY
Getting around: TRAIN PLANE BICYCLE TRUCK FERRY SUBWAY TAXI SCOOTER HELICOPTER BUS CANOE YACHT TRAM ROCKET VAN CAR SHIP JEEP
Getting dressed: SHIRT JACKET SOCKS SCARF GLOVES SWEATER JEANS SKIRT DRESS HAT BELT SHOES BLOUSE HOODIE VEST COAT SANDALS TIE
Feelings: HAPPY PROUD CALM ANGRY SHY BRAVE JOYFUL LONELY EXCITED NERVOUS CURIOUS GRATEFUL TIRED HOPEFUL JEALOUS CHEERFUL BORED
Breakfast: BACON CEREAL TOAST PANCAKE COFFEE OMELET YOGURT MUFFIN BAGEL JUICE EGGS BUTTER MILK HAM PORRIDGE GRANOLA WAFFLE TEA
Fairy tales: DRAGON CASTLE PRINCE WITCH GIANT WIZARD FAIRY KNIGHT CROWN QUEEN MAGIC GOBLIN TOWER SPELL POTION WAND ELF THRONE
Human body: ELBOW KNEE SHOULDER ANKLE FINGER HEART STOMACH BRAIN EAR NOSE THUMB WRIST NECK TOE CHIN LUNG SKIN BONE
At the movies: POPCORN SCREEN ACTOR TICKET COMEDY DRAMA DIRECTOR SCENE HERO VILLAIN TRAILER ACTION SEQUEL SCRIPT CAMERA STAR HORROR
Vegetables: CARROT ONION POTATO CABBAGE SPINACH CELERY GARLIC PEPPER RADISH TURNIP LETTUCE BROCCOLI CUCUMBER PEAS LEEK OKRA SQUASH
Around the house: SOFA CARPET WINDOW LAMP PILLOW CURTAIN MIRROR BED TABLE CHAIR STAIRS ATTIC GARAGE CLOSET SHOWER DOOR ROOF SHELF
Tool box: HAMMER WRENCH DRILL SAW PLIERS NAIL SCREW LADDER CHISEL LEVEL TAPE BOLT SANDER CLAMP FILE AXE WIRE
Camping trip: TENT CAMPFIRE LANTERN BACKPACK FOREST HIKING COMPASS TRAIL LAKE MARSHMALLOW STARS CANTEEN MAP CABIN FISHING OWL RIVER
`).map(l => { const [name, w] = l.split(':'); return { name, words: words(w) }; });

/* Crossword bank: "ANSWER clue" */
const CLUES = lines(`
APPLE Fruit that keeps the doctor away
ANCHOR It keeps a ship in place
ARROW A bow shoots it
ATLAS Book of maps
ATTIC Room under the roof
AUTUMN Season when leaves fall
ACORN Nut from an oak tree
ALARM It wakes you in the morning
AXE Tool for chopping wood
ANT Tiny insect that lives in a colony
BACON Crispy breakfast strips
BADGE Police officer's ID
BAKERY Shop that smells of fresh bread
BAMBOO A panda's favourite food
BANJO Twangy stringed instrument
BEACH Sandy place by the sea
BEE Insect that makes honey
BELL It rings in a tower
BIRTHDAY You blow out candles on it
BLANKET Warm cover on a bed
BLIZZARD Severe snowstorm
BRIDGE It carries a road over a river
BROOM You sweep with it
BUBBLE It floats, then pops
BUTTER Spread for toast
BUTTON It fastens a shirt
CACTUS Prickly desert plant
CAMEL Humped desert animal
CANDLE Wax stick with a wick
CANOE Boat you paddle
CARROT Orange vegetable rabbits love
CASTLE Home for a king, or built from sand
CAVE Where bats sleep
CHALK It writes on a blackboard
CHEESE It is made from milk, and mice love it
CHERRY Red fruit on top of a sundae
CHESS Game with kings and pawns
CIRCLE Round shape
CIRCUS Show with clowns and acrobats
CLOCK It has hands but no fingers
CLOUD Fluffy thing in the sky
CLOWN Joker with a red nose
COCONUT Tropical fruit with a hard shell and milk
COFFEE Popular morning drink
COMB It has teeth but cannot bite
COMET Icy space object with a tail
COMPASS It always points north
COTTON Soft fibre used for T-shirts
CRAB It walks sideways
CROWN A queen wears it on her head
DAISY Flower with white petals and a yellow centre
DENTIST Doctor for your teeth
DESERT Hot, dry, sandy land
DIAMOND Hardest gem
DICE Cubes you roll in board games
DOLPHIN Clever sea mammal that clicks
DONKEY Long-eared animal that brays
DRAGON Mythical fire-breather
DREAM Story in your sleep
DRUM Instrument you hit with sticks
EAGLE Large bird of prey
EARTH The planet we live on
ECHO Sound that comes back to you
EGG A hen lays it
ELBOW Joint in the middle of your arm
ELEPHANT Largest land animal
ENGINE It makes a car go
ERASER It rubs out pencil marks
FAMILY Parents, brothers and sisters
FEATHER Light thing found on a bird
FERRY Boat that carries cars and people
FINGER You wear a ring on it
FLAG Every country has one
FLUTE Woodwind played sideways
FOREST Place full of trees
FORK It has prongs, and sits beside the knife
FOX Sly animal with a bushy tail
FROG It croaks and jumps
GARLIC It keeps vampires away
GHOST It says "boo"
GIANT Very tall person in fairy tales
GIRAFFE Animal with the longest neck
GLOVE Clothing for a hand
GOLD Metal for first place
GRAPE Fruit that becomes wine
GUITAR Six-stringed instrument
HAMMER Tool for hitting nails
HARBOR Place where ships dock
HARVEST Time to gather crops
HEART It pumps blood
HELMET It protects a cyclist's head
HONEY Sweet stuff in a hive
HORSE Animal ridden by a jockey
HOTEL You stay there on holiday
ICEBERG It sank the Titanic
IGLOO House made of snow
INK It fills a pen
IRON It takes creases out of clothes
ISLAND Land with water all around
JACKET Light coat
JELLY Wobbly dessert
JIGSAW Puzzle made of interlocking pieces
JUDGE Person in charge of a court
JUICE Drink squeezed from fruit
JUNGLE Tarzan's home
KANGAROO Hopping animal with a pouch
KETTLE It boils water for tea
KEY It opens a lock
KING He wears a crown
KITE Toy that flies on a string
KITTEN Baby cat
KNEE Joint in the middle of your leg
KNIGHT Soldier in shining armour
LADDER You climb it, rung by rung
LAMP Aladdin's genie lived in one
LEMON Sour yellow fruit
LETTER It arrives in an envelope
LIBRARY Quiet place to borrow books
LIGHTNING Flash before the thunder
LION King of the jungle
LIZARD Reptile that can drop its tail
LOBSTER Sea creature with big claws
MAGNET It attracts iron
MAP It shows you the way
MASK It hides your face
MEDAL Prize worn around the neck
MIRROR You see yourself in it
MONKEY It swings through trees and eats bananas
MOON It lights up the night
MOTHER Mum, more formally
MOUNTAIN Everest is one
MOUSE Small animal, or a computer pointer
MUSEUM Place that displays old treasures
MUSHROOM Fungus with a cap
NAPKIN You wipe your mouth with it
NEEDLE It pulls thread
NEST Bird's home
NIGHT Opposite of day
NOODLE Long strip of pasta in soup
NOSE You smell with it
NURSE Person who cares for patients
OCEAN The Pacific, for one
OCTOPUS It has eight arms
ONION It makes you cry when you cut it
ORANGE A fruit and a colour
ORBIT Path around a planet
OVEN You bake a cake in it
OWL Wise bird that hoots
OXYGEN Gas we need to breathe
PAINT An artist puts it on canvas
PALACE Royal home
PANDA Black and white bear
PARACHUTE It slows a skydiver
PARROT Bird that can talk
PASSPORT You need it to travel abroad
PEANUT Elephant's snack, or a kind of butter
PEARL Gem found in an oyster
PENCIL You sharpen it
PENGUIN Bird that swims but cannot fly
PEPPER It goes with salt
PIANO It has 88 keys
PILLOW You rest your head on it
PILOT Person who flies a plane
PIRATE Sailor with an eye patch
PIZZA Italian dish with cheese and toppings
PLANET Saturn or Mars
POCKET Place in your trousers for coins
POPCORN Cinema snack
POTATO It becomes fries
PUMPKIN Halloween vegetable
PUPPET It moves on strings
PUPPY Baby dog
PYRAMID Ancient Egyptian tomb
QUEEN Most powerful chess piece
QUILT Patchwork bed cover
RABBIT Animal that lives in a burrow
RADIO You listen to it in the car
RAIN It falls from clouds
RAINBOW Arc of seven colours
RICE Grain eaten with chopsticks
RING It is given at a wedding
RIVER The Nile, for example
ROBOT Mechanical worker
ROCKET It launches into space
ROOF Top of a house
ROSE Flower with thorns
RULER It measures twelve inches
SADDLE Seat on a horse
SALT White crystals on fries
SANDWICH Filling between two slices of bread
SATURN Planet with famous rings
SCARF You wrap it around your neck
SCHOOL Where pupils learn
SCISSORS They cut paper
SHADOW It follows you on a sunny day
SHARK Ocean hunter with a fin
SHIP Large boat
SILVER Metal for second place
SKELETON All your bones together
SNAIL Slow animal that carries its house
SNOWMAN Winter friend with a carrot nose
SOAP You wash your hands with it
SOCCER Sport called football in most of the world
SOCK One always goes missing in the wash
SPIDER It spins a web
SPOON You eat soup with it
SPRING Season when flowers bloom
STAIRS They lead to the next floor
STAMP It goes on an envelope
STAR It twinkles at night
STORM Thunder and lightning weather
STRAW You sip through it
SUGAR It makes tea sweet
SUMMER Hottest season
SUN Star at the centre of our solar system
SWAN Graceful white bird on a lake
SWORD A knight's weapon
TABLE You eat dinner at it
TEACHER Person who gives homework
TELESCOPE You see distant stars with it
TENNIS Sport played at Wimbledon
TENT Camper's shelter
THEATER Place to watch a play
THUMB Shortest, thickest finger
TICKET You need it to board a train
TIGER Big cat with stripes
TOAST Browned bread
TOMATO Red fruit in ketchup
TOOTHBRUSH Use it twice a day
TORCH It carries the Olympic flame
TOWEL You dry off with it
TOWER Eiffel's is in Paris
TRACTOR Farmer's vehicle
TRAIN It runs on rails
TREASURE X marks the spot for it
TREE It has a trunk but no suitcase
TROPHY Winner's cup
TRUMPET Brass instrument with three valves
TULIP Flower linked with Holland
TUNNEL Road through a mountain
TURTLE Slow reptile with a shell
UMBRELLA It keeps you dry in the rain
UNICORN Horse with a single horn
VALLEY Low land between mountains
VAMPIRE Dracula, for one
VIOLIN Smallest instrument in a string quartet
VOLCANO Mountain that erupts
WALLET It holds your cash and cards
WATCH Clock on your wrist
WATERFALL Niagara is one
WHALE Largest animal in the sea
WHEEL A bicycle has two
WINDOW You look out through it
WINTER Coldest season
WITCH She rides a broomstick
WOLF It howls at the moon
WOOL It comes from sheep
YELLOW Colour of a banana
YOGURT Creamy snack made from milk
ZEBRA Animal with black and white stripes
ZERO Number before one
ZIPPER It closes a jacket
ZOO Place to see animals from everywhere
AIRPORT Where planes land
ALMOND Nut used in marzipan
ALPHABET A to Z
BARBER He cuts men's hair
BASKET It holds a picnic
BATTERY It powers a torch
BUTTERFLY It was once a caterpillar
CALENDAR It shows all twelve months
CAPTAIN Person in charge of a ship
CEILING It is above your head indoors
CHICKEN It crossed the road
CHIMNEY Santa's way in
CINEMA You watch films there
CURTAIN It hangs by a window
DOCTOR Person you see when ill
ELEVATOR It saves you taking the stairs
FARMER He grows crops
FRIDGE It keeps food cold
GARDEN Place to grow flowers
HOSPITAL Where doctors and nurses work
LANTERN Portable light
LEOPARD Big cat with spots
MAGICIAN He pulls a rabbit from a hat
MARATHON Race of about 42 kilometres
MERMAID Half woman, half fish
MONDAY First day of the work week
NECKLACE Jewellery for your throat
ORCHESTRA Large group led by a conductor
OSTRICH Largest bird
PANCAKE You flip it in a pan
PEACOCK Bird with a showy tail
PICNIC Meal on a blanket outdoors
PILGRIM Traveller to a holy place
RECIPE Instructions for a cook
SAILOR He works on a ship
SCARECROW It guards a farmer's field
SEAWEED It wraps sushi
SECRET Something you must not tell
SHAMPOO You wash your hair with it
SQUIRREL It collects acorns
SUBMARINE Ship that travels underwater
SUITCASE You pack it for a trip
THUNDER Boom after a flash
TIDE The moon causes it in the sea
WEDDING Day when people say "I do"
WHISTLE A referee blows it
WIZARD Harry Potter, for one
`).map(l => { const i = l.indexOf(' '); return { w: l.slice(0, i), c: l.slice(i + 1) }; });

/* 4 Pics 1 Word: "ANSWER icon icon icon icon" (Fluent Emoji names) */
const PICS = lines(`
HOT fire hot-pepper sun hot-beverage
COLD snowflake ice penguin snowman
SWEET candy honey-pot cupcake lollipop
LIGHT light-bulb candle flashlight sun
FAST racing-car rocket leopard running-shoe
SLOW turtle snail sloth hourglass-not-done
ROUND basketball globe-showing-americas coin pizza
SHARP kitchen-knife cactus scissors razor
MUSIC guitar violin musical-notes headphone
PARTY balloon confetti-ball birthday-cake party-popper
WATER droplet shower fountain ocean:water-wave
FLY airplane butterfly eagle helicopter
RED red-apple rose fire-engine strawberry
GREEN frog broccoli four-leaf-clover cucumber
YELLOW banana lemon baby-chick sunflower
PINK flamingo pig cherry-blossom brain
ORANGE tangerine carrot basketball jack-o-lantern
TIME hourglass-done watch alarm-clock calendar
MONEY coin money-bag credit-card dollar-banknote
KEY old-key locked musical-keyboard keyboard
RING ring bell telephone boxing-glove
STAR star clapper-board sheriff:glowing-star christmas-tree
WINTER skis snowman scarf ice-skate
SUMMER beach-with-umbrella sunglasses ice-cream bikini
NIGHT owl crescent-moon bat night-with-stars
SLEEP bed sleeping-face zzz sloth
LOVE red-heart love-letter rose ring
SCHOOL backpack pencil books school
DOCTOR stethoscope syringe pill hospital
FARM tractor cow rooster sheaf-of-rice
OCEAN whale coral ship water-wave
SPACE rocket ringed-planet alien astronaut
MAGIC magic-wand crystal-ball top-hat unicorn
KING crown chess-pawn castle lion
PAPER scroll newspaper receipt roll-of-paper
WOOD axe chair evergreen-tree violin
GLASS wine-glass window glasses magnifying-glass-tilted-left
BALL soccer-ball tennis yarn crystal-ball
WHEEL bicycle ferris-wheel automobile roller-skate
SHELL turtle snail egg spiral-shell
HORN unicorn rhinoceros trumpet ram
WEB spider-web spider globe-with-meridians laptop
TAIL fox peacock squirrel:chipmunk kite
STRIPES zebra tiger barber-pole honeybee
SPOTS leopard lady-beetle giraffe game-die
SALTY french-fries popcorn pretzel salt
SOUR lemon lime green-apple persevering-face
BREAKFAST pancakes bacon cooking croissant
DESSERT shortcake ice-cream custard doughnut
JUICE tangerine beverage-box pineapple cup-with-straw
PAIR socks cherries gloves glasses
CUT scissors carpentry-saw axe adhesive-bandage
CLEAN broom soap sponge bathtub
WRITE pencil fountain-pen writing-hand memo
READ open-book newspaper glasses books
WIN trophy 1st-place-medal chequered-flag sports-medal
GAME video-game joystick puzzle-piece game-die
LUCK four-leaf-clover crossed-fingers slot-machine horse
DANGER skull-and-crossbones warning bomb radioactive
POISON skull-and-crossbones snake scorpion test-tube
SCARY ghost spider vampire:bat coffin
FUNNY clown-face joker rolling-on-the-floor-laughing banana
SAD crying-face broken-heart wilted-flower cloud-with-rain
ANGRY angry-face cloud-with-lightning pouting-cat volcano
STRONG flexed-biceps gorilla ox elephant
SMALL ant mouse ladybug:lady-beetle pinching-hand
BIG elephant whale mountain sauropod
LONG snake giraffe scarf train
TALL giraffe office-building tokyo-tower palm-tree
JUMP frog kangaroo rabbit parachute
CLIMB ladder monkey mountain hiking-boot
SWIM dolphin goggles duck one-piece-swimsuit
RUN running-shoe running-shirt horse chequered-flag
DIG hole paw-prints carrot badger
COOK cook pot-of-food fire fork-and-knife
BAKE bread cookie pie cupcake
SMELL nose skunk bouquet garlic
HEAR ear headphone bell loudspeaker
TASTE tongue lollipop face-savoring-food spoon
TOUCH hand-with-fingers-splayed index-pointing-up mobile-phone cactus
WINDY kite leaf-fluttering-in-wind tornado sailboat
RAIN umbrella-with-rain-drops cloud-with-rain rainbow droplet
FALL fallen-leaf maple-leaf parachute sweat-droplets
SPRING tulip hatching-chick cherry-blossom seedling
HOLIDAY beach-with-umbrella christmas-tree luggage wrapped-gift
TRAVEL luggage airplane passport-control world-map
HOTEL bellhop-bell bed key luggage
HOME house couch-and-lamp door dog
BUILD brick hammer construction crane:building-construction
FIX wrench adhesive-bandage toolbox nut-and-bolt
LOCK locked old-key unlocked door
SECRET shushing-face locked detective speak-no-evil-monkey
MAP world-map compass round-pushpin globe-showing-asia-australia
TREASURE coin gem-stone pirate-flag world-map
PIRATE pirate-flag parrot ship crossed-swords
DESERT cactus camel two-hump-camel sun
JUNGLE tiger monkey parrot leafy-green
ISLAND desert-island palm-tree coconut sailboat
CIRCUS circus-tent clown-face elephant lion
MOVIE clapper-board popcorn film-projector ticket
PICTURE camera framed-picture artist-palette selfie
NEWS newspaper television microphone radio
CALL telephone mobile-phone telephone-receiver call-me-hand
LETTER envelope postbox input-latin-uppercase love-letter
POWER battery electric-plug high-voltage flexed-biceps
METAL magnet anchor nut-and-bolt trumpet
SILVER 2nd-place-medal fork-and-knife safety-pin razor
GOLD 1st-place-medal trophy coin crown
BLACK black-cat bowling spider top-hat
WHITE swan polar-bear snowman egg
BLUE jeans blueberries butterfly whale
HEAVY anchor elephant brick bowling
SOFT teddy-bear bread cloud feather
HARD rock gem-stone helmet:rescue-workers-helmet brick
NEEDLE sewing-needle cactus syringe evergreen-tree
TREE deciduous-tree palm-tree christmas-tree evergreen-tree
BABY baby-bottle baby hatching-chick teddy-bear
WEDDING ring bouquet church bottle-with-popping-cork
BIRTHDAY birthday-cake wrapped-gift balloon candle
CHEESE pizza mouse-trap cheese-wedge fondue
MILK cow glass-of-milk baby-bottle coconut
SPICY hot-pepper curry-rice taco hot-face
ROLL roll-of-paper sushi game-die roller-skate
WAVE water-wave waving-hand triangular-flag radio
CROSS church crossed-swords cross-mark plus
SCALE balance-scale fish musical-score straight-ruler
TRUNK elephant deciduous-tree automobile luggage
BARK dog deciduous-tree service-dog wood
WINGS bird airplane butterfly wing
LEGS spider octopus chair jeans
TEETH hair-pick shark toothbrush zipper-mouth-face
SKIN banana snake peach lotion-bottle
`).map(l => { const [w, ...p] = l.split(' '); return { w, p: p.map(x => x.split(':').pop()) }; });

/* 5-letter answers */
const FIVES = words(`
about above actor adult after again agree alarm album alert alive allow alone along angel anger angle angry apart apple apron arena argue arise armor arrow aside asset atlas audio avoid awake award aware bacon badge baker basic basin batch beach beard beast began begin being below bench berry birth black blade blame blank blast blaze blend bless blind block blood bloom board boast bonus boost booth brain brake brand brass brave bread break breed brick bride brief bring broad broom brown brush build built bunch burst cabin cable camel candy cargo carry catch cause chain chair chalk charm chart chase cheap check cheek cheer chess chest chief child chill choir chord civil claim class clean clear clerk click cliff climb clock close cloth cloud clown coach coast cocoa coral couch cough could count court cover crack craft crane crash crawl crazy cream creek crime crisp cross crowd crown crush curve cycle daily dairy daisy dance death delay depth diary diner dizzy donor doubt dough dozen draft drain drama dream dress dried drift drill drink drive eager eagle early earth eight elbow elder empty enemy enjoy enter entry equal error essay event every exact exist extra fable faint fairy faith false fancy fault feast fence ferry fever field fifty fight final first flame flash fleet float flock flood floor flour fluid flute focus force forest forty found frame fresh front frost fruit funny ghost giant given glass globe glory glove grace grade grain grand grape graph grasp grass great green greet grief grill group grove guard guess guest guide habit happy harsh heart heavy hello hobby honey honor horse hotel house human humor hurry ideal image index inner input ivory jeans jelly jewel joint judge juice kayak knife knock known label labor large laser later laugh layer learn lemon level light limit linen lobby local logic loose lucky lunch magic major mango maple march match maybe mayor medal media melon mercy merge merit merry metal meter midst might minor model money month moral motor mount mouse mouth movie music naval nerve never newly night noble noise north novel nurse ocean offer often olive onion opera orbit order organ other ought ounce outer owner paint panda panel panic paper party pasta paste patch pause peace peach pearl pedal penny phase phone photo piano piece pilot pinch pitch pizza place plain plane plant plate plaza point polar porch pouch pound power press price pride prime print prior prize proof proud pulse punch pupil puppy purse queen quest quick quiet quilt quite radar radio raise ranch range rapid ratio reach react ready relax reply rider ridge right river roast robot rocky roof rough round route royal rugby ruler rural salad salon sauce scale scarf scene scent scoop score scout seize sense serve seven shade shake shape share shark sharp sheep sheet shelf shell shift shine shirt shock shore short shout sight silly since skate skill skirt sleep slice slide slope small smart smell smile smoke snack snake solar solid solve sound south space spare spark speak speed spell spend spice spike spoon sport spray squad stack staff stage stair stamp stand start state steak steam steel steep stick still stone stool storm story stove straw strip stuff style sugar suite sunny super surge sweet swing sword syrup table taste teach thank theme thick thing think third three throw thumb tiger tight title toast today token tooth topic torch total touch tough towel tower toxic trace track trade trail train treat trend trial tribe trick truck truly trunk trust truth tulip tutor twice twist uncle under union unity until upper upset urban usual valid value vault venue video villa virus visit vital vivid vocal voice wagon waist waste watch water weigh whale wheat wheel where white whole width witch woman world worry worth would wound wrist write wrong yacht young youth zebra
`).filter(w => w.length === 5);

/* Trivia: "Category|Question|Right|Wrong|Wrong|Wrong" */
const TRIVIA = lines(`
Animals|How many legs does a spider have?|8|6|10|12
Animals|Which is the fastest land animal?|Cheetah|Lion|Horse|Greyhound
Animals|Which mammal can truly fly?|Bat|Flying squirrel|Sugar glider|Lemur
Animals|What is a baby kangaroo called?|Joey|Cub|Kid|Pup
Animals|Which of these birds cannot fly?|Penguin|Hummingbird|Pigeon|Swallow
Animals|How many hearts does an octopus have?|3|1|2|8
Animals|What do pandas mostly eat?|Bamboo|Fish|Honey|Berries
Animals|Which is the largest animal on Earth?|Blue whale|African elephant|Giraffe|Whale shark
Animals|A group of lions is called a what?|Pride|Pack|Herd|Flock
Animals|Which animal sleeps standing up?|Horse|Dog|Bear|Rabbit
Animals|What is a female sheep called?|Ewe|Doe|Mare|Sow
Animals|Which reptile can change its colour?|Chameleon|Crocodile|Tortoise|Python
Animals|Which insect makes honey?|Bee|Wasp|Ant|Moth
Animals|What kind of animal is a Komodo dragon?|Lizard|Snake|Crocodile|Turtle
Animals|What does a caterpillar turn into?|Butterfly or moth|Beetle|Dragonfly|Worm
Animals|What is the tallest animal in the world?|Giraffe|Elephant|Camel|Ostrich
Animals|How many legs does an insect have?|6|4|8|10
Animals|What is a baby goose called?|Gosling|Cygnet|Duckling|Chick
Science|What is the chemical formula of water?|H2O|CO2|NaCl|O2
Science|Which planet is known as the Red Planet?|Mars|Venus|Jupiter|Mercury
Science|What is the largest planet in our solar system?|Jupiter|Saturn|Neptune|Earth
Science|Which planet is closest to the Sun?|Mercury|Venus|Mars|Earth
Science|How many bones does an adult human have?|206|106|306|156
Science|Which gas do plants take in from the air to make food?|Carbon dioxide|Oxygen|Nitrogen|Helium
Science|What is the largest organ of the human body?|Skin|Liver|Heart|Lungs
Science|At sea level, water boils at what temperature?|100 °C|90 °C|110 °C|80 °C
Science|What force pulls things towards the Earth?|Gravity|Magnetism|Friction|Tension
Science|What is the hardest natural substance?|Diamond|Gold|Iron|Quartz
Science|Which part of the plant makes most of its food?|Leaves|Roots|Stem|Flowers
Science|What do we call a scientist who studies stars?|Astronomer|Geologist|Botanist|Chemist
Science|About how long does the Earth take to go around the Sun?|One year|One month|One day|Ten years
Science|Which blood cells help fight infection?|White blood cells|Red blood cells|Platelets|Plasma
Science|What is the centre of an atom called?|Nucleus|Electron|Shell|Core
Science|Which travels faster?|Light|Sound|A jet plane|A bullet
Science|How many teeth does a full adult mouth have, wisdom teeth included?|32|28|30|36
Science|What does a thermometer measure?|Temperature|Pressure|Speed|Weight
Science|Which gas makes up most of the air?|Nitrogen|Oxygen|Carbon dioxide|Argon
Science|Which vitamin does sunlight help your skin make?|Vitamin D|Vitamin C|Vitamin A|Vitamin K
World|What is the largest ocean?|Pacific|Atlantic|Indian|Arctic
World|What is the tallest mountain above sea level?|Mount Everest|K2|Kilimanjaro|Mont Blanc
World|Which is the largest country by area?|Russia|Canada|China|United States
World|Which is the smallest country in the world?|Vatican City|Monaco|San Marino|Malta
World|Which desert is the largest hot desert?|Sahara|Gobi|Kalahari|Mojave
World|On which continent is Egypt?|Africa|Asia|Europe|South America
World|In which country is Machu Picchu?|Peru|Mexico|Chile|Bolivia
World|Which city has the Eiffel Tower?|Paris|Rome|London|Brussels
World|Which country gave the Statue of Liberty to the United States?|France|United Kingdom|Spain|Italy
World|In which country is the Taj Mahal?|India|Pakistan|Iran|Turkey
World|How many continents are there, in the seven-continent model?|7|5|6|8
World|Which is the coldest continent?|Antarctica|Europe|Asia|North America
World|What is the largest island in the world?|Greenland|Borneo|Madagascar|New Guinea
World|Which country is shaped like a boot?|Italy|Greece|Portugal|Norway
World|Which river flows through London?|Thames|Seine|Danube|Rhine
World|The Great Barrier Reef lies off which country?|Australia|Brazil|Philippines|South Africa
World|Mount Fuji is in which country?|Japan|China|South Korea|Nepal
World|Which country has a maple leaf on its flag?|Canada|Austria|Denmark|Lebanon
World|Which volcano buried the Roman city of Pompeii?|Vesuvius|Etna|Stromboli|Krakatoa
World|The Chocolate Hills are in which country?|Philippines|Indonesia|Vietnam|Malaysia
Food|What is the main ingredient of guacamole?|Avocado|Tomato|Cucumber|Peas
Food|Which country does sushi come from?|Japan|Thailand|China|Korea
Food|What is tofu made from?|Soybeans|Rice|Milk|Wheat
Food|Which spice is the most expensive by weight?|Saffron|Cinnamon|Vanilla|Cardamom
Food|What nut is used to make marzipan?|Almond|Peanut|Walnut|Cashew
Food|Which fruit is dried to make raisins?|Grape|Plum|Fig|Cherry
Food|Which fruit is dried to make prunes?|Plum|Grape|Date|Apricot
Food|What gives bread its rise?|Yeast|Salt|Sugar|Butter
Food|Paella comes from which country?|Spain|Italy|Portugal|Mexico
Food|What is the main ingredient of hummus?|Chickpeas|Lentils|Potatoes|Black beans
Food|Which pasta is shaped like little bow ties?|Farfalle|Penne|Fusilli|Rigatoni
Food|Kimchi is a famous dish from which country?|Korea|Japan|Vietnam|Thailand
Food|Chocolate is made from the beans of which plant?|Cacao|Coffee|Vanilla|Carob
Food|What colour is the inside of a ripe kiwi fruit most often?|Green|Red|Blue|Purple
Food|Which vegetable is used to make sauerkraut?|Cabbage|Carrot|Onion|Beetroot
Sports|How many players does a soccer team have on the field?|11|9|10|12
Sports|How many rings are on the Olympic flag?|5|4|6|7
Sports|In which sport do you score a "home run"?|Baseball|Cricket|Tennis|Golf
Sports|How many players from one basketball team are on court?|5|6|7|4
Sports|Which sport uses a shuttlecock?|Badminton|Squash|Table tennis|Volleyball
Sports|What is the top score with a single dart?|60|50|100|20
Sports|How many holes are in a full round of golf?|18|9|12|21
Sports|Which country won the first men's football World Cup, in 1930?|Uruguay|Brazil|Argentina|Italy
Sports|In bowling, what is knocking down all ten pins first time called?|Strike|Spare|Turkey|Ace
Sports|How often are the Summer Olympics normally held?|Every 4 years|Every 2 years|Every 3 years|Every 5 years
Sports|In tennis, what is a score of zero called?|Love|Nil|Duck|Blank
Sports|Which martial art means "gentle way"?|Judo|Karate|Taekwondo|Aikido
Sports|How many squares are on a chessboard?|64|81|49|100
Sports|Which chess piece only moves diagonally?|Bishop|Rook|Knight|Queen
Arts|Who painted the Mona Lisa?|Leonardo da Vinci|Michelangelo|Vincent van Gogh|Pablo Picasso
Arts|Who painted The Starry Night?|Vincent van Gogh|Claude Monet|Salvador Dalí|Rembrandt
Arts|Who wrote Romeo and Juliet?|William Shakespeare|Charles Dickens|Jane Austen|Mark Twain
Arts|How many strings does a standard violin have?|4|5|6|8
Arts|Mixing blue and yellow paint gives which colour?|Green|Purple|Orange|Brown
Arts|Mixing red and white paint gives which colour?|Pink|Orange|Purple|Peach
Arts|What is the name of the toy cowboy in Toy Story?|Woody|Buzz|Rex|Andy
Arts|In The Lion King, what is Simba's father called?|Mufasa|Scar|Zazu|Timon
Arts|What kind of fish is Nemo?|Clownfish|Goldfish|Angelfish|Pufferfish
Arts|Which fairy-tale girl lost a glass slipper?|Cinderella|Snow White|Rapunzel|Belle
Arts|Who wrote the Harry Potter books?|J. K. Rowling|Roald Dahl|C. S. Lewis|J. R. R. Tolkien
Arts|How many dwarfs live with Snow White?|7|5|6|8
Arts|Which composer continued writing music after going deaf?|Beethoven|Mozart|Bach|Vivaldi
Arts|What is the Japanese art of folding paper?|Origami|Ikebana|Haiku|Kabuki
Arts|Which instrument has 88 keys?|Piano|Accordion|Organ|Harpsichord
Arts|Whose nose grows when he lies?|Pinocchio|Peter Pan|Aladdin|Shrek
History|Who was the first person to walk on the Moon?|Neil Armstrong|Buzz Aldrin|Yuri Gagarin|John Glenn
History|In which year did the Titanic sink?|1912|1905|1920|1898
History|In which year did World War II end?|1945|1918|1939|1950
History|Who was the first President of the United States?|George Washington|Abraham Lincoln|Thomas Jefferson|John Adams
History|Which ancient people built the pyramids at Giza?|Egyptians|Romans|Greeks|Maya
History|Which wall came down in 1989?|Berlin Wall|Great Wall of China|Hadrian's Wall|Western Wall
History|Who was the first human in space?|Yuri Gagarin|Neil Armstrong|Alan Shepard|Valentina Tereshkova
History|The Olympic Games began in which ancient land?|Greece|Rome|Egypt|Persia
History|Which ship brought the Pilgrims to America in 1620?|Mayflower|Santa Maria|Victoria|Beagle
History|Who is credited with inventing the telephone?|Alexander Graham Bell|Thomas Edison|Nikola Tesla|Albert Einstein
History|Which queen of Egypt allied with Julius Caesar?|Cleopatra|Nefertiti|Hatshepsut|Isis
History|Nelson Mandela was president of which country?|South Africa|Kenya|Nigeria|Ghana
Everyday|How many minutes are in two hours?|120|100|90|140
Everyday|How many days are in a leap year?|366|365|364|367
Everyday|How many sides does a hexagon have?|6|5|7|8
Everyday|What is half of 150?|75|65|70|85
Everyday|How many months have 31 days?|7|6|5|8
Everyday|What do you get by multiplying 9 by 7?|63|56|72|54
Everyday|How many letters are in the English alphabet?|26|24|25|28
Everyday|What is the Roman numeral for 50?|L|C|X|V
Everyday|How many years are in a century?|100|10|1000|50
Everyday|How many zeros does one million have?|6|5|7|9
Everyday|What colour do you get on a traffic light for "stop"?|Red|Green|Blue|Amber
Everyday|How many grams are in a kilogram?|1000|100|500|10
Everyday|A shape with three sides is called a what?|Triangle|Square|Pentagon|Circle
Everyday|On standard dice, opposite sides add up to what?|7|6|8|9
Everyday|How many cards are in a standard deck, without jokers?|52|48|54|50
`).map(l => { const [cat, q, ...a] = l.split('|'); return { cat, q, a }; });

/* Turned into two questions each */
const CAPITALS = lines(`
Philippines Manila|Japan Tokyo|China Beijing|India New_Delhi|Thailand Bangkok|Vietnam Hanoi|South_Korea Seoul|Malaysia Kuala_Lumpur|Nepal Kathmandu|Mongolia Ulaanbaatar
Australia Canberra|New_Zealand Wellington|Fiji Suva|France Paris|Germany Berlin|Italy Rome|Spain Madrid|Portugal Lisbon|United_Kingdom London|Ireland Dublin
Netherlands Amsterdam|Belgium Brussels|Switzerland Bern|Austria Vienna|Greece Athens|Poland Warsaw|Hungary Budapest|Norway Oslo|Sweden Stockholm|Finland Helsinki
Denmark Copenhagen|Iceland Reykjavik|Russia Moscow|Ukraine Kyiv|Turkey Ankara|Egypt Cairo|Kenya Nairobi|Nigeria Abuja|Ghana Accra|Morocco Rabat
Ethiopia Addis_Ababa|Senegal Dakar|Canada Ottawa|United_States Washington,_D.C.|Mexico Mexico_City|Cuba Havana|Jamaica Kingston|Brazil Brasília|Argentina Buenos_Aires|Chile Santiago
Peru Lima|Colombia Bogotá|Ecuador Quito|Uruguay Montevideo|Venezuela Caracas|Iran Tehran|Iraq Baghdad|Saudi_Arabia Riyadh|Qatar Doha|Lebanon Beirut
Pakistan Islamabad|Bangladesh Dhaka|Croatia Zagreb|Czechia Prague|Romania Bucharest|Bulgaria Sofia|Serbia Belgrade|Cambodia Phnom_Penh|Laos Vientiane|Taiwan Taipei
`).join('|').split('|').map(x => x.split(' ').map(y => y.replace(/_/g, ' ')));
const ELEMENTS = words('Gold:Au Silver:Ag Iron:Fe Copper:Cu Oxygen:O Hydrogen:H Helium:He Carbon:C Nitrogen:N Sodium:Na Potassium:K Calcium:Ca Lead:Pb Tin:Sn Zinc:Zn Mercury:Hg Neon:Ne Silicon:Si Chlorine:Cl Aluminium:Al').map(x => x.split(':'));

/* Guess the Word decks */
const PARTY = lines(`
Animals: Elephant,Penguin,Kangaroo,Crocodile,Peacock,Octopus,Giraffe,Butterfly,Hedgehog,Flamingo,Gorilla,Jellyfish,Snail,Rooster,Shark,Bat,Parrot,Camel,Sloth,Scorpion,Turtle,Zebra,Squirrel,Dolphin,Ostrich,Tiger,Lobster,Owl,Carabao,Mosquito
Food: Spaghetti,Ice cream,Sushi,Popcorn,Hamburger,Pancake,Watermelon,Noodles,Fried chicken,Birthday cake,Coconut,Chocolate,Pizza,Lollipop,Taco,Cheese,Corn on the cob,Doughnut,Dumplings,Avocado,Barbecue,Boiled egg,Mango,French fries,Milkshake,Halo-halo,Sandwich,Cotton candy,Garlic,Pineapple
Jobs: Firefighter,Dentist,Astronaut,Chef,Magician,Pilot,Hairdresser,Detective,Farmer,Photographer,Judge,Lifeguard,Plumber,Ballet dancer,Teacher,Fisherman,Bus driver,Nurse,Clown,Security guard,Mechanic,Singer,Architect,Waiter,Tour guide,Librarian,Boxer,News reporter,Tailor,Scientist
Act it out: Brushing your teeth,Taking a selfie,Riding a horse,Swimming,Changing a baby's nappy,Slipping on a banana peel,Walking a dog,Playing the drums,Sneezing,Climbing a ladder,Eating something sour,Threading a needle,Milking a cow,Skipping rope,Driving a tricycle,Sleepwalking,Boxing,Blowing up a balloon,Catching a fish,Stuck in traffic,Ironing clothes,Singing karaoke,Peeling an onion,Weightlifting,Missing the bus,Being chased by a bee,Opening a stuck jar,Conducting an orchestra,Washing the dishes,Looking for your keys
Things at home: Refrigerator,Toothbrush,Pillow,Remote control,Umbrella,Mirror,Vacuum cleaner,Alarm clock,Scissors,Frying pan,Staircase,Washing machine,Light bulb,Curtain,Sofa,Electric fan,Candle,Doorbell,Toilet paper,Ladder,Kettle,Bathtub,Broom,Rice cooker,Hanger,Calendar,Bookshelf,Blanket,Key,Rubbish bin
Places: Airport,Beach,Hospital,Cinema,Library,Zoo,Volcano,Church,Supermarket,Museum,Desert,Swimming pool,Prison,Gym,Farm,Haunted house,Police station,Island,Castle,Elevator,Amusement park,Rainforest,Bank,Dentist's office,Barber shop,Space station,School canteen,Train station,Wedding,Waterfall
Famous characters: Spider-Man,Cinderella,Batman,Elsa,Mickey Mouse,Harry Potter,Shrek,Pikachu,Santa Claus,Dracula,Super Mario,Tarzan,Pinocchio,Homer Simpson,SpongeBob,Darth Vader,Sherlock Holmes,Barbie,Robin Hood,Hello Kitty,Hulk,Peter Pan,Mr. Bean,Doraemon,Little Red Riding Hood,Superman,Frankenstein's monster,King Kong,Goku,Winnie the Pooh
Action words: Whisper,Juggle,Sneeze,Hug,Tiptoe,Yawn,Dig,Tickle,Kneel,Stretch,Wink,Snore,Crawl,Shiver,Whistle,Bounce,Salute,Sweep,Knock,Clap,Faint,Hop,Paint,Row,Scratch,Shout,Slide,Stir,Throw,Wave
`).map(l => { const i = l.indexOf(':'); return { name: l.slice(0, i), words: l.slice(i + 1).trim().split(',') }; });

/* Draw and Guess */
const DRAW = `sun,moon,house,tree,cat,dog,fish,bird,car,boat,airplane,bicycle,flower,umbrella,rainbow,cloud,star,heart,apple,banana,pizza,ice cream,hamburger,cake,egg,carrot,mushroom,cheese,hat,shoe,sock,glasses,crown,ring,key,clock,lamp,chair,table,bed,door,window,book,pencil,scissors,hammer,ladder,candle,balloon,kite,guitar,drum,piano,trumpet,robot,ghost,snowman,witch,pirate,dragon,castle,volcano,island,mountain,bridge,rocket,planet,alien,spider,snake,elephant,giraffe,penguin,octopus,shark,turtle,butterfly,snail,rabbit,mouse,pig,cow,duck,owl,crab,camel,frog,bee,eye,nose,hand,foot,tooth,skeleton,bone,brain,baby,king,mermaid,unicorn,dinosaur,train,bus,helicopter,submarine,tractor,traffic light,wheel,anchor,tent,campfire,backpack,map,treasure,sword,bow and arrow,bomb,magnet,telescope,camera,television,phone,computer,toothbrush,toilet,bathtub,shower,broom,spoon,fork,cup,teapot,bottle,popcorn,lollipop,doughnut,sandwich,hot dog,pineapple,coconut,corn,grapes,watermelon,cactus,palm tree,leaf,beach,waterfall,tornado,lightning,rain,snowflake,fire,wing,feather,nest,spider web,fishing,swimming,dancing,sleeping,soccer ball,basketball,trophy,skateboard,swing,slide,windmill,lighthouse,pyramid,igloo,scarecrow,mailbox,wallet,necklace,tie,button,shark fin,stairs,fan,jeepney`.split(',');

/* Memory Match pictures, and player avatars */
const MEMO = words('red-apple banana strawberry pineapple watermelon cherries avocado carrot pizza hamburger doughnut ice-cream cupcake lollipop sushi taco fox panda koala lion frog octopus whale penguin owl butterfly lady-beetle snail turtle crab t-rex unicorn rocket sailboat helicopter bicycle fire-engine locomotive hot-beverage teapot guitar trumpet drum violin soccer-ball basketball bowling kite balloon wrapped-gift crown gem-stone magnet alarm-clock light-bulb key umbrella cactus sunflower mushroom rainbow snowman volcano ringed-planet robot ghost anchor puzzle-piece');
const AVATARS = words('fox panda frog tiger-face koala lion penguin octopus unicorn owl monkey-face cat-face dog-face pig-face rabbit-face bear chicken t-rex hedgehog robot');
if (typeof module !== 'undefined') module.exports = { THEMES, CLUES, PICS, FIVES, TRIVIA, CAPITALS, ELEMENTS, PARTY, DRAW, MEMO, AVATARS };
