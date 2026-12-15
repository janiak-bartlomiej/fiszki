import { BoxChart, WeekChart } from '../components/Charts';
import Page from '../components/Page';
import { Empty, LoadError, Loading } from '../components/Status';
import { useLoad } from '../hooks/useLoad';
import { getAllCards, getReviews } from '../services/database';
import { today } from '../services/dates';
import { accuracy, cardsPerBox, reviewsPerDay, streak } from '../services/stats';

export default function StatsPage() {
  const { data, failed, loading, reload } = useLoad(async () => {
    const [cards, reviews] = await Promise.all([getAllCards(), getReviews()]);
    return { cards, reviews };
  });

  return (
    <Page title="Postępy">
      {loading && <Loading />}
      {failed && <LoadError onRetry={reload} />}
      {data && data.reviews.length === 0 && (
        <Empty title="Tu pojawią się Twoje postępy" text="Przejdź pierwszą naukę w dowolnej talii." />
      )}
      {data && data.reviews.length > 0 && (
        <>
          <dl className="figures">
            <div>
              <dt>Dni z rzędu</dt>
              <dd>{streak(data.reviews, today())}</dd>
            </div>
            <div>
              <dt>Odpowiedzi</dt>
              <dd>{data.reviews.length}</dd>
            </div>
            <div>
              <dt>Skuteczność</dt>
              <dd>{accuracy(data.reviews)}%</dd>
            </div>
          </dl>
          <section className="panel">
            <h2>Ostatnie 7 dni</h2>
            <WeekChart days={reviewsPerDay(data.reviews, today())} />
          </section>
          <section className="panel">
            <h2>Fiszki w pudełkach</h2>
            <p className="muted">Im dalsze pudełko, tym lepiej znasz słowo i tym rzadziej wraca.</p>
            <BoxChart counts={cardsPerBox(data.cards)} />
          </section>
        </>
      )}
    </Page>
  );
}
