"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Cloud,
  Copy,
  Database,
  Eye,
  FileText,
  Filter,
  Music,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Shield,
  SkipForward,
  Smartphone,
  Sparkles,
  Sun,
  Target,
  User,
  Wifi,
  WifiOff,
  Zap,
  ZapOff,
} from "lucide-react";
import type { Idioma } from "@/lib/i18n";
import { tocarClique } from "@/lib/som";

/* -------------------------------------------------------------------------- */
/* 01 · HORTIFRUTI SANTA LUZIA — Conciliador de Extrato                       */
/* -------------------------------------------------------------------------- */
const EXTRATOS = {
  sicoob: {
    linhas: [
      { raw: "14/11 PIX SUPERMERCADO CENTRAL · 1.420,00", norm: "Nota #1042 · R$ 1.420", match: true },
      { raw: "14/11 BOLETO RESTAURANTE SOL · 685,50", norm: "Boleto #827 · R$ 685", match: true },
      { raw: "15/11 TED PADARIA MINAS · 310,00", norm: "Nota #1045 · R$ 310", match: true },
      { raw: "15/11 TARIFA BANCÁRIA · 14,90", norm: "Sem pedido — revisar", match: false },
    ],
  },
  bb: {
    linhas: [
      { raw: "14/11 PIX MERCADO BOA VISTA · 980,00", norm: "Nota #1048 · R$ 980", match: true },
      { raw: "14/11 COBRANÇA 7741 · 2.150,00", norm: "Boleto #741 · R$ 2.150", match: true },
      { raw: "15/11 DEPÓSITO IDENTIFICADO · 440,00", norm: "Revisão manual", match: false },
      { raw: "15/11 PIX HORTA BH · 530,00", norm: "Nota #1051 · R$ 530", match: true },
    ],
  },
};

function LabHortifruti({ idioma }: { idioma: Idioma }) {
  const pt = idioma === "pt";
  const [banco, setBanco] = useState<"sicoob" | "bb">("sicoob");
  const [conciliado, setConciliado] = useState(false);
  const dados = EXTRATOS[banco];
  const nOk = dados.linhas.filter((l) => l.match).length;

  return (
    <div className="flex h-full flex-col justify-between gap-3 p-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex gap-1.5">
          {(["sicoob", "bb"] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => {
                tocarClique("suave");
                setBanco(b);
                setConciliado(false);
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                banco === b
                  ? "border-screen-sig bg-screen-sig/15 text-screen-sig"
                  : "border-screen-line text-screen-muted hover:text-screen-ink"
              }`}
            >
              <FileText className="size-3.5" strokeWidth={1.7} aria-hidden />
              <span>{b === "sicoob" ? "Sicoob" : "Banco do Brasil"}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            tocarClique(conciliado ? "suave" : "ok");
            setConciliado((v) => !v);
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-screen-amber/70 bg-screen-amber/15 px-3 py-1 text-xs font-medium text-screen-amber transition-colors hover:border-screen-amber"
        >
          {conciliado ? (
            <RotateCcw className="size-3.5" strokeWidth={1.8} aria-hidden />
          ) : (
            <Play className="size-3.5" strokeWidth={1.8} aria-hidden />
          )}
          <span>
            {conciliado
              ? pt
                ? "Ver extrato"
                : "Raw PDF"
              : pt
                ? "Conciliar"
                : "Reconcile"}
          </span>
        </button>
      </div>

      <ul className="space-y-1.5">
        {dados.linhas.map((l) => (
          <li
            key={l.raw}
            className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-1.5 text-xs transition-all ${
              !conciliado
                ? "border-screen-line bg-screen-2/70 text-screen-muted"
                : l.match
                  ? "border-screen-sig/40 bg-screen-sig/10 text-screen-ink"
                  : "border-screen-hot/45 bg-screen-hot/10 text-screen-amber"
            }`}
          >
            <span className="truncate">{conciliado ? l.norm : l.raw}</span>
            {conciliado && (
              <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium">
                {l.match ? (
                  <>
                    <CheckCircle2 className="size-3.5 text-screen-sig" strokeWidth={2} aria-hidden />
                    <span className="text-screen-sig">{pt ? "Pago" : "Paid"}</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="size-3.5 text-screen-amber" strokeWidth={2} aria-hidden />
                    <span>{pt ? "Revisar" : "Review"}</span>
                  </>
                )}
              </span>
            )}
          </li>
        ))}
      </ul>

      <div className="border-t border-screen-line pt-2 text-xs text-screen-muted">
        {conciliado ? (
          <span className="text-screen-sig">
            {pt
              ? `${nOk} pagamentos confirmados e 1 item separado para revisão.`
              : `${nOk} payments matched and 1 item flagged for review.`}
          </span>
        ) : (
          <span>
            {pt
              ? "Dois bancos diferentes convertidos para o mesmo padrão."
              : "Two different bank formats normalized into one schema."}
          </span>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 02 · RODAGEM — App Offline & Permissão por Perfil                          */
/* -------------------------------------------------------------------------- */
type LancRodagem = {
  id: string;
  tipo: "frete" | "fazenda";
  descPt: string;
  descEn: string;
  valor: string;
  synced: boolean;
};

function LabRodagem({ idioma }: { idioma: Idioma }) {
  const pt = idioma === "pt";
  const [online, setOnline] = useState(false);
  const [perfil, setPerfil] = useState<"motorista" | "dono">("motorista");
  const [seq, setSeq] = useState(3);
  const [itens, setItens] = useState<LancRodagem[]>([
    { id: "op_01", tipo: "frete", descPt: "Frete de soja", descEn: "Soy freight", valor: "R$ 4.850", synced: true },
    { id: "op_02", tipo: "fazenda", descPt: "Abastecimento · diesel", descEn: "Fuel refill", valor: "R$ 1.120", synced: false },
  ]);

  const pendentes = itens.filter((i) => !i.synced).length;

  function adicionar(tipo: "frete" | "fazenda") {
    const id = `op_${seq}`;
    setSeq((s) => s + 1);
    tocarClique(online ? "ok" : "suave");
    setItens((prev) => [
      {
        id,
        tipo,
        descPt: tipo === "frete" ? "Frete na estrada" : "Viagem na fazenda",
        descEn: tipo === "frete" ? "Highway freight" : "Internal farm trip",
        valor: tipo === "frete" ? "R$ 3.600" : "R$ 490",
        synced: online,
      },
      ...prev.slice(0, 2),
    ]);
  }

  function sincronizar() {
    if (!online || pendentes === 0) return;
    tocarClique("ok");
    setItens((prev) => prev.map((i) => ({ ...i, synced: true })));
  }

  return (
    <div className="flex h-full flex-col justify-between gap-2.5 p-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            tocarClique(online ? "alerta" : "forte");
            setOnline((v) => !v);
          }}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
            online
              ? "border-screen-sig/60 bg-screen-sig/15 text-screen-sig"
              : "border-screen-hot/70 bg-screen-hot/15 text-screen-hot"
          }`}
        >
          {online ? (
            <Wifi className="size-3.5" strokeWidth={1.8} aria-hidden />
          ) : (
            <WifiOff className="size-3.5" strokeWidth={1.8} aria-hidden />
          )}
          <span>
            {online ? (pt ? "Com sinal" : "Online") : pt ? "Sem sinal" : "Offline"}
          </span>
        </button>

        <div className="inline-flex gap-1">
          <button
            type="button"
            onClick={() => {
              tocarClique("suave");
              setPerfil("motorista");
            }}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium ${
              perfil === "motorista"
                ? "border-screen-amber text-screen-amber"
                : "border-screen-line text-screen-muted hover:text-screen-ink"
            }`}
          >
            <User className="size-3.5" strokeWidth={1.7} aria-hidden />
            <span>{pt ? "Motorista" : "Driver"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              tocarClique("suave");
              setPerfil("dono");
            }}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium ${
              perfil === "dono"
                ? "border-screen-amber text-screen-amber"
                : "border-screen-line text-screen-muted hover:text-screen-ink"
            }`}
          >
            <Shield className="size-3.5" strokeWidth={1.7} aria-hidden />
            <span>{pt ? "Dono" : "Owner"}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => adicionar("frete")}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-screen-line bg-screen-2 px-2.5 py-1 text-xs font-medium text-screen-ink hover:border-screen-sig"
        >
          <Plus className="size-3.5 text-screen-sig" strokeWidth={2} aria-hidden />
          <span>{pt ? "Frete" : "Freight"}</span>
        </button>
        <button
          type="button"
          onClick={() => adicionar("fazenda")}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-screen-line bg-screen-2 px-2.5 py-1 text-xs font-medium text-screen-ink hover:border-screen-amber"
        >
          <Plus className="size-3.5 text-screen-amber" strokeWidth={2} aria-hidden />
          <span>{pt ? "Fazenda" : "Farm"}</span>
        </button>
        <button
          type="button"
          onClick={sincronizar}
          disabled={!online || pendentes === 0}
          className="ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-screen-sig/60 bg-screen-sig/15 px-2.5 py-1 text-xs font-medium text-screen-sig disabled:cursor-not-allowed disabled:opacity-35"
        >
          <RefreshCw className="size-3.5" strokeWidth={1.8} aria-hidden />
          <span>
            {pt ? `Enviar (${pendentes})` : `Sync (${pendentes})`}
          </span>
        </button>
      </div>

      <ul className="space-y-1.5">
        {itens.map((i) => (
          <li
            key={i.id}
            className="flex items-center justify-between gap-2 rounded-lg border border-screen-line bg-screen-2/75 px-3 py-1.5 text-xs"
          >
            <span className="truncate text-screen-ink">
              {pt ? i.descPt : i.descEn}
            </span>
            <span className="flex shrink-0 items-center gap-2.5 tabular">
              <span className="text-screen-muted">
                {perfil === "dono" ? i.valor : pt ? "oculto" : "hidden"}
              </span>
              <span
                className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${
                  i.synced
                    ? "bg-screen-sig/15 text-screen-sig"
                    : "bg-screen-amber/20 text-screen-amber"
                }`}
              >
                {i.synced ? (pt ? "Enviado" : "Synced") : pt ? "No celular" : "Local"}
              </span>
            </span>
          </li>
        ))}
      </ul>

      <div className="border-t border-screen-line pt-2 text-xs text-screen-muted">
        {perfil === "motorista"
          ? pt
            ? "O motorista não vê valores de frete nem lucro — mude para Dono."
            : "Drivers never see freight prices or margins — switch to Owner."
          : pt
            ? "Frete mostra margem; fazenda entra apenas como custo."
            : "Freight tracks margin; farm trips record internal cost only."}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 03 · BIBLIOO — Simulador de Notificações                                   */
/* -------------------------------------------------------------------------- */
function LabBibliooMini({ idioma }: { idioma: Idioma }) {
  const pt = idioma === "pt";
  const [up, setUp] = useState(true);
  const [salvos, setSalvos] = useState(1);
  const [entregues, setEntregues] = useState(1);
  const [dups, setDups] = useState(0);
  const [msg, setMsg] = useState(
    pt ? "Simule uma queda da fila e envie uma notificação." : "Simulate a queue outage and send a notice.",
  );
  const pend = salvos - entregues;

  return (
    <div className="flex h-full flex-col justify-between gap-3 p-4 text-xs">
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => {
            tocarClique(up ? "ok" : "alerta");
            setSalvos((s) => s + 1);
            if (up) {
              setEntregues((e) => e + 1);
              setMsg(pt ? "Salvo no banco e entregue na web e no app." : "Saved to DB and delivered to web & app.");
            } else {
              setMsg(pt ? "Fila fora do ar, mas o aviso ficou salvo no banco." : "Queue is down, notice stayed safe in DB.");
            }
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-screen-sig/60 bg-screen-sig/15 px-2.5 py-1 font-medium text-screen-sig"
        >
          <Bell className="size-3.5" strokeWidth={1.8} aria-hidden />
          <span>{pt ? "Enviar" : "Send"}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            tocarClique("tick");
            setDups((d) => d + 1);
            setMsg(pt ? "Aviso repetido bloqueado automaticamente." : "Duplicate notice blocked automatically.");
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-screen-line bg-screen-2 px-2.5 py-1 font-medium text-screen-ink hover:border-screen-amber"
        >
          <Copy className="size-3.5 text-screen-muted" strokeWidth={1.7} aria-hidden />
          <span>{pt ? "Repetir" : "Duplicate"}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            tocarClique(up ? "alerta" : "forte");
            setUp((v) => !v);
            setMsg(
              up
                ? pt
                  ? "Fila derrubada. Novos avisos ficam guardados."
                  : "Queue dropped. New notices stay queued in DB."
                : pt
                  ? "Fila religada. Clique em Reenviar."
                  : "Queue restored. Click Replay.",
            );
          }}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 font-medium ${
            up
              ? "border-screen-hot/60 bg-screen-hot/15 text-screen-hot"
              : "border-screen-sig/60 bg-screen-sig/15 text-screen-sig"
          }`}
        >
          {up ? (
            <ZapOff className="size-3.5" strokeWidth={1.8} aria-hidden />
          ) : (
            <Zap className="size-3.5" strokeWidth={1.8} aria-hidden />
          )}
          <span>{up ? (pt ? "Derrubar fila" : "Drop queue") : pt ? "Religar" : "Restore"}</span>
        </button>
        {pend > 0 && up && (
          <button
            type="button"
            onClick={() => {
              tocarClique("ok");
              setEntregues(salvos);
              setMsg(pt ? `${pend} aviso(s) pendente(s) entregue(s)!` : `${pend} pending notice(s) delivered!`);
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-screen-amber bg-screen-amber/20 px-2.5 py-1 font-medium text-screen-amber"
          >
            <RefreshCw className="size-3.5" strokeWidth={1.8} aria-hidden />
            <span>{pt ? `Reenviar (${pend})` : `Replay (${pend})`}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 text-center tabular">
        <div className="rounded-lg border border-screen-line bg-screen-2 p-2.5">
          <div className="inline-flex items-center gap-1 text-[11px] text-screen-muted">
            <Database className="size-3" strokeWidth={1.7} aria-hidden />
            <span>{pt ? "Banco" : "Database"}</span>
          </div>
          <div className="mt-1 font-display text-2xl font-light text-screen-sig">{salvos}</div>
          <div className="text-[11px] text-screen-muted">{pt ? "salvos" : "saved"}</div>
        </div>
        <div
          className={`rounded-lg border p-2.5 transition-colors ${
            up
              ? "border-screen-line bg-screen-2"
              : "border-dashed border-screen-hot bg-screen-hot/10"
          }`}
        >
          <div className="text-[11px] text-screen-muted">{pt ? "Fila" : "Queue"}</div>
          <div
            className={`mt-1 text-sm font-semibold leading-8 ${
              up ? "text-screen-sig" : "text-screen-hot"
            }`}
          >
            {up ? (pt ? "No ar" : "Online") : pt ? "Parada" : "Down"}
          </div>
          <div className="text-[11px] text-screen-amber">
            {pend} {pt ? "na espera" : "waiting"}
          </div>
        </div>
        <div className="rounded-lg border border-screen-line bg-screen-2 p-2.5">
          <div className="inline-flex items-center gap-1 text-[11px] text-screen-muted">
            <Smartphone className="size-3" strokeWidth={1.7} aria-hidden />
            <span>{pt ? "Entregues" : "Delivered"}</span>
          </div>
          <div className="mt-1 font-display text-2xl font-light text-screen-ink">{entregues}</div>
          <div className="text-[11px] text-screen-muted">
            {dups} {pt ? "repetidos" : "blocked"}
          </div>
        </div>
      </div>

      <div className="border-t border-screen-line pt-2 text-xs text-screen-amber">
        {msg}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 04 · ATLASLEAF — Nível de Confiança                                        */
/* -------------------------------------------------------------------------- */
const CURVA_MINI = [
  { t: 40, acc: 95, cov: 100 },
  { t: 57, acc: 97, cov: 98 },
  { t: 75, acc: 98, cov: 90 },
  { t: 95, acc: 99, cov: 69 },
];

function interpMini(t: number) {
  for (let i = 0; i < CURVA_MINI.length - 1; i++) {
    const a = CURVA_MINI[i];
    const b = CURVA_MINI[i + 1];
    if (t >= a.t && t <= b.t) {
      const f = (t - a.t) / (b.t - a.t);
      return {
        acc: Math.round(a.acc + (b.acc - a.acc) * f),
        cov: Math.round(a.cov + (b.cov - a.cov) * f),
      };
    }
  }
  return CURVA_MINI[CURVA_MINI.length - 1];
}

function LabAtlasMini({ idioma }: { idioma: Idioma }) {
  const pt = idioma === "pt";
  const [limiar, setLimiar] = useState(57);
  const { acc, cov } = interpMini(limiar);

  const exemplos = [
    { nome: pt ? "Ferrugem asiática" : "Asian rust", p: 94, ok: true },
    { nome: pt ? "Folha sadia (difícil)" : "Healthy leaf (tricky)", p: 61, ok: false },
    { nome: pt ? "Foto ambígua" : "Ambiguous photo", p: 52, ok: false },
  ];

  return (
    <div className="flex h-full flex-col justify-between gap-2.5 p-4 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-screen-muted">
          {pt ? "Exigência mínima" : "Minimum confidence"}:{" "}
          <strong className="font-medium text-screen-ink tabular">{limiar}%</strong>
        </span>
        <button
          type="button"
          onClick={() => {
            tocarClique("forte");
            setLimiar(57);
          }}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-screen-line px-2 py-0.5 text-[11px] font-medium text-screen-amber hover:border-screen-amber"
        >
          <Target className="size-3" strokeWidth={1.8} aria-hidden />
          <span>{pt ? "Ideal" : "Default"}</span>
        </button>
      </div>

      <input
        type="range"
        min={40}
        max={95}
        step={1}
        value={limiar}
        aria-label={pt ? "Exigência mínima do modelo" : "Model confidence threshold"}
        onChange={(e) => {
          const v = Number(e.target.value);
          if (Math.abs(v - limiar) >= 4) tocarClique("tick");
          setLimiar(v);
        }}
        className="field-range"
      />

      <div className="grid grid-cols-3 gap-2 text-center tabular">
        <div className="rounded-lg border border-screen-line bg-screen-2 py-1.5">
          <div className="text-sm font-medium text-screen-sig">{acc}%</div>
          <div className="text-[11px] text-screen-muted">{pt ? "acerto" : "accuracy"}</div>
        </div>
        <div className="rounded-lg border border-screen-line bg-screen-2 py-1.5">
          <div className="text-sm font-medium text-screen-ink">{cov}%</div>
          <div className="text-[11px] text-screen-muted">{pt ? "automático" : "automatic"}</div>
        </div>
        <div className="rounded-lg border border-screen-line bg-screen-2 py-1.5">
          <div className="text-sm font-medium text-screen-hot">{100 - cov}%</div>
          <div className="text-[11px] text-screen-muted">{pt ? "revisão" : "review"}</div>
        </div>
      </div>

      <ul className="space-y-1.5">
        {exemplos.map((ex) => {
          const aceito = ex.p >= limiar;
          return (
            <li
              key={ex.nome}
              className="flex items-center justify-between gap-2 rounded-lg border border-screen-line bg-screen-2/70 px-3 py-1.5 text-xs"
            >
              <span className="truncate text-screen-ink">{ex.nome}</span>
              <span
                className={`inline-flex shrink-0 items-center gap-1 text-[11px] font-medium ${
                  !aceito
                    ? "text-screen-amber"
                    : ex.ok
                      ? "text-screen-sig"
                      : "text-screen-hot"
                }`}
              >
                {!aceito ? (
                  <>
                    <Eye className="size-3.5" strokeWidth={1.8} aria-hidden />
                    <span>{pt ? "Revisar" : "Review"}</span>
                  </>
                ) : ex.ok ? (
                  <>
                    <CheckCircle2 className="size-3.5" strokeWidth={1.8} aria-hidden />
                    <span>{pt ? "Correto" : "Correct"}</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="size-3.5" strokeWidth={1.8} aria-hidden />
                    <span>{pt ? "Passou erro" : "Missed"}</span>
                  </>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 05 · ARGOS-NDVI — Mapa Interativo da Lavoura                               */
/* -------------------------------------------------------------------------- */
function LabArgosMini({ idioma }: { idioma: Idioma }) {
  const pt = idioma === "pt";
  const [nublada, setNublada] = useState(false);
  const [scl, setScl] = useState(true);
  const [filtroMin, setFiltroMin] = useState(true);

  const dados = useMemo(() => {
    const cols = 12;
    const rows = 5;
    const cells: Array<{ v: number; cloud: boolean }> = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const base = (c / (cols - 1)) * 0.52 + 0.22 + (r === 4 && c < 4 ? -0.2 : 0);
        const speck = (r === 1 && c === 8) || (r === 3 && c === 6) || (r === 2 && c === 3);
        const cloudSmall =
          (r === 1 && c === 9) ||
          (r === 1 && c === 10) ||
          (r === 2 && c === 9) ||
          (r === 0 && c === 2);
        const cloudBig = r >= 1 && r <= 3 && c >= 3 && c <= 7;
        const cloud = nublada ? cloudSmall || cloudBig : cloudSmall;
        const raw = speck && !filtroMin ? 0.08 : base;
        cells.push({ v: cloud && !scl ? 0.05 : raw, cloud });
      }
    }
    const maskCount = scl ? cells.filter((x) => x.cloud).length : 0;
    const pct = Math.round((maskCount / cells.length) * 100);
    return { cells, pct, descartada: scl && pct > 10 };
  }, [nublada, scl, filtroMin]);

  return (
    <div className="flex h-full flex-col justify-between gap-2.5 p-4 text-xs">
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => {
            tocarClique("forte");
            setNublada((v) => !v);
          }}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${
            nublada
              ? "border-screen-hot bg-screen-hot/15 text-screen-hot"
              : "border-screen-sig/60 bg-screen-sig/15 text-screen-sig"
          }`}
        >
          {nublada ? (
            <Cloud className="size-3.5" strokeWidth={1.8} aria-hidden />
          ) : (
            <Sun className="size-3.5" strokeWidth={1.8} aria-hidden />
          )}
          <span>{nublada ? (pt ? "Dia nublado" : "Cloudy") : pt ? "Dia limpo" : "Clear"}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            tocarClique("suave");
            setScl((v) => !v);
          }}
          className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium ${
            scl ? "border-screen-amber text-screen-amber" : "border-screen-line text-screen-muted"
          }`}
        >
          <Filter className="size-3.5" strokeWidth={1.7} aria-hidden />
          <span>{pt ? "Nuvens" : "Clouds"}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            tocarClique("suave");
            setFiltroMin((v) => !v);
          }}
          className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium ${
            filtroMin ? "border-screen-sig text-screen-sig" : "border-screen-line text-screen-muted"
          }`}
        >
          <Sparkles className="size-3.5" strokeWidth={1.7} aria-hidden />
          <span>{pt ? "Suavizar" : "Smooth"}</span>
        </button>
      </div>

      <div className="grid grid-cols-12 gap-1 rounded-lg border border-screen-line bg-screen-2/80 p-2.5">
        {dados.cells.map((cell, i) => {
          if (scl && cell.cloud) {
            return (
              <div
                key={i}
                className="aspect-square rounded-[2px] border border-screen-hot/70"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(255,107,74,0.5) 2px, rgba(255,107,74,0.5) 3px)",
                }}
              />
            );
          }
          const cor =
            cell.v < 0.2
              ? "#ff6b4a"
              : cell.v < 0.38
                ? "#f4b84c"
                : cell.v < 0.56
                  ? "rgba(108,240,160,0.56)"
                  : "#6cf0a0";
          return (
            <div
              key={i}
              className={`aspect-square rounded-[2px] transition-opacity ${
                dados.descartada ? "opacity-25" : "opacity-95"
              }`}
              style={{ backgroundColor: cor }}
            />
          );
        })}
      </div>

      <div className="border-t border-screen-line pt-2 text-xs">
        <span className={dados.descartada ? "text-screen-hot" : "text-screen-sig"}>
          {dados.descartada
            ? pt
              ? `Imagem ignorada (${dados.pct}% de nuvem) — busca uma data mais limpa.`
              : `Image skipped (${dados.pct}% cloud) — falls back to a clearer date.`
            : pt
              ? `Área pronta para análise (${dados.pct}% mascarado por nuvem).`
              : `Plot ready for analysis (${dados.pct}% masked by cloud).`}
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 06 · LLM-BENCH — Comparador do Piloto                                      */
/* -------------------------------------------------------------------------- */
const PILOTO_MINI = [
  { id: "Opus", lang: "Go", tempo: 197, custo: 0.65, testes: 10, ok: true },
  { id: "Sol", lang: "Python", tempo: 375, custo: 0.28, testes: 3, ok: true },
  { id: "Astra", lang: "Python", tempo: 367, custo: 0.95, testes: 14, ok: true },
  { id: "Muse", lang: "Python", tempo: 602, custo: 0.63, testes: 0, ok: true },
  { id: "MiMo", lang: "vazio", tempo: 958, custo: 0, testes: 0, ok: false },
];

function LabLlmBenchMini({ idioma }: { idioma: Idioma }) {
  const pt = idioma === "pt";
  const [modo, setModo] = useState<"tempo" | "custo" | "testes" | "mimo">("tempo");
  const max = modo === "tempo" ? 958 : modo === "custo" ? 0.95 : 14;

  return (
    <div className="flex h-full flex-col justify-between gap-2.5 p-4 text-xs">
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ["tempo", pt ? "Tempo" : "Time"],
            ["custo", pt ? "Custo" : "Cost"],
            ["testes", pt ? "Testes" : "Tests"],
            ["mimo", pt ? "Caso curioso" : "Edge case"],
          ] as const
        ).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              tocarClique("suave");
              setModo(k);
            }}
            className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-medium ${
              modo === k
                ? k === "mimo"
                  ? "border-screen-hot bg-screen-hot/15 text-screen-hot"
                  : "border-screen-sig bg-screen-sig/15 text-screen-sig"
                : "border-screen-line text-screen-muted hover:text-screen-ink"
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {modo === "mimo" ? (
        <div className="rounded-lg border border-screen-hot/45 bg-screen-hot/10 p-3.5 text-xs leading-relaxed">
          <div className="inline-flex items-center gap-1.5 font-semibold text-screen-hot">
            <AlertTriangle className="size-4" strokeWidth={1.8} aria-hidden />
            <span>{pt ? "Pensou demais e não salvou nada" : "Overthought and saved zero files"}</span>
          </div>
          <p className="mt-1.5 text-screen-ink">
            {pt
              ? "Nas duas tentativas, o modelo MiMo escreveu e revisou o código inteiro só no raciocínio interno até bater o limite — encerrando sem criar um único arquivo."
              : "In both runs, MiMo drafted and revised the entire codebase inside private reasoning until hitting its output limit — exiting without creating a single file."}
          </p>
        </div>
      ) : (
        <div className="space-y-2 tabular">
          {PILOTO_MINI.map((p) => {
            const val = p[modo];
            const pct = val > 0 ? Math.max(5, (val / max) * 100) : 0;
            const txt =
              modo === "tempo"
                ? `${Math.round(p.tempo / 60)} min`
                : modo === "custo"
                  ? p.custo === 0
                    ? pt
                      ? "grátis"
                      : "free"
                    : `US$ ${p.custo.toFixed(2)}`
                  : `${p.testes}`;
            return (
              <div key={p.id}>
                <div className="flex justify-between text-xs">
                  <span className="text-screen-ink">
                    <strong className="font-medium">{p.id}</strong>{" "}
                    <span className="text-screen-muted">· {p.lang}</span>
                  </span>
                  <span className={p.ok ? "text-screen-sig" : "text-screen-hot"}>{txt}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-screen-2">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: p.ok ? (p.id === "Opus" ? "#6cf0a0" : "#f4b84c") : "#ff6b4a",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="border-t border-screen-line pt-2 text-xs text-screen-muted">
        {pt
          ? "Dados do teste piloto · 4 de 5 agentes passaram em tudo."
          : "Pilot run data · 4 of 5 agents passed every check."}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 07 · ENKI — Mini Timer Funcional                                           */
/* -------------------------------------------------------------------------- */
const ACENTOS = ["#6cf0a0", "#ff6b4a", "#f4b84c", "#5ad2f4", "#c59bff"];
const FAIXAS = [
  "Porcupine Tree — Trains",
  "Alice in Chains — Nutshell",
  "Pearl Jam — Black",
  "Dream Theater — Pull Me Under",
  "Led Zeppelin — No Quarter",
];

function LabEnkiMini({ idioma }: { idioma: Idioma }) {
  const pt = idioma === "pt";
  const [fase, setFase] = useState<"foco" | "pausa">("foco");
  const total = fase === "foco" ? 25 * 60 : 5 * 60;
  const [seg, setSeg] = useState(25 * 60);
  const [rodando, setRodando] = useState(false);
  const [acento, setAcento] = useState(ACENTOS[0]);
  const [faixaIdx, setFaixaIdx] = useState(0);

  useEffect(() => {
    if (!rodando) return;
    const id = window.setInterval(() => {
      setSeg((s) => {
        if (s <= 1) {
          setRodando(false);
          tocarClique("ok");
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [rodando]);

  const mm = String(Math.floor(seg / 60)).padStart(2, "0");
  const ss = String(seg % 60).padStart(2, "0");
  const prog = 1 - seg / total;
  const r = 26;
  const circ = 2 * Math.PI * r;

  return (
    <div className="flex h-full flex-col justify-between gap-3 p-4 text-xs">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex gap-1.5">
          {(["foco", "pausa"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => {
                tocarClique("suave");
                setFase(f);
                setRodando(false);
                setSeg(f === "foco" ? 25 * 60 : 5 * 60);
              }}
              className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-medium ${
                fase === f
                  ? "border-screen-ink text-screen-ink"
                  : "border-screen-line text-screen-muted hover:text-screen-ink"
              }`}
            >
              {f === "foco" ? (pt ? "Foco" : "Focus") : pt ? "Pausa" : "Break"}
            </button>
          ))}
        </div>
        {/* Amostras reais de cor do tema do app */}
        <div className="flex items-center gap-1.5">
          {ACENTOS.map((cor) => (
            <button
              key={cor}
              type="button"
              aria-label={pt ? `Mudar cor para ${cor}` : `Switch accent color to ${cor}`}
              onClick={() => {
                tocarClique("tick");
                setAcento(cor);
              }}
              className={`size-3.5 cursor-pointer rounded-[4px] transition-transform ${
                acento === cor ? "scale-110 ring-1 ring-screen-ink" : "opacity-55 hover:opacity-100"
              }`}
              style={{ backgroundColor: cor }}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 py-1">
        <div className="flex items-center gap-3.5">
          <svg viewBox="0 0 64 64" className="size-16 shrink-0" aria-hidden>
            <circle cx="32" cy="32" r={r} fill="none" stroke="rgba(151,178,164,0.22)" strokeWidth="3.2" />
            <circle
              cx="32"
              cy="32"
              r={r}
              fill="none"
              stroke={acento}
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - prog)}
              transform="rotate(-90 32 32)"
            />
          </svg>
          <div>
            <div className="font-display text-3xl font-light tracking-tight text-screen-ink tabular">
              {mm}:{ss}
            </div>
            <div className="text-xs" style={{ color: acento }}>
              {rodando ? (pt ? "Em andamento" : "Running") : pt ? "Pronto" : "Ready"}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              tocarClique("forte");
              if (seg === 0) setSeg(total);
              setRodando((v) => !v);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-screen"
            style={{ backgroundColor: acento }}
          >
            {rodando ? (
              <Pause className="size-3.5" strokeWidth={2} aria-hidden />
            ) : (
              <Play className="size-3.5" strokeWidth={2} aria-hidden />
            )}
            <span>{rodando ? (pt ? "Pausar" : "Pause") : pt ? "Iniciar" : "Start"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              tocarClique("suave");
              setRodando(false);
              setSeg(total);
            }}
            aria-label={pt ? "Reiniciar timer" : "Reset timer"}
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-screen-line text-screen-muted hover:text-screen-ink"
          >
            <RotateCcw className="size-3.5" strokeWidth={1.7} aria-hidden />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 rounded-lg border border-screen-line bg-screen-2/80 px-3 py-2 text-xs">
        <span className="inline-flex min-w-0 items-center gap-2 text-screen-ink">
          <Music className="size-3.5 shrink-0 text-screen-muted" strokeWidth={1.7} aria-hidden />
          <span className="truncate">{FAIXAS[faixaIdx]}</span>
        </span>
        <button
          type="button"
          onClick={() => {
            tocarClique("tick");
            setFaixaIdx((i) => (i + 1) % FAIXAS.length);
          }}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-screen-muted hover:text-screen-ink"
          aria-label={pt ? "Próxima faixa" : "Next track"}
        >
          <SkipForward className="size-3.5" strokeWidth={1.75} aria-hidden />
        </button>
      </div>
    </div>
  );
}

export function LabCompacto({ slug, idioma }: { slug: string; idioma: Idioma }) {
  switch (slug) {
    case "hortifruti-santa-luzia":
      return <LabHortifruti idioma={idioma} />;
    case "rodagem":
      return <LabRodagem idioma={idioma} />;
    case "biblioo":
      return <LabBibliooMini idioma={idioma} />;
    case "atlasleaf":
      return <LabAtlasMini idioma={idioma} />;
    case "argos-ndvi":
      return <LabArgosMini idioma={idioma} />;
    case "llm-bench":
      return <LabLlmBenchMini idioma={idioma} />;
    case "enki":
      return <LabEnkiMini idioma={idioma} />;
    default:
      return null;
  }
}
