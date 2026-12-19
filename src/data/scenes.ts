import { Question } from './questions';
import { Level } from './words';

/**
 * Scenki z życia: lektor gra drugą osobę (kelnera, celnika…), a Ty prowadzisz rozmowę.
 * Każdy krok działa jak pytanie z rozmowy: wzorce odpowiedzi z „*”, przykładowa odpowiedź i podpowiedź.
 */
export type Scene = { id: string; lvl: Level; title: string; role: string; you: string; img: string; steps: Omit<Question, 'id' | 'lvl' | 'topic'>[] };

export const SCENES: Scene[] = [
  {
    id: 'kids-zoo', lvl: 'kids', title: 'W zoo', img: '🦁', role: 'przewodnik w zoo', you: 'zwiedzasz zoo',
    steps: [
      { q: 'Hello! Welcome to the zoo! What is your name?', pl: 'Cześć! Witaj w zoo! Jak masz na imię?', accept: ['my name is *', 'i am *', "i'm *", '*'], model: 'My name is Ola.', hint: 'Powiedz „My name is…”.' },
      { q: 'Look! A big animal with a long neck. What is it?', pl: 'Patrz! Duże zwierzę z długą szyją. Co to jest?', accept: ['a giraffe', 'giraffe', "it's a giraffe", 'it is a giraffe'], model: "It's a giraffe.", hint: 'Żyrafa po angielsku to „giraffe”.', img: '🦒' },
      { q: 'And this one says roar! What is it?', pl: 'A to robi „roar”! Co to jest?', accept: ['a lion', 'lion', "it's a lion", 'it is a lion'], model: "It's a lion.", hint: 'Lew to „lion”.', img: '🦁' },
      { q: 'What is your favourite animal?', pl: 'Jakie jest twoje ulubione zwierzę?', accept: ['my favourite animal is *', 'i like *', '*'], model: 'My favourite animal is a monkey.', hint: 'Powiedz „My favourite animal is…”.' },
      { q: 'Are you hungry? Do you want an ice cream?', pl: 'Jesteś głodny? Chcesz loda?', accept: ['yes please', 'yes *', 'no thank you', 'no thanks', 'no *', 'yes', 'no'], model: 'Yes, please!', hint: 'Powiedz „Yes, please” (tak, poproszę) albo „No, thank you”.' },
      { q: 'Goodbye! See you soon!', pl: 'Do widzenia! Do zobaczenia!', accept: ['goodbye *', 'goodbye', 'bye *', 'bye', 'see you *', 'thank you *', 'thank you'], model: 'Goodbye! Thank you!', hint: 'Pożegnaj się: „Goodbye!”.' },
    ],
  },
  {
    id: 'kids-shop', lvl: 'kids', title: 'W sklepie z zabawkami', img: '🧸', role: 'sprzedawca', you: 'kupujesz zabawkę',
    steps: [
      { q: 'Hi! Can I help you?', pl: 'Cześć! Mogę ci pomóc?', accept: ['yes please', 'yes *', "i'd like *", 'i want *', 'can i have *', 'i would like *'], model: 'Yes, please!', hint: 'Powiedz „Yes, please”.' },
      { q: 'What toy do you want? A ball or a teddy bear?', pl: 'Jaką zabawkę chcesz? Piłkę czy misia?', accept: ['a ball *', 'a ball', 'a teddy bear *', 'a teddy bear', 'teddy bear', 'ball', 'i want *', "i'd like *", 'the *'], model: 'A teddy bear, please.', hint: 'Piłka to „a ball”, miś to „a teddy bear”.', img: '🧸' },
      { q: 'What colour do you like? Brown or pink?', pl: 'Jaki kolor lubisz? Brązowy czy różowy?', accept: ['brown *', 'brown', 'pink *', 'pink', 'i like *'], model: 'Pink, please.', hint: 'Brązowy to „brown”, różowy to „pink”.' },
      { q: "Here you are. That's five pounds.", pl: 'Proszę bardzo. To kosztuje pięć funtów.', accept: ['here you are', 'here you are *', 'thank you *', 'thank you', 'thanks *', 'thanks', 'ok *', 'okay *'], model: 'Here you are. Thank you!', hint: 'Podając pieniądze, mówimy „Here you are”.' },
      { q: 'Thank you! Have a nice day!', pl: 'Dziękuję! Miłego dnia!', accept: ['you too', 'thank you *', 'thank you', 'bye *', 'goodbye *', 'goodbye', 'bye'], model: 'Thank you! Bye!', hint: 'Powiedz „Thank you! Bye!”.' },
    ],
  },
  {
    id: 'start-cafe', lvl: 'start', title: 'W kawiarni', img: '☕', role: 'kelner', you: 'zamawiasz',
    steps: [
      { q: 'Hi there! Table for one?', pl: 'Dzień dobry! Stolik dla jednej osoby?', accept: ['yes please', 'yes *', 'for two *', 'for two please', 'no for two *', 'table for *'], model: 'Yes, please.', hint: 'Powiedz „Yes, please” albo „For two, please”.' },
      { q: 'What can I get you to drink?', pl: 'Co podać do picia?', accept: ["i'd like *", 'i would like *', 'can i have *', 'could i have *', '* please', 'a * please'], model: "I'd like a cappuccino, please.", hint: 'Zacznij od „I’d like…” i dodaj „please”.' },
      { q: 'Anything to eat?', pl: 'Coś do jedzenia?', accept: ["i'd like *", 'i would like *', 'can i have *', 'yes *', 'no thank you *', 'no thanks *', 'no thank you', 'no thanks', '* please'], model: 'Yes, can I have a croissant, please?', hint: 'Powiedz „Can I have…, please?” albo „No, thank you”.' },
      { q: 'Is that to eat in or take away?', pl: 'Na miejscu czy na wynos?', accept: ['to eat in *', 'eat in *', 'eat in', 'take away *', 'take away', 'to take away *', 'to go *', 'here *', 'in please'], model: 'To eat in, please.', hint: 'Na miejscu to „to eat in”, na wynos „take away”.' },
      { q: "That's six fifty. How would you like to pay?", pl: 'Sześć pięćdziesiąt. Jak chcesz zapłacić?', accept: ['by card *', 'by card', 'cash *', 'in cash *', 'with card *', 'card please', 'can i pay by card'], model: 'By card, please.', hint: 'Kartą to „by card”, gotówką „in cash”.' },
      { q: 'Enjoy your meal!', pl: 'Smacznego!', accept: ['thank you *', 'thank you', 'thanks *', 'thanks'], model: 'Thank you!', hint: 'Po prostu podziękuj: „Thank you!”.' },
    ],
  },
  {
    id: 'start-airport', lvl: 'start', title: 'Na lotnisku', img: '✈️', role: 'pracownik lotniska', you: 'odprawiasz się',
    steps: [
      { q: 'Good morning. Can I see your passport, please?', pl: 'Dzień dobry. Czy mogę zobaczyć paszport?', accept: ['here you are *', 'here you are', 'yes *', 'sure *', 'of course *', 'here it is *'], model: 'Yes, here you are.', hint: 'Podając coś, mówimy „Here you are”.' },
      { q: 'Where are you flying today?', pl: 'Dokąd dziś lecisz?', accept: ["i'm flying to *", 'i am flying to *', 'to *', 'i am going to *', "i'm going to *"], model: "I'm flying to London.", hint: 'Powiedz „I’m flying to…” i miasto.' },
      { q: 'Do you have any bags to check in?', pl: 'Czy masz bagaż do nadania?', accept: ['yes one *', 'yes *', 'no *', 'just one *', 'one bag *', 'no just hand luggage', 'only hand luggage *', 'yes', 'no'], model: 'Yes, one suitcase.', hint: 'Powiedz „Yes, one suitcase” albo „No, only hand luggage”.' },
      { q: 'Would you like a window or an aisle seat?', pl: 'Wolisz miejsce przy oknie czy przy przejściu?', accept: ['a window seat *', 'window *', 'window', 'an aisle seat *', 'aisle *', 'aisle', "i'd like *", 'i would like *'], model: 'A window seat, please.', hint: 'Przy oknie to „window seat”, przy przejściu „aisle seat”.' },
      { q: 'Here is your boarding pass. Gate twelve. Any questions?', pl: 'Oto karta pokładowa. Wyjście dwanaście. Jakieś pytania?', accept: ['what time *', 'when *', 'where is *', 'no thank you *', 'no thanks *', 'no thank you', 'thank you *', 'thank you', 'is the flight *'], model: 'What time does boarding start?', hint: 'Możesz zapytać „What time does boarding start?” albo podziękować.' },
      { q: 'Have a nice flight!', pl: 'Miłego lotu!', accept: ['thank you *', 'thank you', 'thanks *', 'thanks'], model: 'Thank you!', hint: 'Podziękuj: „Thank you!”.' },
    ],
  },
  {
    id: 'start-shop', lvl: 'start', title: 'W sklepie z ubraniami', img: '👕', role: 'sprzedawca', you: 'kupujesz ubranie',
    steps: [
      { q: 'Hello! Are you looking for anything special?', pl: 'Dzień dobry! Szukasz czegoś konkretnego?', accept: ["i'm looking for *", 'i am looking for *', "i'm just looking *", 'i am just looking *', 'yes *', 'no *'], model: "I'm looking for a jacket.", hint: 'Powiedz „I’m looking for…” albo „I’m just looking”.' },
      { q: 'What size are you?', pl: 'Jaki masz rozmiar?', accept: ["i'm *", 'i am *', 'medium *', 'medium', 'small *', 'small', 'large *', 'large', 'size *'], model: "I'm a medium.", hint: 'S to „small”, M „medium”, L „large”.' },
      { q: 'Would you like to try it on?', pl: 'Chcesz przymierzyć?', accept: ['yes please *', 'yes please', 'yes *', 'where is the fitting room *', 'where are the changing rooms *', 'no thank you *', 'no thanks *', 'yes', 'no'], model: 'Yes, please. Where is the fitting room?', hint: 'Powiedz „Yes, please” i zapytaj „Where is the fitting room?”.' },
      { q: 'How is it?', pl: 'I jak?', accept: ["it's too *", 'it is too *', "it's perfect *", 'it is perfect *', "it's great *", "it's fine *", 'i like it *', "i don't like *", "it's *", 'it is *'], model: "It's a bit too small.", hint: 'Za małe to „too small”, za duże „too big”, idealne „perfect”.' },
      { q: 'Here is a bigger one. Do you want to buy it?', pl: 'Oto większy. Chcesz go kupić?', accept: ["yes i'll take it *", "yes i'll take it", 'yes i will take it *', "i'll take it *", 'yes please *', 'yes *', 'no thank you *', 'no *'], model: "Yes, I'll take it.", hint: 'Kupując, mówimy „I’ll take it”.' },
    ],
  },
  {
    id: 'mid-doctor', lvl: 'mid', title: 'U lekarza', img: '🩺', role: 'lekarz', you: 'jesteś pacjentem',
    steps: [
      { q: 'Good afternoon. What seems to be the problem?', pl: 'Dzień dobry. Co panu dolega?', accept: ['i have *', "i've got *", 'i feel *', 'i am *', "i'm *", 'my * hurts', 'my * hurt *', 'i have had *', "i've had *"], model: "I've got a terrible headache and a sore throat.", hint: 'Powiedz „I’ve got…” i objaw, np. a headache, a sore throat.' },
      { q: 'How long have you had these symptoms?', pl: 'Od jak dawna ma pan te objawy?', accept: ['for *', 'since *', 'about *', 'two days *', 'three days *', 'a week *', 'a few days *', 'since yesterday'], model: 'For about three days.', hint: 'Użyj „for” i okresu, np. „for three days”, albo „since Monday”.' },
      { q: 'Do you have a temperature?', pl: 'Czy ma pan gorączkę?', accept: ['yes *', 'no *', 'i think so *', "i don't think so *", 'a little *', 'a bit *', 'yes', 'no'], model: 'Yes, a little. About thirty-eight.', hint: 'Odpowiedz „Yes, a little” albo „No, I don’t”.' },
      { q: 'Are you allergic to any medicine?', pl: 'Czy jest pan uczulony na jakieś leki?', accept: ['no i am not *', "no i'm not *", 'no i am not', "no i'm not", "yes i'm allergic to *", 'yes i am allergic to *', 'not that i know *', 'no *', 'yes *'], model: "No, I'm not.", hint: 'Odpowiedz „No, I’m not” albo „Yes, I’m allergic to…”.' },
      { q: 'Take these tablets twice a day. Any questions?', pl: 'Proszę brać te tabletki dwa razy dziennie. Jakieś pytania?', accept: ['should i *', 'can i *', 'how long *', 'do i need *', 'before or after *', 'no thank you *', 'no thanks *', 'thank you *', 'when *'], model: 'Should I take them before or after meals?', hint: 'Zapytaj „Should I take them before or after meals?” albo podziękuj.' },
    ],
  },
  {
    id: 'mid-interview', lvl: 'mid', title: 'Rozmowa o pracę', img: '💼', role: 'rekruter', you: 'starasz się o pracę',
    steps: [
      { q: 'Thanks for coming in. Could you tell me a bit about yourself?', pl: 'Dzięki za przyjście. Czy może pan powiedzieć coś o sobie?', accept: ['sure *', 'of course *', "i'm *", 'i am *', 'my name is *', 'well *', 'i have *', 'i work *'], model: "Sure. I'm Adam, I've worked in sales for five years.", hint: 'Zacznij od „Sure. I’m…” i powiedz o doświadczeniu.' },
      { q: 'Why are you interested in this position?', pl: 'Dlaczego interesuje pana to stanowisko?', accept: ['because *', "i'm interested *", 'i am interested *', 'i think *', 'i would like *', "i'd like *", 'i believe *', 'i want *'], model: "Because I'd like to develop my skills in a bigger company.", hint: 'Zacznij od „Because I’d like to…”.' },
      { q: 'What are your strengths?', pl: 'Jakie są pana mocne strony?', accept: ["i'm *", 'i am *', 'my strengths are *', 'i think *', 'i have *', 'i can *', 'i would say *', "i'd say *"], model: "I'm reliable and I work well in a team.", hint: 'Powiedz „I’m…” i cechy, np. reliable, organised, hard-working.' },
      { q: 'Where do you see yourself in five years?', pl: 'Gdzie widzi się pan za pięć lat?', accept: ['i see myself *', 'i would like *', "i'd like *", 'i hope *', 'in five years *', 'i want *', 'i think *'], model: "I'd like to lead a small team.", hint: 'Zacznij od „I’d like to…” albo „I hope to…”.' },
      { q: 'Do you have any questions for us?', pl: 'Czy ma pan do nas jakieś pytania?', accept: ['yes *', 'what *', 'how *', 'when *', 'is there *', 'are there *', 'could you *', 'can you *', 'no thank you *', 'not at the moment *'], model: 'Yes. What does a typical day look like?', hint: 'Zapytaj np. „What does a typical day look like?”.' },
    ],
  },
  {
    id: 'mid-hotel', lvl: 'mid', title: 'Problem w hotelu', img: '🏨', role: 'recepcjonista', you: 'masz problem z pokojem',
    steps: [
      { q: 'Good evening, how can I help you?', pl: 'Dobry wieczór, w czym mogę pomóc?', accept: ["there's a problem *", 'there is a problem *', 'i have a problem *', "i'm afraid *", 'i am afraid *', 'the * is not working', "the * doesn't work", "the * isn't working", 'my room *'], model: "I'm afraid there's a problem with my room. The air conditioning doesn't work.", hint: 'Zacznij grzecznie: „I’m afraid there’s a problem with my room”.' },
      { q: "I'm so sorry about that. What's your room number?", pl: 'Bardzo przepraszam. Jaki jest numer pokoju?', accept: ["it's *", 'it is *', 'room *', 'my room number is *', '*'], model: "It's room two hundred and five.", hint: 'Powiedz „It’s room…” i numer.' },
      { q: "I can send someone now, or we can move you to another room. Which would you prefer?", pl: 'Mogę wysłać kogoś teraz albo przenieść pana do innego pokoju. Co pan woli?', accept: ["i'd prefer *", 'i would prefer *', "i'd rather *", 'i would rather *', 'another room *', 'please send *', 'could you send *', 'can you send *', 'i prefer *', 'moving *'], model: "I'd prefer to move to another room, please.", hint: 'Powiedz „I’d prefer…”, czyli „wolałbym…”.' },
      { q: 'No problem. Is there anything else I can do for you?', pl: 'Nie ma problemu. Czy mogę coś jeszcze dla pana zrobić?', accept: ['could i *', 'can i *', 'what time is *', 'is breakfast *', 'no thank you *', "no that's all *", 'no thanks *', 'no that is all *', 'yes *'], model: 'What time is breakfast served?', hint: 'Zapytaj o śniadanie: „What time is breakfast?” albo podziękuj.' },
    ],
  },
];

export const SBY: Record<string, Question> = Object.fromEntries(
  SCENES.flatMap(sc => sc.steps.map((st, i) => [`s:${sc.id}:${i}`, { ...st, id: `s:${sc.id}:${i}`, lvl: sc.lvl, topic: sc.title }])),
);
export const sceneSteps = (id: string) => SCENES.find(s => s.id === id)!.steps.map((_, i) => `s:${id}:${i}`);
