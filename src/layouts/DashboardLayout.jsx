import { studio } from '../data/studioData.js';

export default function DashboardLayout({ children }) {
  return (
    <main className="dashboard">
      <header>
        <p>{studio.name}</p>
        <h1>Yönetim Paneli</h1>
      </header>
      {children}
    </main>
  );
}