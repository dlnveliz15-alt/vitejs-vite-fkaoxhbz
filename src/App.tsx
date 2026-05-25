import { useState, useRef, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { supabase } from './supabase';

const ESTADOS = [
  { id: 'despachado', label: 'Despachado', color: '#4A90D9', icon: '🚚' },
  { id: 'recepcionado', label: 'Recepcionado', color: '#27AE60', icon: '📦' },
  { id: 'showroom', label: 'Showroom', color: '#F39C12', icon: '🏷️' },
  { id: 'vencido', label: 'Vencido Showroom', color: '#E74C3C', icon: '⏰' },
  { id: 'pesaje', label: 'Pesaje Chatarra', color: '#8E44AD', icon: '⚖️' },
  { id: 'guia', label: 'Guía Valorizada', color: '#16A085', icon: '📋' },
  { id: 'mov551', label: 'MOV 551', color: '#2C3E50', icon: '✅' },
];

const MATERIALES_INICIALES = [
  {
    id: 'MAT-001',
    descripcion: 'Motor eléctrico 15HP',
    faena: 'Faena Norte',
    fecha_despacho: '2026-04-29',
    estado: 'mov551',
    peso_kg: 85,
    valor_usd: 120,
    dias_showroom: 15,
    historial: [
      { estado: 'despachado', fecha: '2026-04-29', usuario: 'J. Ramírez' },
      { estado: 'recepcionado', fecha: '2026-04-30', usuario: 'L. Soto' },
      { estado: 'showroom', fecha: '2026-05-01', usuario: 'L. Soto' },
      { estado: 'vencido', fecha: '2026-05-16', usuario: 'Sistema' },
      { estado: 'pesaje', fecha: '2026-05-17', usuario: 'M. Torres' },
      { estado: 'guia', fecha: '2026-05-18', usuario: 'M. Torres' },
      { estado: 'mov551', fecha: '2026-05-19', usuario: 'A. González' },
    ],
  },
  {
    id: 'MAT-002',
    descripcion: 'Bomba centrífuga 3"',
    faena: 'Faena Sur',
    fecha_despacho: '2026-05-05',
    estado: 'showroom',
    peso_kg: 42,
    valor_usd: 0,
    dias_showroom: 9,
    historial: [
      { estado: 'despachado', fecha: '2026-05-05', usuario: 'P. Díaz' },
      { estado: 'recepcionado', fecha: '2026-05-06', usuario: 'L. Soto' },
      { estado: 'showroom', fecha: '2026-05-07', usuario: 'L. Soto' },
    ],
  },
  {
    id: 'MAT-003',
    descripcion: 'Tablero eléctrico 220V',
    faena: 'Faena Norte',
    fecha_despacho: '2026-05-01',
    estado: 'pesaje',
    peso_kg: 33,
    valor_usd: 0,
    dias_showroom: 15,
    historial: [
      { estado: 'despachado', fecha: '2026-05-01', usuario: 'J. Ramírez' },
      { estado: 'recepcionado', fecha: '2026-05-02', usuario: 'L. Soto' },
      { estado: 'showroom', fecha: '2026-05-03', usuario: 'L. Soto' },
      { estado: 'vencido', fecha: '2026-05-18', usuario: 'Sistema' },
      { estado: 'pesaje', fecha: '2026-05-19', usuario: 'M. Torres' },
    ],
  },
  {
    id: 'MAT-004',
    descripcion: 'Reductor de velocidad',
    faena: 'Faena Centro',
    fecha_despacho: '2026-05-10',
    estado: 'recepcionado',
    peso_kg: 67,
    valor_usd: 0,
    dias_showroom: 0,
    historial: [
      { estado: 'despachado', fecha: '2026-05-10', usuario: 'C. Vera' },
      { estado: 'recepcionado', fecha: '2026-05-11', usuario: 'L. Soto' },
    ],
  },
];

function EstadoBadge({ estadoId, size = 'sm' }) {
  const e = ESTADOS.find((s) => s.id === estadoId);
  if (!e) return null;
  const pad = size === 'sm' ? '2px 10px' : '5px 14px';
  const fs = size === 'sm' ? '11px' : '13px';
  return (
    <span
      style={{
        background: e.color + '22',
        color: e.color,
        border: `1px solid ${e.color}55`,
        borderRadius: 20,
        padding: pad,
        fontSize: fs,
        fontWeight: 700,
        letterSpacing: 0.3,
        fontFamily: "'DM Mono', monospace",
        whiteSpace: 'nowrap',
      }}
    >
      {e.icon} {e.label}
    </span>
  );
}

function Timeline({ historial }) {
  return (
    <div style={{ padding: '8px 0' }}>
      {historial.map((h, i) => {
        const e = ESTADOS.find((s) => s.id === h.estado);
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              gap: 12,
              marginBottom: 10,
              alignItems: 'flex-start',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: e?.color + '22',
                  border: `2px solid ${e?.color}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 13,
                }}
              >
                {e?.icon}
              </div>
              {i < historial.length - 1 && (
                <div
                  style={{
                    width: 2,
                    height: 18,
                    background: '#E2E8F0',
                    marginTop: 3,
                  }}
                />
              )}
            </div>
            <div style={{ paddingTop: 4 }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: e?.color,
                  fontFamily: "'DM Mono', monospace",
                }}
              >
                {e?.label}
              </div>
              <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 1 }}>
                {h.fecha} · {h.usuario}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function AvanzarEstadoModal({ material, onClose, onAvanzar }) {
  const idx = ESTADOS.findIndex((e) => e.id === material.estado);
  const siguiente = ESTADOS[idx + 1];
  const [peso, setPeso] = useState(material.peso_kg || '');
  const [valor, setValor] = useState(material.valor_usd || '');
  const [guia, setGuia] = useState('');

  if (!siguiente) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#00000066',
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: 16,
          padding: 32,
          width: 400,
          boxShadow: '0 20px 60px #0002',
          fontFamily: "'DM Sans', sans-serif",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            fontSize: 18,
            fontWeight: 800,
            color: '#1E293B',
            marginBottom: 4,
          }}
        >
          Avanzar proceso
        </div>
        <div style={{ fontSize: 13, color: '#94A3B8', marginBottom: 20 }}>
          {material.id} · {material.descripcion}
        </div>
        <div
          style={{
            background: siguiente.color + '11',
            border: `1px solid ${siguiente.color}44`,
            borderRadius: 10,
            padding: '12px 16px',
            marginBottom: 20,
            fontSize: 13,
            color: siguiente.color,
            fontWeight: 700,
          }}
        >
          {siguiente.icon} Siguiente estado: {siguiente.label}
        </div>

        {siguiente.id === 'pesaje' && (
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>
              Peso (kg)
            </label>
            <input
              type="number"
              value={peso}
              onChange={(e) => setPeso(e.target.value)}
              style={{
                display: 'block',
                width: '100%',
                marginTop: 4,
                padding: '8px 12px',
                border: '1px solid #E2E8F0',
                borderRadius: 8,
                fontSize: 14,
                outline: 'none',
                boxSizing: 'border-box',
              }}
              placeholder="Ej: 85"
            />
          </div>
        )}

        {siguiente.id === 'guia' && (
          <>
            <div style={{ marginBottom: 16 }}>
              <label
                style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}
              >
                N° Guía
              </label>
              <input
                type="text"
                value={guia}
                onChange={(e) => setGuia(e.target.value)}
                style={{
                  display: 'block',
                  width: '100%',
                  marginTop: 4,
                  padding: '8px 12px',
                  border: '1px solid #E2E8F0',
                  borderRadius: 8,
                  fontSize: 14,
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
                placeholder="Ej: GV-2026-001"
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label
                style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}
              >
                Valor USD
              </label>
              <input
                type="number"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                style={{
                  display: 'block',
                  width: '100%',
                  marginTop: 4,
                  padding: '8px 12px',
                  border: '1px solid #E2E8F0',
                  borderRadius: 8,
                  fontSize: 14,
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
                placeholder="Ej: 120"
              />
            </div>
          </>
        )}

        <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: '10px 0',
              borderRadius: 8,
              border: '1px solid #E2E8F0',
              background: '#F8FAFC',
              color: '#64748B',
              fontWeight: 600,
              cursor: 'pointer',
              fontSize: 14,
            }}
          >
            Cancelar
          </button>
          <button
            onClick={() =>
              onAvanzar(siguiente.id, { peso_kg: peso, valor_usd: valor, guia })
            }
            style={{
              flex: 2,
              padding: '10px 0',
              borderRadius: 8,
              border: 'none',
              background: siguiente.color,
              color: '#fff',
              fontWeight: 700,
              cursor: 'pointer',
              fontSize: 14,
            }}
          >
            Confirmar →
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Columnas esperadas en el Excel ───────────────────────────────────────────
// id | descripcion | faena | fecha_despacho | estado | peso_kg | valor_usd
// El estado debe coincidir con: despachado / recepcionado / showroom /
// vencido / pesaje / guia / mov551

function ModalCargaMasiva({ onClose, onImportar }) {
  const inputRef = useRef();
  const [preview, setPreview] = useState(null); // { filas, errores }
  const [dragging, setDragging] = useState(false);
  const [importado, setImportado] = useState(false);

  const COLS_REQUERIDAS = [
    'id',
    'descripcion',
    'faena',
    'fecha_despacho',
    'estado',
  ];
  const ESTADOS_VALIDOS = [
    'despachado',
    'recepcionado',
    'showroom',
    'vencido',
    'pesaje',
    'guia',
    'mov551',
  ];

  const procesarArchivo = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target.result, { type: 'binary' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const raw = XLSX.utils.sheet_to_json(ws, { defval: '' });

        const errores = [];
        const filas = raw.map((row, i) => {
          const fila = {};
          // normalizar claves a minúsculas sin espacios
          Object.keys(row).forEach((k) => {
            fila[k.toLowerCase().trim().replace(/ /g, '_')] = row[k];
          });

          const err = [];
          COLS_REQUERIDAS.forEach((c) => {
            if (!fila[c] && fila[c] !== 0) err.push(`Falta "${c}"`);
          });
          if (fila.estado && !ESTADOS_VALIDOS.includes(fila.estado)) {
            err.push(`Estado inválido: "${fila.estado}"`);
          }
          if (err.length) errores.push({ fila: i + 2, errores: err });

          return { ...fila, _errores: err };
        });

        setPreview({ filas, errores });
      } catch {
        setPreview({
          filas: [],
          errores: [
            {
              fila: '—',
              errores: ['No se pudo leer el archivo. ¿Es un .xlsx válido?'],
            },
          ],
        });
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) procesarArchivo(file);
  };

  const handleConfirmar = () => {
    if (!preview) return;
    const validas = preview.filas
      .filter((f) => f._errores.length === 0)
      .map((f) => ({
        id: String(f.id),
        descripcion: String(f.descripcion),
        faena: String(f.faena),
        fecha_despacho: String(f.fecha_despacho),
        estado: String(f.estado),
        peso_kg: Number(f.peso_kg) || 0,
        valor_usd: Number(f.valor_usd) || 0,
        dias_showroom: 0,
        historial: [
          {
            estado: String(f.estado),
            fecha: '2026-05-14',
            usuario: 'Carga masiva',
          },
        ],
      }));
    onImportar(validas);
    setImportado(true);
  };

  const descargarPlantilla = () => {
    const datos = [
      {
        id: 'MAT-010',
        descripcion: 'Ejemplo material',
        faena: 'Faena Norte',
        fecha_despacho: '2026-05-14',
        estado: 'despachado',
        peso_kg: '',
        valor_usd: '',
      },
    ];
    const ws = XLSX.utils.json_to_sheet(datos);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Materiales');
    XLSX.writeFile(wb, 'plantilla_carga_lampa.xlsx');
  };

  const filasOk = preview
    ? preview.filas.filter((f) => f._errores.length === 0).length
    : 0;
  const filasErr = preview
    ? preview.filas.filter((f) => f._errores.length > 0).length
    : 0;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#00000077',
        zIndex: 200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: 20,
          padding: 32,
          width: 580,
          maxHeight: '85vh',
          overflow: 'auto',
          boxShadow: '0 24px 80px #0004',
          fontFamily: "'DM Sans', sans-serif",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 20,
          }}
        >
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#1E293B' }}>
              Carga masiva Excel
            </div>
            <div style={{ fontSize: 13, color: '#94A3B8', marginTop: 2 }}>
              Importa múltiples materiales desde un archivo .xlsx
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: 20,
              color: '#94A3B8',
            }}
          >
            ✕
          </button>
        </div>

        {/* Plantilla */}
        <div
          style={{
            background: '#EFF6FF',
            border: '1px solid #BFDBFE',
            borderRadius: 10,
            padding: '10px 16px',
            marginBottom: 20,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#1D4ED8' }}>
              📄 ¿No tienes el formato?
            </div>
            <div style={{ fontSize: 12, color: '#3B82F6', marginTop: 1 }}>
              Descarga la plantilla con las columnas correctas
            </div>
          </div>
          <button
            onClick={descargarPlantilla}
            style={{
              padding: '7px 14px',
              borderRadius: 8,
              border: '1px solid #BFDBFE',
              background: '#fff',
              color: '#1D4ED8',
              fontWeight: 700,
              cursor: 'pointer',
              fontSize: 12,
            }}
          >
            ⬇ Descargar plantilla
          </button>
        </div>

        {/* Columnas requeridas */}
        <div
          style={{
            background: '#F8FAFC',
            borderRadius: 10,
            padding: '10px 16px',
            marginBottom: 20,
          }}
        >
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: '#94A3B8',
              letterSpacing: 0.8,
              textTransform: 'uppercase',
              marginBottom: 8,
              fontFamily: "'DM Mono', monospace",
            }}
          >
            Columnas requeridas
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[
              'id',
              'descripcion',
              'faena',
              'fecha_despacho',
              'estado',
              'peso_kg*',
              'valor_usd*',
            ].map((c) => (
              <span
                key={c}
                style={{
                  background: '#E2E8F0',
                  borderRadius: 6,
                  padding: '3px 10px',
                  fontSize: 11,
                  fontFamily: "'DM Mono', monospace",
                  color: '#475569',
                  fontWeight: 600,
                }}
              >
                {c}
              </span>
            ))}
          </div>
          <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 8 }}>
            * Opcionales · Estado válido: despachado, recepcionado, showroom,
            vencido, pesaje, guia, mov551
          </div>
        </div>

        {/* Drop zone */}
        {!importado && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            style={{
              border: `2px dashed ${dragging ? '#3B82F6' : '#CBD5E1'}`,
              borderRadius: 14,
              padding: '32px 24px',
              textAlign: 'center',
              cursor: 'pointer',
              background: dragging ? '#EFF6FF' : '#FAFAFA',
              transition: 'all 0.15s',
              marginBottom: 20,
            }}
          >
            <div style={{ fontSize: 36, marginBottom: 8 }}>📊</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#475569' }}>
              Arrastra tu archivo Excel aquí
            </div>
            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 4 }}>
              o haz clic para seleccionarlo · Solo .xlsx
            </div>
            <input
              ref={inputRef}
              type="file"
              accept=".xlsx"
              style={{ display: 'none' }}
              onChange={(e) => procesarArchivo(e.target.files[0])}
            />
          </div>
        )}

        {/* Preview */}
        {preview && !importado && (
          <>
            {/* Resumen */}
            <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
              <div
                style={{
                  flex: 1,
                  background: '#DCFCE7',
                  borderRadius: 10,
                  padding: '10px 14px',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: '#16A34A',
                    fontFamily: "'DM Mono', monospace",
                  }}
                >
                  {filasOk}
                </div>
                <div
                  style={{ fontSize: 11, color: '#16A34A', fontWeight: 700 }}
                >
                  Filas válidas
                </div>
              </div>
              <div
                style={{
                  flex: 1,
                  background: filasErr > 0 ? '#FEE2E2' : '#F1F5F9',
                  borderRadius: 10,
                  padding: '10px 14px',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: filasErr > 0 ? '#DC2626' : '#94A3B8',
                    fontFamily: "'DM Mono', monospace",
                  }}
                >
                  {filasErr}
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: filasErr > 0 ? '#DC2626' : '#94A3B8',
                    fontWeight: 700,
                  }}
                >
                  Con errores
                </div>
              </div>
              <div
                style={{
                  flex: 1,
                  background: '#F1F5F9',
                  borderRadius: 10,
                  padding: '10px 14px',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: '#475569',
                    fontFamily: "'DM Mono', monospace",
                  }}
                >
                  {preview.filas.length}
                </div>
                <div
                  style={{ fontSize: 11, color: '#94A3B8', fontWeight: 700 }}
                >
                  Total filas
                </div>
              </div>
            </div>

            {/* Tabla preview */}
            <div
              style={{
                border: '1px solid #E2E8F0',
                borderRadius: 10,
                overflow: 'hidden',
                marginBottom: 16,
                maxHeight: 220,
                overflow: 'auto',
              }}
            >
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: 12,
                }}
              >
                <thead>
                  <tr style={{ background: '#F8FAFC' }}>
                    {['Estado', 'ID', 'Descripción', 'Faena', 'Despacho'].map(
                      (h) => (
                        <th
                          key={h}
                          style={{
                            padding: '8px 10px',
                            textAlign: 'left',
                            color: '#94A3B8',
                            fontWeight: 700,
                            fontSize: 10,
                            letterSpacing: 0.5,
                            borderBottom: '1px solid #E2E8F0',
                            fontFamily: "'DM Mono', monospace",
                          }}
                        >
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {preview.filas.map((f, i) => (
                    <tr
                      key={i}
                      style={{
                        borderBottom: '1px solid #F1F5F9',
                        background: f._errores.length > 0 ? '#FFF5F5' : '#fff',
                      }}
                    >
                      <td style={{ padding: '7px 10px' }}>
                        {f._errores.length === 0 ? (
                          <span style={{ color: '#16A34A', fontSize: 14 }}>
                            ✓
                          </span>
                        ) : (
                          <span
                            title={f._errores.join(', ')}
                            style={{
                              color: '#DC2626',
                              fontSize: 14,
                              cursor: 'help',
                            }}
                          >
                            ⚠ {f._errores[0]}
                          </span>
                        )}
                      </td>
                      <td
                        style={{
                          padding: '7px 10px',
                          fontFamily: "'DM Mono', monospace",
                          color: '#3B82F6',
                          fontWeight: 700,
                        }}
                      >
                        {f.id}
                      </td>
                      <td style={{ padding: '7px 10px', color: '#1E293B' }}>
                        {f.descripcion}
                      </td>
                      <td style={{ padding: '7px 10px', color: '#64748B' }}>
                        {f.faena}
                      </td>
                      <td
                        style={{
                          padding: '7px 10px',
                          color: '#94A3B8',
                          fontFamily: "'DM Mono', monospace",
                        }}
                      >
                        {f.fecha_despacho}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Errores detalle */}
            {preview.errores.length > 0 && (
              <div
                style={{
                  background: '#FEF2F2',
                  border: '1px solid #FECACA',
                  borderRadius: 10,
                  padding: '10px 14px',
                  marginBottom: 16,
                }}
              >
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: '#DC2626',
                    marginBottom: 6,
                  }}
                >
                  ⚠ Filas con problemas (no se importarán)
                </div>
                {preview.errores.slice(0, 3).map((e, i) => (
                  <div
                    key={i}
                    style={{ fontSize: 11, color: '#B91C1C', marginBottom: 2 }}
                  >
                    Fila {e.fila}: {e.errores.join(' · ')}
                  </div>
                ))}
                {preview.errores.length > 3 && (
                  <div style={{ fontSize: 11, color: '#94A3B8' }}>
                    ...y {preview.errores.length - 3} más
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => setPreview(null)}
                style={{
                  flex: 1,
                  padding: '10px 0',
                  borderRadius: 8,
                  border: '1px solid #E2E8F0',
                  background: '#F8FAFC',
                  color: '#64748B',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontSize: 13,
                }}
              >
                Cambiar archivo
              </button>
              <button
                onClick={handleConfirmar}
                disabled={filasOk === 0}
                style={{
                  flex: 2,
                  padding: '10px 0',
                  borderRadius: 8,
                  border: 'none',
                  background: filasOk > 0 ? '#1E293B' : '#E2E8F0',
                  color: filasOk > 0 ? '#fff' : '#94A3B8',
                  fontWeight: 700,
                  cursor: filasOk > 0 ? 'pointer' : 'not-allowed',
                  fontSize: 13,
                }}
              >
                Importar {filasOk} material{filasOk !== 1 ? 'es' : ''} →
              </button>
            </div>
          </>
        )}

        {/* Éxito */}
        {importado && (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#16A34A' }}>
              ¡Importación exitosa!
            </div>
            <div style={{ fontSize: 13, color: '#64748B', marginTop: 6 }}>
              {filasOk} materiales agregados al sistema
            </div>
            <button
              onClick={onClose}
              style={{
                marginTop: 20,
                padding: '10px 28px',
                borderRadius: 10,
                border: 'none',
                background: '#1E293B',
                color: '#fff',
                fontWeight: 700,
                cursor: 'pointer',
                fontSize: 14,
              }}
            >
              Cerrar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [materiales, setMateriales] = useState([]); // Empezamos con la lista vacía

  // Traer los materiales desde Supabase al abrir la app
  useEffect(() => {
    fetchMateriales();
  }, []);

  const fetchMateriales = async () => {
    const { data, error } = await supabase.from('materiales').select('*');
    if (error) {
      console.error('Error al cargar materiales:', error);
    } else if (data) {
      setMateriales(data);
    }
  };
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [detalle, setDetalle] = useState(null);
  const [avanzando, setAvanzando] = useState(null);
  const [vista, setVista] = useState('lista');
  const [cargaMasiva, setCargaMasiva] = useState(false);

  const handleImportar = async (nuevos) => {
    // Usamos upsert: si el material (ID) ya existe lo actualiza, si es nuevo lo inserta
    const { error } = await supabase.from('materiales').upsert(nuevos);

    if (error) {
      console.error('Error en la carga masiva:', error);
      alert('Hubo un error al guardar los materiales en la base de datos.');
    } else {
      // Si todo sale bien, volvemos a descargar la lista actualizada
      fetchMateriales();
    }
  };

  const hoy = '2026-05-14';

  const filtrados = materiales.filter((m) => {
    const matchEstado = filtroEstado === 'todos' || m.estado === filtroEstado;
    const matchBusqueda =
      m.id.toLowerCase().includes(busqueda.toLowerCase()) ||
      m.descripcion.toLowerCase().includes(busqueda.toLowerCase()) ||
      m.faena.toLowerCase().includes(busqueda.toLowerCase());
    return matchEstado && matchBusqueda;
  });

  const handleAvanzar = async (mat, nuevoEstado, datos) => {
    const nuevoHistorial = [
      ...mat.historial,
      { estado: nuevoEstado, fecha: hoy, usuario: 'Usuario actual' },
    ];

    // 1. Le decimos a Supabase qué fila actualizar
    const { error } = await supabase
      .from('materiales')
      .update({
        estado: nuevoEstado,
        peso_kg: datos.peso_kg || mat.peso_kg,
        valor_usd: datos.valor_usd || mat.valor_usd,
        historial: nuevoHistorial,
      })
      .eq('id', mat.id);

    if (error) {
      console.error('Error al actualizar estado:', error);
      alert('No se pudo avanzar el estado en la base de datos.');
      return;
    }

    // 2. Si se guardó bien en la nube, actualizamos la vista
    fetchMateriales();
    setAvanzando(null);
    setDetalle(null);
  };

  const stats = ESTADOS.map((e) => ({
    ...e,
    count: materiales.filter((m) => m.estado === e.id).length,
  }));

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#F0F4F8',
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      {/* Fuentes */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=DM+Mono:wght@400;500;700&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; } 
        ::-webkit-scrollbar-track { background: #F0F4F8; }
        ::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 3px; }
      `}</style>

      {/* Header */}
      <div
        style={{
          background: '#1E293B',
          padding: '0 32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 60,
          position: 'sticky',
          top: 0,
          zIndex: 50,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: 'linear-gradient(135deg, #3B82F6, #06B6D4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 16,
            }}
          >
            ⛏️
          </div>
          <div>
            <div
              style={{
                color: '#F8FAFC',
                fontWeight: 800,
                fontSize: 15,
                letterSpacing: -0.3,
              }}
            >
              TRAZAN
            </div>
            <div
              style={{
                color: '#64748B',
                fontSize: 10,
                fontFamily: "'DM Mono', monospace",
                letterSpacing: 1,
              }}
            >
              TRAZABILIDAD LAMPA
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: '#22C55E',
              boxShadow: '0 0 6px #22C55E',
            }}
          />
          <span style={{ color: '#94A3B8', fontSize: 12 }}>En línea</span>
        </div>
      </div>

      <div style={{ padding: '28px 32px', maxWidth: 1200, margin: '0 auto' }}>
        {/* Stats */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: 10,
            marginBottom: 24,
          }}
        >
          {stats.map((s) => (
            <div
              key={s.id}
              onClick={() =>
                setFiltroEstado(filtroEstado === s.id ? 'todos' : s.id)
              }
              style={{
                background: filtroEstado === s.id ? s.color : '#fff',
                borderRadius: 12,
                padding: '12px 10px',
                textAlign: 'center',
                cursor: 'pointer',
                border: `2px solid ${
                  filtroEstado === s.id ? s.color : '#E2E8F0'
                }`,
                transition: 'all 0.15s',
                boxShadow:
                  filtroEstado === s.id ? `0 4px 16px ${s.color}44` : 'none',
              }}
            >
              <div style={{ fontSize: 20, marginBottom: 2 }}>{s.icon}</div>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  color: filtroEstado === s.id ? '#fff' : s.color,
                  fontFamily: "'DM Mono', monospace",
                }}
              >
                {s.count}
              </div>
              <div
                style={{
                  fontSize: 9,
                  fontWeight: 600,
                  letterSpacing: 0.5,
                  color: filtroEstado === s.id ? '#ffffffbb' : '#94A3B8',
                  textTransform: 'uppercase',
                  marginTop: 2,
                }}
              >
                {s.label}
              </div>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div
          style={{
            display: 'flex',
            gap: 12,
            marginBottom: 20,
            alignItems: 'center',
          }}
        >
          <div style={{ flex: 1, position: 'relative' }}>
            <span
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#94A3B8',
                fontSize: 16,
              }}
            >
              🔍
            </span>
            <input
              type="text"
              placeholder="Buscar por ID, descripción o faena..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px 10px 38px',
                border: '1px solid #E2E8F0',
                borderRadius: 10,
                fontSize: 14,
                outline: 'none',
                background: '#fff',
                fontFamily: "'DM Sans', sans-serif",
              }}
            />
          </div>
          <button
            onClick={() => setFiltroEstado('todos')}
            style={{
              padding: '10px 16px',
              borderRadius: 10,
              border: '1px solid #E2E8F0',
              background: filtroEstado === 'todos' ? '#1E293B' : '#fff',
              color: filtroEstado === 'todos' ? '#fff' : '#64748B',
              fontWeight: 600,
              cursor: 'pointer',
              fontSize: 13,
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            Todos ({materiales.length})
          </button>
          <button
            onClick={() => setCargaMasiva(true)}
            style={{
              padding: '10px 18px',
              borderRadius: 10,
              border: 'none',
              background: 'linear-gradient(135deg, #3B82F6, #06B6D4)',
              color: '#fff',
              fontWeight: 700,
              cursor: 'pointer',
              fontSize: 13,
              fontFamily: "'DM Sans', sans-serif",
              boxShadow: '0 2px 8px #3B82F644',
              whiteSpace: 'nowrap',
            }}
          >
            📊 Carga masiva Excel
          </button>
        </div>

        {/* Tabla */}
        <div
          style={{
            background: '#fff',
            borderRadius: 16,
            border: '1px solid #E2E8F0',
            overflow: 'hidden',
            boxShadow: '0 1px 4px #0001',
          }}
        >
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#F8FAFC' }}>
                {[
                  'ID',
                  'Descripción',
                  'Faena',
                  'Despacho',
                  'Estado',
                  'Peso (kg)',
                  'Valor USD',
                  'Acción',
                ].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: '12px 16px',
                      textAlign: 'left',
                      fontSize: 11,
                      fontWeight: 700,
                      color: '#94A3B8',
                      letterSpacing: 0.8,
                      textTransform: 'uppercase',
                      borderBottom: '1px solid #E2E8F0',
                      fontFamily: "'DM Mono', monospace",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtrados.map((m, i) => {
                const idx = ESTADOS.findIndex((e) => e.id === m.estado);
                const terminado = m.estado === 'mov551';
                return (
                  <tr
                    key={m.id}
                    style={{
                      borderBottom:
                        i < filtrados.length - 1 ? '1px solid #F1F5F9' : 'none',
                      transition: 'background 0.1s',
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = '#F8FAFC')
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = '#fff')
                    }
                  >
                    <td style={{ padding: '14px 16px' }}>
                      <span
                        style={{
                          fontFamily: "'DM Mono', monospace",
                          fontSize: 13,
                          fontWeight: 700,
                          color: '#3B82F6',
                          cursor: 'pointer',
                        }}
                        onClick={() => setDetalle(m)}
                      >
                        {m.id}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: '14px 16px',
                        fontSize: 14,
                        color: '#1E293B',
                        fontWeight: 500,
                      }}
                    >
                      {m.descripcion}
                    </td>
                    <td
                      style={{
                        padding: '14px 16px',
                        fontSize: 13,
                        color: '#64748B',
                      }}
                    >
                      {m.faena}
                    </td>
                    <td
                      style={{
                        padding: '14px 16px',
                        fontSize: 12,
                        color: '#94A3B8',
                        fontFamily: "'DM Mono', monospace",
                      }}
                    >
                      {m.fecha_despacho}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <EstadoBadge estadoId={m.estado} />
                    </td>
                    <td
                      style={{
                        padding: '14px 16px',
                        fontSize: 13,
                        fontFamily: "'DM Mono', monospace",
                        color: m.peso_kg ? '#1E293B' : '#CBD5E1',
                      }}
                    >
                      {m.peso_kg ? `${m.peso_kg} kg` : '—'}
                    </td>
                    <td
                      style={{
                        padding: '14px 16px',
                        fontSize: 13,
                        fontFamily: "'DM Mono', monospace",
                        color: m.valor_usd ? '#16A085' : '#CBD5E1',
                        fontWeight: m.valor_usd ? 700 : 400,
                      }}
                    >
                      {m.valor_usd ? `$${m.valor_usd}` : '—'}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      {!terminado && (
                        <button
                          onClick={() => setAvanzando(m)}
                          style={{
                            padding: '6px 14px',
                            borderRadius: 8,
                            border: 'none',
                            background: ESTADOS[idx + 1]?.color + '18',
                            color: ESTADOS[idx + 1]?.color,
                            fontWeight: 700,
                            cursor: 'pointer',
                            fontSize: 12,
                            fontFamily: "'DM Sans', sans-serif",
                          }}
                        >
                          Avanzar →
                        </button>
                      )}
                      {terminado && (
                        <span
                          style={{
                            fontSize: 12,
                            color: '#22C55E',
                            fontWeight: 700,
                          }}
                        >
                          ✓ Completo
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filtrados.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    style={{
                      padding: 40,
                      textAlign: 'center',
                      color: '#94A3B8',
                      fontSize: 14,
                    }}
                  >
                    No hay materiales con ese filtro
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pipeline visual */}
        <div
          style={{
            marginTop: 24,
            background: '#fff',
            borderRadius: 16,
            padding: 24,
            border: '1px solid #E2E8F0',
          }}
        >
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: '#94A3B8',
              letterSpacing: 1,
              textTransform: 'uppercase',
              marginBottom: 16,
              fontFamily: "'DM Mono', monospace",
            }}
          >
            Flujo del proceso
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 0,
              overflowX: 'auto',
              paddingBottom: 4,
            }}
          >
            {ESTADOS.map((e, i) => (
              <div key={e.id} style={{ display: 'flex', alignItems: 'center' }}>
                <div
                  style={{
                    background: e.color + '15',
                    border: `2px solid ${e.color}`,
                    borderRadius: 12,
                    padding: '10px 16px',
                    textAlign: 'center',
                    minWidth: 110,
                  }}
                >
                  <div style={{ fontSize: 20 }}>{e.icon}</div>
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: e.color,
                      marginTop: 4,
                      letterSpacing: 0.3,
                    }}
                  >
                    {e.label}
                  </div>
                  {e.id === 'showroom' && (
                    <div
                      style={{
                        fontSize: 9,
                        color: '#F39C12',
                        fontFamily: "'DM Mono', monospace",
                        marginTop: 2,
                      }}
                    >
                      15 días
                    </div>
                  )}
                </div>
                {i < ESTADOS.length - 1 && (
                  <div
                    style={{ color: '#CBD5E1', fontSize: 18, padding: '0 4px' }}
                  >
                    →
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal carga masiva */}
      {cargaMasiva && (
        <ModalCargaMasiva
          onClose={() => setCargaMasiva(false)}
          onImportar={(nuevos) => {
            handleImportar(nuevos);
          }}
        />
      )}

      {/* Modal detalle */}
      {detalle && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: '#00000066',
            zIndex: 90,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onClick={() => setDetalle(null)}
        >
          <div
            style={{
              background: '#fff',
              borderRadius: 20,
              padding: 32,
              width: 460,
              maxHeight: '80vh',
              overflow: 'auto',
              boxShadow: '0 24px 80px #0003',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: 20,
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: "'DM Mono', monospace",
                    fontSize: 13,
                    color: '#3B82F6',
                    fontWeight: 700,
                  }}
                >
                  {detalle.id}
                </div>
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                    color: '#1E293B',
                    marginTop: 2,
                  }}
                >
                  {detalle.descripcion}
                </div>
              </div>
              <button
                onClick={() => setDetalle(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 20,
                  color: '#94A3B8',
                }}
              >
                ✕
              </button>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 10,
                marginBottom: 20,
              }}
            >
              {[
                { label: 'Faena', value: detalle.faena },
                { label: 'Despacho', value: detalle.fecha_despacho },
                {
                  label: 'Peso',
                  value: detalle.peso_kg ? `${detalle.peso_kg} kg` : '—',
                },
                {
                  label: 'Valor',
                  value: detalle.valor_usd ? `USD ${detalle.valor_usd}` : '—',
                },
              ].map((d) => (
                <div
                  key={d.label}
                  style={{
                    background: '#F8FAFC',
                    borderRadius: 10,
                    padding: '10px 14px',
                  }}
                >
                  <div
                    style={{
                      fontSize: 10,
                      color: '#94A3B8',
                      fontWeight: 700,
                      letterSpacing: 0.8,
                      textTransform: 'uppercase',
                    }}
                  >
                    {d.label}
                  </div>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: '#1E293B',
                      marginTop: 2,
                      fontFamily: "'DM Mono', monospace",
                    }}
                  >
                    {d.value}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginBottom: 8 }}>
              <div
                style={{
                  fontSize: 11,
                  color: '#94A3B8',
                  fontWeight: 700,
                  letterSpacing: 0.8,
                  textTransform: 'uppercase',
                  marginBottom: 12,
                  fontFamily: "'DM Mono', monospace",
                }}
              >
                Historial de estados
              </div>
              <Timeline historial={detalle.historial} />
            </div>

            {detalle.estado !== 'mov551' && (
              <button
                onClick={() => {
                  setAvanzando(detalle);
                  setDetalle(null);
                }}
                style={{
                  width: '100%',
                  padding: '12px 0',
                  borderRadius: 10,
                  border: 'none',
                  background: '#1E293B',
                  color: '#fff',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontSize: 14,
                  fontFamily: "'DM Sans', sans-serif",
                  marginTop: 8,
                }}
              >
                Avanzar al siguiente estado →
              </button>
            )}
          </div>
        </div>
      )}

      {/* Modal avanzar */}
      {avanzando && (
        <AvanzarEstadoModal
          material={avanzando}
          onClose={() => setAvanzando(null)}
          onAvanzar={(nuevoEstado, datos) =>
            handleAvanzar(avanzando, nuevoEstado, datos)
          }
        />
      )}
    </div>
  );
}
