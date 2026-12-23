export default function ScheduleTable({ sessions }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Saat</th>
          <th>Ders</th>
          <th>Salon</th>
          <th>Eğitmen</th>
        </tr>
      </thead>
      <tbody>
        {sessions.map((session) => (
          <tr key={session.id}>
            <td><span className="schedule-time">{session.time}</span></td>
            <td>{session.lesson}</td>
            <td>{session.room}</td>
            <td>{session.trainer}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}