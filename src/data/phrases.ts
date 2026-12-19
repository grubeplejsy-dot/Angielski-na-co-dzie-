import { CLevel as Level } from './words';

/**
 * Zwroty do rozmowy z lektorem.
 * en: wzorcowa odpowiedź (lektor ją czyta i pokazuje),
 * alt: inne poprawne wersje, które też zaliczamy,
 * hint: nakierowanie po pierwszej złej próbie,
 * tip: skojarzenie, które pomaga zapamiętać.
 */
export type Phrase = {
  id: string;
  lvl: Level;
  topic: string;
  pl: string;
  en: string;
  alt?: string[];
  hint: string;
  tip?: string;
  img?: string;
};

type Raw = Omit<Phrase, 'id' | 'lvl'>;

const KIDS: Raw[] = [
  { topic: 'Ja i ty', img: '👋', pl: 'Cześć!', en: 'Hello!', alt: ['Hi!'], hint: 'Zaczyna się na „he…”.', tip: 'Hello brzmi jak „helou”, jak w telefonie.' },
  { topic: 'Ja i ty', img: '🧒', pl: 'Mam na imię Ola.', en: 'My name is Ola.', alt: ["I'm Ola."], hint: 'My name is…', tip: 'Name to imię, a „my” to mój.' },
  { topic: 'Ja i ty', img: '🎂', pl: 'Mam siedem lat.', en: "I'm seven.", alt: ['I am seven.', "I'm seven years old.", 'I am seven years old.'], hint: 'Zacznij od „I am…”, a potem liczba.', tip: 'Po angielsku mówimy „jestem siedem”, a nie „mam”.' },
  { topic: 'Ja i ty', img: '❓', pl: 'Jak masz na imię?', en: "What's your name?", alt: ['What is your name?'], hint: 'What is your…?', tip: 'What to „co”, czyli dosłownie „co jest twoim imieniem?”.' },
  { topic: 'Ja i ty', img: '👋', pl: 'Do widzenia!', en: 'Goodbye!', alt: ['Bye!', 'Bye bye!'], hint: 'Good…', tip: 'Goodbye to „good” i „bye”.' },
  { topic: 'Lubię', img: '🐶', pl: 'Lubię psy.', en: 'I like dogs.', hint: 'I like…', tip: 'Like to „lubić”. Psy to dog z literą s na końcu.' },
  { topic: 'Lubię', img: '🍦', pl: 'Lubię lody.', en: 'I like ice cream.', hint: 'Lody to „ice cream”, czyli lodowa śmietanka.', tip: 'Ice to lód, cream to śmietanka.' },
  { topic: 'Lubię', img: '⚽', pl: 'Chodźmy się pobawić!', en: "Let's play!", alt: ['Let us play!'], hint: "Let's…", tip: "Let's to „chodźmy” albo „zróbmy”." },
  { topic: 'Lubię', img: '💛', pl: 'Mój ulubiony kolor to żółty.', en: 'My favourite colour is yellow.', alt: ['My favorite color is yellow.', 'My favourite color is yellow.'], hint: 'My favourite colour is…', tip: 'Favourite to „ulubiony”, brzmi jak „fejworyt”.' },
  { topic: 'Grzecznie', img: '🙏', pl: 'Dziękuję!', en: 'Thank you!', alt: ['Thanks!'], hint: 'Thank…', tip: 'Thank you to dosłownie „dziękuję tobie”.' },
  { topic: 'Grzecznie', img: '🧃', pl: 'Poproszę sok.', en: 'Juice, please.', alt: ['Can I have juice, please?', 'Can I have some juice, please?', 'I want juice, please.'], hint: 'Na końcu dodaj magiczne słowo „please”.', tip: 'Please to proszę. Zawsze działa!' },
  { topic: 'Grzecznie', img: '😔', pl: 'Przepraszam.', en: 'Sorry.', alt: ["I'm sorry."], hint: 'Zaczyna się na „so…”.' },
  { topic: 'Uczucia', img: '😀', pl: 'Jestem szczęśliwy.', en: "I'm happy.", alt: ['I am happy.'], hint: 'I am…', tip: 'Happy jak „Happy Birthday”, czyli wszystkiego dobrego.' },
  { topic: 'Uczucia', img: '😋', pl: 'Jestem głodny.', en: "I'm hungry.", alt: ['I am hungry.'], hint: 'I am hun…', tip: 'Hungry brzmi trochę jak „hangry”, czyli zły z głodu.' },
  { topic: 'Uczucia', img: '😴', pl: 'Jestem zmęczony.', en: "I'm tired.", alt: ['I am tired.'], hint: 'I am ti…' },
];

const START: Raw[] = [
  { topic: 'Poznawanie ludzi', pl: 'Miło cię poznać.', en: 'Nice to meet you.', alt: ['Pleased to meet you.'], hint: 'Nice to…', tip: 'Meet to „spotkać, poznać”. Dosłownie: miło jest cię spotkać.' },
  { topic: 'Poznawanie ludzi', pl: 'Skąd jesteś?', en: 'Where are you from?', hint: 'Where are you…?', tip: 'Pytanie kończy się na „from”, czyli „z”.' },
  { topic: 'Poznawanie ludzi', pl: 'Jestem z Polski.', en: "I'm from Poland.", alt: ['I am from Poland.'], hint: 'I am from…', tip: 'Ta sama odpowiedź co w pytaniu: from.' },
  { topic: 'Poznawanie ludzi', pl: 'Co słychać?', en: 'How are you?', alt: ["How's it going?", "How are you doing?"], hint: 'How are…?', tip: 'Dosłownie „jak ty jesteś?”.' },
  { topic: 'Poznawanie ludzi', pl: 'Czym się zajmujesz?', en: 'What do you do?', alt: ['What do you do for a living?', 'What is your job?', "What's your job?"], hint: 'What do you…?', tip: 'Anglicy pytają po prostu „co robisz?”.' },
  { topic: 'W sklepie', pl: 'Ile to kosztuje?', en: 'How much is it?', alt: ['How much is this?', 'How much does it cost?', 'How much does this cost?'], hint: 'How much…?', tip: 'How much to „ile”, przy rzeczach, których nie liczymy na sztuki, i przy cenach.' },
  { topic: 'W sklepie', pl: 'Tylko się rozglądam.', en: "I'm just looking.", alt: ['I am just looking.', "I'm just looking, thanks."], hint: "I'm just look…", tip: 'Just to „tylko”, a looking to „patrzę”.' },
  { topic: 'W sklepie', pl: 'Czy mogę zapłacić kartą?', en: 'Can I pay by card?', alt: ['Can I pay with card?', 'Can I pay by credit card?', 'Can I pay with a card?'], hint: 'Can I pay by…?', tip: 'Płacimy „by card”, czyli „przez kartę”.' },
  { topic: 'W sklepie', pl: 'Poproszę torbę.', en: 'Can I have a bag, please?', alt: ['A bag, please.', 'Could I have a bag, please?'], hint: 'Can I have…?', tip: '„Can I have” to najprostszy sposób, żeby o coś poprosić.' },
  { topic: 'W restauracji', pl: 'Poproszę kawę.', en: "I'd like a coffee, please.", alt: ['A coffee, please.', 'Can I have a coffee, please?', 'I would like a coffee, please.', 'Could I have a coffee, please?'], hint: "I'd like…", tip: "I'd like to grzeczne „chciałbym”." },
  { topic: 'W restauracji', pl: 'Poproszę rachunek.', en: 'Can we have the bill, please?', alt: ['Could we have the bill, please?', 'The bill, please.', 'Can I have the bill, please?', 'Check, please.'], hint: 'Rachunek to „the bill”.', tip: 'W USA mówią „check”, w Anglii „bill”.' },
  { topic: 'W restauracji', pl: 'Stolik dla dwóch osób, proszę.', en: 'A table for two, please.', alt: ['Table for two, please.', 'Can we have a table for two, please?'], hint: 'A table for…', tip: 'For two, czyli „dla dwóch”.' },
  { topic: 'W restauracji', pl: 'Jestem wegetarianinem.', en: "I'm vegetarian.", alt: ['I am vegetarian.', "I'm a vegetarian.", 'I am a vegetarian.'], hint: 'I am vege…' },
  { topic: 'W podróży', pl: 'Gdzie jest dworzec?', en: 'Where is the station?', alt: ["Where's the station?", 'Where is the train station?', "Where's the train station?"], hint: 'Where is the…?', tip: 'Where to „gdzie”, zaczyna się jak „what” i „when”.' },
  { topic: 'W podróży', pl: 'Zgubiłem się.', en: "I'm lost.", alt: ['I am lost.', "I'm lost, can you help me?"], hint: 'Po angielsku mówimy „jestem zgubiony”.', tip: 'Lost jak serial „Lost”, czyli zagubieni.' },
  { topic: 'W podróży', pl: 'Czy to daleko stąd?', en: 'Is it far from here?', alt: ['Is it far?'], hint: 'Is it far…?', tip: 'Far to daleko, here to tutaj.' },
  { topic: 'W podróży', pl: 'O której odjeżdża pociąg?', en: 'What time does the train leave?', alt: ['When does the train leave?', 'What time is the train?'], hint: 'What time does the train…?', tip: 'Leave to „odjeżdżać, wychodzić”.' },
  { topic: 'Kiedy nie rozumiesz', pl: 'Czy możesz powtórzyć?', en: 'Can you repeat that, please?', alt: ['Could you repeat that, please?', 'Can you repeat, please?', 'Could you repeat, please?', 'Can you say that again?'], hint: 'Can you repeat…?', tip: 'Repeat jak „repeta”, czyli jeszcze raz.' },
  { topic: 'Kiedy nie rozumiesz', pl: 'Czy możesz mówić wolniej?', en: 'Can you speak more slowly, please?', alt: ['Could you speak more slowly, please?', 'Can you speak slower, please?', 'Can you speak slowly, please?', 'Could you speak slower, please?'], hint: 'Can you speak more…?', tip: 'Slow to wolny, slowly to wolno.' },
  { topic: 'Kiedy nie rozumiesz', pl: 'Nie rozumiem.', en: "I don't understand.", alt: ['I do not understand.'], hint: "I don't…", tip: 'Understand to „rozumieć”, dosłownie „stać pod czymś”.' },
  { topic: 'Kiedy nie rozumiesz', pl: 'Co to znaczy?', en: 'What does it mean?', alt: ['What does that mean?', 'What does this mean?'], hint: 'What does it…?', tip: 'Mean to „znaczyć”.' },
  { topic: 'Codziennie', pl: 'Nie ma problemu.', en: 'No problem.', alt: ['No worries.'], hint: 'Prawie tak samo jak po polsku.' },
  { topic: 'Codziennie', pl: 'Do zobaczenia jutro!', en: 'See you tomorrow!', hint: 'See you…', tip: 'Dosłownie „zobaczę cię jutro”.' },
  { topic: 'Codziennie', pl: 'Mam dobry dzień.', en: "I'm having a good day.", alt: ['I am having a good day.', 'I have a good day.'], hint: "I'm having…", tip: 'Gdy coś trwa teraz, dodajemy „-ing”.' },
];

const MID: Raw[] = [
  { topic: 'Rozmowa i opinie', pl: 'Szczerze mówiąc, nie jestem przekonany.', en: "To be honest, I'm not convinced.", alt: ["To be honest, I'm not sure.", "Honestly, I'm not convinced."], hint: 'To be honest, I am not…', tip: 'Convinced to „przekonany”, jak polskie „konwikcja”.' },
  { topic: 'Rozmowa i opinie', pl: 'Zgadzam się z tobą.', en: 'I agree with you.', hint: 'I agree…', tip: 'Nie mówimy „I am agree”. Samo „I agree”.' },
  { topic: 'Rozmowa i opinie', pl: 'Nie do końca się zgadzam.', en: "I don't really agree.", alt: ["I don't completely agree.", "I don't fully agree.", "I'm not sure I agree."], hint: "I don't really…", tip: 'Really łagodzi zdanie i brzmi grzecznie.' },
  { topic: 'Rozmowa i opinie', pl: 'To zależy od sytuacji.', en: 'It depends on the situation.', hint: 'It depends…', tip: 'Zawsze „depends on”, nigdy „depends of”.' },
  { topic: 'Rozmowa i opinie', pl: 'O co ci chodzi?', en: 'What do you mean?', hint: 'What do you…?', tip: 'Mean to „mieć na myśli”.' },
  { topic: 'Rozmowa i opinie', pl: 'Masz rację.', en: "You're right.", alt: ['You are right.'], hint: 'Po angielsku mówimy „jesteś racja”: You are…', tip: 'Right to też „prawo” (strona), czyli to, co właściwe.' },
  { topic: 'Small talk', pl: 'Dawno się nie widzieliśmy!', en: 'Long time no see!', alt: ["It's been a long time!", "I haven't seen you for ages!"], hint: 'Long time no…', tip: 'To luźne wyrażenie, celowo bez gramatyki.' },
  { topic: 'Small talk', pl: 'Co porabiasz w weekend?', en: 'What are you up to this weekend?', alt: ['What are you doing this weekend?', 'What are you doing at the weekend?', 'Any plans for the weekend?'], hint: 'What are you up to…?', tip: '„Up to” to luźne „porabiać”.' },
  { topic: 'Small talk', pl: 'Nie mogę się doczekać.', en: "I can't wait.", alt: ["I'm looking forward to it.", 'I cannot wait.'], hint: "I can't…", tip: 'Dosłownie „nie mogę czekać”.' },
  { topic: 'Small talk', pl: 'Brzmi świetnie!', en: 'Sounds great!', alt: ['That sounds great!', 'Sounds good!', 'That sounds good!'], hint: 'Sounds…', tip: 'Sound to dźwięk, czyli „to brzmi”.' },
  { topic: 'Small talk', pl: 'Jak minął ci dzień?', en: 'How was your day?', hint: 'How was…?', tip: 'Was, bo dzień już minął.' },
  { topic: 'Praca', pl: 'Odezwę się do ciebie.', en: "I'll get back to you.", alt: ['I will get back to you.', "I'll get in touch.", "I'll let you know."], hint: "I'll get back…", tip: 'Get back to you, czyli „wrócę do ciebie”.' },
  { topic: 'Praca', pl: 'Czy możemy to przełożyć?', en: 'Can we reschedule?', alt: ['Can we postpone it?', 'Could we reschedule?', 'Can we move it?', 'Could we postpone it?'], hint: 'Can we re…?', tip: 'Re-schedule to „jeszcze raz zaplanować”.' },
  { topic: 'Praca', pl: 'Daj mi znać.', en: 'Let me know.', hint: 'Let me…', tip: 'Dosłownie „pozwól mi wiedzieć”.' },
  { topic: 'Praca', pl: 'Spóźnię się kilka minut.', en: "I'll be a few minutes late.", alt: ['I will be a few minutes late.', "I'm going to be a few minutes late.", "I'm running a few minutes late."], hint: "I'll be a few minutes…", tip: 'Late to „późno”, stoi na samym końcu.' },
  { topic: 'Praca', pl: 'Jaki jest termin?', en: "What's the deadline?", alt: ['What is the deadline?', 'When is the deadline?'], hint: 'Termin to „deadline”.', tip: 'Deadline to dosłownie „martwa linia”, której nie wolno przekroczyć.' },
  { topic: 'Sprawy i problemy', pl: 'Mam problem z rezerwacją.', en: 'I have a problem with my booking.', alt: ["There's a problem with my booking.", 'I have a problem with my reservation.', "There's a problem with my reservation."], hint: 'I have a problem with my…', tip: 'Booking i reservation znaczą to samo.' },
  { topic: 'Sprawy i problemy', pl: 'Czy mógłbyś mi pomóc?', en: 'Could you help me?', alt: ['Could you help me, please?', 'Can you help me?', 'Would you mind helping me?'], hint: 'Could you…?', tip: 'Could brzmi grzeczniej niż can.' },
  { topic: 'Sprawy i problemy', pl: 'To nie działa.', en: "It doesn't work.", alt: ["It's not working.", 'It does not work.', 'It is not working.'], hint: "It doesn't…", tip: 'Work to też „działać”, nie tylko „pracować”.' },
  { topic: 'Sprawy i problemy', pl: 'Chciałbym złożyć reklamację.', en: "I'd like to make a complaint.", alt: ['I would like to make a complaint.', "I'd like to complain."], hint: "I'd like to make a…", tip: 'Complaint to skarga. „Make a complaint” to stałe połączenie.' },
  { topic: 'Sprawy i problemy', pl: 'Nie ma sprawy, zdarza się.', en: 'No worries, it happens.', alt: ["Don't worry, it happens.", 'No problem, it happens.', 'Never mind, it happens.'], hint: 'No worries, it…', tip: 'Happen to „zdarzać się”.' },
];

const B2: Raw[] = [
  { topic: 'Dyskusja', pl: 'Rozumiem twój punkt widzenia, ale…', en: 'I see your point, but…', alt: ['I see what you mean, but…', 'I understand your point, but…'], hint: 'I see your…', tip: 'Point to tu „punkt widzenia”, nie kropka.' },
  { topic: 'Dyskusja', pl: 'Z jednej strony to tańsze, z drugiej wolniejsze.', en: "On the one hand it's cheaper, on the other hand it's slower.", alt: ['On the one hand it is cheaper, on the other hand it is slower.'], hint: 'On the one hand…, on the other hand…', tip: 'Dosłownie „z jednej ręki, z drugiej ręki”.' },
  { topic: 'Dyskusja', pl: 'Nie o to mi chodziło.', en: "That's not what I meant.", alt: ['That is not what I meant.', "I didn't mean that."], hint: "That's not what I…", tip: 'Meant to przeszła forma „mean”.' },
  { topic: 'Praca', pl: 'Czy moglibyśmy przejść do konkretów?', en: 'Could we get down to business?', alt: ['Can we get down to business?', 'Shall we get down to business?'], hint: 'Could we get down to…?', tip: '„Get down to business” to zabrać się do rzeczy.' },
  { topic: 'Praca', pl: 'Mam dużo na głowie.', en: 'I have a lot on my plate.', alt: ["I've got a lot on my plate.", 'I have a lot on my mind.'], hint: 'I have a lot on my…', tip: 'Po angielsku sprawy leżą „na talerzu” (plate).' },
  { topic: 'Praca', pl: 'Bądźmy w kontakcie.', en: "Let's keep in touch.", alt: ["Let's stay in touch.", 'Keep in touch.'], hint: "Let's keep in…", tip: 'Touch to dotyk, czyli „bądźmy w dotyku”.' },
  { topic: 'Problemy', pl: 'Obawiam się, że zaszło nieporozumienie.', en: "I'm afraid there's been a misunderstanding.", alt: ['I am afraid there has been a misunderstanding.', "I think there's been a misunderstanding."], hint: "I'm afraid there's been a…", tip: '„I’m afraid” to grzeczne „niestety”, nie „boję się”.' },
  { topic: 'Problemy', pl: 'To nie wchodzi w grę.', en: "That's out of the question.", alt: ['That is out of the question.', "It's out of the question."], hint: "That's out of the…", tip: 'Dosłownie „poza pytaniem”, czyli nawet nie ma o czym mówić.' },
];

const C1: Raw[] = [
  { topic: 'Niuanse', pl: 'Szczerze mówiąc, mam mieszane uczucia.', en: 'To be honest, I have mixed feelings.', alt: ["To be honest, I've got mixed feelings.", 'Honestly, I have mixed feelings.'], hint: 'To be honest, I have mixed…', tip: 'Mixed feelings to dosłownie „wymieszane uczucia”.' },
  { topic: 'Niuanse', pl: 'Nie owijajmy w bawełnę.', en: "Let's not beat around the bush.", alt: ["Let's not beat about the bush.", "Don't beat around the bush."], hint: "Let's not beat around the…", tip: 'Po angielsku „bije się wokół krzaka”.' },
  { topic: 'Niuanse', pl: 'To nie moja bajka.', en: "It's not my cup of tea.", alt: ["It isn't my cup of tea.", "That's not my cup of tea."], hint: "It's not my cup of…", tip: 'Brytyjczycy mówią o filiżance herbaty.' },
  { topic: 'Niuanse', pl: 'Lepiej dmuchać na zimne.', en: 'Better safe than sorry.', hint: 'Better safe than…', tip: 'Lepiej być bezpiecznym, niż potem żałować.' },
  { topic: 'Praca', pl: 'Pomyślmy o tym nieszablonowo.', en: "Let's think outside the box.", alt: ['We need to think outside the box.'], hint: "Let's think outside the…", tip: 'Myśleć „poza pudełkiem”, czyli poza schematem.' },
  { topic: 'Praca', pl: 'Wrócę do ciebie z odpowiedzią do piątku.', en: "I'll get back to you by Friday.", alt: ['I will get back to you by Friday.', "I'll let you know by Friday."], hint: "I'll get back to you by…", tip: 'By Friday to „najpóźniej do piątku”.' },
  { topic: 'Praca', pl: 'Jesteśmy w tej samej sytuacji.', en: "We're in the same boat.", alt: ['We are in the same boat.'], hint: "We're in the same…", tip: 'Wszyscy siedzimy „w jednej łodzi”, jak po polsku.' },
  { topic: 'Rozmowa', pl: 'Skoro już o tym mowa…', en: 'Speaking of which…', alt: ['Now that you mention it…', 'While we are on the subject…'], hint: 'Speaking of…', tip: 'Świetne do zmiany tematu w rozmowie.' },
];

const C2: Raw[] = [
  { topic: 'Idiomy', pl: 'Trafiłeś w sedno.', en: 'You hit the nail on the head.', alt: ["You've hit the nail on the head."], hint: 'You hit the nail on the…', tip: 'Uderzyć gwóźdź prosto w główkę.' },
  { topic: 'Idiomy', pl: 'Nie ma co płakać nad rozlanym mlekiem.', en: "There's no use crying over spilt milk.", alt: ["It's no use crying over spilt milk.", 'No use crying over spilt milk.'], hint: "There's no use crying over…", tip: 'Prawie jak po polsku, tylko mleko jest „spilt”.' },
  { topic: 'Idiomy', pl: 'Wyszło szydło z worka.', en: 'The cat is out of the bag.', alt: ["The cat's out of the bag."], hint: 'The cat is out of the…', tip: 'U nich z worka wychodzi kot, nie szydło.' },
  { topic: 'Idiomy', pl: 'To było o włos.', en: 'That was a close call.', alt: ['That was close.', 'That was a near miss.'], hint: 'That was a close…', tip: 'Close call to „bliskie wezwanie”, czyli prawie się nie udało.' },
  { topic: 'Styl', pl: 'Biorąc wszystko pod uwagę, to był dobry rok.', en: 'All things considered, it was a good year.', alt: ['All in all, it was a good year.', 'On the whole, it was a good year.'], hint: 'All things considered…', tip: 'Elegancki początek podsumowania.' },
  { topic: 'Styl', pl: 'Nie chcę się narzucać, ale…', en: "I don't mean to impose, but…", alt: ["I don't want to impose, but…", "I don't mean to intrude, but…"], hint: "I don't mean to…", tip: 'Impose to „narzucać się”.' },
  { topic: 'Styl', pl: 'Śmiem twierdzić, że się mylisz.', en: "I'd venture to say you're mistaken.", alt: ["I would venture to say you are mistaken.", "I'd go so far as to say you're wrong."], hint: "I'd venture to say…", tip: 'Venture to „odważyć się”, jak w słowie „przygoda” (adventure).' },
  { topic: 'Styl', pl: 'Co się odwlecze, to nie uciecze.', en: 'Good things come to those who wait.', alt: ['All good things come to those who wait.'], hint: 'Good things come to those who…', tip: 'Dobre rzeczy przychodzą do tych, którzy czekają.' },
];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
const tag = (lvl: Level, list: Raw[]): Phrase[] => list.map(p => ({ ...p, lvl, id: 'z:' + lvl + ':' + slug(p.en) }));

export const PHRASES: Phrase[] = [...tag('kids', KIDS), ...tag('start', START), ...tag('mid', MID), ...tag('b2', B2), ...tag('c1', C1), ...tag('c2', C2)];
export const PBY: Record<string, Phrase> = Object.fromEntries(PHRASES.map(p => [p.id, p]));
