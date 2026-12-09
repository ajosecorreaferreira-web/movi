import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { MARCA } from '@/lib/marca'
import { CabeceraSimple, Contacto, Pendiente, PieWeb } from './comun'

/**
 * Plantillas legales (spec web-lista). José rellena los huecos y conviene que lo revise alguien de legal.
 * Nunca se inventan nombres, NIF ni direcciones.
 */
export function Privacidad() {
  useEffect(() => {
    document.title = `${MARCA} · Política de privacidad`
  }, [])
  return (
    <div className="web">
      <CabeceraSimple />
      <main className="web-legal">
        <span className="eti eti-3">PLANTILLA · PENDIENTE DE REVISIÓN LEGAL</span>
        <h1 className="web-h2">Política de privacidad</h1>
        <h2>Quién es responsable</h2>
        <p>Responsable: <Pendiente>PENDIENTE JOSÉ · NOMBRE O RAZÓN SOCIAL</Pendiente>. NIF: <Pendiente>PENDIENTE JOSÉ · NIF</Pendiente>. Dirección: <Pendiente>PENDIENTE JOSÉ · DIRECCIÓN</Pendiente>. Contacto: <Contacto />.</p>
        <h2>Para qué usamos tus datos</h2>
        <p>Para avisarte del lanzamiento de {MARCA} y saber por qué zona empezar. Guardamos tu correo y, si nos lo das, tu código postal, cómo te gustaría empezar y cuándo te viene mejor. Si llegaste con un enlace de invitación, guardamos el código de quien te invitó, para medir las invitaciones.</p>
        <h2>Con qué base legal</h2>
        <p>Tu consentimiento, que das al marcar la casilla del formulario. Sin confirmar tu correo con el enlace que te enviamos, no te escribimos nada más.</p>
        <h2>Quién más los trata</h2>
        <p>Estos encargados del tratamiento, con un contrato que les obliga a usar tus datos solo para lo que les pedimos:</p>
        <ul>
          <li>Brevo, para la lista y los correos, con los datos alojados en la Unión Europea.</li>
          <li>Supabase, para las cuentas de la app, con los datos alojados en Zúrich (Suiza). Suiza no está en la Unión Europea, pero la Comisión Europea reconoce que protege los datos al mismo nivel (decisión de adecuación).</li>
          <li>Más adelante, para comprobar la identidad cuando lo pidas, Didit, con los datos en la Unión Europea.</li>
        </ul>
        <p>No vendemos ni cedemos tus datos a nadie.</p>
        <h2>Cuánto tiempo los guardamos</h2>
        <p>Hasta que te des de baja o, como mucho, 12 meses después del lanzamiento.</p>
        <h2>Tus derechos</h2>
        <p>Puedes pedir acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a <Contacto />. Puedes darte de baja desde cualquier correo que te enviemos. Si crees que no tratamos bien tus datos, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).</p>
        <h2>Cookies y medición</h2>
        <p>Esta web solo usa lo técnico imprescindible para funcionar, así que no hay banner de cookies. Para contar visitas usamos Vercel Web Analytics, que no usa cookies ni identifica a nadie. Si algún día añadimos algo con cookies, te lo pediremos antes.</p>
        <p>Al guardar tu sitio, tu propio navegador recuerda tu correo y los días que elegiste (almacenamiento local), solo para terminar el alta y enseñarte lo que elegiste. No sale de tu navegador salvo para guardarlo en la lista, y puedes borrarlo borrando los datos del sitio.</p>
        <p><Link to="/">Volver</Link></p>
      </main>
      <PieWeb />
    </div>
  )
}

export function AvisoLegal() {
  useEffect(() => {
    document.title = `${MARCA} · Aviso legal`
  }, [])
  return (
    <div className="web">
      <CabeceraSimple />
      <main className="web-legal">
        <span className="eti eti-3">PLANTILLA · PENDIENTE DE REVISIÓN LEGAL</span>
        <h1 className="web-h2">Aviso legal</h1>
        <p>En cumplimiento de la Ley 34/2002 de servicios de la sociedad de la información (LSSI), estos son los datos del titular de esta web:</p>
        <ul>
          <li>Titular: <Pendiente>PENDIENTE JOSÉ · NOMBRE O RAZÓN SOCIAL</Pendiente></li>
          <li>NIF: <Pendiente>PENDIENTE JOSÉ · NIF</Pendiente></li>
          <li>Domicilio: <Pendiente>PENDIENTE JOSÉ · DIRECCIÓN</Pendiente></li>
          <li>Correo de contacto: <Contacto /></li>
          <li>Datos registrales, si los hay: <Pendiente>PENDIENTE JOSÉ</Pendiente></li>
        </ul>
        <p>Las fotografías de esta web están generadas con IA y son solo ilustrativas: no muestran a personas reales ni son testimonios.</p>
        <p><Link to="/">Volver</Link></p>
      </main>
      <PieWeb />
    </div>
  )
}
