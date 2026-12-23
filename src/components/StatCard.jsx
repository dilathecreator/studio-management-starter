export default function StatCard({ label, value }) {
  return (
    <article>
      <strong>{value}</strong>
      <p>{label}</p>
    </article>
  );
}