import PushPin from '../ui/PushPin';

export default function Nameplate({ name, role }) {
  return (
    <header className="nameplate">
      <PushPin />
      <h1>{name}</h1>
      {role && <p className="nameplate-subtitle">{role}</p>}
    </header>
  );
}
