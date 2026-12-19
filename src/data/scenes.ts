import { Question } from './questions';
import { CLevel as Level } from './words';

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
  {
    id: 'a1-bakery', lvl: 'a1', title: 'W piekarni', img: '🥐', role: 'sprzedawca', you: 'kupujesz pieczywo',
    steps: [
      { q: 'Good morning! What would you like?', pl: 'Dzień dobry! Co podać?', accept: ["i'd like *", 'i would like *', 'can i have *', 'a * please', '* please', 'two *', 'one *'], model: "I'd like a loaf of bread, please.", hint: 'Powiedz „I’d like…, please”. Bochenek chleba to „a loaf of bread”.' },
      { q: 'Anything else?', pl: 'Coś jeszcze?', accept: ['yes *', 'and *', 'no thank you *', 'no thanks *', "no that's all *", "that's all *", 'no', 'two *', 'a *'], model: 'Yes, two croissants, please.', hint: 'Dodaj coś („Yes, two croissants”) albo „No, thank you”.' },
      { q: "That's four pounds fifty.", pl: 'Razem cztery funty pięćdziesiąt.', accept: ['here you are *', 'here you are', 'can i pay by card *', 'by card *', 'cash *', 'ok *', 'okay *', 'thank you *'], model: 'Here you are.', hint: 'Podając pieniądze, mówimy „Here you are”.' },
      { q: 'Thank you. Have a nice day!', pl: 'Dziękuję. Miłego dnia!', accept: ['you too *', 'you too', 'thank you *', 'thank you', 'thanks *', 'bye *', 'goodbye *'], model: 'Thank you, you too!', hint: 'Odpowiedz „You too!”, czyli „Nawzajem!”.' },
    ],
  },
  {
    id: 'a2-pharmacy', lvl: 'a2', title: 'W aptece', img: '💊', role: 'farmaceuta', you: 'potrzebujesz leku',
    steps: [
      { q: 'Hello, how can I help you?', pl: 'Dzień dobry, w czym mogę pomóc?', accept: ['i need *', 'i have *', "i've got *", 'do you have *', 'have you got *', "i'm looking for *", 'can i have *', 'i would like *', "i'd like *"], model: "I've got a cold. Do you have anything for a sore throat?", hint: 'Powiedz, co ci jest: „I’ve got a cold” i zapytaj „Do you have anything for…?”.' },
      { q: 'How long have you felt like this?', pl: 'Od jak dawna się tak czujesz?', accept: ['for *', 'since *', 'about *', 'two days *', 'a few days *', 'since yesterday', 'since *'], model: 'For two days.', hint: 'Użyj „for” i czasu: „for two days”.' },
      { q: 'Try these lozenges. Take one every three hours.', pl: 'Proszę spróbować tych tabletek do ssania. Jedną co trzy godziny.', accept: ['how much *', 'how much are they', 'thank you *', 'ok *', 'can i *', 'is it *', 'are they *', 'should i *'], model: 'Thank you. How much are they?', hint: 'Podziękuj i zapytaj o cenę: „How much are they?”.' },
      { q: "They're six pounds. Do you need a bag?", pl: 'Sześć funtów. Potrzebuje pan torebki?', accept: ['no thank you *', 'no thanks *', 'no thank you', 'yes please *', 'yes please', 'no *', 'yes *'], model: "No, thank you. I'll pay by card.", hint: 'Odpowiedz „No, thank you” albo „Yes, please”.' },
    ],
  },
  {
    id: 'b2-flat', lvl: 'b2', title: 'Wynajem mieszkania', img: '🏢', role: 'właściciel mieszkania', you: 'chcesz wynająć mieszkanie',
    steps: [
      { q: 'So, this is the flat. What do you think so far?', pl: 'To jest to mieszkanie. Co pan o nim myśli?', accept: ['it looks *', "it's *", 'it is *', 'i like *', 'i love *', 'it seems *', 'not bad *', 'it is quite *', 'to be honest *'], model: "It looks great, but it's a bit smaller than I expected.", hint: 'Oceń: „It looks…, but it’s a bit…”.' },
      { q: 'The rent is nine hundred a month, bills not included.', pl: 'Czynsz to dziewięćset miesięcznie, bez opłat.', accept: ['roughly how much *', 'how much *', 'what about *', 'is there *', 'is it possible *', 'would you *', 'could you *', 'do i need *', 'is that *'], model: 'Roughly how much are the bills each month?', hint: 'Zapytaj o opłaty: „Roughly how much are the bills?”.' },
      { q: 'Around a hundred and fifty. I also need a deposit of two months.', pl: 'Około stu pięćdziesięciu. Potrzebuję też kaucji za dwa miesiące.', accept: ['would you *', 'could we *', 'is there any *', 'is it negotiable *', 'that seems *', "that's *", 'ok *', 'i see *', 'would one month *'], model: 'Would you accept a deposit of one month instead?', hint: 'Spróbuj negocjować: „Would you accept… instead?”.' },
      { q: "I might be flexible if you sign for a year. When could you move in?", pl: 'Mogę pójść na rękę, jeśli podpisze pan na rok. Kiedy mógłby się pan wprowadzić?', accept: ['i could *', 'from *', 'at the beginning *', 'next *', 'as soon as *', 'in two weeks *', 'on *', 'ideally *'], model: 'I could move in at the beginning of next month.', hint: 'Powiedz „I could move in…” i termin.' },
    ],
  },
  {
    id: 'b2-complaint', lvl: 'b2', title: 'Reklamacja w sklepie', img: '🧾', role: 'sprzedawca', you: 'zwracasz zepsuty sprzęt',
    steps: [
      { q: 'Hi there, what can I do for you?', pl: 'Dzień dobry, co mogę dla pana zrobić?', accept: ['i bought *', "i'd like to *", 'i would like to *', "i'm afraid *", 'i am afraid *', 'this * stopped working', 'this * is broken', 'i want to *'], model: "I bought these headphones last week and they've already stopped working.", hint: 'Powiedz „I bought… last week and they’ve stopped working”.' },
      { q: 'I see. Do you have the receipt?', pl: 'Rozumiem. Ma pan paragon?', accept: ['yes here it is *', 'yes here you are *', 'here it is *', 'here you are *', 'yes *', 'no *', "i'm afraid not *", 'i only have *'], model: 'Yes, here it is.', hint: 'Podając paragon: „Yes, here it is”.' },
      { q: 'We can repair them, which takes about two weeks, or exchange them.', pl: 'Możemy je naprawić, co potrwa około dwóch tygodni, albo wymienić.', accept: ["i'd rather *", 'i would rather *', "i'd prefer *", 'i would prefer *', 'could i get *', 'can i get *', 'is a refund *', 'a refund *', 'exchange *', 'i prefer *'], model: "I'd rather have a refund, if that's possible.", hint: 'Powiedz, co wolisz: „I’d rather…” albo zapytaj o zwrot: „Is a refund possible?”.' },
      { q: "A refund is fine. It'll be back on your card in three to five days.", pl: 'Zwrot jest możliwy. Pieniądze wrócą na kartę w trzy do pięciu dni.', accept: ['great *', 'perfect *', 'thank you *', 'thanks *', 'brilliant *', 'that is *', "that's *"], model: 'Perfect, thank you for your help.', hint: 'Podziękuj: „Perfect, thank you for your help”.' },
    ],
  },
  {
    id: 'c1-salary', lvl: 'c1', title: 'Negocjacja podwyżki', img: '📈', role: 'twój szef', you: 'prosisz o podwyżkę',
    steps: [
      { q: 'You wanted to see me. What would you like to discuss?', pl: 'Chciał się pan ze mną widzieć. O czym chce pan porozmawiać?', accept: ['i was hoping *', "i'd like to *", 'i would like to *', 'i wanted to *', 'thanks for *', 'thank you for *', 'yes *'], model: "Thanks for your time. I was hoping we could discuss my salary.", hint: 'Delikatnie: „I was hoping we could discuss…”.' },
      { q: "I see. What makes you feel you deserve a raise at this point?", pl: 'Rozumiem. Dlaczego uważa pan, że teraz zasługuje na podwyżkę?', accept: ['over the past *', 'in the last *', 'i have *', "i've *", 'since *', 'well *', 'my *', 'i took on *', 'i believe *'], model: "Over the past year I've taken on two extra projects and brought in three new clients.", hint: 'Podaj konkrety: „Over the past year I’ve…”.' },
      { q: "That's true, but the budget is tight this year. What figure did you have in mind?", pl: 'To prawda, ale budżet w tym roku jest napięty. O jakiej kwocie pan myślał?', accept: ['i was thinking *', 'i had in mind *', 'around *', 'something like *', 'about *', 'given *', 'ideally *', "i'd *", 'i would *'], model: "I was thinking of around a ten percent increase, given the market rate.", hint: 'Powiedz „I was thinking of around…” i uzasadnij: „given…”.' },
      { q: "Ten percent is a lot. I could offer five now and review it in six months.", pl: 'Dziesięć procent to dużo. Mogę dać pięć teraz i wrócić do tematu za pół roku.', accept: ['that sounds *', 'i appreciate *', 'could we *', 'would it be possible *', 'if *', "i'd be *", 'i would be *', 'ok *', 'fair enough *', 'that seems *'], model: "I appreciate that. Could we put the review date in writing?", hint: 'Przyjmij kompromis i dopytaj: „Could we put… in writing?”.' },
    ],
  },
  {
    id: 'c1-meeting', lvl: 'c1', title: 'Spór na spotkaniu', img: '🗂️', role: 'kolega z zespołu', you: 'nie zgadzasz się z planem',
    steps: [
      { q: "I think we should launch the product next month, even if it's not perfect.", pl: 'Myślę, że powinniśmy wypuścić produkt w przyszłym miesiącu, nawet jeśli nie jest idealny.', accept: ['i see where *', 'i take your point *', 'i understand *', 'i see your point *', "i'm not sure *", 'i am not sure *', 'i have *', "i've got *", 'with respect *', 'i get *'], model: "I take your point, but I have some concerns about the quality.", hint: 'Nie zgadzaj się grzecznie: „I take your point, but…”.' },
      { q: 'What exactly are you worried about?', pl: 'Co dokładnie cię martwi?', accept: ['mainly *', 'my main concern *', 'the main *', 'if we *', 'i am worried *', "i'm worried *", 'well *', 'the biggest *'], model: 'Mainly that early bugs could damage our reputation.', hint: 'Zacznij od „Mainly that…” albo „My main concern is…”.' },
      { q: "Fair enough. So what would you suggest instead?", pl: 'Rozumiem. To co proponujesz zamiast tego?', accept: ['how about *', 'what if *', 'i would suggest *', "i'd suggest *", 'we could *', 'maybe we *', 'why don’t we *', "why don't we *", 'perhaps *'], model: 'How about a limited launch for a small group of users first?', hint: 'Zaproponuj: „How about…?” albo „What if we…?”.' },
      { q: "That could work. Can you put together a plan by Friday?", pl: 'To może się sprawdzić. Przygotujesz plan do piątku?', accept: ['sure *', 'absolutely *', 'of course *', "i'll *", 'i will *', 'no problem *', 'definitely *', 'leave it with me *'], model: "Absolutely, leave it with me.", hint: '„Leave it with me” to „zostaw to mnie”.' },
    ],
  },
  {
    id: 'c2-interview', lvl: 'c2', title: 'Wywiad w radiu', img: '🎙️', role: 'dziennikarz', you: 'jesteś gościem audycji',
    steps: [
      { q: "Welcome to the show. Your book has caused quite a stir. Did you see that coming?", pl: 'Witamy w audycji. Pana książka wywołała spore poruszenie. Spodziewał się pan tego?', accept: ['not in *', 'not at all *', 'to be honest *', 'i had *', 'frankly *', 'i never *', 'honestly *', 'i suppose *', 'thank you *'], model: 'Not in a million years. I thought it would only interest a handful of people.', hint: '„Not in a million years” to „w życiu bym się nie spodziewał”.' },
      { q: 'Some critics say you oversimplify a complex issue. How do you respond?', pl: 'Niektórzy krytycy twierdzą, że upraszcza pan złożony problem. Co pan na to?', accept: ['i *', "that's *", 'that is *', 'with all due respect *', 'fair *', 'to some extent *', 'i would argue *', "i'd argue *", 'my aim *'], model: "With all due respect, my aim was to make the issue accessible, not to cover every nuance.", hint: '„With all due respect…” to elegancki początek polemiki.' },
      { q: "If you could change one thing about how the topic is discussed in the media, what would it be?", pl: 'Gdyby mógł pan zmienić jedno w tym, jak media o tym mówią, co by to było?', accept: ['i would *', "i'd *", 'if i could *', 'i wish *', 'probably *', 'without doubt *', 'the tone *', 'i think *'], model: "I'd like to see less sensationalism and more space for people who actually live with the problem.", hint: 'Użyj „I’d like to see less… and more…”.' },
      { q: "Finally, what's next for you?", pl: 'Na koniec: jakie ma pan dalsze plany?', accept: ["i'm toying with *", 'i am toying with *', 'i am working on *', "i'm working on *", 'for now *', 'a well-earned *', 'i plan *', "i'd like *", 'hopefully *'], model: "For now, a well-earned break, but I'm toying with the idea of a sequel.", hint: '„Toy with the idea” to „rozważać pomysł”.' },
    ],
  },
  {
    id: 'c2-dinner', lvl: 'c2', title: 'Kolacja u znajomych', img: '🍷', role: 'gospodarz przyjęcia', you: 'jesteś gościem',
    steps: [
      { q: "So glad you could make it! I hope you didn't have any trouble finding us.", pl: 'Tak się cieszę, że dotarłeś! Mam nadzieję, że bez problemu nas znalazłeś.', accept: ['not at all *', 'no trouble *', 'thanks for *', 'thank you for *', 'it was *', 'your directions *', 'no *', 'easily *'], model: 'Not at all, your directions were spot on. Thanks for having me.', hint: '„Spot on” to „idealne, trafione”. Podziękuj: „Thanks for having me”.' },
      { q: "I've made a Moroccan dish. I hope you're not a fussy eater.", pl: 'Zrobiłem marokańskie danie. Mam nadzieję, że nie jesteś wybredny.', accept: ['not in the slightest *', 'not at all *', 'i will eat *', "i'll eat *", 'it smells *', 'it looks *', 'i love *', 'quite the opposite *'], model: 'Not in the slightest, and it smells absolutely divine.', hint: '„Not in the slightest” to „ani trochę”. Pochwal zapach: „It smells divine”.' },
      { q: "Tell me, how's the new job treating you?", pl: 'Powiedz, jak tam nowa praca?', accept: ["it's *", 'it is *', 'so far *', 'can’t complain *', "can't complain *", 'early days *', 'there is *', "there's *", 'to be honest *', 'pretty *'], model: "Early days, but so far so good. There's a steep learning curve, though.", hint: '„Early days” to „jeszcze za wcześnie na oceny”, „so far so good” to „na razie dobrze”.' },
      { q: "More wine? Or are you driving?", pl: 'Jeszcze wina? Czy prowadzisz?', accept: ["i'd better not *", 'i had better not *', 'just a drop *', 'go on then *', "i'm driving *", 'i am driving *', 'no thanks *', 'yes please *', 'i will pass *', "i'll pass *"], model: "I'd better not, I'm driving. But I'd love some more of that sauce!", hint: '„I’d better not” to „lepiej nie”.' },
    ],
  },
];

export const SBY: Record<string, Question> = Object.fromEntries(
  SCENES.flatMap(sc => sc.steps.map((st, i) => [`s:${sc.id}:${i}`, { ...st, id: `s:${sc.id}:${i}`, lvl: sc.lvl, topic: sc.title }])),
);
export const sceneSteps = (id: string) => SCENES.find(s => s.id === id)!.steps.map((_, i) => `s:${id}:${i}`);
