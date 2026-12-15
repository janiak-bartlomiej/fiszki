import { addCard, addDeck } from './database';

// [angielski, polski, przykład]
const CARDS: [string, string, string][] = [
  ['boarding pass', 'karta pokładowa', 'Please have your boarding pass ready.'],
  ['luggage', 'bagaż', 'Our luggage arrived an hour late.'],
  ['delay', 'opóźnienie', 'There is a two-hour delay because of the fog.'],
  ['customs', 'odprawa celna', 'It took us ages to go through customs.'],
  ['round trip', 'podróż w obie strony', 'How much is a round trip to London?'],
  ['aisle seat', 'miejsce przy przejściu', 'I would prefer an aisle seat.'],
  ['to check in', 'zameldować się, odprawić się', 'We can check in online the day before.'],
  ['layover', 'przesiadka, postój', 'We had a short layover in Frankfurt.'],
  ['to book', 'zarezerwować', 'I need to book a room for two nights.'],
  ['platform', 'peron', 'The train leaves from platform four.'],
];

/** Przykładowa talia, żeby aplikację dało się wypróbować od razu po instalacji. */
export async function addSampleDeck(): Promise<void> {
  const deck = await addDeck('Podróże', 'Lotnisko, pociąg, hotel');
  for (const [front, back, example] of CARDS) {
    await addCard({ deckId: deck.id, front, back, example, phonetic: '' });
  }
}
