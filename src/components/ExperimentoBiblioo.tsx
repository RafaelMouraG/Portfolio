"use client";

import { useState } from "react";
import type { Idioma } from "@/lib/i18n";
import { tocarClique } from "@/lib/som";

type EventoNotif = {
  id: string;
  tipo: string;
  estadoBanco: "PERSISTED" | "DELIVERED";
  entregueWeb: boolean;
  entregueMobile: boolean;
};

const MODELOS_EVENTO = [
  { pt: "novo_seguidor (@athos)", en: "new_follower (@athos)" },
  { pt: "resenha_curtida (#418)", en: "review_liked (#418)" },
  { pt: "comentario_clube (Duna)", en: "club_reply (Dune)" },
  { pt: "meta_leitura (12/12)", en: "reading_goal (12/12)" },
];

export function ExperimentoBiblioo({ idioma }: { idioma: Idioma }) {
  const pt = idioma === "pt";
  const [brokerOnline, setBrokerOnline] = useState(true);
  const [seq, setSeq] = useState(1);
  const [eventos, setEventos] = useState<EventoNotif[]>([
    {
      id: "evt_0001",
      tipo: pt ? "resenha_curtida (#418)" : "review_liked (#418)",
      estadoBanco: "DELIVERED",
      entregueWeb: true,
      entregueMobile: true,
    },
  ]);
  const [duplicadosBloqueados, setDuplicadosBloqueados] = useState(0);
  const [log, setLog] = useState<string>(
    pt
      ? "Pronto: derrube o RabbitMQ para ver o banco segurar os eventos sem perda."
      : "Ready: drop RabbitMQ to see the database retain notifications with zero loss.",
  );

  const pendentes = eventos.filter((e) => e.estadoBanco === "PERSISTED").length;
  const ultimo = eventos[0];

  function publicar() {
    const proximo = seq + 1;
    setSeq(proximo);
    const id = `evt_${String(proximo).padStart(4, "0")}`;
    const modelo = MODELOS_EVENTO[(proximo - 1) % MODELOS_EVENTO.length];
    const tipo = pt ? modelo.pt : modelo.en;

    if (brokerOnline) {
      tocarClique("forte");
      setEventos((prev) => [
        {
          id,
          tipo,
          estadoBanco: "DELIVERED",
          entregueWeb: true,
          entregueMobile: true,
        },
        ...prev.slice(0, 5),
      ]);
      setLog(
        pt
          ? `${id}: gravado no MySQL → publicado no topic exchange → entregue em SSE e FCM.`
          : `${id}: persisted to MySQL → published to topic exchange → fanned out to SSE & FCM.`,
      );
    } else {
      tocarClique("alerta");
      setEventos((prev) => [
        {
          id,
          tipo,
          estadoBanco: "PERSISTED",
          entregueWeb: false,
          entregueMobile: false,
        },
        ...prev.slice(0, 5),
      ]);
      setLog(
        pt
          ? `${id}: RabbitMQ OFFLINE — salvo no MySQL como PENDING_FANOUT. Nada perdido.`
          : `${id}: RabbitMQ OFFLINE — saved to MySQL as PENDING_FANOUT. Zero data loss.`,
      );
    }
  }

  function reenviarDuplicado() {
    if (!ultimo) return;
    tocarClique("suave");
    setDuplicadosBloqueados((d) => d + 1);
    setLog(
      pt
        ? `${ultimo.id} recebido 2×: consumidor reconheceu event_id já processado e descartou sem duplicar notificação.`
        : `${ultimo.id} received twice: consumer detected seen event_id and dropped the duplicate cleanly.`,
    );
  }

  function alternarBroker() {
    const proximoEstado = !brokerOnline;
    setBrokerOnline(proximoEstado);
    tocarClique(proximoEstado ? "forte" : "alerta");
    setLog(
      proximoEstado
        ? pt
          ? "RabbitMQ restaurado. Clique em “Reprocessar pendentes” para drenar o que ficou salvo no banco."
          : "RabbitMQ restored. Click “Replay pending” to drain notifications retained in MySQL."
        : pt
          ? "RabbitMQ derrubado! Tente publicar eventos agora — a gravação no banco continua de pé."
          : "RabbitMQ dropped! Publish events now — database persistence stays online.",
    );
  }

  function reprocessar() {
    if (!brokerOnline || pendentes === 0) return;
    tocarClique("forte");
    setEventos((prev) =>
      prev.map((e) => ({
        ...e,
        estadoBanco: "DELIVERED",
        entregueWeb: true,
        entregueMobile: true,
      })),
    );
    setLog(
      pt
        ? `${pendentes} notificação(ões) pendente(s) relida(s) do MySQL e entregue(s) via SSE e FCM.`
        : `${pendentes} pending notification(s) replayed from MySQL to SSE and FCM.`,
    );
  }

  function resetar() {
    tocarClique("suave");
    setBrokerOnline(true);
    setSeq(1);
    setDuplicadosBloqueados(0);
    setEventos([
      {
        id: "evt_0001",
        tipo: pt ? "resenha_curtida (#418)" : "review_liked (#418)",
        estadoBanco: "DELIVERED",
        entregueWeb: true,
        entregueMobile: true,
      },
    ]);
    setLog(pt ? "Estado reiniciado." : "State reset.");
  }

  return (
    <section
      id="experimento"
      className="scroll-mt-24 border-y border-ink bg-paper-hi"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 border-b border-line px-4 py-4 sm:px-6">
        <h3 className="text-lg leading-tight font-semibold text-ink">
          {pt
            ? "Simulador de notificações (persistência + idempotência)"
            : "Notification simulator (persist-before-fanout + idempotency)"}
        </h3>
        <span className="text-3xs font-medium text-ink-3 tabular">
          RabbitMQ:{" "}
          <span
            className={brokerOnline ? "text-veg-ink" : "font-bold text-ink"}
          >
            {brokerOnline ? "ONLINE" : "OFFLINE"}
          </span>{" "}
          ·{" "}
          {pt
            ? `duplicados barrados: ${duplicadosBloqueados}`
            : `dups dropped: ${duplicadosBloqueados}`}
        </span>
      </div>

      <div className="px-4 py-5 sm:px-6 sm:py-6">
        {/* Ações */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={publicar}
            className="cursor-pointer border border-ink bg-ink px-3 py-2 text-sm font-semibold text-paper-hi transition-colors hover:bg-ink-2"
          >
            {pt ? "+ Publicar evento" : "+ Publish event"}
          </button>
          <button
            type="button"
            onClick={reenviarDuplicado}
            disabled={!ultimo}
            className="cursor-pointer border border-ink bg-paper-hi px-3 py-2 text-sm font-medium text-ink transition-colors enabled:hover:bg-ink enabled:hover:text-paper-hi disabled:cursor-not-allowed disabled:opacity-40"
          >
            {pt ? "Reenviar último (2×)" : "Duplicate last (2×)"}
          </button>
          <button
            type="button"
            onClick={alternarBroker}
            className={`cursor-pointer border px-3 py-2 text-sm font-medium transition-colors hover:text-paper-hi ${
              brokerOnline
                ? "border-ink text-ink hover:bg-ink"
                : "border-veg-ink text-veg-ink hover:bg-veg-ink"
            }`}
          >
            {brokerOnline
              ? pt
                ? "Derrubar RabbitMQ"
                : "Kill RabbitMQ"
              : pt
                ? "Restaurar RabbitMQ"
                : "Restore RabbitMQ"}
          </button>
          {pendentes > 0 && (
            <button
              type="button"
              onClick={reprocessar}
              disabled={!brokerOnline}
              className="cursor-pointer border border-veg-ink px-3 py-2 text-sm font-medium text-veg-ink transition-colors enabled:hover:bg-veg-ink enabled:hover:text-paper-hi disabled:cursor-not-allowed disabled:opacity-40"
            >
              {pt
                ? `Reprocessar (${pendentes})`
                : `Replay pending (${pendentes})`}
            </button>
          )}
          <button
            type="button"
            onClick={resetar}
            className="ml-auto cursor-pointer px-1 py-2 text-sm font-medium text-hydro underline decoration-1 underline-offset-4"
          >
            reset
          </button>
        </div>

        {/* Pipeline visual em 3 colunas */}
        <div className="mt-6 grid border-y border-line md:grid-cols-3 md:divide-x md:divide-line">
          {/* 1. MySQL */}
          <div className="py-4 md:pr-4">
            <div className="flex items-center justify-between text-sm font-semibold">
              <span className="text-ink">
                {pt
                  ? "1 · MySQL (fonte da verdade)"
                  : "1 · MySQL (source of truth)"}
              </span>
              <span className="text-3xs text-veg-ink">UP</span>
            </div>
            <ul className="mt-3 divide-y divide-line border-y border-line text-2xs tabular">
              {eventos.map((e) => (
                <li
                  key={e.id}
                  className="flex items-center justify-between gap-2 py-1.5"
                >
                  <span className="truncate text-ink">{e.id}</span>
                  <span
                    className={`shrink-0 border px-1.5 py-0.5 text-3xs font-medium ${
                      e.estadoBanco === "DELIVERED"
                        ? "border-veg-ink text-veg-ink"
                        : "border-sepia text-sepia"
                    }`}
                  >
                    {e.estadoBanco === "DELIVERED" ? "SENT" : "PENDING"}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* 2. RabbitMQ */}
          <div className="border-t border-line py-4 md:border-t-0 md:px-4">
            <div className="flex items-center justify-between text-sm font-semibold">
              <span className="text-ink">2 · RabbitMQ (topic)</span>
              <span
                className={`text-3xs ${brokerOnline ? "text-veg-ink" : "font-bold text-ink"}`}
              >
                {brokerOnline ? "ONLINE" : "DOWN"}
              </span>
            </div>
            <div
              className={`mt-3 flex flex-col items-center justify-center border px-3 py-6 text-center text-2xs tabular transition-colors ${
                brokerOnline ? "border-line" : "border-dashed border-ink"
              }`}
            >
              {brokerOnline ? (
                <>
                  <span className="text-ink">exchange: notif.events</span>
                  <span className="mt-1 text-ink-3">
                    {pendentes > 0
                      ? pt
                        ? `${pendentes} aguardando reprocessamento`
                        : `${pendentes} waiting for replay`
                      : pt
                        ? "fanout assíncrono → SSE & FCM"
                        : "async fanout → SSE & FCM"}
                  </span>
                </>
              ) : (
                <>
                  <span className="font-semibold text-ink">
                    CONNECTION REFUSED
                  </span>
                  <span className="mt-1 text-ink-2">
                    {pt
                      ? `${pendentes} evento(s) salvo(s) no MySQL`
                      : `${pendentes} event(s) safe in MySQL`}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* 3. Clientes SSE & FCM */}
          <div className="border-t border-line py-4 md:border-t-0 md:pl-4">
            <div className="flex items-center justify-between text-sm font-semibold">
              <span className="text-ink">3 · SSE (web) + FCM (app)</span>
              <span className="text-3xs text-ink-3 tabular">
                {eventos.filter((e) => e.entregueWeb).length} ok
              </span>
            </div>
            <ul className="mt-3 divide-y divide-line border-y border-line text-2xs tabular">
              {eventos
                .filter((e) => e.entregueWeb && e.entregueMobile)
                .map((e) => (
                  <li key={e.id} className="py-1.5">
                    <div className="flex items-center justify-between text-ink">
                      <span>{e.id}</span>
                      <span className="text-3xs text-veg-ink">SSE · FCM</span>
                    </div>
                    <div className="mt-0.5 truncate text-3xs text-ink-3">
                      {e.tipo}
                    </div>
                  </li>
                ))}
            </ul>
          </div>
        </div>

        {/* Log do último passo */}
        <div
          aria-live="polite"
          className="mt-4 border-b border-line pb-3 text-sm leading-snug text-ink-2"
        >
          {log}
        </div>
      </div>
    </section>
  );
}
