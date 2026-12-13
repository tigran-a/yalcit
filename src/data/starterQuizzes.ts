export interface StarterQuestionOption {
  id: 'A' | 'B' | 'C' | 'D'
  text: string
}

export interface StarterQuestion {
  type: 'multiple_choice' | 'open_ended'
  title: string
  options: StarterQuestionOption[]
  correct_option_id: string
  time_limit: number
  explanation: string
}

export interface StarterQuiz {
  slug: string
  seedId: string
  title: string
  description: string
  category: string
  difficulty: string
  tags: string[]
  questions: StarterQuestion[]
}

export const STARTER_QUIZZES: StarterQuiz[] = [
  {
    slug: 'world-capitals',
    seedId: '00000000-0000-0000-0000-000000000101',
    title: '🌍 World Capitals & Geography Challenge',
    description: 'Test global geography knowledge from deceptive capitals to iconic rivers and mountain ranges.',
    category: 'History & Geography',
    difficulty: 'All Levels',
    tags: ['geography', 'capitals', 'world', 'starter'],
    questions: [
      {
        type: 'multiple_choice',
        title: 'What is the capital city of Australia?',
        options: [
          { id: 'A', text: 'Sydney' },
          { id: 'B', text: 'Canberra' },
          { id: 'C', text: 'Melbourne' },
          { id: 'D', text: 'Perth' },
        ],
        correct_option_id: 'B',
        time_limit: 20,
        explanation: 'Canberra was chosen in 1908 as a planned capital compromised between rivals Sydney and Melbourne.'
      },
      {
        type: 'multiple_choice',
        title: 'Which country has the longest coastline in the world?',
        options: [
          { id: 'A', text: 'Russia' },
          { id: 'B', text: 'Indonesia' },
          { id: 'C', text: 'Canada' },
          { id: 'D', text: 'Brazil' },
        ],
        correct_option_id: 'C',
        time_limit: 25,
        explanation: 'Canada borders three oceans and thousands of Arctic islands, giving it over 202,000 km of coastline.'
      },
      {
        type: 'open_ended',
        title: 'Type the capital city of Japan.',
        options: [],
        correct_option_id: 'Tokyo',
        time_limit: 20,
        explanation: 'Tokyo has served as Japan’s capital since 1868 when Emperor Meiji moved the seat from Kyoto.'
      },
      {
        type: 'multiple_choice',
        title: 'Which mountain range forms a natural border between France and Spain?',
        options: [
          { id: 'A', text: 'Pyrenees' },
          { id: 'B', text: 'Alps' },
          { id: 'C', text: 'Carpathians' },
          { id: 'D', text: 'Apennines' },
        ],
        correct_option_id: 'A',
        time_limit: 25,
        explanation: 'The Pyrenees stretch roughly 490 km from the Bay of Biscay to the Mediterranean Sea.'
      },
      {
        type: 'multiple_choice',
        title: 'What is the capital city of Canada?',
        options: [
          { id: 'A', text: 'Toronto' },
          { id: 'B', text: 'Vancouver' },
          { id: 'C', text: 'Montreal' },
          { id: 'D', text: 'Ottawa' },
        ],
        correct_option_id: 'D',
        time_limit: 20,
        explanation: 'Ottawa in Ontario sits along the Ottawa River on the border with Quebec.'
      },
      {
        type: 'multiple_choice',
        title: 'Through which capital city does the Danube River NOT flow?',
        options: [
          { id: 'A', text: 'Vienna' },
          { id: 'B', text: 'Prague' },
          { id: 'C', text: 'Budapest' },
          { id: 'D', text: 'Belgrade' },
        ],
        correct_option_id: 'B',
        time_limit: 30,
        explanation: 'Prague lies on the Vltava River, whereas the Danube passes through Vienna, Bratislava, Budapest, and Belgrade.'
      },
      {
        type: 'open_ended',
        title: 'Which South American country speaks Portuguese as its official language?',
        options: [],
        correct_option_id: 'Brazil',
        time_limit: 20,
        explanation: 'Brazil is the largest country in South America and the world’s largest Lusophone nation.'
      },
      {
        type: 'multiple_choice',
        title: 'What is the capital of Morocco?',
        options: [
          { id: 'A', text: 'Casablanca' },
          { id: 'B', text: 'Marrakesh' },
          { id: 'C', text: 'Rabat' },
          { id: 'D', text: 'Fez' },
        ],
        correct_option_id: 'C',
        time_limit: 25,
        explanation: 'While Casablanca is Morocco’s largest city, Rabat has been the political capital since 1912.'
      },
      {
        type: 'multiple_choice',
        title: 'Which desert is the largest hot desert on Earth?',
        options: [
          { id: 'A', text: 'Sahara' },
          { id: 'B', text: 'Gobi' },
          { id: 'C', text: 'Atacama' },
          { id: 'D', text: 'Kalahari' },
        ],
        correct_option_id: 'A',
        time_limit: 20,
        explanation: 'The Sahara spans roughly 9.2 million square kilometers across North Africa (only Antarctica and the Arctic polar deserts are larger overall).'
      },
      {
        type: 'multiple_choice',
        title: 'Which European city is famously divided between Europe and Asia across the Bosphorus Strait?',
        options: [
          { id: 'A', text: 'Athens' },
          { id: 'B', text: 'Baku' },
          { id: 'C', text: 'Tbilisi' },
          { id: 'D', text: 'Istanbul' },
        ],
        correct_option_id: 'D',
        time_limit: 25,
        explanation: 'Istanbul straddles both continents; note that Ankara, not Istanbul, is the capital of Turkey.'
      }
    ]
  },
  {
    slug: 'everyday-science',
    seedId: '00000000-0000-0000-0000-000000000102',
    title: '🔬 Everyday Science & Space Trivia',
    description: 'Explore physics, chemistry, human biology, and our solar system with quick conceptual questions.',
    category: 'Science',
    difficulty: 'Intermediate',
    tags: ['science', 'space', 'physics', 'biology', 'starter'],
    questions: [
      {
        type: 'multiple_choice',
        title: 'Which gas makes up roughly 78% of Earth’s atmosphere?',
        options: [
          { id: 'A', text: 'Oxygen' },
          { id: 'B', text: 'Nitrogen' },
          { id: 'C', text: 'Carbon dioxide' },
          { id: 'D', text: 'Argon' },
        ],
        correct_option_id: 'B',
        time_limit: 20,
        explanation: 'Dry air is about 78% nitrogen, 21% oxygen, 0.93% argon, and ~0.04% carbon dioxide.'
      },
      {
        type: 'multiple_choice',
        title: 'What organelle is often called the powerhouse of a eukaryotic cell?',
        options: [
          { id: 'A', text: 'Ribosome' },
          { id: 'B', text: 'Golgi apparatus' },
          { id: 'C', text: 'Mitochondrion' },
          { id: 'D', text: 'Lysosome' },
        ],
        correct_option_id: 'C',
        time_limit: 20,
        explanation: 'Mitochondria generate most of the cell’s ATP through aerobic cellular respiration.'
      },
      {
        type: 'open_ended',
        title: 'Which planet in our solar system is known as the Red Planet?',
        options: [],
        correct_option_id: 'Mars',
        time_limit: 20,
        explanation: 'Mars gets its reddish hue from iron oxide (rust) covering much of its dusty surface.'
      },
      {
        type: 'multiple_choice',
        title: 'Which chemical element has the symbol "Au"?',
        options: [
          { id: 'A', text: 'Gold' },
          { id: 'B', text: 'Silver' },
          { id: 'C', text: 'Aluminum' },
          { id: 'D', text: 'Argon' },
        ],
        correct_option_id: 'A',
        time_limit: 20,
        explanation: '"Au" comes from the Latin word for gold, "aurum". Silver is Ag ("argentum").'
      },
      {
        type: 'multiple_choice',
        title: 'Approximately how long does light from the Sun take to reach Earth?',
        options: [
          { id: 'A', text: '8 seconds' },
          { id: 'B', text: '8 hours' },
          { id: 'C', text: '8 minutes' },
          { id: 'D', text: '1 second' },
        ],
        correct_option_id: 'C',
        time_limit: 25,
        explanation: 'At 299,792 km/s over 149.6 million km, sunlight takes about 8 minutes and 20 seconds.'
      },
      {
        type: 'multiple_choice',
        title: 'At standard atmospheric pressure (1 atm), at what Celsius temperature does pure water freeze?',
        options: [
          { id: 'A', text: '-10 °C' },
          { id: 'B', text: '32 °C' },
          { id: 'C', text: '4 °C' },
          { id: 'D', text: '0 °C' },
        ],
        correct_option_id: 'D',
        time_limit: 15,
        explanation: 'The Celsius scale defines 0 °C as the freezing point of pure water at 1 atmosphere (32 °F).'
      },
      {
        type: 'open_ended',
        title: 'What is the chemical formula for table salt (sodium chloride)? Type the 4 characters without spaces.',
        options: [],
        correct_option_id: 'NaCl',
        time_limit: 25,
        explanation: 'Table salt is an ionic compound of sodium (Na) and chlorine (Cl) in a 1:1 ratio: NaCl.'
      },
      {
        type: 'multiple_choice',
        title: 'Which subatomic particle carries a negative electric charge?',
        options: [
          { id: 'A', text: 'Electron' },
          { id: 'B', text: 'Proton' },
          { id: 'C', text: 'Neutron' },
          { id: 'D', text: 'Positron' },
        ],
        correct_option_id: 'A',
        time_limit: 20,
        explanation: 'Electrons carry a -1 elementary charge, protons +1, and neutrons have zero net charge.'
      },
      {
        type: 'multiple_choice',
        title: 'Which planet has the most prominent ring system visible from small telescopes?',
        options: [
          { id: 'A', text: 'Jupiter' },
          { id: 'B', text: 'Saturn' },
          { id: 'C', text: 'Neptune' },
          { id: 'D', text: 'Venus' },
        ],
        correct_option_id: 'B',
        time_limit: 20,
        explanation: 'Saturn’s vast rings of water ice and rocky debris span over 280,000 km across.'
      },
      {
        type: 'multiple_choice',
        title: 'What force opposes the relative motion between two surfaces in contact?',
        options: [
          { id: 'A', text: 'Buoyancy' },
          { id: 'B', text: 'Magnetism' },
          { id: 'C', text: 'Tension' },
          { id: 'D', text: 'Friction' },
        ],
        correct_option_id: 'D',
        time_limit: 20,
        explanation: 'Friction converts kinetic energy into thermal energy whenever surfaces slide or resist sliding.'
      }
    ]
  },
  {
    slug: 'web-cs-fundamentals',
    seedId: '00000000-0000-0000-0000-000000000103',
    title: '💻 Web & Computer Science Fundamentals',
    description: 'Essential web protocols, HTTP status codes, Git basics, and classic Big-O algorithms.',
    category: 'Technology & CS',
    difficulty: 'Intermediate',
    tags: ['programming', 'web', 'cs', 'tech', 'starter'],
    questions: [
      {
        type: 'open_ended',
        title: 'What 4-letter acronym stands for HyperText Markup Language?',
        options: [],
        correct_option_id: 'HTML',
        time_limit: 20,
        explanation: 'HTML defines the semantic structure of web documents rendered by browsers.'
      },
      {
        type: 'multiple_choice',
        title: 'Which HTTP status code means "Not Found"?',
        options: [
          { id: 'A', text: '200' },
          { id: 'B', text: '301' },
          { id: 'C', text: '404' },
          { id: 'D', text: '500' },
        ],
        correct_option_id: 'C',
        time_limit: 20,
        explanation: '200 is OK, 301 is Moved Permanently, 404 is Not Found, and 500 is Internal Server Error.'
      },
      {
        type: 'multiple_choice',
        title: 'What is the worst-case time complexity of Binary Search on a sorted array of N items?',
        options: [
          { id: 'A', text: 'O(N)' },
          { id: 'B', text: 'O(log N)' },
          { id: 'C', text: 'O(N log N)' },
          { id: 'D', text: 'O(1)' },
        ],
        correct_option_id: 'B',
        time_limit: 25,
        explanation: 'Halving the search interval each step guarantees at most log2(N) comparisons.'
      },
      {
        type: 'multiple_choice',
        title: 'Which data structure follows the LIFO (Last-In, First-Out) principle?',
        options: [
          { id: 'A', text: 'Stack' },
          { id: 'B', text: 'Queue' },
          { id: 'C', text: 'Hash Table' },
          { id: 'D', text: 'Min-Heap' },
        ],
        correct_option_id: 'A',
        time_limit: 20,
        explanation: 'A stack pushes and pops items at the same top end (LIFO); a queue is FIFO.'
      },
      {
        type: 'multiple_choice',
        title: 'Which standard TCP port is used by default for HTTPS encrypted web traffic?',
        options: [
          { id: 'A', text: '80' },
          { id: 'B', text: '22' },
          { id: 'C', text: '53' },
          { id: 'D', text: '443' },
        ],
        correct_option_id: 'D',
        time_limit: 25,
        explanation: 'HTTPS uses port 443 over TLS; plain HTTP uses 80, SSH uses 22, and DNS uses 53.'
      },
      {
        type: 'multiple_choice',
        title: 'What does DNS primarily translate into IP addresses?',
        options: [
          { id: 'A', text: 'MAC hardware addresses' },
          { id: 'B', text: 'Human-readable domain names' },
          { id: 'C', text: 'SQL database tables' },
          { id: 'D', text: 'TLS private keys' },
        ],
        correct_option_id: 'B',
        time_limit: 20,
        explanation: 'The Domain Name System resolves names like quiz.practicenow.eu to numeric IPv4/IPv6 addresses.'
      },
      {
        type: 'open_ended',
        title: 'In Git, what command downloads remote history without merging changes into your branch? Type "git <subcommand>".',
        options: [],
        correct_option_id: 'git fetch',
        time_limit: 25,
        explanation: '"git fetch" updates remote-tracking refs safely; "git pull" runs fetch followed by merge/rebase.'
      },
      {
        type: 'multiple_choice',
        title: 'How many distinct values can a single 8-bit unsigned byte represent?',
        options: [
          { id: 'A', text: '256' },
          { id: 'B', text: '128' },
          { id: 'C', text: '64' },
          { id: 'D', text: '512' },
        ],
        correct_option_id: 'A',
        time_limit: 20,
        explanation: 'With 8 bits (2^8), an unsigned byte encodes integers from 0 through 255 inclusive (256 values).'
      },
      {
        type: 'multiple_choice',
        title: 'In relational databases, what does a Foreign Key enforce?',
        options: [
          { id: 'A', text: 'Case-insensitive text sorting' },
          { id: 'B', text: 'Automatic JSON compression' },
          { id: 'C', text: 'Referential integrity between tables' },
          { id: 'D', text: 'Full-disk encryption at rest' },
        ],
        correct_option_id: 'C',
        time_limit: 25,
        explanation: 'A foreign key guarantees that values in one table match valid rows in the referenced table.'
      },
      {
        type: 'multiple_choice',
        title: 'Which JavaScript Array method creates a new array keeping only elements that pass a test function?',
        options: [
          { id: 'A', text: 'forEach()' },
          { id: 'B', text: 'filter()' },
          { id: 'C', text: 'push()' },
          { id: 'D', text: 'join()' },
        ],
        correct_option_id: 'B',
        time_limit: 20,
        explanation: 'Array.prototype.filter() returns a shallow copy containing elements for which the predicate returns truthy.'
      }
    ]
  },
  {
    slug: 'mental-math-sprint',
    seedId: '00000000-0000-0000-0000-000000000104',
    title: '🧮 Quick Mental Math & Logic Sprint',
    description: 'Fast-paced arithmetic, percentages, prime numbers, and geometry puzzles suited for speed scoring.',
    category: 'Math',
    difficulty: 'All Levels',
    tags: ['math', 'logic', 'arithmetic', 'starter'],
    questions: [
      {
        type: 'open_ended',
        title: 'Compute: 12 × 15 = ?',
        options: [],
        correct_option_id: '180',
        time_limit: 20,
        explanation: '12 × 15 = 12 × 10 + 12 × 5 = 120 + 60 = 180.'
      },
      {
        type: 'multiple_choice',
        title: 'What is 25% of 160?',
        options: [
          { id: 'A', text: '30' },
          { id: 'B', text: '40' },
          { id: 'C', text: '45' },
          { id: 'D', text: '50' },
        ],
        correct_option_id: 'B',
        time_limit: 20,
        explanation: '25% equals one quarter (1/4), and 160 / 4 = 40.'
      },
      {
        type: 'multiple_choice',
        title: 'Which of the following numbers is a prime number?',
        options: [
          { id: 'A', text: '21' },
          { id: 'B', text: '27' },
          { id: 'C', text: '29' },
          { id: 'D', text: '33' },
        ],
        correct_option_id: 'C',
        time_limit: 20,
        explanation: '21 = 3×7, 27 = 3×9, and 33 = 3×11. Only 29 has no divisors other than 1 and itself.'
      },
      {
        type: 'multiple_choice',
        title: 'Solve for x: 3x + 7 = 22',
        options: [
          { id: 'A', text: 'x = 5' },
          { id: 'B', text: 'x = 4' },
          { id: 'C', text: 'x = 6' },
          { id: 'D', text: 'x = 7' },
        ],
        correct_option_id: 'A',
        time_limit: 20,
        explanation: 'Subtract 7 from both sides to get 3x = 15, then divide by 3 to get x = 5.'
      },
      {
        type: 'open_ended',
        title: 'What is the next number in the Fibonacci sequence: 1, 1, 2, 3, 5, 8, 13, ___ ?',
        options: [],
        correct_option_id: '21',
        time_limit: 20,
        explanation: 'Each term equals the sum of the two previous terms: 8 + 13 = 21.'
      },
      {
        type: 'multiple_choice',
        title: 'A rectangle has length 9 cm and width 4 cm. What is its perimeter?',
        options: [
          { id: 'A', text: '13 cm' },
          { id: 'B', text: '36 cm' },
          { id: 'C', text: '18 cm' },
          { id: 'D', text: '26 cm' },
        ],
        correct_option_id: 'D',
        time_limit: 20,
        explanation: 'Perimeter = 2 × (length + width) = 2 × (9 + 4) = 26 cm. (36 cm² is the area!)'
      },
      {
        type: 'multiple_choice',
        title: 'What is the interior angle sum of any triangle in Euclidean geometry?',
        options: [
          { id: 'A', text: '90°' },
          { id: 'B', text: '180°' },
          { id: 'C', text: '270°' },
          { id: 'D', text: '360°' },
        ],
        correct_option_id: 'B',
        time_limit: 15,
        explanation: 'The three interior angles of every flat triangle always add up to 180°.'
      },
      {
        type: 'open_ended',
        title: 'If you roll a fair standard 6-sided die, how many outcomes are greater than 4? (Type a number)',
        options: [],
        correct_option_id: '2',
        time_limit: 20,
        explanation: 'Only two faces on a 1–6 die are strictly greater than 4: 5 and 6.'
      },
      {
        type: 'multiple_choice',
        title: 'What is the value of 2^5 (2 raised to the 5th power)?',
        options: [
          { id: 'A', text: '10' },
          { id: 'B', text: '16' },
          { id: 'C', text: '32' },
          { id: 'D', text: '64' },
        ],
        correct_option_id: 'C',
        time_limit: 20,
        explanation: '2 × 2 × 2 × 2 × 2 = 32.'
      },
      {
        type: 'multiple_choice',
        title: 'A jacket priced at €80 is discounted by 15%. What is the sale price?',
        options: [
          { id: 'A', text: '€68' },
          { id: 'B', text: '€65' },
          { id: 'C', text: '€72' },
          { id: 'D', text: '€64' },
        ],
        correct_option_id: 'A',
        time_limit: 25,
        explanation: '10% of €80 is €8 and 5% is €4, so 15% = €12 off → €80 - €12 = €68.'
      }
    ]
  },
  {
    slug: 'english-grammar-b1-b2',
    seedId: '00000000-0000-0000-0000-000000000105',
    title: '🇬🇧 English Grammar & Idioms (B1–B2)',
    description: 'Practice tricky prepositions, conditionals, phrasal verbs, and everyday English idioms.',
    category: 'Languages',
    difficulty: 'B1–B2',
    tags: ['english', 'grammar', 'idioms', 'esl', 'starter'],
    questions: [
      {
        type: 'multiple_choice',
        title: 'Complete the sentence: "She has lived in Lisbon ___ 2019."',
        options: [
          { id: 'A', text: 'for' },
          { id: 'B', text: 'since' },
          { id: 'C', text: 'during' },
          { id: 'D', text: 'from' },
        ],
        correct_option_id: 'B',
        time_limit: 20,
        explanation: 'Use "since" with a specific starting point in time (since 2019), and "for" with a duration (for 5 years).'
      },
      {
        type: 'multiple_choice',
        title: 'Choose the correct form: "If I ___ more free time, I would learn the piano."',
        options: [
          { id: 'A', text: 'have' },
          { id: 'B', text: 'would have' },
          { id: 'C', text: 'had' },
          { id: 'D', text: 'will have' },
        ],
        correct_option_id: 'C',
        time_limit: 20,
        explanation: 'Second conditional expresses hypothetical present/future situations using "If + past simple, ... would + infinitive".'
      },
      {
        type: 'open_ended',
        title: 'Fill in the missing preposition: "Thank you very much! Wait, don’t blame it ___ me!"',
        options: [],
        correct_option_id: 'on',
        time_limit: 25,
        explanation: 'The standard English collocation is "blame something ON someone" (or "blame someone FOR something").'
      },
      {
        type: 'multiple_choice',
        title: 'What does the idiom "to break the ice" mean?',
        options: [
          { id: 'A', text: 'To start a friendly conversation in a tense or quiet situation' },
          { id: 'B', text: 'To cancel a plan at the last minute' },
          { id: 'C', text: 'To accidentally reveal a secret' },
          { id: 'D', text: 'To work through freezing weather' },
        ],
        correct_option_id: 'A',
        time_limit: 25,
        explanation: '"Breaking the ice" refers to easing initial awkwardness when people first meet.'
      },
      {
        type: 'multiple_choice',
        title: 'Pick the natural phrase: "I am really looking forward ___ you next week."',
        options: [
          { id: 'A', text: 'see' },
          { id: 'B', text: 'to see' },
          { id: 'C', text: 'at seeing' },
          { id: 'D', text: 'to seeing' },
        ],
        correct_option_id: 'D',
        time_limit: 20,
        explanation: 'Here "to" is a preposition after "look forward", so it must be followed by a gerund (-ing): "to seeing".'
      },
      {
        type: 'multiple_choice',
        title: 'Choose the right word: "There are ___ cars on the road today than yesterday."',
        options: [
          { id: 'A', text: 'less' },
          { id: 'B', text: 'few' },
          { id: 'C', text: 'fewer' },
          { id: 'D', text: 'little' },
        ],
        correct_option_id: 'C',
        time_limit: 20,
        explanation: '"Cars" is a countable plural noun, so standard grammar uses "fewer" rather than "less".'
      },
      {
        type: 'open_ended',
        title: 'Type the past participle of the verb "write" (used in "I have ___ three emails").',
        options: [],
        correct_option_id: 'written',
        time_limit: 20,
        explanation: 'The irregular forms are write – wrote – written.'
      },
      {
        type: 'multiple_choice',
        title: 'What does the phrasal verb "call off" mean in "They called off the match due to rain"?',
        options: [
          { id: 'A', text: 'Delayed by ten minutes' },
          { id: 'B', text: 'Cancelled' },
          { id: 'C', text: 'Broadcasted live' },
          { id: 'D', text: 'Moved indoors' },
        ],
        correct_option_id: 'B',
        time_limit: 25,
        explanation: '"Call off" means to cancel a planned event; "put off" means to postpone.'
      },
      {
        type: 'multiple_choice',
        title: 'Select the correct quantifier: "He gave me some great ___ before my interview."',
        options: [
          { id: 'A', text: 'advice' },
          { id: 'B', text: 'advices' },
          { id: 'C', text: 'an advice' },
          { id: 'D', text: 'advise' },
        ],
        correct_option_id: 'A',
        time_limit: 20,
        explanation: '"Advice" is an uncountable noun in English (never "advices"); "advise" is the verb.'
      },
      {
        type: 'multiple_choice',
        title: 'Complete: "Neither Marco nor his sisters ___ coming to the dinner."',
        options: [
          { id: 'A', text: 'is' },
          { id: 'B', text: 'was' },
          { id: 'C', text: 'has' },
          { id: 'D', text: 'are' },
        ],
        correct_option_id: 'D',
        time_limit: 25,
        explanation: 'With "neither ... nor", the verb agrees with the closer subject ("his sisters" → plural "are").'
      }
    ]
  },
  {
    slug: 'world-history-milestones',
    seedId: '00000000-0000-0000-0000-000000000106',
    title: '🏛️ World History Milestones',
    description: 'Journey from ancient civilizations and the printing press to the space age.',
    category: 'History & Geography',
    difficulty: 'Intermediate',
    tags: ['history', 'civilizations', 'world', 'starter'],
    questions: [
      {
        type: 'multiple_choice',
        title: 'Who invented the movable-type printing press in Europe around 1440?',
        options: [
          { id: 'A', text: 'Galileo Galilei' },
          { id: 'B', text: 'Johannes Gutenberg' },
          { id: 'C', text: 'Leonardo da Vinci' },
          { id: 'D', text: 'Martin Luther' },
        ],
        correct_option_id: 'B',
        time_limit: 25,
        explanation: 'Johannes Gutenberg’s press in Mainz revolutionized book production across Europe.'
      },
      {
        type: 'open_ended',
        title: 'In what year did the Apollo 11 mission first land humans on the Moon?',
        options: [],
        correct_option_id: '1969',
        time_limit: 20,
        explanation: 'Neil Armstrong and Buzz Aldrin landed on the Moon on July 20, 1969.'
      },
      {
        type: 'multiple_choice',
        title: 'Which ancient civilization built the citadel of Machu Picchu high in the Andes?',
        options: [
          { id: 'A', text: 'Maya' },
          { id: 'B', text: 'Aztec' },
          { id: 'C', text: 'Inca' },
          { id: 'D', text: 'Olmec' },
        ],
        correct_option_id: 'C',
        time_limit: 20,
        explanation: 'Machu Picchu was built in the 15th century by the Inca Empire under ruler Pachacuti.'
      },
      {
        type: 'multiple_choice',
        title: 'The storming of the Bastille in Paris on July 14, 1789 marked the flashpoint of which event?',
        options: [
          { id: 'A', text: 'The French Revolution' },
          { id: 'B', text: 'The Industrial Revolution' },
          { id: 'C', text: 'The Hundred Years’ War' },
          { id: 'D', text: 'The Peace of Westphalia' },
        ],
        correct_option_id: 'A',
        time_limit: 20,
        explanation: 'July 14 is celebrated annually in France as Bastille Day (La Fête nationale).'
      },
      {
        type: 'multiple_choice',
        title: 'Which ancient Mediterranean city was famously destroyed and buried by Mount Vesuvius in 79 CE?',
        options: [
          { id: 'A', text: 'Carthage' },
          { id: 'B', text: 'Syracuse' },
          { id: 'C', text: 'Corinth' },
          { id: 'D', text: 'Pompeii' },
        ],
        correct_option_id: 'D',
        time_limit: 20,
        explanation: 'Volcanic ash from Vesuvius preserved Pompeii’s streets, frescoes, and daily life in detail.'
      },
      {
        type: 'multiple_choice',
        title: 'Who was the first woman to win a Nobel Prize (Physics, 1903)?',
        options: [
          { id: 'A', text: 'Rosalind Franklin' },
          { id: 'B', text: 'Ada Lovelace' },
          { id: 'C', text: 'Marie Curie' },
          { id: 'D', text: 'Lise Meitner' },
        ],
        correct_option_id: 'C',
        time_limit: 20,
        explanation: 'Marie Curie also won a second Nobel Prize in Chemistry in 1911 for discovering radium and polonium.'
      },
      {
        type: 'open_ended',
        title: 'Which ancient Greek philosopher was the teacher of Alexander the Great? (Type one name)',
        options: [],
        correct_option_id: 'Aristotle',
        time_limit: 25,
        explanation: 'King Philip II of Macedon hired Aristotle to tutor young Alexander in Mieza.'
      },
      {
        type: 'multiple_choice',
        title: 'The Silk Road historically connected East Asia primarily with which regions?',
        options: [
          { id: 'A', text: 'South America and Oceania' },
          { id: 'B', text: 'Central Asia, the Middle East, and the Mediterranean' },
          { id: 'C', text: 'Scandinavia and Greenland' },
          { id: 'D', text: 'Antarctica and Patagonia' },
        ],
        correct_option_id: 'B',
        time_limit: 25,
        explanation: 'Overland and maritime Silk Road routes carried silk, spices, paper, gunpowder, and ideas across Eurasia.'
      },
      {
        type: 'multiple_choice',
        title: 'Which 1215 English charter established the principle that the king was not above the law?',
        options: [
          { id: 'A', text: 'Magna Carta' },
          { id: 'B', text: 'Domesday Book' },
          { id: 'C', text: 'Edict of Nantes' },
          { id: 'D', text: 'Treaty of Verdun' },
        ],
        correct_option_id: 'A',
        time_limit: 25,
        explanation: 'King John sealed Magna Carta at Runnymede in 1215 under pressure from rebel barons.'
      },
      {
        type: 'multiple_choice',
        title: 'In which city did the Berlin Wall fall on November 9, 1989, symbolizing the end of the Cold War?',
        options: [
          { id: 'A', text: 'Munich' },
          { id: 'B', text: 'Warsaw' },
          { id: 'C', text: 'Vienna' },
          { id: 'D', text: 'Berlin' },
        ],
        correct_option_id: 'D',
        time_limit: 15,
        explanation: 'After 28 years dividing East and West Berlin, borders opened on November 9, 1989, leading to German reunification in 1990.'
      }
    ]
  },
  {
    slug: 'arts-music-literature',
    seedId: '00000000-0000-0000-0000-000000000107',
    title: '🎨 Arts, Music & World Literature',
    description: 'Famous paintings, classic novels, musical notation, and world cultural landmarks.',
    category: 'Arts & Literature',
    difficulty: 'All Levels',
    tags: ['literature', 'art', 'music', 'culture', 'starter'],
    questions: [
      {
        type: 'multiple_choice',
        title: 'Who painted "The Starry Night" in 1889?',
        options: [
          { id: 'A', text: 'Claude Monet' },
          { id: 'B', text: 'Vincent van Gogh' },
          { id: 'C', text: 'Pablo Picasso' },
          { id: 'D', text: 'Paul Cézanne' },
        ],
        correct_option_id: 'B',
        time_limit: 20,
        explanation: 'Van Gogh painted The Starry Night from the view of his room at Saint-Rémy-de-Provence.'
      },
      {
        type: 'open_ended',
        title: 'Who wrote the novel "1984"? (Type full name, e.g. First Last)',
        options: [],
        correct_option_id: 'George Orwell',
        time_limit: 25,
        explanation: 'Published in 1949, George Orwell’s dystopian classic introduced concepts like "Big Brother" and "Thoughtcrime".'
      },
      {
        type: 'multiple_choice',
        title: 'How many keys are on a standard modern concert grand piano?',
        options: [
          { id: 'A', text: '72' },
          { id: 'B', text: '76' },
          { id: 'C', text: '88' },
          { id: 'D', text: '96' },
        ],
        correct_option_id: 'C',
        time_limit: 25,
        explanation: 'A standard piano has 88 keys: 52 white keys and 36 black keys spanning over 7 octaves.'
      },
      {
        type: 'multiple_choice',
        title: 'Which Japanese poetic form traditionally follows a 5–7–5 syllable structure?',
        options: [
          { id: 'A', text: 'Haiku' },
          { id: 'B', text: 'Sonnet' },
          { id: 'C', text: 'Limerick' },
          { id: 'D', text: 'Ballad' },
        ],
        correct_option_id: 'A',
        time_limit: 20,
        explanation: 'A traditional haiku has three unrhymed lines of 5, 7, and 5 morae/syllables.'
      },
      {
        type: 'multiple_choice',
        title: 'In classical music notation, what does the tempo marking "Allegro" instruct the performer to do?',
        options: [
          { id: 'A', text: 'Play very slowly and solemnly' },
          { id: 'B', text: 'Gradually fade to silence' },
          { id: 'C', text: 'Pluck the strings with fingers' },
          { id: 'D', text: 'Play quickly and brightly' },
        ],
        correct_option_id: 'D',
        time_limit: 25,
        explanation: 'Italian "allegro" means cheerful/brisk; slow is "largo" or "adagio", and plucking is "pizzicato".'
      },
      {
        type: 'multiple_choice',
        title: 'In Miguel de Cervantes’s "Don Quixote", what does Don Quixote famously mistake for giants?',
        options: [
          { id: 'A', text: 'Cathedral towers' },
          { id: 'B', text: 'Sailing ships' },
          { id: 'C', text: 'Windmills' },
          { id: 'D', text: 'Marble statues' },
        ],
        correct_option_id: 'C',
        time_limit: 20,
        explanation: '"Tilting at windmills" entered everyday speech thanks to this famous episode in La Mancha.'
      },
      {
        type: 'open_ended',
        title: 'What museum in Paris houses Leonardo da Vinci’s "Mona Lisa"? (One word name)',
        options: [],
        correct_option_id: 'Louvre',
        time_limit: 20,
        explanation: 'The Musée du Louvre has displayed the Mona Lisa in Paris since 1797 (excluding brief wartime moves).'
      },
      {
        type: 'multiple_choice',
        title: 'Which author created the detective Sherlock Holmes?',
        options: [
          { id: 'A', text: 'Agatha Christie' },
          { id: 'B', text: 'Arthur Conan Doyle' },
          { id: 'C', text: 'Edgar Allan Poe' },
          { id: 'D', text: 'Mary Shelley' },
        ],
        correct_option_id: 'B',
        time_limit: 20,
        explanation: 'Sir Arthur Conan Doyle introduced Sherlock Holmes in the 1887 novel "A Study in Scarlet".'
      },
      {
        type: 'multiple_choice',
        title: 'In architecture, the Guggenheim Museum in Bilbao was designed by which architect?',
        options: [
          { id: 'A', text: 'Frank Gehry' },
          { id: 'B', text: 'Zaha Hadid' },
          { id: 'C', text: 'Le Corbusier' },
          { id: 'D', text: 'Norman Foster' },
        ],
        correct_option_id: 'A',
        time_limit: 25,
        explanation: 'Frank Gehry’s titanium-clad Guggenheim Bilbao opened in 1997 and reshaped contemporary architecture.'
      },
      {
        type: 'multiple_choice',
        title: 'Which Shakespeare play features the characters Prospero, Miranda, and Ariel on a magical island?',
        options: [
          { id: 'A', text: 'Macbeth' },
          { id: 'B', text: 'Hamlet' },
          { id: 'C', text: 'Othello' },
          { id: 'D', text: 'The Tempest' },
        ],
        correct_option_id: 'D',
        time_limit: 25,
        explanation: 'Written around 1610–1611, "The Tempest" is widely considered Shakespeare’s final solo play.'
      }
    ]
  },
  {
    slug: 'classroom-icebreaker',
    seedId: '00000000-0000-0000-0000-000000000108',
    title: '🎉 Classroom Icebreaker & Fun Trivia',
    description: 'Lighthearted warm-up questions about food, animals, inventions, and surprising everyday facts.',
    category: 'Trivia & Fun',
    difficulty: 'All Levels',
    tags: ['icebreaker', 'trivia', 'fun', 'team', 'starter'],
    questions: [
      {
        type: 'multiple_choice',
        title: 'How many hearts does an octopus have?',
        options: [
          { id: 'A', text: '1' },
          { id: 'B', text: '3' },
          { id: 'C', text: '2' },
          { id: 'D', text: '5' },
        ],
        correct_option_id: 'B',
        time_limit: 20,
        explanation: 'An octopus has two branchial hearts to pump blood through its gills and one systemic heart for the body.'
      },
      {
        type: 'multiple_choice',
        title: 'Which food NEVER spoils naturally when kept in a sealed jar?',
        options: [
          { id: 'A', text: 'Olive oil' },
          { id: 'B', text: 'Dark chocolate' },
          { id: 'C', text: 'Honey' },
          { id: 'D', text: 'Peanut butter' },
        ],
        correct_option_id: 'C',
        time_limit: 20,
        explanation: 'Honey’s low moisture, natural acidity, and hydrogen peroxide prevent bacterial growth for millennia.'
      },
      {
        type: 'open_ended',
        title: 'What fruit was originally called a "Chinese gooseberry" before New Zealand growers renamed it after a bird?',
        options: [],
        correct_option_id: 'Kiwi',
        time_limit: 25,
        explanation: 'Exporters renamed it "kiwifruit" in the 1950s after New Zealand’s flightless national bird.'
      },
      {
        type: 'multiple_choice',
        title: 'Which country is credited with inventing modern croissant-style laminated viennoiserie via Austrian bakers in Paris?',
        options: [
          { id: 'A', text: 'France (inspired by Vienna)' },
          { id: 'B', text: 'Italy' },
          { id: 'C', text: 'Belgium' },
          { id: 'D', text: 'Switzerland' },
        ],
        correct_option_id: 'A',
        time_limit: 25,
        explanation: 'August Zang opened a Viennese bakery in Paris in 1839; French bakers later adapted the puff-pastry dough we know today.'
      },
      {
        type: 'multiple_choice',
        title: 'Which mammal is capable of true sustained powered flight?',
        options: [
          { id: 'A', text: 'Flying squirrel' },
          { id: 'B', text: 'Sugar glider' },
          { id: 'C', text: 'Colugo' },
          { id: 'D', text: 'Bat' },
        ],
        correct_option_id: 'D',
        time_limit: 20,
        explanation: 'Flying squirrels and sugar gliders only glide; bats are the only mammals capable of true flapping flight.'
      },
      {
        type: 'multiple_choice',
        title: 'What color are aircraft "black box" flight recorders painted so search teams can spot them easily?',
        options: [
          { id: 'A', text: 'Matte black' },
          { id: 'B', text: 'Neon green' },
          { id: 'C', text: 'Bright orange' },
          { id: 'D', text: 'Silver chrome' },
        ],
        correct_option_id: 'C',
        time_limit: 20,
        explanation: 'Despite the nickname "black box", flight data and cockpit voice recorders are painted high-visibility orange.'
      },
      {
        type: 'open_ended',
        title: 'In chess, what is the only piece allowed to jump over other pieces?',
        options: [],
        correct_option_id: 'Knight',
        time_limit: 20,
        explanation: 'The knight moves in an L-shape (two squares then one perpendicular) and leaps over any intervening pieces.'
      },
      {
        type: 'multiple_choice',
        title: 'Which musical instrument traditionally belongs to the brass family even though many instruments are shiny?',
        options: [
          { id: 'A', text: 'Saxophone' },
          { id: 'B', text: 'French horn' },
          { id: 'C', text: 'Flute' },
          { id: 'D', text: 'Oboe' },
        ],
        correct_option_id: 'B',
        time_limit: 25,
        explanation: 'Despite being made of brass metal, the saxophone uses a single reed and belongs to the woodwind family! The French horn uses a cup mouthpiece (brass).'
      },
      {
        type: 'multiple_choice',
        title: 'Roughly how many minutes does it take the International Space Station (ISS) to complete one full orbit around Earth?',
        options: [
          { id: 'A', text: '90 minutes' },
          { id: 'B', text: '24 hours' },
          { id: 'C', text: '6 hours' },
          { id: 'D', text: '15 minutes' },
        ],
        correct_option_id: 'A',
        time_limit: 25,
        explanation: 'Traveling at ~28,000 km/h, astronauts aboard the ISS see about 16 sunrises and sunsets every 24 hours!'
      },
      {
        type: 'multiple_choice',
        title: 'Which everyday invention got its start when engineer Percy Spencer noticed a chocolate bar melting near radar equipment in 1945?',
        options: [
          { id: 'A', text: 'Toaster' },
          { id: 'B', text: 'Induction stove' },
          { id: 'C', text: 'Electric kettle' },
          { id: 'D', text: 'Microwave oven' },
        ],
        correct_option_id: 'D',
        time_limit: 20,
        explanation: 'Spencer tested a magnetron tube on popcorn kernels and an egg, leading Raytheon to release the first microwave oven.'
      }
    ]
  }
]
