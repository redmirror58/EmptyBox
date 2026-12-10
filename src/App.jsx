import { useState, useEffect } from 'react';
import { supabase } from './supabase';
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
  LogOut,
  Lock,
  Mail,
  Cloud,
  Loader2,
  Box,
} from 'lucide-react';

export default function App() {
  // Estado de Autenticación
  const [session, setSession] = useState(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);
  const [modoAuth, setModoAuth] = useState('login'); // 'login' | 'registro'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mensajeAuth, setMensajeAuth] = useState({ tipo: '', texto: '' });
  const [procesandoAuth, setProcesandoAuth] = useState(false);

  // Estado del Dashboard
  const [movimientos, setMovimientos] = useState([]);
  const [cargandoDatos, setCargandoDatos] = useState(false);
  const [errorApp, setErrorApp] = useState('');
  const [vista, setVista] = useState('dashboard');
  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('todos');

  // Estado del Formulario
  const [concepto, setConcepto] = useState('');
  const [categoria, setCategoria] = useState('Ventas');
  const [tipo, setTipo] = useState('ingreso');
  const [monto, setMonto] = useState('');
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  const [guardando, setGuardando] = useState(false);

  // 1. Escuchar estado de la sesión en Supabase
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setCargandoSesion(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // 2. Cargar movimientos desde la nube cuando inicia sesión
  useEffect(() => {
    if (session) {
      cargarMovimientos();
    } else {
      setMovimientos([]);
    }
  }, [session]);

  const cargarMovimientos = async () => {
    setCargandoDatos(true);
    setErrorApp('');
    const { data, error } = await supabase
      .from('movimientos')
      .select('*')
      .order('fecha', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) {
      setErrorApp(`Error al cargar datos: ${error.message}`);
    } else {
      setMovimientos(data || []);
    }
    setCargandoDatos(false);
  };

  // Manejo de Login / Registro
  const manejarAuth = async (e) => {
    e.preventDefault();
    setProcesandoAuth(true);
    setMensajeAuth({ tipo: '', texto: '' });

    if (modoAuth === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setMensajeAuth({ tipo: 'error', texto: 'Correo o contraseña incorrectos.' });
      }
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setMensajeAuth({ tipo: 'error', texto: error.message });
      } else if (!data.session) {
        setMensajeAuth({
          tipo: 'ok',
          texto: 'Cuenta creada. Revisa tu correo para confirmarla (o desactiva "Confirm email" en Supabase).',
        });
      }
    }
    setProcesandoAuth(false);
  };

  const cerrarSesion = async () => {
    await supabase.auth.signOut();
  };

  const formatoMoneda = (valor) =>
    new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(Number(valor) || 0);

  const totalIngresos = movimientos
    .filter((m) => m.tipo === 'ingreso')
    .reduce((acc, m) => acc + Number(m.monto), 0);

  const totalGastos = movimientos
    .filter((m) => m.tipo === 'gasto')
    .reduce((acc, m) => acc + Number(m.monto), 0);

  const balance = totalIngresos - totalGastos;
  const porcentajeGasto = totalIngresos > 0 ? Math.min(100, Math.round((totalGastos / totalIngresos) * 100)) : 0;

  const agregarMovimiento = async (e) => {
    e.preventDefault();
    if (!concepto.trim() || !monto || Number(monto) <= 0) return;

    setGuardando(true);
    setErrorApp('');

    const { data, error } = await supabase
      .from('movimientos')
      .insert([
        {
          user_id: session.user.id,
          fecha,
          concepto: concepto.trim(),
          categoria,
          tipo,
          monto: Number(monto),
        },
      ])
      .select()
      .single();

    if (error) {
      setErrorApp(`No se pudo guardar: ${error.message}`);
    } else if (data) {
      setMovimientos([data, ...movimientos]);
      setConcepto('');
      setMonto('');
    }
    setGuardando(false);
  };

  const eliminarMovimiento = async (id) => {
    setErrorApp('');
    const { error } = await supabase.from('movimientos').delete().eq('id', id);
    if (error) {
      setErrorApp(`No se pudo eliminar: ${error.message}`);
    } else {
      setMovimientos(movimientos.filter((m) => m.id !== id));
    }
  };

  const movimientosFiltrados = movimientos.filter((m) => {
    const coincideTexto =
      m.concepto.toLowerCase().includes(busqueda.toLowerCase()) ||
      m.categoria.toLowerCase().includes(busqueda.toLowerCase());
    const coincideTipo = filtroTipo === 'todos' || m.tipo === filtroTipo;
    return coincideTexto && coincideTipo;
  });

  // Pantalla de carga inicial
  if (cargandoSesion) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-teal-400 gap-2">
        <Loader2 className="animate-spin" size={24} /> Cargando plataforma...
      </div>
    );
  }

  // Pantalla de Login / Registro cuando NO hay sesión
  if (!session) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-teal-500 flex items-center justify-center font-bold text-white text-xl">
              <Box size={20} />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 text-lg leading-tight">EmptyBox</h1>
              <p className="text-xs text-slate-500">Acceso seguro a tu espacio en la nube</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => { setModoAuth('login'); setMensajeAuth({ tipo: '', texto: '' }); }}
              className={`py-2 text-sm font-semibold rounded-lg transition cursor-pointer ${
                modoAuth === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => { setModoAuth('registro'); setMensajeAuth({ tipo: '', texto: '' }); }}
              className={`py-2 text-sm font-semibold rounded-lg transition cursor-pointer ${
                modoAuth === 'registro' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              Crear Cuenta
            </button>
          </div>

          <form onSubmit={manejarAuth} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Correo electrónico</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="tu@correo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Contraseña (mín. 6 caracteres)</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            {mensajeAuth.texto && (
              <div
                className={`p-3 rounded-lg text-xs font-medium ${
                  mensajeAuth.tipo === 'error'
                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}
              >
                {mensajeAuth.texto}
              </div>
            )}

            <button
              type="submit"
              disabled={procesandoAuth}
              className="w-full bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg text-sm transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {procesandoAuth && <Loader2 size={16} className="animate-spin" />}
              {modoAuth === 'login' ? 'Entrar al Dashboard' : 'Registrarme Gratis'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Dashboard Principal (cuando SÍ hay sesión activa)
  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-800 font-sans">
      {/* Menú Lateral */}
      <aside className="w-64 bg-slate-900 text-slate-200 hidden md:flex flex-col p-5">
        <div className="flex items-center gap-2 mb-8 px-2">
          <div className="w-9 h-9 rounded-lg bg-teal-500 flex items-center justify-center font-bold text-white text-lg">
            <Box size={20} />
          </div>
          <div>
            <h1 className="font-bold text-white leading-tight">EmptyBox</h1>
            <span className="text-xs text-teal-400">SaaS en la Nube</span>
          </div>
        </div>

        <nav className="space-y-1 flex-1">
          <button
            onClick={() => { setVista('dashboard'); setFiltroTipo('todos'); }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
              vista === 'dashboard' ? 'bg-teal-600 text-white' : 'hover:bg-slate-800 text-slate-300'
            }`}
          >
            <LayoutDashboard size={18} /> Resumen General
          </button>

          <button
            onClick={() => { setVista('ingresos'); setFiltroTipo('ingreso'); }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
              vista === 'ingresos' ? 'bg-teal-600 text-white' : 'hover:bg-slate-800 text-slate-300'
            }`}
          >
            <ArrowUpCircle size={18} /> Ingresos
          </button>

          <button
            onClick={() => { setVista('gastos'); setFiltroTipo('gasto'); }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
              vista === 'gastos' ? 'bg-teal-600 text-white' : 'hover:bg-slate-800 text-slate-300'
            }`}
          >
            <ArrowDownCircle size={18} /> Gastos
          </button>
        </nav>

        <div className="space-y-3">
          <div className="bg-slate-800/70 rounded-xl p-3 text-xs text-slate-400">
            <p className="font-semibold text-emerald-400 mb-1 flex items-center gap-1.5">
              <Cloud size={14} /> Conectado a Supabase
            </p>
            <p className="truncate text-slate-300" title={session.user.email}>
              {session.user.email}
            </p>
          </div>

          <button
            onClick={cerrarSesion}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-rose-600/90 text-slate-200 transition cursor-pointer"
          >
            <LogOut size={15} /> Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Contenido Principal */}
      <main className="flex-1 p-5 md:p-8 max-w-6xl mx-auto w-full">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Panel de Control Financiero</h2>
            <p className="text-sm text-slate-500">Datos sincronizados en tiempo real en la nube</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-2 text-xs font-medium bg-teal-50 text-teal-700 px-3 py-1.5 rounded-full border border-teal-200">
              <TrendingUp size={15} /> Margen: {100 - porcentajeGasto}%
            </div>
            <button
              onClick={cerrarSesion}
              className="md:hidden flex items-center gap-1.5 text-xs font-medium bg-slate-200 text-slate-700 px-3 py-1.5 rounded-full"
            >
              <LogOut size={14} /> Salir
            </button>
          </div>
        </header>

        {errorApp && (
          <div className="mb-6 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            {errorApp}
          </div>
        )}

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

        {/* Formulario + Tabla */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Plus size={18} className="text-teal-600" /> Nuevo Movimiento
            </h3>

            <form onSubmit={agregarMovimiento} className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => { setTipo('ingreso'); setCategoria('Ventas'); }}
                  className={`py-2 rounded-lg text-sm font-semibold border transition cursor-pointer ${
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
                  className={`py-2 rounded-lg text-sm font-semibold border transition cursor-pointer ${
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
                disabled={guardando}
                className="w-full bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg text-sm transition flex items-center justify-center gap-2 cursor-pointer"
              >
                {guardando && <Loader2 size={16} className="animate-spin" />}
                {guardando ? 'Guardando en la nube...' : 'Registrar Movimiento'}
              </button>
            </form>
          </section>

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
                    className="pl-8 pr-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 w-40 sm:w-44"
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
                    <th className="py-2.5 px-2">Fecha</th>
                    <th className="py-2.5 px-2">Concepto</th>
                    <th className="py-2.5 px-2">Categoría</th>
                    <th className="py-2.5 px-2 text-right">Monto</th>
                    <th className="py-2.5 px-2 text-center">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {cargandoDatos ? (
                    <tr>
                      <td colSpan="5" className="py-10 text-center text-slate-400">
                        Cargando movimientos desde la nube...
                      </td>
                    </tr>
                  ) : movimientosFiltrados.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-10 text-center text-slate-400">
                        Aún no tienes movimientos registrados. ¡Agrega el primero!
                      </td>
                    </tr>
                  ) : (
                    movimientosFiltrados.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50 transition">
                        <td className="py-3 px-2 text-slate-500 whitespace-nowrap">{m.fecha}</td>
                        <td className="py-3 px-2 font-medium text-slate-800">{m.concepto}</td>
                        <td className="py-3 px-2">
                          <span className="px-2 py-0.5 text-xs rounded-full bg-slate-100 text-slate-600">
                            {m.categoria}
                          </span>
                        </td>
                        <td
                          className={`py-3 px-2 text-right font-semibold whitespace-nowrap ${
                            m.tipo === 'ingreso' ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {m.tipo === 'ingreso' ? '+' : '-'} {formatoMoneda(m.monto)}
                        </td>
                        <td className="py-3 px-2 text-center">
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