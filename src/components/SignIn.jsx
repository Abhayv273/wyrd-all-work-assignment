// Demo sign-in: choose who you are. (No password, this is only a demo.)
export default function SignIn({ people, onPick }) {
  return (
    <div className="signed-out">
      <div className="panel signin-card">
        <h2>Who is using the tracker?</h2>
        <p className="signin-note">
          Pick your name. You can mark jobs Done or Reject only on jobs assigned to you.
          The account manager can decide on any job.
        </p>

        <div className="people-grid">
          {people.map((p) => (
            <button key={p.initials} className="person-btn" onClick={() => onPick(p.initials)}>
              <span className="avatar">{p.initials}</span>
              <span className="person-text">
                <strong>{p.name}</strong>
                <small>{p.role}</small>
              </span>
            </button>
          ))}
        </div>

        <p className="signin-note">Demo only: there is no password.</p>
      </div>
    </div>
  );
}
