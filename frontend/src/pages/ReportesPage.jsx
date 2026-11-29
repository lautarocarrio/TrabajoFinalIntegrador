import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:3000/api/v1/roles/reportes/general'; 

export default function ReportesPage() {
    const [reporte, setReporte] = useState([]);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        axios.get(API_URL)
            .then(res => {
                setReporte(res.data.data);
                setCargando(false);
            })
            .catch(err => {
                console.error("Error al cargar reporte", err);
                setCargando(false);
            });
    }, []);

    const exportarReporte = () => {
        const cabecera = "Tipo de Reporte,Detalle\n";
        const filas = reporte.map(item => `"${item.tipo}","${item.detalle}"`).join("\n");
        const contenidoCSV = cabecera + filas;

        const fecha = new Date().toLocaleDateString('es-AR').replace(/\//g, '-');
        const hora = new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }).replace(':', '-');
        
        const blob = new Blob([contenidoCSV], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `reporte_${fecha}_${hora}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (cargando) return <p style={{ padding: '20px' }}>Cargando reportes...</p>;

    return (
        <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
            <h1>Reportes del Sistema (Admin)</h1>
            <p>Resumen general de la actividad del gimnasio.</p>

            <button 
                onClick={exportarReporte}
                style={{ marginTop: '20px', padding: '10px 20px', backgroundColor: '#059669', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginBottom: '20px' }}
            >
                Exportar Reporte a PDF/Excel
            </button>

            <table border="1" style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                <thead>
                    <tr style={{ backgroundColor: '#f3f4f6' }}>
                        <th style={{ padding: '10px' }}>Tipo de Reporte</th>
                        <th style={{ padding: '10px' }}>Detalle</th>
                    </tr>
                </thead>
                <tbody>
                    {reporte.map((item, index) => (
                        <tr key={index}>
                            <td style={{ padding: '10px', fontWeight: 'bold' }}>{item.tipo}</td>
                            <td style={{ padding: '10px' }}>{item.detalle}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}