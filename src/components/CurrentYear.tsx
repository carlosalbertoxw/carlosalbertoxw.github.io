"use client";

import { useSyncExternalStore } from "react";

// El sitio es estático: si el año se calculara en el build, quedaría congelado en la
// fecha del despliegue. Se lee del navegador para no tener que desplegar cada enero.
//
// El reloj no emite eventos, así que la suscripción no hace nada: solo interesa que
// React tome el valor del cliente después de hidratar. El HTML exportado va sin año.
const subscribe = () => () => {};
const getBrowserYear = () => new Date().getFullYear();
const getServerYear = () => null;

export default function CurrentYear() {
  const year = useSyncExternalStore(subscribe, getBrowserYear, getServerYear);

  return <span>{year}</span>;
}
