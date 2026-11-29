import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:3000/api/v1/roles'; 

export default function RolesPage() {
    const [roles, setRoles] = useState([]);
    const [reporte, setReporte] = useState(null);

    useEffect(() => {
        axios.get(API_URL).then(res => setRoles(res.data.data));
    }, []);

    const generarReporte = async () => {
        const res = await axios.get(`${API_URL}/reportes/general`);
        setReporte(res.data.data);
    };

    return (
        <div style={{ padding: '20px' }}>
            <h1>Roles</h1>
            <button onClick={generarReporte}>Ver Reporte</button>
            
            <table border="1" style={{ marginTop: '20px', width: '100%' }}>
                <thead>
                    <tr><th>ID</th><th>Nombre</th><th>Descripción</th></tr>
                </thead>
                <tbody>
                    {roles.map(r => (
                        <tr key={r.id}><td>{r.id}</td><td>{r.nombre}</td><td>{r.descripcion}</td></tr>
                    ))}
                </tbody>
            </table>

            {reporte && (
                <div style={{ marginTop: '20px', border: '2px solid green', padding: '10px' }}>
                    <h3>Reporte Generado</h3>
                    <ul>{reporte.map(rep => <li key={rep.id_reporte}>{rep.tipo}: {rep.detalle}</li>)}</ul>
                </div>
            )}
        </div>
    );
};