import { useMemo } from 'react';
import { NavLink, Outlet } from 'react-router';
import { dossiers } from './dossiers.js';
import { computeMatrix } from './matrix.js';
import { navLinkClass } from '../navLinkClass.js';

// Tuyển thủ đang xem nằm trên URL (:playerID) — layout không giữ state chọn.
export default function DossierLayout() {
  // Derived: dossiers là hằng số module nên chỉ tính 1 lần.
  const matrix = useMemo(() => computeMatrix(dossiers), []);
  const nameOf = (id) => dossiers.find((d) => d.playerID === id).name;

  return (
    <div className="people-layout">
      <nav aria-label="Tuyển thủ" className="people-sidebar">
        <ul>
          {dossiers.map((d) => (
            <li key={d.playerID}>
              <NavLink to={d.playerID} className={navLinkClass}>
                {d.name}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <main className="people-main">
        <table className="matrix">
          <caption>Ma trận tương xứng hình phạt</caption>
          <thead>
            <tr>
              <th scope="col">Tuyển thủ</th>
              <th scope="col">Mức vi phạm</th>
              <th scope="col">Mức phạt</th>
              <th scope="col">Tỉ lệ</th>
              <th scope="col">Kết luận</th>
            </tr>
          </thead>
          <tbody>
            {matrix.map((row) => (
              <tr key={row.playerID}>
                <th scope="row">{nameOf(row.playerID)}</th>
                <td>{row.violationSeverity}</td>
                <td>{row.penaltySeverity}</td>
                <td>{row.ratio.toFixed(2)}</td>
                <td>{row.verdict}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <Outlet />
      </main>
    </div>
  );
}
