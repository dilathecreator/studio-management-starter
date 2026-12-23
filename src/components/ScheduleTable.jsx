// Ders listesi. Satırlar API'den gelen alanları (id, time, lesson, room, trainer) gösterir.
export default function ScheduleTable({ sessions }) {
  return (
    <table className="schedule-table">
      <thead>
        <tr>
          <th scope="col">Saat</th>
          <th scope="col">Ders</th>
          <th scope="col">Salon</th>
          <th scope="col">Eğitmen</th>
        </tr>
      </thead>
      <tbody>
        {sessions.map((session) => (
          <tr key={session.id}>
            <td><span className="time-pill">{session.time}</span></td>
            <td className="lesson">{session.lesson}</td>
            <td>{session.room}</td>
            <td>
              <span className="trainer">
                <span className="initial" aria-hidden="true">{session.trainer.slice(0, 1)}</span>
                {session.trainer}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
