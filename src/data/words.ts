/** Poziom ucznia: dla dzieci albo A1–C2 (CEFR). */
export type Level = 'kids' | 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | 'c2';
/** Poziom treści: dawne 'start' pasuje do A1 i A2, 'mid' do B1 i B2. */
export type CLevel = Level | 'start' | 'mid';
export const fits = (item: CLevel, user: Level) =>
  item === user || (item === 'start' && (user === 'a1' || user === 'a2')) || (item === 'mid' && (user === 'b1' || user === 'b2'));
export type Word = { id: string; en: string; pl: string; ex: string; cat: string; lvl: Level; img?: string };

/**
 * Słownik angielsko-polski: [angielski, tłumaczenia oddzielone „; ”, wymowa IPA, miejsce na liście częstości (0 = rzadkie)].
 * Źródło: FreeDict English-Polish (Piotrowski i Saloni), licencja GNU GFDL; częstość: FrequencyWords (napisy filmowe).
 */
export type DictRow = [string, string, string, number];
// eslint-disable-next-line @typescript-eslint/no-require-imports
export const DICT: DictRow[] = require('./dict.json');

const RAW_START: Omit<Word, 'id' | 'lvl'>[] = [
 {
  "en": "hello",
  "pl": "cześć",
  "ex": "Hello, how are you?",
  "cat": "Podstawy"
 },
 {
  "en": "thank you",
  "pl": "dziękuję",
  "ex": "Thank you for your help.",
  "cat": "Podstawy"
 },
 {
  "en": "please",
  "pl": "proszę",
  "ex": "Can I have some water, please?",
  "cat": "Podstawy"
 },
 {
  "en": "sorry",
  "pl": "przepraszam",
  "ex": "Sorry, I'm late.",
  "cat": "Podstawy"
 },
 {
  "en": "yes",
  "pl": "tak",
  "ex": "Yes, I agree.",
  "cat": "Podstawy"
 },
 {
  "en": "no",
  "pl": "nie",
  "ex": "No, thank you.",
  "cat": "Podstawy"
 },
 {
  "en": "friend",
  "pl": "przyjaciel",
  "ex": "She is my best friend.",
  "cat": "Podstawy"
 },
 {
  "en": "family",
  "pl": "rodzina",
  "ex": "My family lives in Kraków.",
  "cat": "Podstawy"
 },
 {
  "en": "name",
  "pl": "imię",
  "ex": "What's your name?",
  "cat": "Podstawy"
 },
 {
  "en": "people",
  "pl": "ludzie",
  "ex": "Many people live here.",
  "cat": "Podstawy"
 },
 {
  "en": "child",
  "pl": "dziecko",
  "ex": "The child is sleeping.",
  "cat": "Podstawy"
 },
 {
  "en": "man",
  "pl": "mężczyzna",
  "ex": "That man is my teacher.",
  "cat": "Podstawy"
 },
 {
  "en": "woman",
  "pl": "kobieta",
  "ex": "The woman is reading a book.",
  "cat": "Podstawy"
 },
 {
  "en": "question",
  "pl": "pytanie",
  "ex": "Can I ask you a question?",
  "cat": "Podstawy"
 },
 {
  "en": "answer",
  "pl": "odpowiedź",
  "ex": "I don't know the answer.",
  "cat": "Podstawy"
 },
 {
  "en": "bread",
  "pl": "chleb",
  "ex": "I buy fresh bread every morning.",
  "cat": "Jedzenie"
 },
 {
  "en": "water",
  "pl": "woda",
  "ex": "Can I have a glass of water?",
  "cat": "Jedzenie"
 },
 {
  "en": "apple",
  "pl": "jabłko",
  "ex": "An apple a day keeps the doctor away.",
  "cat": "Jedzenie"
 },
 {
  "en": "cheese",
  "pl": "ser",
  "ex": "I like cheese on my sandwich.",
  "cat": "Jedzenie"
 },
 {
  "en": "chicken",
  "pl": "kurczak",
  "ex": "We're having chicken for dinner.",
  "cat": "Jedzenie"
 },
 {
  "en": "breakfast",
  "pl": "śniadanie",
  "ex": "I eat breakfast at seven.",
  "cat": "Jedzenie"
 },
 {
  "en": "dinner",
  "pl": "obiad, kolacja",
  "ex": "What's for dinner?",
  "cat": "Jedzenie"
 },
 {
  "en": "vegetables",
  "pl": "warzywa",
  "ex": "Eat more vegetables.",
  "cat": "Jedzenie"
 },
 {
  "en": "coffee",
  "pl": "kawa",
  "ex": "I drink coffee without sugar.",
  "cat": "Jedzenie"
 },
 {
  "en": "tea",
  "pl": "herbata",
  "ex": "Would you like some tea?",
  "cat": "Jedzenie"
 },
 {
  "en": "milk",
  "pl": "mleko",
  "ex": "We need to buy milk.",
  "cat": "Jedzenie"
 },
 {
  "en": "egg",
  "pl": "jajko",
  "ex": "I had an egg for breakfast.",
  "cat": "Jedzenie"
 },
 {
  "en": "potato",
  "pl": "ziemniak",
  "ex": "Potatoes are cheap here.",
  "cat": "Jedzenie"
 },
 {
  "en": "hungry",
  "pl": "głodny",
  "ex": "I'm really hungry.",
  "cat": "Jedzenie"
 },
 {
  "en": "bill",
  "pl": "rachunek",
  "ex": "Can we have the bill, please?",
  "cat": "Jedzenie"
 },
 {
  "en": "house",
  "pl": "dom",
  "ex": "They live in a big house.",
  "cat": "Dom"
 },
 {
  "en": "kitchen",
  "pl": "kuchnia",
  "ex": "Mum is in the kitchen.",
  "cat": "Dom"
 },
 {
  "en": "bedroom",
  "pl": "sypialnia",
  "ex": "My bedroom is small.",
  "cat": "Dom"
 },
 {
  "en": "bathroom",
  "pl": "łazienka",
  "ex": "Where is the bathroom?",
  "cat": "Dom"
 },
 {
  "en": "table",
  "pl": "stół",
  "ex": "Put the plates on the table.",
  "cat": "Dom"
 },
 {
  "en": "chair",
  "pl": "krzesło",
  "ex": "Sit on this chair.",
  "cat": "Dom"
 },
 {
  "en": "window",
  "pl": "okno",
  "ex": "Please open the window.",
  "cat": "Dom"
 },
 {
  "en": "door",
  "pl": "drzwi",
  "ex": "Close the door, please.",
  "cat": "Dom"
 },
 {
  "en": "bed",
  "pl": "łóżko",
  "ex": "I go to bed at eleven.",
  "cat": "Dom"
 },
 {
  "en": "key",
  "pl": "klucz",
  "ex": "I lost my key.",
  "cat": "Dom"
 },
 {
  "en": "floor",
  "pl": "podłoga",
  "ex": "The floor is wet.",
  "cat": "Dom"
 },
 {
  "en": "wall",
  "pl": "ściana",
  "ex": "There's a picture on the wall.",
  "cat": "Dom"
 },
 {
  "en": "garden",
  "pl": "ogród",
  "ex": "We have a small garden.",
  "cat": "Dom"
 },
 {
  "en": "neighbour",
  "pl": "sąsiad",
  "ex": "My neighbour has a dog.",
  "cat": "Dom"
 },
 {
  "en": "rent",
  "pl": "czynsz",
  "ex": "The rent is too high.",
  "cat": "Dom"
 },
 {
  "en": "airport",
  "pl": "lotnisko",
  "ex": "We need to be at the airport by six.",
  "cat": "Podróże"
 },
 {
  "en": "ticket",
  "pl": "bilet",
  "ex": "I bought a train ticket.",
  "cat": "Podróże"
 },
 {
  "en": "train",
  "pl": "pociąg",
  "ex": "The train is late again.",
  "cat": "Podróże"
 },
 {
  "en": "station",
  "pl": "dworzec, stacja",
  "ex": "Where is the bus station?",
  "cat": "Podróże"
 },
 {
  "en": "luggage",
  "pl": "bagaż",
  "ex": "My luggage is very heavy.",
  "cat": "Podróże"
 },
 {
  "en": "passport",
  "pl": "paszport",
  "ex": "Don't forget your passport.",
  "cat": "Podróże"
 },
 {
  "en": "hotel",
  "pl": "hotel",
  "ex": "Our hotel is near the beach.",
  "cat": "Podróże"
 },
 {
  "en": "map",
  "pl": "mapa",
  "ex": "Can you show me on the map?",
  "cat": "Podróże"
 },
 {
  "en": "left",
  "pl": "w lewo",
  "ex": "Turn left at the corner.",
  "cat": "Podróże"
 },
 {
  "en": "right",
  "pl": "w prawo",
  "ex": "Turn right after the bank.",
  "cat": "Podróże"
 },
 {
  "en": "straight on",
  "pl": "prosto",
  "ex": "Go straight on for two minutes.",
  "cat": "Podróże"
 },
 {
  "en": "far",
  "pl": "daleko",
  "ex": "Is it far from here?",
  "cat": "Podróże"
 },
 {
  "en": "near",
  "pl": "blisko",
  "ex": "The shop is near my house.",
  "cat": "Podróże"
 },
 {
  "en": "journey",
  "pl": "podróż",
  "ex": "Have a nice journey!",
  "cat": "Podróże"
 },
 {
  "en": "delay",
  "pl": "opóźnienie",
  "ex": "There's a delay of thirty minutes.",
  "cat": "Podróże"
 },
 {
  "en": "job",
  "pl": "praca (stanowisko)",
  "ex": "I'm looking for a new job.",
  "cat": "Praca"
 },
 {
  "en": "office",
  "pl": "biuro",
  "ex": "I work in an office.",
  "cat": "Praca"
 },
 {
  "en": "boss",
  "pl": "szef",
  "ex": "My boss is very nice.",
  "cat": "Praca"
 },
 {
  "en": "meeting",
  "pl": "spotkanie",
  "ex": "The meeting starts at ten.",
  "cat": "Praca"
 },
 {
  "en": "salary",
  "pl": "pensja",
  "ex": "The salary is good.",
  "cat": "Praca"
 },
 {
  "en": "colleague",
  "pl": "współpracownik",
  "ex": "My colleague helped me.",
  "cat": "Praca"
 },
 {
  "en": "email",
  "pl": "e-mail",
  "ex": "I'll send you an email.",
  "cat": "Praca"
 },
 {
  "en": "deadline",
  "pl": "termin",
  "ex": "The deadline is on Friday.",
  "cat": "Praca"
 },
 {
  "en": "interview",
  "pl": "rozmowa kwalifikacyjna",
  "ex": "I have a job interview tomorrow.",
  "cat": "Praca"
 },
 {
  "en": "experience",
  "pl": "doświadczenie",
  "ex": "Do you have any experience?",
  "cat": "Praca"
 },
 {
  "en": "skill",
  "pl": "umiejętność",
  "ex": "Communication is an important skill.",
  "cat": "Praca"
 },
 {
  "en": "customer",
  "pl": "klient",
  "ex": "The customer is always right.",
  "cat": "Praca"
 },
 {
  "en": "task",
  "pl": "zadanie",
  "ex": "I have three tasks today.",
  "cat": "Praca"
 },
 {
  "en": "day off",
  "pl": "dzień wolny",
  "ex": "I need a day off.",
  "cat": "Praca"
 },
 {
  "en": "company",
  "pl": "firma",
  "ex": "She works for a big company.",
  "cat": "Praca"
 },
 {
  "en": "go",
  "pl": "iść, jechać",
  "ex": "I go to work by bus.",
  "cat": "Czasowniki"
 },
 {
  "en": "come",
  "pl": "przychodzić",
  "ex": "Come here, please.",
  "cat": "Czasowniki"
 },
 {
  "en": "eat",
  "pl": "jeść",
  "ex": "We eat lunch at one.",
  "cat": "Czasowniki"
 },
 {
  "en": "drink",
  "pl": "pić",
  "ex": "I drink a lot of water.",
  "cat": "Czasowniki"
 },
 {
  "en": "sleep",
  "pl": "spać",
  "ex": "I sleep eight hours a night.",
  "cat": "Czasowniki"
 },
 {
  "en": "work",
  "pl": "pracować",
  "ex": "I work from home.",
  "cat": "Czasowniki"
 },
 {
  "en": "learn",
  "pl": "uczyć się",
  "ex": "I learn English every day.",
  "cat": "Czasowniki"
 },
 {
  "en": "speak",
  "pl": "mówić",
  "ex": "Do you speak English?",
  "cat": "Czasowniki"
 },
 {
  "en": "understand",
  "pl": "rozumieć",
  "ex": "I don't understand.",
  "cat": "Czasowniki"
 },
 {
  "en": "know",
  "pl": "wiedzieć, znać",
  "ex": "I know the answer.",
  "cat": "Czasowniki"
 },
 {
  "en": "want",
  "pl": "chcieć",
  "ex": "I want to travel.",
  "cat": "Czasowniki"
 },
 {
  "en": "need",
  "pl": "potrzebować",
  "ex": "I need your help.",
  "cat": "Czasowniki"
 },
 {
  "en": "buy",
  "pl": "kupować",
  "ex": "I want to buy a new phone.",
  "cat": "Czasowniki"
 },
 {
  "en": "pay",
  "pl": "płacić",
  "ex": "Can I pay by card?",
  "cat": "Czasowniki"
 },
 {
  "en": "help",
  "pl": "pomagać",
  "ex": "Can you help me?",
  "cat": "Czasowniki"
 },
 {
  "en": "wait",
  "pl": "czekać",
  "ex": "Wait for me!",
  "cat": "Czasowniki"
 },
 {
  "en": "remember",
  "pl": "pamiętać",
  "ex": "I can't remember his name.",
  "cat": "Czasowniki"
 },
 {
  "en": "forget",
  "pl": "zapominać",
  "ex": "Don't forget your keys.",
  "cat": "Czasowniki"
 },
 {
  "en": "try",
  "pl": "próbować",
  "ex": "Try again.",
  "cat": "Czasowniki"
 },
 {
  "en": "feel",
  "pl": "czuć (się)",
  "ex": "I feel tired.",
  "cat": "Czasowniki"
 },
 {
  "en": "big",
  "pl": "duży",
  "ex": "They have a big dog.",
  "cat": "Przymiotniki"
 },
 {
  "en": "small",
  "pl": "mały",
  "ex": "It's a small town.",
  "cat": "Przymiotniki"
 },
 {
  "en": "good",
  "pl": "dobry",
  "ex": "That's a good idea.",
  "cat": "Przymiotniki"
 },
 {
  "en": "bad",
  "pl": "zły",
  "ex": "The weather is bad today.",
  "cat": "Przymiotniki"
 },
 {
  "en": "happy",
  "pl": "szczęśliwy",
  "ex": "I'm happy to see you.",
  "cat": "Przymiotniki"
 },
 {
  "en": "tired",
  "pl": "zmęczony",
  "ex": "I'm tired after work.",
  "cat": "Przymiotniki"
 },
 {
  "en": "easy",
  "pl": "łatwy",
  "ex": "This exercise is easy.",
  "cat": "Przymiotniki"
 },
 {
  "en": "difficult",
  "pl": "trudny",
  "ex": "English grammar is difficult.",
  "cat": "Przymiotniki"
 },
 {
  "en": "cheap",
  "pl": "tani",
  "ex": "This shirt is cheap.",
  "cat": "Przymiotniki"
 },
 {
  "en": "expensive",
  "pl": "drogi",
  "ex": "London is expensive.",
  "cat": "Przymiotniki"
 },
 {
  "en": "beautiful",
  "pl": "piękny",
  "ex": "What a beautiful day!",
  "cat": "Przymiotniki"
 },
 {
  "en": "busy",
  "pl": "zajęty",
  "ex": "I'm busy right now.",
  "cat": "Przymiotniki"
 },
 {
  "en": "ready",
  "pl": "gotowy",
  "ex": "Are you ready?",
  "cat": "Przymiotniki"
 },
 {
  "en": "important",
  "pl": "ważny",
  "ex": "This is very important.",
  "cat": "Przymiotniki"
 },
 {
  "en": "interesting",
  "pl": "ciekawy",
  "ex": "It's an interesting book.",
  "cat": "Przymiotniki"
 },
 {
  "en": "today",
  "pl": "dzisiaj",
  "ex": "What are you doing today?",
  "cat": "Czas"
 },
 {
  "en": "tomorrow",
  "pl": "jutro",
  "ex": "See you tomorrow!",
  "cat": "Czas"
 },
 {
  "en": "yesterday",
  "pl": "wczoraj",
  "ex": "I saw her yesterday.",
  "cat": "Czas"
 },
 {
  "en": "week",
  "pl": "tydzień",
  "ex": "I go to the gym twice a week.",
  "cat": "Czas"
 },
 {
  "en": "month",
  "pl": "miesiąc",
  "ex": "Next month I'm going to Spain.",
  "cat": "Czas"
 },
 {
  "en": "year",
  "pl": "rok",
  "ex": "Happy New Year!",
  "cat": "Czas"
 },
 {
  "en": "morning",
  "pl": "rano",
  "ex": "I run in the morning.",
  "cat": "Czas"
 },
 {
  "en": "evening",
  "pl": "wieczór",
  "ex": "Good evening!",
  "cat": "Czas"
 },
 {
  "en": "weekend",
  "pl": "weekend",
  "ex": "What are you doing at the weekend?",
  "cat": "Czas"
 },
 {
  "en": "always",
  "pl": "zawsze",
  "ex": "I always drink coffee.",
  "cat": "Czas"
 },
 {
  "en": "never",
  "pl": "nigdy",
  "ex": "I never eat meat.",
  "cat": "Czas"
 },
 {
  "en": "sometimes",
  "pl": "czasami",
  "ex": "Sometimes I walk to work.",
  "cat": "Czas"
 },
 {
  "en": "early",
  "pl": "wcześnie",
  "ex": "I get up early.",
  "cat": "Czas"
 },
 {
  "en": "late",
  "pl": "późno",
  "ex": "It's too late.",
  "cat": "Czas"
 },
 {
  "en": "soon",
  "pl": "wkrótce",
  "ex": "See you soon!",
  "cat": "Czas"
 },
 {
  "en": "head",
  "pl": "głowa",
  "ex": "I have a headache.",
  "cat": "Zdrowie"
 },
 {
  "en": "hand",
  "pl": "ręka (dłoń)",
  "ex": "Raise your hand.",
  "cat": "Zdrowie"
 },
 {
  "en": "leg",
  "pl": "noga",
  "ex": "My leg hurts.",
  "cat": "Zdrowie"
 },
 {
  "en": "eye",
  "pl": "oko",
  "ex": "She has blue eyes.",
  "cat": "Zdrowie"
 },
 {
  "en": "doctor",
  "pl": "lekarz",
  "ex": "I need to see a doctor.",
  "cat": "Zdrowie"
 },
 {
  "en": "medicine",
  "pl": "lek",
  "ex": "Take this medicine twice a day.",
  "cat": "Zdrowie"
 },
 {
  "en": "sick",
  "pl": "chory",
  "ex": "I'm sick today.",
  "cat": "Zdrowie"
 },
 {
  "en": "pain",
  "pl": "ból",
  "ex": "I have a pain in my back.",
  "cat": "Zdrowie"
 },
 {
  "en": "cold",
  "pl": "przeziębienie",
  "ex": "I've got a cold.",
  "cat": "Zdrowie"
 },
 {
  "en": "healthy",
  "pl": "zdrowy",
  "ex": "Eat healthy food.",
  "cat": "Zdrowie"
 },
 {
  "en": "sleep well",
  "pl": "dobrze spać",
  "ex": "Did you sleep well?",
  "cat": "Zdrowie"
 },
 {
  "en": "appointment",
  "pl": "wizyta",
  "ex": "I have an appointment at three.",
  "cat": "Zdrowie"
 },
 {
  "en": "how much is it",
  "pl": "ile to kosztuje",
  "ex": "Excuse me, how much is it?",
  "cat": "Zwroty"
 },
 {
  "en": "excuse me",
  "pl": "przepraszam (zaczepiając)",
  "ex": "Excuse me, where is the station?",
  "cat": "Zwroty"
 },
 {
  "en": "I don't know",
  "pl": "nie wiem",
  "ex": "Sorry, I don't know.",
  "cat": "Zwroty"
 },
 {
  "en": "nice to meet you",
  "pl": "miło cię poznać",
  "ex": "Hi, I'm Adam. Nice to meet you.",
  "cat": "Zwroty"
 },
 {
  "en": "see you later",
  "pl": "do zobaczenia",
  "ex": "Bye, see you later!",
  "cat": "Zwroty"
 },
 {
  "en": "good luck",
  "pl": "powodzenia",
  "ex": "Good luck with your exam!",
  "cat": "Zwroty"
 },
 {
  "en": "no problem",
  "pl": "nie ma problemu",
  "ex": "No problem, I can help.",
  "cat": "Zwroty"
 },
 {
  "en": "of course",
  "pl": "oczywiście",
  "ex": "Of course you can.",
  "cat": "Zwroty"
 },
 {
  "en": "I'm fine",
  "pl": "w porządku, dobrze się czuję",
  "ex": "I'm fine, thanks.",
  "cat": "Zwroty"
 },
 {
  "en": "what time is it",
  "pl": "która godzina",
  "ex": "Excuse me, what time is it?",
  "cat": "Zwroty"
 },
 {
  "en": "can you repeat",
  "pl": "czy możesz powtórzyć",
  "ex": "Can you repeat that, please?",
  "cat": "Zwroty"
 },
 {
  "en": "never mind",
  "pl": "nieważne",
  "ex": "Never mind, it's not important.",
  "cat": "Zwroty"
 }
];

const RAW_KIDS: Omit<Word, 'id' | 'lvl'>[] = [
  {"en": "red", "pl": "czerwony", "ex": "The apple is red.", "cat": "Kolory"},
  {"en": "blue", "pl": "niebieski", "ex": "The sky is blue.", "cat": "Kolory"},
  {"en": "green", "pl": "zielony", "ex": "Frogs are green.", "cat": "Kolory"},
  {"en": "yellow", "pl": "żółty", "ex": "The sun is yellow.", "cat": "Kolory"},
  {"en": "black", "pl": "czarny", "ex": "My cat is black.", "cat": "Kolory"},
  {"en": "white", "pl": "biały", "ex": "Snow is white.", "cat": "Kolory"},
  {"en": "pink", "pl": "różowy", "ex": "I like pink.", "cat": "Kolory"},
  {"en": "orange", "pl": "pomarańczowy", "ex": "Carrots are orange.", "cat": "Kolory"},
  {"en": "dog", "pl": "pies", "ex": "I have a dog.", "cat": "Zwierzęta"},
  {"en": "cat", "pl": "kot", "ex": "The cat is sleeping.", "cat": "Zwierzęta"},
  {"en": "horse", "pl": "koń", "ex": "The horse is big.", "cat": "Zwierzęta"},
  {"en": "bird", "pl": "ptak", "ex": "The bird can fly.", "cat": "Zwierzęta"},
  {"en": "fish", "pl": "ryba", "ex": "The fish is in the water.", "cat": "Zwierzęta"},
  {"en": "mouse", "pl": "mysz", "ex": "The mouse is small.", "cat": "Zwierzęta"},
  {"en": "rabbit", "pl": "królik", "ex": "The rabbit likes carrots.", "cat": "Zwierzęta"},
  {"en": "cow", "pl": "krowa", "ex": "The cow says moo.", "cat": "Zwierzęta"},
  {"en": "one", "pl": "jeden", "ex": "I have one brother.", "cat": "Liczby"},
  {"en": "two", "pl": "dwa", "ex": "I have two hands.", "cat": "Liczby"},
  {"en": "three", "pl": "trzy", "ex": "Three little pigs.", "cat": "Liczby"},
  {"en": "four", "pl": "cztery", "ex": "A dog has four legs.", "cat": "Liczby"},
  {"en": "five", "pl": "pięć", "ex": "I am five.", "cat": "Liczby"},
  {"en": "six", "pl": "sześć", "ex": "Six apples, please.", "cat": "Liczby"},
  {"en": "seven", "pl": "siedem", "ex": "Seven days in a week.", "cat": "Liczby"},
  {"en": "ten", "pl": "dziesięć", "ex": "Count to ten.", "cat": "Liczby"},
  {"en": "school", "pl": "szkoła", "ex": "I go to school.", "cat": "Szkoła i zabawa"},
  {"en": "teacher", "pl": "nauczyciel", "ex": "My teacher is nice.", "cat": "Szkoła i zabawa"},
  {"en": "ball", "pl": "piłka", "ex": "Let's play with the ball.", "cat": "Szkoła i zabawa"},
  {"en": "book", "pl": "książka", "ex": "This is my book.", "cat": "Szkoła i zabawa"},
  {"en": "pencil", "pl": "ołówek", "ex": "Can I have a pencil?", "cat": "Szkoła i zabawa"},
  {"en": "toy", "pl": "zabawka", "ex": "This is my favourite toy.", "cat": "Szkoła i zabawa"},
  {"en": "play", "pl": "bawić się", "ex": "Let's play!", "cat": "Szkoła i zabawa"},
  {"en": "mum", "pl": "mama", "ex": "I love my mum.", "cat": "Szkoła i zabawa"},
  {"en": "dad", "pl": "tata", "ex": "My dad is tall.", "cat": "Szkoła i zabawa"}
];

const RAW_MID: Omit<Word, 'id' | 'lvl'>[] = [
  {"en": "make a decision", "pl": "podjąć decyzję", "ex": "I need to make a decision today.", "cat": "Codzienne wyrażenia"},
  {"en": "take a break", "pl": "zrobić przerwę", "ex": "Let's take a break.", "cat": "Codzienne wyrażenia"},
  {"en": "look forward to", "pl": "nie móc się doczekać", "ex": "I'm looking forward to the weekend.", "cat": "Codzienne wyrażenia"},
  {"en": "get used to", "pl": "przyzwyczaić się", "ex": "I'm getting used to the new job.", "cat": "Codzienne wyrażenia"},
  {"en": "figure out", "pl": "rozgryźć, wymyślić", "ex": "I can't figure out this problem.", "cat": "Codzienne wyrażenia"},
  {"en": "run out of", "pl": "skończyć się (zapas)", "ex": "We've run out of milk.", "cat": "Codzienne wyrażenia"},
  {"en": "catch up", "pl": "nadrobić, pogadać", "ex": "Let's catch up over coffee.", "cat": "Codzienne wyrażenia"},
  {"en": "give up", "pl": "poddać się", "ex": "Don't give up!", "cat": "Codzienne wyrażenia"},
  {"en": "find out", "pl": "dowiedzieć się", "ex": "I found out the truth.", "cat": "Codzienne wyrażenia"},
  {"en": "put off", "pl": "odkładać na później", "ex": "Stop putting it off.", "cat": "Codzienne wyrażenia"},
  {"en": "to be honest", "pl": "szczerze mówiąc", "ex": "To be honest, I don't like it.", "cat": "Opinie i uczucia"},
  {"en": "in my opinion", "pl": "moim zdaniem", "ex": "In my opinion, it's a good idea.", "cat": "Opinie i uczucia"},
  {"en": "it depends", "pl": "to zależy", "ex": "It depends on the weather.", "cat": "Opinie i uczucia"},
  {"en": "I'm not sure", "pl": "nie jestem pewien", "ex": "I'm not sure about that.", "cat": "Opinie i uczucia"},
  {"en": "disappointed", "pl": "rozczarowany", "ex": "I was disappointed with the film.", "cat": "Opinie i uczucia"},
  {"en": "worried", "pl": "zmartwiony", "ex": "I'm worried about the exam.", "cat": "Opinie i uczucia"},
  {"en": "excited", "pl": "podekscytowany", "ex": "I'm so excited about the trip!", "cat": "Opinie i uczucia"},
  {"en": "annoying", "pl": "irytujący", "ex": "This noise is annoying.", "cat": "Opinie i uczucia"},
  {"en": "get in touch", "pl": "skontaktować się", "ex": "I'll get in touch next week.", "cat": "Praca i sprawy"},
  {"en": "on time", "pl": "na czas", "ex": "The train arrived on time.", "cat": "Praca i sprawy"},
  {"en": "appointment", "pl": "umówione spotkanie", "ex": "I'd like to make an appointment.", "cat": "Praca i sprawy"},
  {"en": "available", "pl": "dostępny, wolny", "ex": "Are you available on Monday?", "cat": "Praca i sprawy"},
  {"en": "schedule", "pl": "harmonogram", "ex": "Let me check my schedule.", "cat": "Praca i sprawy"},
  {"en": "reliable", "pl": "niezawodny, rzetelny", "ex": "She is very reliable.", "cat": "Praca i sprawy"},
  {"en": "improve", "pl": "poprawić, ulepszyć", "ex": "I want to improve my English.", "cat": "Praca i sprawy"}
];

const slug = (en: string) => en.toLowerCase().replace(/[^a-z]+/g, '-');
const IMG: Record<string, string> = {"red": "🍎", "blue": "🔵", "green": "🐸", "yellow": "🌞", "black": "🐈‍⬛", "white": "⛄", "pink": "🌸", "orange": "🥕", "dog": "🐶", "cat": "🐱", "horse": "🐴", "bird": "🐦", "fish": "🐟", "mouse": "🐭", "rabbit": "🐰", "cow": "🐮", "one": "1️⃣", "two": "2️⃣", "three": "3️⃣", "four": "4️⃣", "five": "5️⃣", "six": "6️⃣", "seven": "7️⃣", "ten": "🔟", "school": "🏫", "teacher": "🧑‍🏫", "ball": "⚽", "book": "📖", "pencil": "✏️", "toy": "🧸", "play": "🤹", "mum": "👩", "dad": "👨", "bread": "🍞", "water": "💧", "apple": "🍏", "cheese": "🧀", "chicken": "🍗", "coffee": "☕", "tea": "🍵", "milk": "🥛", "egg": "🥚", "potato": "🥔", "house": "🏠", "kitchen": "🍳", "bed": "🛏️", "key": "🔑", "chair": "🪑", "door": "🚪", "window": "🪟", "garden": "🌻", "airport": "✈️", "ticket": "🎫", "train": "🚆", "passport": "🛂", "hotel": "🏨", "map": "🗺️", "doctor": "🩺", "medicine": "💊", "head": "🙂", "hand": "✋", "leg": "🦵", "eye": "👁️"};
const RANK: Record<string, number> = {};
for (const [en, , , r] of DICT) if (r && !RANK[en.toLowerCase()]) RANK[en.toLowerCase()] = r;
/** Poziom słowa wg częstości: A1 do 600, A2 do 1500, B1 do 3000, B2 do 5000, C1 do 9000, dalej C2. */
export const byRank = (r: number): Level => (!r ? 'c2' : r <= 600 ? 'a1' : r <= 1500 ? 'a2' : r <= 3000 ? 'b1' : r <= 5000 ? 'b2' : r <= 9000 ? 'c1' : 'c2');
const tag = (src: 'kids' | 'start' | 'mid', list: Omit<Word, 'id' | 'lvl'>[]): Word[] =>
  list.map(w => {
    const r = RANK[w.en.toLowerCase()] || 0;
    const lvl: Level = src === 'kids' ? 'kids' : src === 'start' ? (!r || r <= 600 ? 'a1' : 'a2') : r > 3000 ? 'b2' : 'b1';
    return { ...w, lvl, id: src + ':' + slug(w.en), img: src === 'mid' ? undefined : IMG[w.en] };
  });

const CURATED: Word[] = [...tag('kids', RAW_KIDS), ...tag('start', RAW_START), ...tag('mid', RAW_MID)];

/** Reszta słownika jako zestawy po 200 słów, poziom wg częstości. */
const START_OF: Record<string, number> = { a1: 0, a2: 600, b1: 1500, b2: 3000, c1: 5000, c2: 9000 };
function fromDict(): Word[] {
  const have = new Set(CURATED.map(w => w.en.toLowerCase()));
  const seen = new Set<string>();
  const out: Word[] = [];
  for (const [en, tr, , r] of DICT) {
    const k = en.toLowerCase();
    if (have.has(k) || seen.has(k)) continue;
    seen.add(k);
    const lvl = byRank(r);
    let cat: string;
    if (lvl === 'c2') cat = 'Na literę ' + (k[0] >= 'a' && k[0] <= 'z' ? k[0].toUpperCase() : '#');
    else {
      const off = START_OF[lvl];
      const from = off + Math.floor((r - off - 1) / 200) * 200 + 1;
      cat = `Częste ${from}–${from + 199}`;
    }
    out.push({ id: 'd:' + k, en, pl: tr.split('; ').slice(0, 2).join(', '), ex: '', cat, lvl });
  }
  return out;
}

export const WORDS: Word[] = [...CURATED, ...fromDict()];
export const BY: Record<string, Word> = Object.fromEntries(WORDS.map(w => [w.id, w]));
export const catsFor = (lvl: Level): string[] => [...new Set(WORDS.filter(w => w.lvl === lvl).map(w => w.cat))];

export const LEVELS: { id: Level; name: string; short: string; desc: string }[] = [
  { id: 'kids', name: 'Dla dzieci', short: 'Dzieci', desc: 'Kolory, zwierzęta, liczby i pierwsze zdania, z obrazkami' },
  { id: 'a1', name: 'A1 · Początkujący', short: 'A1', desc: 'Pierwsze słowa i zwroty: przywitanie, liczby, zakupy' },
  { id: 'a2', name: 'A2 · Podstawowy', short: 'A2', desc: 'Codzienne sprawy: sklep, podróż, rodzina, praca' },
  { id: 'b1', name: 'B1 · Średni', short: 'B1', desc: 'Swobodna rozmowa, opinie, plany i opowiadanie' },
  { id: 'b2', name: 'B2 · Średnio zaawansowany', short: 'B2', desc: 'Dyskusje, praca, rozwiązywanie problemów' },
  { id: 'c1', name: 'C1 · Zaawansowany', short: 'C1', desc: 'Płynna rozmowa, idiomy, negocjacje i niuanse' },
  { id: 'c2', name: 'C2 · Biegły', short: 'C2', desc: 'Jak native speaker: rzadkie słowa, styl i humor' },
];
export const levelName = (l: Level) => LEVELS.find(x => x.id === l)?.name ?? l;
