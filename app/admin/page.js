import { price } from '../../lib/actions';
import store from '../../lib/store';
export const dynamic = 'force-dynamic';

export default async function Admin() {
  const rows = (await store.all()).reverse();
  return (
    <>
      <h1>Requests</h1>
      {!rows.length && <p className="muted">No requests yet.</p>}
      {rows.map(r => (
        <div key={r.id} className="card">
          <strong>{r.name}</strong> <span className="muted">{r.status}</span>
          <p>{r.details}</p>
          <a href={`/r/${r.id}`}>Client view</a>
          {r.status === 'requested' ? (
            <form action={price.bind(null, r.id)}>
              <label htmlFor={r.id}>Price in USD</label>
              <input id={r.id} name="amount" type="number" min="1" step="0.01" required />
              <button>Send estimate</button>
            </form>
          ) : <p>${r.amount.toFixed(2)}</p>}
        </div>
      ))}
    </>
  );
}
