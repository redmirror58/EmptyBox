import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  ArrowUpCircle,
  ArrowDownCircle,
  Wallet,
  Plus,
  Trash2,
  Search,
  FileText,
  TrendingUp,
} from 'lucide-react';

const DATOS_INICIALES = [
  { id: 1, fecha: '2026-12-01', concepto: 'Factura #001 - Consultoría Web', categoria: 'Ventas', tipo: 'ingreso', monto: 45000 },
  { id: 2, fecha: '2026-12-03', concepto: 'Pago de Hosting y Dominio', categoria: 'Tecnología', tipo: 'gasto', monto: 3800 },
  { id: 3, fecha: '2026-12-05', concepto: 'Factura #002 - Mantenimiento Mensual', categoria: 'Servicios', tipo: 'ingreso', monto: 22000 },
  { id: 4, fecha: '2026-12-07', concepto: 'Internet Oficina y Energía', categoria: 'Operaciones', tipo: 'gasto', monto: 6500 },
];

export default function App() {
  const [movimientos, setMovimientos] = useState(() => {
    const guardado = localStorage.getItem('piloto_alegra_movs');
    return guardado ? JSON.parse(guardado) : DATOS_INICIALES;
  });

  const [vista, setVista] = useState('dashboard');
  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('todos');

  // Estado del formulario rápido
  const [concepto, setConcepto] = useState('');
  const [categoria, setCategoria] = useState('Ventas');
  const [tipo, setTipo] = useState('ingreso');
  const [monto, setMonto] = useState('');
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    localStorage.setItem('piloto_alegra_movs', JSON.stringify(movimientos));
  }, [movimientos]);

  const formatoMoneda = (valor) =>
    new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(valor);

  const totalIngresos = movimientos
    .filter((m) => m.tipo === 'ingreso')
    .reduce((acc, m) => acc + m.monto, 0);

  const totalGastos = movimientos
    .filter((m) => m.tipo === 'gasto')
    .reduce((acc, m) => acc + m.monto, 0);

  const balance = totalIngresos - totalGastos;
  const porcentajeGasto = totalIngresos > 0 ? Math.min(100, Math.round((totalGastos / totalIngresos) * 100)) : 0;

  const agregarMovimiento = (e) => {
    e.preventDefault();
    if (!concepto.trim() || !monto || Number(monto) <= 0) return;

    const nuevo = {
      id: Date.now(),
      fecha,
      concepto: concepto.trim(),
      categoria,
      tipo,
      monto: Number(monto),
    };

    setMovimientos([nuevo, ...movimientos]);
    setConcepto('');
    setMonto('');
  };

  const eliminarMovimiento = (id) => {
    setMovimientos(movimientos.filter((m) => m.id !== id));
  };

  const movimientosFiltrados = movimientos.filter((m) => {
    const coincideTexto =
      m.concepto.toLowerCase().includes(busqueda.toLowerCase()) ||
      m.categoria.toLowerCase().includes(busqueda.toLowerCase());
    const coincideTipo = filtroTipo === 'todos' || m.tipo === filtroTipo;
    return coincideTexto && coincideTipo;
  });

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-800 font-sans">
      {/* Menú Lateral estilo SaaS / Alegra */}
      <aside className="w-64 bg-slate-900 text-slate-200 hidden md:flex flex-col p-5">
        <div className="flex items-center gap-2 mb-8 px-2">
          <div className="w-9 h-9 rounded-lg bg-teal-500 flex items-center justify-center font-bold text-white text-lg">
            A
          </div>
          <div>
            <h1 className="font-bold text-white leading-tight">Piloto Finanzas</h1>
            <span className="text-xs text-teal-400">MVP Estilo Alegra</span>
          </div>
        </div>

        <nav className="space-y-1 flex-1">
          <button
            onClick={() => { setVista('dashboard'); setFiltroTipo('todos'); }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
              vista === 'dashboard' ? 'bg-teal-600 text-white' : 'hover:bg-slate-800 text-slate-300'
            }`}
          >
            <LayoutDashboard size={18} /> Resumen General
          </button>

          <button
            onClick={() => { setVista('ingresos'); setFiltroTipo('ingreso'); }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
              vista === 'ingresos' ? 'bg-teal-600 text-white' : 'hover:bg-slate-800 text-slate-300'
            }`}
          >
            <ArrowUpCircle size={18} /> Ingresos
          </button>

          <button
            onClick={() => { setVista('gastos'); setFiltroTipo('gasto'); }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
              vista === 'gastos' ? 'bg-teal-600 text-white' : 'hover:bg-slate-800 text-slate-300'
            }`}
          >
            <ArrowDownCircle size={18} /> Gastos
          </button>
        </nav>

        <div className="bg-slate-800/70 rounded-xl p-3 text-xs text-slate-400">
          <p className="font-semibold text-slate-200 mb-1">Estado del Piloto</p>
          <p>Guardado automático local activo ({movimientos.length} registros).</p>
        </div>
      </aside>

      {/* Contenido Principal */}
      <main className="flex-1 p-6 md:p-8 max-w-6xl mx-auto w-full">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Panel de Control Financiero</h2>
            <p className="text-sm text-slate-500">Flujo de caja y movimientos en tiempo real</p>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium bg-teal-50 text-teal-700 px-3 py-1.5 rounded-full border border-teal-200 w-fit">
            <TrendingUp size={15} /> Eficiencia operativa: {100 - porcentajeGasto}% margen
          </div>
        </header>

        {/* Tarjetas KPI */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-sm mb-2">
              <span>Total Ingresos</span>
              <ArrowUpCircle className="text-emerald-500" size={20} />
            </div>
            <p className="text-2xl font-bold text-slate-900">{formatoMoneda(totalIngresos)}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-sm mb-2">
              <span>Total Gastos</span>
              <ArrowDownCircle className="text-rose-500" size={20} />
            </div>
            <p className="text-2xl font-bold text-slate-900">{formatoMoneda(totalGastos)}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-sm mb-2">
              <span>Balance Neto</span>
              <Wallet className="text-teal-600" size={20} />
            </div>
            <p className={`text-2xl font-bold ${balance >= 0 ? 'text-teal-600' : 'text-rose-600'}`}>
              {formatoMoneda(balance)}
            </p>
          </div>
        </section>

        {/* Formulario Rápido + Tabla */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Registro Rápido */}
          <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Plus size={18} className="text-teal-600" /> Nuevo Movimiento
            </h3>

            <form onSubmit={agregarMovimiento} className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => { setTipo('ingreso'); setCategoria('Ventas'); }}
                  className={`py-2 rounded-lg text-sm font-semibold border transition ${
                    tipo === 'ingreso'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                      : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  + Ingreso
                </button>
                <button
                  type="button"
                  onClick={() => { setTipo('gasto'); setCategoria('Operaciones'); }}
                  className={`py-2 rounded-lg text-sm font-semibold border transition ${
                    tipo === 'gasto'
                      ? 'bg-rose-50 border-rose-500 text-rose-700'
                      : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  - Gasto
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Concepto / Factura</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Pago cliente o compra insumos"
                  value={concepto}
                  onChange={(e) => setConcepto(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Monto (RD$)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    step="any"
                    placeholder="0.00"
                    value={monto}
                    onChange={(e) => setMonto(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Fecha</label>
                  <input
                    type="date"
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Categoría</label>
                <select
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
                >
                  <option>Ventas</option>
                  <option>Servicios</option>
                  <option>Operaciones</option>
                  <option>Tecnología</option>
                  <option>Nómina</option>
                  <option>Otros</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2.5 rounded-lg text-sm transition cursor-pointer"
              >
                Registrar Movimiento
              </button>
            </form>
          </section>

          {/* Tabla de Movimientos */}
          <section className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <FileText size={18} className="text-teal-600" /> Movimientos Recientes
              </h3>

              <div className="flex gap-2">
                <div className="relative">
                  <Search size={15} className="absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Buscar..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    className="pl-8 pr-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 w-44"
                  />
                </div>
                <select
                  value={filtroTipo}
                  onChange={(e) => setFiltroTipo(e.target.value)}
                  className="px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="todos">Todos</option>
                  <option value="ingreso">Ingresos</option>
                  <option value="gasto">Gastos</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-400">
                    <th className="py-2.5">Fecha</th>
                    <th className="py-2.5">Concepto</th>
                    <th className="py-2.5">Categoría</th>
                    <th className="py-2.5 text-right">Monto</th>
                    <th className="py-2.5 text-center">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {movimientosFiltrados.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-slate-400">
                        No hay movimientos que coincidan.
                      </td>
                    </tr>
                  ) : (
                    movimientosFiltrados.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50 transition">
                        <td className="py-3 text-slate-500 whitespace-nowrap">{m.fecha}</td>
                        <td className="py-3 font-medium text-slate-800">{m.concepto}</td>
                        <td className="py-3">
                          <span className="px-2 py-0.5 text-xs rounded-full bg-slate-100 text-slate-600">
                            {m.categoria}
                          </span>
                        </td>
                        <td
                          className={`py-3 text-right font-semibold whitespace-nowrap ${
                            m.tipo === 'ingreso' ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {m.tipo === 'ingreso' ? '+' : '-'} {formatoMoneda(m.monto)}
                        </td>
                        <td className="py-3 text-center">
                          <button
                            onClick={() => eliminarMovimiento(m.id)}
                            title="Eliminar"
                            className="text-slate-400 hover:text-rose-600 transition cursor-pointer"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}