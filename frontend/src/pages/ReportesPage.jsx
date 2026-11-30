import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Message from '../components/Message.jsx';
import { clasesService } from '../services/clasesService.js';
import { membresiasService } from '../services/membresiasService.js';
import { reservasService } from '../services/reservasService.js';
import { isAdmin } from '../services/session.js';

const pct = (num, den) => (den ? `${((num / den) * 100).toFixed(1)}%` : '0%');

function mesesRacha(membresiasUsuario) {
  // Cuenta meses consecutivos hacia atrás desde el mes actual con alguna membresía activa/vigente.
  const meses = new Set(
    membresiasUsuario
      .filter((m) => m.estado === 'activa' || m.estado === 'vencida')
      .flatMap((m) => {
        const [ai, mi] = String(m.fecha_inicio).split('-').map(Number);
        const [af, mf] = String(m.fecha_fin).split('-').map(Number);
        const out = [];
        let y = ai;
        let mm = mi;
        while (y < af || (y === af && mm <= mf)) {
          out.push(`${y}-${String(mm).padStart(2, '0')}`);
          mm += 1;
          if (mm > 12) {
            mm = 1;
            y += 1;
          }
          if (out.length > 60) break;
        }
        return out;
      }),
  );
  const now = new Date();
  let y = now.getFullYear();
  let m = now.getMonth() + 1;
  let racha = 0;
  for (let i = 0; i < 60; i += 1) {
    const key = `${y}-${String(m).padStart(2, '0')}`;
    if (!meses.has(key)) break;
    racha += 1;
    m -= 1;
    if (m < 1) {
      m = 12;
      y -= 1;
    }
  }
  return racha;
}

function descargarExcel(nombre, hojas) {
  const htmlHojas = hojas
    .map(({ titulo, columnas, filas }) => {
      const th = columnas.map((c) => `<th style="background:#eee;border:1px solid #999">${c}</th>`).join('');
      const trs = filas
        .map(
          (f) =>
            `<tr>${f
              .map((v) => `<td style="border:1px solid #999">${String(v ?? '')}</td>`)
              .join('')}</tr>`,
        )
        .join('');
      return `<h3>${titulo}</h3><table><thead><tr>${th}</tr></thead><tbody>${trs}</tbody></table>`;
    })
    .join('<br/>');
  const html = `\ufeff<html><head><meta charset="UTF-8"></head><body>${htmlHojas}</body></html>`;
  const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function ReportesPage() {
  const admin = isAdmin();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState({ membresias: [], reservas: [], clases: [] });

  useEffect(() => {
    if (!admin) return;
    let activo = true;
    Promise.resolve()
      .then(() => setLoading(true))
      .then(() =>
        Promise.all([
          membresiasService.list({ page: 1, limit: 200 }),
          reservasService.list({ page: 1, limit: 200 }),
          clasesService.list({ page: 1, limit: 200 }),
        ]),
      )
      .then(([mRes, rRes, cRes]) => {
        if (!activo) return;
        setData({
          membresias: mRes.ok ? mRes.body.data.items || [] : [],
          reservas: rRes.ok ? rRes.body.data.items || [] : [],
          clases: cRes.ok ? cRes.body.data.items || [] : [],
        });
      })
      .catch(() => {
        if (activo) setError({ message: 'No se pudieron cargar los reportes.' });
      })
      .finally(() => {
        if (activo) setLoading(false);
      });
    return () => {
      activo = false;
    };
  }, [admin]);

  const reportes = useMemo(() => {
    const { membresias, reservas, clases } = data;
    const totalReservas = reservas.length;
    const canceladas = reservas.filter((r) => r.estado === 'cancelada').length;

    const estadoMembresia = ['activa', 'vencida', 'pendiente'].map((estado) => {
      const cantidad = membresias.filter((m) => m.estado === estado).length;
      return { estado, cantidad, porcentaje: pct(cantidad, membresias.length) };
    });

    const mesActual = new Date().toISOString().slice(0, 7); // YYYY-MM
    const clasesMes = clases.filter((c) => c.active).length; // mock: clases activas del calendario semanal
    const reservasMes = reservas.filter((r) => String(r.fecha_reserva).startsWith(mesActual)).length;

    const porUsuario = new Map();
    membresias.forEach((m) => {
      const arr = porUsuario.get(m.usuario_id) || [];
      arr.push(m);
      porUsuario.set(m.usuario_id, arr);
    });
    const rachas = Array.from(porUsuario.entries()).map(([usuarioId, ms]) => {
      const nombre =
        ms[0]?.usuario?.nombre ? `${ms[0].usuario.nombre} ${ms[0].usuario.apellido || ''}`.trim() : `Socio #${usuarioId}`;
      return { usuario: nombre, racha: mesesRacha(ms) };
    }).sort((a, b) => b.racha - a.racha);

    const ocupacion = clases.map((c) => {
      const inscriptos = reservas.filter((r) => Number(r.clase_id) === Number(c.id_clase) && r.estado !== 'cancelada').length;
      return { clase: c.nombre, dia: c.dia || '-', hora: c.hora || '-', inscriptos };
    }).sort((a, b) => b.inscriptos - a.inscriptos);

    return {
      cancelacion: { total: totalReservas, canceladas, porcentaje: pct(canceladas, totalReservas) },
      estadoMembresia,
      clasesMes: { activas: clasesMes, reservasMes },
      rachas,
      ocupacion,
    };
  }, [data]);

  const exportar = () => {
    const fecha = new Date().toISOString().slice(0, 10);
    descargarExcel(`reportes-bahia-gym-${fecha}.xls`, [
      {
        titulo: 'Cancelación de reservas',
        columnas: ['Métrica', 'Valor'],
        filas: [
          ['Total reservas', reportes.cancelacion.total],
          ['Canceladas', reportes.cancelacion.canceladas],
          ['% cancelación', reportes.cancelacion.porcentaje],
        ],
      },
      {
        titulo: 'Estado de membresías',
        columnas: ['Estado', 'Cantidad', 'Porcentaje'],
        filas: reportes.estadoMembresia.map((r) => [r.estado, r.cantidad, r.porcentaje]),
      },
      {
        titulo: 'Clases y actividad del mes',
        columnas: ['Métrica', 'Valor'],
        filas: [
          ['Clases activas en calendario', reportes.clasesMes.activas],
          ['Reservas registradas en el mes actual', reportes.clasesMes.reservasMes],
        ],
      },
      {
        titulo: 'Racha de meses de membresía por socio',
        columnas: ['Socio', 'Meses consecutivos'],
        filas: reportes.rachas.map((r) => [r.usuario, r.racha]),
      },
      {
        titulo: 'Ocupación por clase',
        columnas: ['Clase', 'Día', 'Hora', 'Inscriptos'],
        filas: reportes.ocupacion.map((r) => [r.clase, r.dia, r.hora, r.inscriptos]),
      },
    ]);
  };

  if (!admin) return <Navigate to="/menu" replace />;

  return (
    <section className="list-page">
      <header className="list-header">
        <div>
          <h2 className="form-title">Reportes</h2>
          <p className="form-subtitle">Indicadores clave del gimnasio. Exportables a Excel.</p>
        </div>
        <div className="header-actions">
          <Link className="button button--small button--outline" to="/menu">
            Volver al menú
          </Link>
          <button className="button button--small" type="button" onClick={exportar} disabled={loading}>
            Exportar Excel
          </button>
        </div>
      </header>

      <Message type="error" payload={error} />

      {loading ? (
        <p className="loading">Cargando reportes…</p>
      ) : (
        <>
          <div className="report-grid">
            <article className="report-card">
              <span className="report-card__label">% Cancelación</span>
              <strong className="report-card__value">{reportes.cancelacion.porcentaje}</strong>
              <span className="field-hint">{reportes.cancelacion.canceladas} de {reportes.cancelacion.total} reservas</span>
            </article>
            <article className="report-card report-card--success">
              <span className="report-card__label">Membresías activas</span>
              <strong className="report-card__value">{reportes.estadoMembresia.find((e) => e.estado === 'activa')?.cantidad ?? 0}</strong>
            </article>
            <article className="report-card report-card--warning">
              <span className="report-card__label">Clases activas</span>
              <strong className="report-card__value">{reportes.clasesMes.activas}</strong>
              <span className="field-hint">en calendario semanal</span>
            </article>
            <article className="report-card">
              <span className="report-card__label">Reservas del mes</span>
              <strong className="report-card__value">{reportes.clasesMes.reservasMes}</strong>
            </article>
          </div>

          <div className="profile-main">
            <section className="profile-section">
              <h3 className="profile-section__title">Estado de membresías</h3>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Estado</th><th>Cantidad</th><th>Porcentaje</th></tr></thead>
                  <tbody>
                    {reportes.estadoMembresia.map((r) => (
                      <tr key={r.estado}>
                        <td><span className={`badge badge--${r.estado}`}>{r.estado}</span></td>
                        <td>{r.cantidad}</td>
                        <td>{r.porcentaje}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="profile-section">
              <h3 className="profile-section__title">Racha de meses de membresía</h3>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Socio</th><th>Meses consecutivos</th></tr></thead>
                  <tbody>
                    {reportes.rachas.map((r) => (
                      <tr key={r.usuario}><td>{r.usuario}</td><td>{r.racha}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="profile-section">
              <h3 className="profile-section__title">Ocupación por clase</h3>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Clase</th><th>Día</th><th>Hora</th><th>Inscriptos</th></tr></thead>
                  <tbody>
                    {reportes.ocupacion.map((r) => (
                      <tr key={`${r.clase}-${r.dia}-${r.hora}`}><td>{r.clase}</td><td>{r.dia}</td><td>{r.hora}</td><td>{r.inscriptos}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </>
      )}
    </section>
  );
}