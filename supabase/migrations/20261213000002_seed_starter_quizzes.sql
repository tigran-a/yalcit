-- =========================================================================
-- MIGRATION: 20261213000002_seed_starter_quizzes.sql
-- Description: Seeds 8 curated public starter quizzes (80 questions total)
--              so presenters have a ready-to-play library on day one.
--              Note: is_demo remains FALSE so the single demo toggle invariant holds.
-- =========================================================================

do $$
declare
  v_presenter_id uuid;
  v_q_id uuid;
begin
  select presenter_id into v_presenter_id from public.quizzes where is_demo = true limit 1;
  if v_presenter_id is null then
    select id into v_presenter_id from public.profiles where role = 'presenter' limit 1;
  end if;
  if v_presenter_id is null then
    return;
  end if;

  -- Starter Quiz: 🌍 World Capitals & Geography Challenge
  delete from public.quizzes where id = '00000000-0000-0000-0000-000000000101'::uuid;
  insert into public.quizzes (id, presenter_id, title, category, folder, tags, is_public, is_demo)
  values ('00000000-0000-0000-0000-000000000101'::uuid, v_presenter_id, '🌍 World Capitals & Geography Challenge', 'History & Geography', 'Starter Library', array['geography', 'capitals', 'world', 'starter']::text[], true, false);
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000101'::uuid, 'multiple_choice', 'What is the capital city of Australia?', 'Canberra was chosen in 1908 as a planned capital compromised between rivals Sydney and Melbourne.', null, '[{"id":"A","text":"Sydney"},{"id":"B","text":"Canberra"},{"id":"C","text":"Melbourne"},{"id":"D","text":"Perth"}]'::jsonb, 20, 1);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'B');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000101'::uuid, 'multiple_choice', 'Which country has the longest coastline in the world?', 'Canada borders three oceans and thousands of Arctic islands, giving it over 202,000 km of coastline.', null, '[{"id":"A","text":"Russia"},{"id":"B","text":"Indonesia"},{"id":"C","text":"Canada"},{"id":"D","text":"Brazil"}]'::jsonb, 25, 2);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'C');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000101'::uuid, 'open_ended', 'Type the capital city of Japan.', 'Tokyo has served as Japan’s capital since 1868 when Emperor Meiji moved the seat from Kyoto.', null, '[]'::jsonb, 20, 3);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'Tokyo');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000101'::uuid, 'multiple_choice', 'Which mountain range forms a natural border between France and Spain?', 'The Pyrenees stretch roughly 490 km from the Bay of Biscay to the Mediterranean Sea.', null, '[{"id":"A","text":"Pyrenees"},{"id":"B","text":"Alps"},{"id":"C","text":"Carpathians"},{"id":"D","text":"Apennines"}]'::jsonb, 25, 4);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'A');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000101'::uuid, 'multiple_choice', 'What is the capital city of Canada?', 'Ottawa in Ontario sits along the Ottawa River on the border with Quebec.', null, '[{"id":"A","text":"Toronto"},{"id":"B","text":"Vancouver"},{"id":"C","text":"Montreal"},{"id":"D","text":"Ottawa"}]'::jsonb, 20, 5);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'D');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000101'::uuid, 'multiple_choice', 'Through which capital city does the Danube River NOT flow?', 'Prague lies on the Vltava River, whereas the Danube passes through Vienna, Bratislava, Budapest, and Belgrade.', null, '[{"id":"A","text":"Vienna"},{"id":"B","text":"Prague"},{"id":"C","text":"Budapest"},{"id":"D","text":"Belgrade"}]'::jsonb, 30, 6);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'B');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000101'::uuid, 'open_ended', 'Which South American country speaks Portuguese as its official language?', 'Brazil is the largest country in South America and the world’s largest Lusophone nation.', null, '[]'::jsonb, 20, 7);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'Brazil');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000101'::uuid, 'multiple_choice', 'What is the capital of Morocco?', 'While Casablanca is Morocco’s largest city, Rabat has been the political capital since 1912.', null, '[{"id":"A","text":"Casablanca"},{"id":"B","text":"Marrakesh"},{"id":"C","text":"Rabat"},{"id":"D","text":"Fez"}]'::jsonb, 25, 8);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'C');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000101'::uuid, 'multiple_choice', 'Which desert is the largest hot desert on Earth?', 'The Sahara spans roughly 9.2 million square kilometers across North Africa (only Antarctica and the Arctic polar deserts are larger overall).', null, '[{"id":"A","text":"Sahara"},{"id":"B","text":"Gobi"},{"id":"C","text":"Atacama"},{"id":"D","text":"Kalahari"}]'::jsonb, 20, 9);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'A');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000101'::uuid, 'multiple_choice', 'Which European city is famously divided between Europe and Asia across the Bosphorus Strait?', 'Istanbul straddles both continents; note that Ankara, not Istanbul, is the capital of Turkey.', null, '[{"id":"A","text":"Athens"},{"id":"B","text":"Baku"},{"id":"C","text":"Tbilisi"},{"id":"D","text":"Istanbul"}]'::jsonb, 25, 10);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'D');

  -- Starter Quiz: 🔬 Everyday Science & Space Trivia
  delete from public.quizzes where id = '00000000-0000-0000-0000-000000000102'::uuid;
  insert into public.quizzes (id, presenter_id, title, category, folder, tags, is_public, is_demo)
  values ('00000000-0000-0000-0000-000000000102'::uuid, v_presenter_id, '🔬 Everyday Science & Space Trivia', 'Science', 'Starter Library', array['science', 'space', 'physics', 'biology', 'starter']::text[], true, false);
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000102'::uuid, 'multiple_choice', 'Which gas makes up roughly 78% of Earth’s atmosphere?', 'Dry air is about 78% nitrogen, 21% oxygen, 0.93% argon, and ~0.04% carbon dioxide.', null, '[{"id":"A","text":"Oxygen"},{"id":"B","text":"Nitrogen"},{"id":"C","text":"Carbon dioxide"},{"id":"D","text":"Argon"}]'::jsonb, 20, 1);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'B');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000102'::uuid, 'multiple_choice', 'What organelle is often called the powerhouse of a eukaryotic cell?', 'Mitochondria generate most of the cell’s ATP through aerobic cellular respiration.', null, '[{"id":"A","text":"Ribosome"},{"id":"B","text":"Golgi apparatus"},{"id":"C","text":"Mitochondrion"},{"id":"D","text":"Lysosome"}]'::jsonb, 20, 2);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'C');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000102'::uuid, 'open_ended', 'Which planet in our solar system is known as the Red Planet?', 'Mars gets its reddish hue from iron oxide (rust) covering much of its dusty surface.', null, '[]'::jsonb, 20, 3);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'Mars');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000102'::uuid, 'multiple_choice', 'Which chemical element has the symbol "Au"?', '"Au" comes from the Latin word for gold, "aurum". Silver is Ag ("argentum").', null, '[{"id":"A","text":"Gold"},{"id":"B","text":"Silver"},{"id":"C","text":"Aluminum"},{"id":"D","text":"Argon"}]'::jsonb, 20, 4);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'A');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000102'::uuid, 'multiple_choice', 'Approximately how long does light from the Sun take to reach Earth?', 'At 299,792 km/s over 149.6 million km, sunlight takes about 8 minutes and 20 seconds.', null, '[{"id":"A","text":"8 seconds"},{"id":"B","text":"8 hours"},{"id":"C","text":"8 minutes"},{"id":"D","text":"1 second"}]'::jsonb, 25, 5);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'C');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000102'::uuid, 'multiple_choice', 'At standard atmospheric pressure (1 atm), at what Celsius temperature does pure water freeze?', 'The Celsius scale defines 0 °C as the freezing point of pure water at 1 atmosphere (32 °F).', null, '[{"id":"A","text":"-10 °C"},{"id":"B","text":"32 °C"},{"id":"C","text":"4 °C"},{"id":"D","text":"0 °C"}]'::jsonb, 15, 6);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'D');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000102'::uuid, 'open_ended', 'What is the chemical formula for table salt (sodium chloride)? Type the 4 characters without spaces.', 'Table salt is an ionic compound of sodium (Na) and chlorine (Cl) in a 1:1 ratio: NaCl.', null, '[]'::jsonb, 25, 7);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'NaCl');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000102'::uuid, 'multiple_choice', 'Which subatomic particle carries a negative electric charge?', 'Electrons carry a -1 elementary charge, protons +1, and neutrons have zero net charge.', null, '[{"id":"A","text":"Electron"},{"id":"B","text":"Proton"},{"id":"C","text":"Neutron"},{"id":"D","text":"Positron"}]'::jsonb, 20, 8);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'A');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000102'::uuid, 'multiple_choice', 'Which planet has the most prominent ring system visible from small telescopes?', 'Saturn’s vast rings of water ice and rocky debris span over 280,000 km across.', null, '[{"id":"A","text":"Jupiter"},{"id":"B","text":"Saturn"},{"id":"C","text":"Neptune"},{"id":"D","text":"Venus"}]'::jsonb, 20, 9);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'B');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000102'::uuid, 'multiple_choice', 'What force opposes the relative motion between two surfaces in contact?', 'Friction converts kinetic energy into thermal energy whenever surfaces slide or resist sliding.', null, '[{"id":"A","text":"Buoyancy"},{"id":"B","text":"Magnetism"},{"id":"C","text":"Tension"},{"id":"D","text":"Friction"}]'::jsonb, 20, 10);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'D');

  -- Starter Quiz: 💻 Web & Computer Science Fundamentals
  delete from public.quizzes where id = '00000000-0000-0000-0000-000000000103'::uuid;
  insert into public.quizzes (id, presenter_id, title, category, folder, tags, is_public, is_demo)
  values ('00000000-0000-0000-0000-000000000103'::uuid, v_presenter_id, '💻 Web & Computer Science Fundamentals', 'Technology & CS', 'Starter Library', array['programming', 'web', 'cs', 'tech', 'starter']::text[], true, false);
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000103'::uuid, 'open_ended', 'What 4-letter acronym stands for HyperText Markup Language?', 'HTML defines the semantic structure of web documents rendered by browsers.', null, '[]'::jsonb, 20, 1);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'HTML');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000103'::uuid, 'multiple_choice', 'Which HTTP status code means "Not Found"?', '200 is OK, 301 is Moved Permanently, 404 is Not Found, and 500 is Internal Server Error.', null, '[{"id":"A","text":"200"},{"id":"B","text":"301"},{"id":"C","text":"404"},{"id":"D","text":"500"}]'::jsonb, 20, 2);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'C');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000103'::uuid, 'multiple_choice', 'What is the worst-case time complexity of Binary Search on a sorted array of N items?', 'Halving the search interval each step guarantees at most log2(N) comparisons.', null, '[{"id":"A","text":"O(N)"},{"id":"B","text":"O(log N)"},{"id":"C","text":"O(N log N)"},{"id":"D","text":"O(1)"}]'::jsonb, 25, 3);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'B');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000103'::uuid, 'multiple_choice', 'Which data structure follows the LIFO (Last-In, First-Out) principle?', 'A stack pushes and pops items at the same top end (LIFO); a queue is FIFO.', null, '[{"id":"A","text":"Stack"},{"id":"B","text":"Queue"},{"id":"C","text":"Hash Table"},{"id":"D","text":"Min-Heap"}]'::jsonb, 20, 4);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'A');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000103'::uuid, 'multiple_choice', 'Which standard TCP port is used by default for HTTPS encrypted web traffic?', 'HTTPS uses port 443 over TLS; plain HTTP uses 80, SSH uses 22, and DNS uses 53.', null, '[{"id":"A","text":"80"},{"id":"B","text":"22"},{"id":"C","text":"53"},{"id":"D","text":"443"}]'::jsonb, 25, 5);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'D');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000103'::uuid, 'multiple_choice', 'What does DNS primarily translate into IP addresses?', 'The Domain Name System resolves names like quiz.practicenow.eu to numeric IPv4/IPv6 addresses.', null, '[{"id":"A","text":"MAC hardware addresses"},{"id":"B","text":"Human-readable domain names"},{"id":"C","text":"SQL database tables"},{"id":"D","text":"TLS private keys"}]'::jsonb, 20, 6);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'B');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000103'::uuid, 'open_ended', 'In Git, what command downloads remote history without merging changes into your branch? Type "git <subcommand>".', '"git fetch" updates remote-tracking refs safely; "git pull" runs fetch followed by merge/rebase.', null, '[]'::jsonb, 25, 7);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'git fetch');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000103'::uuid, 'multiple_choice', 'How many distinct values can a single 8-bit unsigned byte represent?', 'With 8 bits (2^8), an unsigned byte encodes integers from 0 through 255 inclusive (256 values).', null, '[{"id":"A","text":"256"},{"id":"B","text":"128"},{"id":"C","text":"64"},{"id":"D","text":"512"}]'::jsonb, 20, 8);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'A');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000103'::uuid, 'multiple_choice', 'In relational databases, what does a Foreign Key enforce?', 'A foreign key guarantees that values in one table match valid rows in the referenced table.', null, '[{"id":"A","text":"Case-insensitive text sorting"},{"id":"B","text":"Automatic JSON compression"},{"id":"C","text":"Referential integrity between tables"},{"id":"D","text":"Full-disk encryption at rest"}]'::jsonb, 25, 9);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'C');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000103'::uuid, 'multiple_choice', 'Which JavaScript Array method creates a new array keeping only elements that pass a test function?', 'Array.prototype.filter() returns a shallow copy containing elements for which the predicate returns truthy.', null, '[{"id":"A","text":"forEach()"},{"id":"B","text":"filter()"},{"id":"C","text":"push()"},{"id":"D","text":"join()"}]'::jsonb, 20, 10);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'B');

  -- Starter Quiz: 🧮 Quick Mental Math & Logic Sprint
  delete from public.quizzes where id = '00000000-0000-0000-0000-000000000104'::uuid;
  insert into public.quizzes (id, presenter_id, title, category, folder, tags, is_public, is_demo)
  values ('00000000-0000-0000-0000-000000000104'::uuid, v_presenter_id, '🧮 Quick Mental Math & Logic Sprint', 'Math', 'Starter Library', array['math', 'logic', 'arithmetic', 'starter']::text[], true, false);
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000104'::uuid, 'open_ended', 'Compute: 12 × 15 = ?', '12 × 15 = 12 × 10 + 12 × 5 = 120 + 60 = 180.', null, '[]'::jsonb, 20, 1);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, '180');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000104'::uuid, 'multiple_choice', 'What is 25% of 160?', '25% equals one quarter (1/4), and 160 / 4 = 40.', null, '[{"id":"A","text":"30"},{"id":"B","text":"40"},{"id":"C","text":"45"},{"id":"D","text":"50"}]'::jsonb, 20, 2);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'B');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000104'::uuid, 'multiple_choice', 'Which of the following numbers is a prime number?', '21 = 3×7, 27 = 3×9, and 33 = 3×11. Only 29 has no divisors other than 1 and itself.', null, '[{"id":"A","text":"21"},{"id":"B","text":"27"},{"id":"C","text":"29"},{"id":"D","text":"33"}]'::jsonb, 20, 3);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'C');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000104'::uuid, 'multiple_choice', 'Solve for x: 3x + 7 = 22', 'Subtract 7 from both sides to get 3x = 15, then divide by 3 to get x = 5.', null, '[{"id":"A","text":"x = 5"},{"id":"B","text":"x = 4"},{"id":"C","text":"x = 6"},{"id":"D","text":"x = 7"}]'::jsonb, 20, 4);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'A');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000104'::uuid, 'open_ended', 'What is the next number in the Fibonacci sequence: 1, 1, 2, 3, 5, 8, 13, ___ ?', 'Each term equals the sum of the two previous terms: 8 + 13 = 21.', null, '[]'::jsonb, 20, 5);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, '21');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000104'::uuid, 'multiple_choice', 'A rectangle has length 9 cm and width 4 cm. What is its perimeter?', 'Perimeter = 2 × (length + width) = 2 × (9 + 4) = 26 cm. (36 cm² is the area!)', null, '[{"id":"A","text":"13 cm"},{"id":"B","text":"36 cm"},{"id":"C","text":"18 cm"},{"id":"D","text":"26 cm"}]'::jsonb, 20, 6);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'D');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000104'::uuid, 'multiple_choice', 'What is the interior angle sum of any triangle in Euclidean geometry?', 'The three interior angles of every flat triangle always add up to 180°.', null, '[{"id":"A","text":"90°"},{"id":"B","text":"180°"},{"id":"C","text":"270°"},{"id":"D","text":"360°"}]'::jsonb, 15, 7);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'B');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000104'::uuid, 'open_ended', 'If you roll a fair standard 6-sided die, how many outcomes are greater than 4? (Type a number)', 'Only two faces on a 1–6 die are strictly greater than 4: 5 and 6.', null, '[]'::jsonb, 20, 8);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, '2');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000104'::uuid, 'multiple_choice', 'What is the value of 2^5 (2 raised to the 5th power)?', '2 × 2 × 2 × 2 × 2 = 32.', null, '[{"id":"A","text":"10"},{"id":"B","text":"16"},{"id":"C","text":"32"},{"id":"D","text":"64"}]'::jsonb, 20, 9);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'C');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000104'::uuid, 'multiple_choice', 'A jacket priced at €80 is discounted by 15%. What is the sale price?', '10% of €80 is €8 and 5% is €4, so 15% = €12 off → €80 - €12 = €68.', null, '[{"id":"A","text":"€68"},{"id":"B","text":"€65"},{"id":"C","text":"€72"},{"id":"D","text":"€64"}]'::jsonb, 25, 10);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'A');

  -- Starter Quiz: 🇬🇧 English Grammar & Idioms (B1–B2)
  delete from public.quizzes where id = '00000000-0000-0000-0000-000000000105'::uuid;
  insert into public.quizzes (id, presenter_id, title, category, folder, tags, is_public, is_demo)
  values ('00000000-0000-0000-0000-000000000105'::uuid, v_presenter_id, '🇬🇧 English Grammar & Idioms (B1–B2)', 'Languages', 'Starter Library', array['english', 'grammar', 'idioms', 'esl', 'starter']::text[], true, false);
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000105'::uuid, 'multiple_choice', 'Complete the sentence: "She has lived in Lisbon ___ 2019."', 'Use "since" with a specific starting point in time (since 2019), and "for" with a duration (for 5 years).', null, '[{"id":"A","text":"for"},{"id":"B","text":"since"},{"id":"C","text":"during"},{"id":"D","text":"from"}]'::jsonb, 20, 1);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'B');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000105'::uuid, 'multiple_choice', 'Choose the correct form: "If I ___ more free time, I would learn the piano."', 'Second conditional expresses hypothetical present/future situations using "If + past simple, ... would + infinitive".', null, '[{"id":"A","text":"have"},{"id":"B","text":"would have"},{"id":"C","text":"had"},{"id":"D","text":"will have"}]'::jsonb, 20, 2);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'C');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000105'::uuid, 'open_ended', 'Fill in the missing preposition: "Thank you very much! Wait, don’t blame it ___ me!"', 'The standard English collocation is "blame something ON someone" (or "blame someone FOR something").', null, '[]'::jsonb, 25, 3);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'on');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000105'::uuid, 'multiple_choice', 'What does the idiom "to break the ice" mean?', '"Breaking the ice" refers to easing initial awkwardness when people first meet.', null, '[{"id":"A","text":"To start a friendly conversation in a tense or quiet situation"},{"id":"B","text":"To cancel a plan at the last minute"},{"id":"C","text":"To accidentally reveal a secret"},{"id":"D","text":"To work through freezing weather"}]'::jsonb, 25, 4);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'A');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000105'::uuid, 'multiple_choice', 'Pick the natural phrase: "I am really looking forward ___ you next week."', 'Here "to" is a preposition after "look forward", so it must be followed by a gerund (-ing): "to seeing".', null, '[{"id":"A","text":"see"},{"id":"B","text":"to see"},{"id":"C","text":"at seeing"},{"id":"D","text":"to seeing"}]'::jsonb, 20, 5);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'D');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000105'::uuid, 'multiple_choice', 'Choose the right word: "There are ___ cars on the road today than yesterday."', '"Cars" is a countable plural noun, so standard grammar uses "fewer" rather than "less".', null, '[{"id":"A","text":"less"},{"id":"B","text":"few"},{"id":"C","text":"fewer"},{"id":"D","text":"little"}]'::jsonb, 20, 6);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'C');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000105'::uuid, 'open_ended', 'Type the past participle of the verb "write" (used in "I have ___ three emails").', 'The irregular forms are write – wrote – written.', null, '[]'::jsonb, 20, 7);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'written');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000105'::uuid, 'multiple_choice', 'What does the phrasal verb "call off" mean in "They called off the match due to rain"?', '"Call off" means to cancel a planned event; "put off" means to postpone.', null, '[{"id":"A","text":"Delayed by ten minutes"},{"id":"B","text":"Cancelled"},{"id":"C","text":"Broadcasted live"},{"id":"D","text":"Moved indoors"}]'::jsonb, 25, 8);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'B');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000105'::uuid, 'multiple_choice', 'Select the correct quantifier: "He gave me some great ___ before my interview."', '"Advice" is an uncountable noun in English (never "advices"); "advise" is the verb.', null, '[{"id":"A","text":"advice"},{"id":"B","text":"advices"},{"id":"C","text":"an advice"},{"id":"D","text":"advise"}]'::jsonb, 20, 9);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'A');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000105'::uuid, 'multiple_choice', 'Complete: "Neither Marco nor his sisters ___ coming to the dinner."', 'With "neither ... nor", the verb agrees with the closer subject ("his sisters" → plural "are").', null, '[{"id":"A","text":"is"},{"id":"B","text":"was"},{"id":"C","text":"has"},{"id":"D","text":"are"}]'::jsonb, 25, 10);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'D');

  -- Starter Quiz: 🏛️ World History Milestones
  delete from public.quizzes where id = '00000000-0000-0000-0000-000000000106'::uuid;
  insert into public.quizzes (id, presenter_id, title, category, folder, tags, is_public, is_demo)
  values ('00000000-0000-0000-0000-000000000106'::uuid, v_presenter_id, '🏛️ World History Milestones', 'History & Geography', 'Starter Library', array['history', 'civilizations', 'world', 'starter']::text[], true, false);
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000106'::uuid, 'multiple_choice', 'Who invented the movable-type printing press in Europe around 1440?', 'Johannes Gutenberg’s press in Mainz revolutionized book production across Europe.', null, '[{"id":"A","text":"Galileo Galilei"},{"id":"B","text":"Johannes Gutenberg"},{"id":"C","text":"Leonardo da Vinci"},{"id":"D","text":"Martin Luther"}]'::jsonb, 25, 1);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'B');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000106'::uuid, 'open_ended', 'In what year did the Apollo 11 mission first land humans on the Moon?', 'Neil Armstrong and Buzz Aldrin landed on the Moon on July 20, 1969.', null, '[]'::jsonb, 20, 2);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, '1969');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000106'::uuid, 'multiple_choice', 'Which ancient civilization built the citadel of Machu Picchu high in the Andes?', 'Machu Picchu was built in the 15th century by the Inca Empire under ruler Pachacuti.', null, '[{"id":"A","text":"Maya"},{"id":"B","text":"Aztec"},{"id":"C","text":"Inca"},{"id":"D","text":"Olmec"}]'::jsonb, 20, 3);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'C');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000106'::uuid, 'multiple_choice', 'The storming of the Bastille in Paris on July 14, 1789 marked the flashpoint of which event?', 'July 14 is celebrated annually in France as Bastille Day (La Fête nationale).', null, '[{"id":"A","text":"The French Revolution"},{"id":"B","text":"The Industrial Revolution"},{"id":"C","text":"The Hundred Years’ War"},{"id":"D","text":"The Peace of Westphalia"}]'::jsonb, 20, 4);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'A');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000106'::uuid, 'multiple_choice', 'Which ancient Mediterranean city was famously destroyed and buried by Mount Vesuvius in 79 CE?', 'Volcanic ash from Vesuvius preserved Pompeii’s streets, frescoes, and daily life in detail.', null, '[{"id":"A","text":"Carthage"},{"id":"B","text":"Syracuse"},{"id":"C","text":"Corinth"},{"id":"D","text":"Pompeii"}]'::jsonb, 20, 5);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'D');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000106'::uuid, 'multiple_choice', 'Who was the first woman to win a Nobel Prize (Physics, 1903)?', 'Marie Curie also won a second Nobel Prize in Chemistry in 1911 for discovering radium and polonium.', null, '[{"id":"A","text":"Rosalind Franklin"},{"id":"B","text":"Ada Lovelace"},{"id":"C","text":"Marie Curie"},{"id":"D","text":"Lise Meitner"}]'::jsonb, 20, 6);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'C');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000106'::uuid, 'open_ended', 'Which ancient Greek philosopher was the teacher of Alexander the Great? (Type one name)', 'King Philip II of Macedon hired Aristotle to tutor young Alexander in Mieza.', null, '[]'::jsonb, 25, 7);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'Aristotle');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000106'::uuid, 'multiple_choice', 'The Silk Road historically connected East Asia primarily with which regions?', 'Overland and maritime Silk Road routes carried silk, spices, paper, gunpowder, and ideas across Eurasia.', null, '[{"id":"A","text":"South America and Oceania"},{"id":"B","text":"Central Asia, the Middle East, and the Mediterranean"},{"id":"C","text":"Scandinavia and Greenland"},{"id":"D","text":"Antarctica and Patagonia"}]'::jsonb, 25, 8);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'B');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000106'::uuid, 'multiple_choice', 'Which 1215 English charter established the principle that the king was not above the law?', 'King John sealed Magna Carta at Runnymede in 1215 under pressure from rebel barons.', null, '[{"id":"A","text":"Magna Carta"},{"id":"B","text":"Domesday Book"},{"id":"C","text":"Edict of Nantes"},{"id":"D","text":"Treaty of Verdun"}]'::jsonb, 25, 9);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'A');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000106'::uuid, 'multiple_choice', 'In which city did the Berlin Wall fall on November 9, 1989, symbolizing the end of the Cold War?', 'After 28 years dividing East and West Berlin, borders opened on November 9, 1989, leading to German reunification in 1990.', null, '[{"id":"A","text":"Munich"},{"id":"B","text":"Warsaw"},{"id":"C","text":"Vienna"},{"id":"D","text":"Berlin"}]'::jsonb, 15, 10);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'D');

  -- Starter Quiz: 🎨 Arts, Music & World Literature
  delete from public.quizzes where id = '00000000-0000-0000-0000-000000000107'::uuid;
  insert into public.quizzes (id, presenter_id, title, category, folder, tags, is_public, is_demo)
  values ('00000000-0000-0000-0000-000000000107'::uuid, v_presenter_id, '🎨 Arts, Music & World Literature', 'Arts & Literature', 'Starter Library', array['literature', 'art', 'music', 'culture', 'starter']::text[], true, false);
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000107'::uuid, 'multiple_choice', 'Who painted "The Starry Night" in 1889?', 'Van Gogh painted The Starry Night from the view of his room at Saint-Rémy-de-Provence.', null, '[{"id":"A","text":"Claude Monet"},{"id":"B","text":"Vincent van Gogh"},{"id":"C","text":"Pablo Picasso"},{"id":"D","text":"Paul Cézanne"}]'::jsonb, 20, 1);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'B');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000107'::uuid, 'open_ended', 'Who wrote the novel "1984"? (Type full name, e.g. First Last)', 'Published in 1949, George Orwell’s dystopian classic introduced concepts like "Big Brother" and "Thoughtcrime".', null, '[]'::jsonb, 25, 2);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'George Orwell');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000107'::uuid, 'multiple_choice', 'How many keys are on a standard modern concert grand piano?', 'A standard piano has 88 keys: 52 white keys and 36 black keys spanning over 7 octaves.', null, '[{"id":"A","text":"72"},{"id":"B","text":"76"},{"id":"C","text":"88"},{"id":"D","text":"96"}]'::jsonb, 25, 3);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'C');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000107'::uuid, 'multiple_choice', 'Which Japanese poetic form traditionally follows a 5–7–5 syllable structure?', 'A traditional haiku has three unrhymed lines of 5, 7, and 5 morae/syllables.', null, '[{"id":"A","text":"Haiku"},{"id":"B","text":"Sonnet"},{"id":"C","text":"Limerick"},{"id":"D","text":"Ballad"}]'::jsonb, 20, 4);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'A');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000107'::uuid, 'multiple_choice', 'In classical music notation, what does the tempo marking "Allegro" instruct the performer to do?', 'Italian "allegro" means cheerful/brisk; slow is "largo" or "adagio", and plucking is "pizzicato".', null, '[{"id":"A","text":"Play very slowly and solemnly"},{"id":"B","text":"Gradually fade to silence"},{"id":"C","text":"Pluck the strings with fingers"},{"id":"D","text":"Play quickly and brightly"}]'::jsonb, 25, 5);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'D');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000107'::uuid, 'multiple_choice', 'In Miguel de Cervantes’s "Don Quixote", what does Don Quixote famously mistake for giants?', '"Tilting at windmills" entered everyday speech thanks to this famous episode in La Mancha.', null, '[{"id":"A","text":"Cathedral towers"},{"id":"B","text":"Sailing ships"},{"id":"C","text":"Windmills"},{"id":"D","text":"Marble statues"}]'::jsonb, 20, 6);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'C');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000107'::uuid, 'open_ended', 'What museum in Paris houses Leonardo da Vinci’s "Mona Lisa"? (One word name)', 'The Musée du Louvre has displayed the Mona Lisa in Paris since 1797 (excluding brief wartime moves).', null, '[]'::jsonb, 20, 7);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'Louvre');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000107'::uuid, 'multiple_choice', 'Which author created the detective Sherlock Holmes?', 'Sir Arthur Conan Doyle introduced Sherlock Holmes in the 1887 novel "A Study in Scarlet".', null, '[{"id":"A","text":"Agatha Christie"},{"id":"B","text":"Arthur Conan Doyle"},{"id":"C","text":"Edgar Allan Poe"},{"id":"D","text":"Mary Shelley"}]'::jsonb, 20, 8);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'B');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000107'::uuid, 'multiple_choice', 'In architecture, the Guggenheim Museum in Bilbao was designed by which architect?', 'Frank Gehry’s titanium-clad Guggenheim Bilbao opened in 1997 and reshaped contemporary architecture.', null, '[{"id":"A","text":"Frank Gehry"},{"id":"B","text":"Zaha Hadid"},{"id":"C","text":"Le Corbusier"},{"id":"D","text":"Norman Foster"}]'::jsonb, 25, 9);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'A');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000107'::uuid, 'multiple_choice', 'Which Shakespeare play features the characters Prospero, Miranda, and Ariel on a magical island?', 'Written around 1610–1611, "The Tempest" is widely considered Shakespeare’s final solo play.', null, '[{"id":"A","text":"Macbeth"},{"id":"B","text":"Hamlet"},{"id":"C","text":"Othello"},{"id":"D","text":"The Tempest"}]'::jsonb, 25, 10);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'D');

  -- Starter Quiz: 🎉 Classroom Icebreaker & Fun Trivia
  delete from public.quizzes where id = '00000000-0000-0000-0000-000000000108'::uuid;
  insert into public.quizzes (id, presenter_id, title, category, folder, tags, is_public, is_demo)
  values ('00000000-0000-0000-0000-000000000108'::uuid, v_presenter_id, '🎉 Classroom Icebreaker & Fun Trivia', 'Trivia & Fun', 'Starter Library', array['icebreaker', 'trivia', 'fun', 'team', 'starter']::text[], true, false);
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000108'::uuid, 'multiple_choice', 'How many hearts does an octopus have?', 'An octopus has two branchial hearts to pump blood through its gills and one systemic heart for the body.', null, '[{"id":"A","text":"1"},{"id":"B","text":"3"},{"id":"C","text":"2"},{"id":"D","text":"5"}]'::jsonb, 20, 1);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'B');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000108'::uuid, 'multiple_choice', 'Which food NEVER spoils naturally when kept in a sealed jar?', 'Honey’s low moisture, natural acidity, and hydrogen peroxide prevent bacterial growth for millennia.', null, '[{"id":"A","text":"Olive oil"},{"id":"B","text":"Dark chocolate"},{"id":"C","text":"Honey"},{"id":"D","text":"Peanut butter"}]'::jsonb, 20, 2);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'C');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000108'::uuid, 'open_ended', 'What fruit was originally called a "Chinese gooseberry" before New Zealand growers renamed it after a bird?', 'Exporters renamed it "kiwifruit" in the 1950s after New Zealand’s flightless national bird.', null, '[]'::jsonb, 25, 3);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'Kiwi');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000108'::uuid, 'multiple_choice', 'Which country is credited with inventing modern croissant-style laminated viennoiserie via Austrian bakers in Paris?', 'August Zang opened a Viennese bakery in Paris in 1839; French bakers later adapted the puff-pastry dough we know today.', null, '[{"id":"A","text":"France (inspired by Vienna)"},{"id":"B","text":"Italy"},{"id":"C","text":"Belgium"},{"id":"D","text":"Switzerland"}]'::jsonb, 25, 4);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'A');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000108'::uuid, 'multiple_choice', 'Which mammal is capable of true sustained powered flight?', 'Flying squirrels and sugar gliders only glide; bats are the only mammals capable of true flapping flight.', null, '[{"id":"A","text":"Flying squirrel"},{"id":"B","text":"Sugar glider"},{"id":"C","text":"Colugo"},{"id":"D","text":"Bat"}]'::jsonb, 20, 5);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'D');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000108'::uuid, 'multiple_choice', 'What color are aircraft "black box" flight recorders painted so search teams can spot them easily?', 'Despite the nickname "black box", flight data and cockpit voice recorders are painted high-visibility orange.', null, '[{"id":"A","text":"Matte black"},{"id":"B","text":"Neon green"},{"id":"C","text":"Bright orange"},{"id":"D","text":"Silver chrome"}]'::jsonb, 20, 6);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'C');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000108'::uuid, 'open_ended', 'In chess, what is the only piece allowed to jump over other pieces?', 'The knight moves in an L-shape (two squares then one perpendicular) and leaps over any intervening pieces.', null, '[]'::jsonb, 20, 7);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'Knight');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000108'::uuid, 'multiple_choice', 'Which musical instrument traditionally belongs to the brass family even though many instruments are shiny?', 'Despite being made of brass metal, the saxophone uses a single reed and belongs to the woodwind family! The French horn uses a cup mouthpiece (brass).', null, '[{"id":"A","text":"Saxophone"},{"id":"B","text":"French horn"},{"id":"C","text":"Flute"},{"id":"D","text":"Oboe"}]'::jsonb, 25, 8);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'B');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000108'::uuid, 'multiple_choice', 'Roughly how many minutes does it take the International Space Station (ISS) to complete one full orbit around Earth?', 'Traveling at ~28,000 km/h, astronauts aboard the ISS see about 16 sunrises and sunsets every 24 hours!', null, '[{"id":"A","text":"90 minutes"},{"id":"B","text":"24 hours"},{"id":"C","text":"6 hours"},{"id":"D","text":"15 minutes"}]'::jsonb, 25, 9);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'A');
  v_q_id := gen_random_uuid();
  insert into public.questions (id, quiz_id, type, title, explanation, image_url, options, time_limit, sort_order)
  values (v_q_id, '00000000-0000-0000-0000-000000000108'::uuid, 'multiple_choice', 'Which everyday invention got its start when engineer Percy Spencer noticed a chocolate bar melting near radar equipment in 1945?', 'Spencer tested a magnetron tube on popcorn kernels and an egg, leading Raytheon to release the first microwave oven.', null, '[{"id":"A","text":"Toaster"},{"id":"B","text":"Induction stove"},{"id":"C","text":"Electric kettle"},{"id":"D","text":"Microwave oven"}]'::jsonb, 20, 10);
  insert into public.question_answers (question_id, correct_option_id) values (v_q_id, 'D');

end $$;
