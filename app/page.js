import { submitRequest } from '../lib/actions';
export default function Home() {
  return (
    <>
      <h1>Ask for an estimate</h1>
      <p className="muted">Tell us about the job. You get a private link to follow it.</p>
      <form action={submitRequest} className="card">
        <label htmlFor="name">Your name</label><input id="name" name="name" required />
        <label htmlFor="email">Email</label><input id="email" name="email" type="email" required />
        <label htmlFor="details">What do you need?</label><textarea id="details" name="details" rows="4" required />
        <button>Send request</button>
      </form>
    </>
  );
}
