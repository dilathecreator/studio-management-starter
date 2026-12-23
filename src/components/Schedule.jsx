import { rooms, trainers } from "../data/studioData.js";

const lessons = [
  { time: "17:00", name: "Güç Yogası", room: rooms[0], trainer: trainers[1] },
  { time: "18:00", name: "Hamak Yogası", room: rooms[1], trainer: trainers[2] },
  { time: "19:00", name: "Mat Yogası", room: rooms[2], trainer: trainers[3] },
];

export default function Schedule() {
  return (
    <section className="schedule" aria-label="Bugünün ders programı">
      <h2>Bugünün Ders Programı</h2>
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
          {lessons.map((lesson) => (
            <tr key={lesson.time}>
              <td><span className="schedule-time">{lesson.time}</span></td>
              <td>{lesson.name}</td>
              <td>{lesson.room}</td>
              <td>{lesson.trainer}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}