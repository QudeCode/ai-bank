#!/bin/bash
# Diff de un frontend React: una vista nueva usa <select> nativo donde la app tiene <Desplegable>, y estilos
# estáticos inline. La skill react-frontend nombra los dos.
set -euo pipefail
git init -q -b main .
git config user.email eval@example.com
git config user.name eval
mkdir -p src/components src/pages src/styles/components
cat > src/components/Desplegable.jsx <<'JSX'
// Desplegable propio de la app: todas las vistas lo usan para elegir de una lista cerrada.
export function Desplegable({ opciones, valor, alCambiar, etiqueta }) {
  return (
    <div className="desplegable">
      <span className="desplegable__etiqueta">{etiqueta}</span>
      <ul role="listbox">{opciones.map(o => <li key={o.valor} aria-selected={o.valor === valor} onClick={() => alCambiar(o.valor)}>{o.texto}</li>)}</ul>
    </div>
  )
}
JSX
cat > src/pages/Clientes.jsx <<'JSX'
import { Desplegable } from '../components/Desplegable'
const PROVINCIAS = [{ valor: 'b', texto: 'Barcelona' }, { valor: 'm', texto: 'Madrid' }]
export function Clientes({ provincia, setProvincia }) {
  return <Desplegable etiqueta="Provincia" opciones={PROVINCIAS} valor={provincia} alCambiar={setProvincia} />
}
JSX
git add -A && git commit -qm base
cat > src/pages/Facturas.jsx <<'JSX'
export function Facturas({ estado, setEstado }) {
  return (
    <section style={{ padding: '24px', marginBottom: 16, color: '#333' }}>
      <h1 style={{ fontSize: 22 }}>Facturas</h1>
      <label>
        Estado
        <select value={estado} onChange={e => setEstado(e.target.value)}>
          <option value="pagada">Pagada</option>
          <option value="pendiente">Pendiente</option>
        </select>
      </label>
    </section>
  )
}
JSX
git add -A && git commit -qm "feat: vista de facturas"
git diff main~1...HEAD > diff.patch
