"use client";

import { useState } from "react";
import { Zap, ZapOff } from "lucide-react";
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
        { id, tipo, estadoBanco: "DELIVERED", entregueWeb: true, entregueMobile: true },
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
        { id, tipo, estadoBanco: "PERSISTED", entregueWeb: false, entregueMobile: false },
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
      className="scroll-mt-24 overflow-hidden border border-line-strong bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-recess px-5 py-3 sm:px-6">
        <div className="flex items-center gap-2 text-xs font-semibold">
          {brokerOnline ? (
            <Zap className="size-4 text-ok" strokeWidth={1.8} aria-hidden />
          ) : (
            <ZapOff className="size-4 text-accent" strokeWidth={1.8} aria-hidden />
          )}
          <span className="text-ink">
            {pt
              ? "Simulador de notificações (persistência + idempotência)"
              : "Notification simulator (persist-before-fanout + idempotency)"}
          </span>
        </div>
        <span className="font-mono text-3xs text-ink-3 tabular">
          RabbitMQ: {brokerOnline ? "ONLINE" : "OFFLINE"} ·{" "}
          {pt ? `duplicados barrados: ${duplicadosBloqueados}` : `dups dropped: ${duplicadosBloqueados}`}
        </span>
      </div>

      <div className="p-5 sm:p-6">
        {/* Ações */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={publicar}
            className="cursor-pointer border border-ink bg-ink px-3 py-1.5 font-mono text-2xs text-paper-hi transition-colors hover:bg-ink-2"
          >
            {pt ? "+ Publicar evento" : "+ Publish event"}
          </button>
          <button
            type="button"
            onClick={reenviarDuplicado}
            disabled={!ultimo}
            className="cursor-pointer border border-ink bg-paper-hi px-3 py-1.5 font-mono text-2xs text-ink transition-colors enabled:hover:bg-ink enabled:hover:text-paper-hi disabled:cursor-not-allowed disabled:opacity-40"
          >
            {pt ? "Reenviar último (2×)" : "Duplicate last (2×)"}
          </button>
          <button
            type="button"
            onClick={alternarBroker}
            className={`cursor-pointer border px-3 py-1.5 font-mono text-2xs transition-colors hover:text-paper-hi ${
              brokerOnline
                ? "border-road bg-road-tint text-road hover:bg-road"
                : "border-veg-ink bg-veg text-veg-ink hover:bg-veg-ink"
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
              className="cursor-pointer border border-veg-ink bg-veg px-3 py-1.5 font-mono text-2xs text-veg-ink transition-colors enabled:hover:bg-veg-ink enabled:hover:text-paper-hi disabled:cursor-not-allowed disabled:opacity-40"
            >
              {pt
                ? `Reprocessar (${pendentes})`
                : `Replay pending (${pendentes})`}
            </button>
          )}
          <button
            type="button"
            onClick={resetar}
            className="ml-auto cursor-pointer px-1 py-1.5 font-mono text-2xs text-ink-2 underline decoration-line-strong underline-offset-4 transition-colors hover:text-hydro hover:decoration-hydro"
          >
            reset
          </button>
        </div>

        {/* Pipeline visual em 3 colunas */}
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {/* 1. MySQL */}
          <div className="border border-line bg-recess p-3.5">
            <div className="flex items-center justify-between text-3xs font-semibold">
              <span className="text-ink">
                {pt ? "1 · MySQL (fonte da verdade)" : "1 · MySQL (source of truth)"}
              </span>
              <span className="text-ok">UP</span>
            </div>
            <ul className="mt-3 space-y-1.5 font-mono text-2xs">
              {eventos.map((e) => (
                <li
                  key={e.id}
                  className="flex items-center justify-between gap-2 border border-line bg-surface px-2.5 py-1.5"
                >
                  <span className="truncate text-ink">{e.id}</span>
                  <span
                    className={`shrink-0 border border-line-strong px-1.5 py-0.5 text-3xs ${
                      e.estadoBanco === "DELIVERED"
                        ? "bg-veg text-veg-ink"
                        : "bg-warn-soft text-sepia"
                    }`}
                  >
                    {e.estadoBanco === "DELIVERED" ? "SENT" : "PENDING"}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* 2. RabbitMQ */}
          <div
            className={`border p-3.5 transition-colors ${
              brokerOnline
                ? "border-line bg-recess"
                : "border-dashed border-road bg-road-tint"
            }`}
          >
            <div className="flex items-center justify-between text-3xs font-semibold">
              <span className="text-ink">2 · RabbitMQ (topic)</span>
              <span className={brokerOnline ? "text-ok" : "text-accent"}>
                {brokerOnline ? "ONLINE" : "DOWN"}
              </span>
            </div>
            <div className="mt-4 flex flex-col items-center justify-center border border-line bg-surface px-3 py-6 text-center font-mono text-2xs">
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
                  <span className="font-medium text-accent">CONNECTION REFUSED</span>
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
          <div className="border border-line bg-recess p-3.5">
            <div className="flex items-center justify-between text-3xs font-semibold">
              <span className="text-ink">3 · SSE (web) + FCM (app)</span>
              <span className="text-ink-3 tabular">
                {eventos.filter((e) => e.entregueWeb).length} ok
              </span>
            </div>
            <ul className="mt-3 space-y-1.5 font-mono text-2xs">
              {eventos
                .filter((e) => e.entregueWeb && e.entregueMobile)
                .map((e) => (
                  <li
                    key={e.id}
                    className="border border-line bg-surface px-2.5 py-1.5"
                  >
                    <div className="flex items-center justify-between text-ink">
                      <span>{e.id}</span>
                      <span className="text-3xs text-ok">SSE · FCM</span>
                    </div>
                    <div className="mt-0.5 truncate text-3xs text-ink-3">{e.tipo}</div>
                  </li>
                ))}
            </ul>
          </div>
        </div>

        {/* Log do último passo */}
        <div
          aria-live="polite"
          className="mt-4 border border-line bg-recess px-3.5 py-2.5 font-mono text-2xs text-ink-2"
        >
          <span className="mr-2 text-accent" aria-hidden>
            ›{" "}
          </span>
          {log}
        </div>
      </div>
    </section>
  );
}
