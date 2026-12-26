"use client";

import { useEffect, useRef, type ReactElement } from "react";
import { textos, type Idioma } from "@/lib/i18n";

type Rotulos = (typeof textos)[Idioma]["diagrama"];

// 1m · Hortifruti: dois extratos PDF normalizados num formato único
function Hortifruti({ t }: { t: Rotulos }) {
  const casadas = [
    { de: 86, para: 60 },
    { de: 124, para: 108 },
    { de: 152, para: 156 },
  ];
  return (
    <>
      <rect className="d-line" x="62" y="42" width="124" height="162" />
      <path className="d-soft" d="M80 66h86M80 86h60M80 105h86M80 124h60M80 142h86M80 162h64M80 182h80" />
      <text className="d-lbl" x="62" y="32">{t.extrato}</text>
      <text className="d-lbl" x="308" y="32">{t.lancamentos}</text>
      {casadas.map(({ de, para }, i) => (
        <path
          key={de}
          className="d-acc-line d-match"
          pathLength={1}
          style={{ animationDelay: `${i * 0.45}s` }}
          d={`M186 ${de}C246 ${de} 246 ${para} 302 ${para}`}
        />
      ))}
      <path className="d-soft d-orfao" d="M186 182C246 182 246 196 302 196" strokeDasharray="3 5" />
      {casadas.map(({ para }, i) => (
        <circle key={para} className="d-hit" style={{ animationDelay: `${i * 0.45}s` }} cx="310" cy={para} r="4.2" />
      ))}
      <circle cx="310" cy="196" r="4.2" fill="none" stroke="var(--screen-muted)" />
      <path className="d-soft" d="M324 60h98M324 108h82M324 156h98M324 196h64" />
    </>
  );
}

// 12km · Rodagem: gravação offline no SQLite → sync em lote → frete × fazenda
function Rodagem({ t }: { t: Rotulos }) {
  return (
    <>
      {/* App offline + SQLite */}
      <rect className="d-line" x="48" y="64" width="90" height="114" rx="8" />
      <rect className="d-fill-soft" x="60" y="96" width="66" height="62" />
      <path className="d-soft" d="M68 112h50M68 128h38M68 144h44" />
      <path className="d-acc-line" d="M76 80l10-6M94 74l-10 10" />
      <text className="d-lbl-acc" x="93" y="54" textAnchor="middle">{t.semSinal}</text>
      <text className="d-lbl" x="93" y="196" textAnchor="middle">{t.filaLocal}</text>

      {/* Ponte intermitente → sync */}
      <path className="d-soft" d="M138 121h88" strokeDasharray="4 4" />
      <path className="d-ponte" d="M142 121h82" />
      <text className="d-lbl" x="182" y="108" textAnchor="middle">{t.syncLote}</text>

      {/* Partículas idempotentes em lote (atrás da caixa da API) */}
      <circle className="d-acc" r="3.8">
        <animateMotion dur="3.4s" repeatCount="indefinite" path="M138 121H264C320 121 324 77 360 77" />
      </circle>
      <circle className="d-dot" r="3.4" visibility="hidden">
        <set attributeName="visibility" to="visible" begin="1.1s" />
        <animateMotion dur="3.4s" begin="1.1s" repeatCount="indefinite" path="M138 121H264C320 121 324 165 360 165" />
      </circle>

      {/* OpenAPI / API central (fundo opaco para as partículas passarem por trás) */}
      <rect x="226" y="88" width="76" height="66" fill="var(--screen)" stroke="var(--screen-ink)" strokeWidth="1.35" />
      <text className="d-lbl" x="264" y="118" textAnchor="middle">API</text>
      <text className="d-lbl" x="264" y="132" textAnchor="middle">OpenAPI</text>

      {/* Bifurcação Frete (margem) × Fazenda (custo) */}
      <path className="d-soft" d="M302 121c28 0 28-44 58-44M302 121c28 0 28 44 58 44" />
      <rect className="d-line" x="360" y="56" width="76" height="42" />
      <path className="d-acc-line" d="M372 84l14-12 10 6 18-14" />
      <rect className="d-line" x="360" y="144" width="76" height="42" />
      <path className="d-soft" d="M372 165h52M372 174h34" />
      <text className="d-lbl" x="398" y="206" textAnchor="middle">{t.freteFazenda}</text>
    </>
  );
}

// 10ms · Biblioo: persiste antes do fanout SSE/FCM
function Biblioo({ t }: { t: Rotulos }) {
  return (
    <>
      <ellipse className="d-line" cx="84" cy="96" rx="28" ry="9" />
      <path className="d-line" d="M56 96v48M112 96v48M56 144a28 9 0 0 0 56 0" />
      <circle className="d-acc" cx="84" cy="122" r="4">
        <animate attributeName="r" values="0;6;0;0" keyTimes="0;.15;.3;1" dur="2.8s" repeatCount="indefinite" />
      </circle>
      <path className="d-soft" d="M116 120H186" />
      <rect className="d-line" x="192" y="106" width="26" height="26" transform="rotate(45 205 119)" />
      <path className="d-soft" d="M224 119c30 0 30-48 62-48M224 119c30 0 30 50 62 50" />
      <g className="d-line">
        {[63, 161].map((y) =>
          [294, 311, 328].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="11" height="16" />),
        )}
      </g>
      <path className="d-soft" d="M346 71h38M346 169h48" />
      <rect className="d-line" x="386" y="50" width="60" height="40" />
      <path className="d-line" d="M408 98h16" />
      <rect className="d-line" x="398" y="142" width="30" height="54" rx="7" />
      <text className="d-lbl" x="84" y="176" textAnchor="middle">{t.banco}</text>
      <text className="d-lbl" x="205" y="164" textAnchor="middle">exchange</text>
      <text className="d-lbl" x="416" y="114" textAnchor="middle">{t.web}</text>
      <text className="d-lbl" x="413" y="214" textAnchor="middle">{t.mobile}</text>
      <circle className="d-acc" r="4" visibility="hidden">
        <set attributeName="visibility" to="visible" begin="0.4s" />
        <animateMotion
          dur="2.8s"
          begin="0.4s"
          repeatCount="indefinite"
          calcMode="linear"
          keyPoints="0;0;1"
          keyTimes="0;.12;1"
          path="M116 120H205C255 119 255 71 286 71H384"
        />
      </circle>
      <circle className="d-dot" r="3.5" visibility="hidden">
        <set attributeName="visibility" to="visible" begin="0.4s" />
        <animateMotion
          dur="2.8s"
          begin="0.4s"
          repeatCount="indefinite"
          calcMode="linear"
          keyPoints="0;0;1"
          keyTimes="0;.12;1"
          path="M116 120H205C255 119 255 169 286 169H396"
        />
      </circle>
    </>
  );
}

// 10cm · AtlasLeaf: folha + varredura + limiar 0,565 com abstenção
function AtlasLeaf({ t }: { t: Rotulos }) {
  const tempos = "0;.2;.45;.5;.7;.95;1";
  return (
    <>
      <path className="d-soft" d="M154 48V32h16M326 48V32h-16M154 192v16h16M326 192v16h-16" />
      <path className="d-line" d="M240 42c54 24 64 90 0 154-64-64-54-130 0-154z" />
      <path className="d-soft" d="M240 52c2 46 2 90 0 136M241 98c15 5 26 15 33 25M240 134c-14 5-25 14-31 24" />
      <circle className="d-acc" cx="260" cy="106" r="3" opacity=".85" />
      <circle className="d-acc" cx="228" cy="144" r="2.4" opacity=".7" />
      <circle className="d-acc" cx="250" cy="158" r="2" opacity=".6" />
      <line className="d-acc-line" x1="164" y1="0" x2="316" y2="0" opacity=".7" transform="translate(0 44)">
        <animateTransform attributeName="transform" type="translate" values="0 44;0 194;0 44" dur="3.2s" repeatCount="indefinite" />
      </line>
      <rect className="d-line" x="378" y="48" width="12" height="144" />
      <rect className="d-dot" x="380" width="8" y="190" height="0">
        <animate attributeName="height" values="0;120;120;0;50;50;0" keyTimes={tempos} dur="6s" repeatCount="indefinite" />
        <animate attributeName="y" values="190;70;70;190;140;140;190" keyTimes={tempos} dur="6s" repeatCount="indefinite" />
      </rect>
      <path className="d-acc-line" d="M366 108h36" strokeDasharray="3 3" />
      <text className="d-lbl-acc" x="408" y="111">{t.limiar}</text>
      <text className="d-lbl" x="38" y="116" opacity="0">
        {t.confiante[0]}
        <tspan x="38" dy="14">{t.confiante[1]}</tspan>
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;.18;.22;.44;.48;1" dur="6s" repeatCount="indefinite" />
      </text>
      <text className="d-lbl-acc" x="38" y="116" opacity="0">
        {t.abstencao[0]}
        <tspan x="38" dy="14">{t.abstencao[1]}</tspan>
        <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;.68;.72;.94;.98" dur="6s" repeatCount="indefinite" />
      </text>
    </>
  );
}

// 786km · argos-ndvi: janela parcial em COG + máscara SCL sobre talhão
function ArgosNdvi({ t }: { t: Rotulos }) {
  const celulas = [
    [0, 0, 0.2], [1, 0, 0.5], [2, 0, 0.8], [3, 0, 0.8], [4, 0, 0.5], [5, 0, 0.2],
    [0, 1, 0.5], [1, 1, 0.8], [2, 1, 0.8], [3, 1, 0.2], [4, 1, 0.2], [5, 1, 0.5],
    [0, 2, 0.5], [1, 2, 0.8], [2, 2, 0.5], [3, 2, 0.2], [4, 2, 0.5], [5, 2, 0.8],
    [0, 3, 0.2], [1, 3, 0.5], [2, 3, 0.8], [3, 3, 0.8], [4, 3, 0.5], [5, 3, 0.5],
  ];
  const nuvem = new Set(["3-1", "4-1", "3-2"]);
  // Rampa NDVI em falsa-cor (palha → verde-claro → verde fundo); nuvem SCL em cinza hachurado.
  const rampa = (v: number) => (v < 0.35 ? "#d6bf74" : v < 0.65 ? "#93b55e" : "var(--veg-ink)");
  return (
    <>
      {/* Cena grande (não baixada) */}
      <rect className="d-soft" x="52" y="38" width="166" height="164" strokeDasharray="3 4" />
      <text className="d-lbl" x="62" y="54">COG · S2 L2A</text>
      {/* Janela de range request */}
      <rect className="d-acc-line" x="98" y="76" width="84" height="72" />
      <polygon className="d-line" points="108,88 168,84 174,136 116,140" />
      <text className="d-lbl" x="140" y="168" textAnchor="middle">HTTP Range</text>

      {/* Fluxo para leitura SCL */}
      <path className="d-ponte" d="M182 112h82" />
      <text className="d-lbl-acc" x="223" y="102" textAnchor="middle">{t.scl}</text>
      <text className="d-lbl" x="223" y="130" textAnchor="middle">{t.pulaCena}</text>

      {/* Grade de pixels do talhão + máscara SCL */}
      <g transform="translate(272 64)">
        {celulas.map(([cx, cy, op]) => {
          const ehNuvem = nuvem.has(`${cx}-${cy}`);
          const x = cx * 26;
          const y = cy * 26;
          if (ehNuvem) {
            return (
              <g key={`${cx}-${cy}`} className="d-scl">
                <rect x={x} y={y} width="23" height="23" fill="var(--paper-sunk)" stroke="var(--ink-3)" strokeWidth="1" />
                <path
                  d={`M${x} ${y + 8}l15 15M${x} ${y}l23 23M${x + 8} ${y}l15 15`}
                  stroke="var(--ink-2)"
                  strokeWidth="1"
                  fill="none"
                />
              </g>
            );
          }
          return <rect key={`${cx}-${cy}`} x={x} y={y} width="23" height="23" fill={rampa(op)} />;
        })}
        <rect className="d-line" x="-4" y="-4" width="161" height="109" />
      </g>
      <text className="d-lbl" x="350" y="196" textAnchor="middle">{t.talhao}</text>
    </>
  );
}

// 0 · llm-bench: contrato congelado → containers isolados → avaliador 35 checks
function LlmBench({ t }: { t: Rotulos }) {
  const lanes = [
    { y: 66, label: "Opus", pass: true, delay: "0s" },
    { y: 102, label: "Sol", pass: true, delay: "0.35s" },
    { y: 138, label: "Astra", pass: true, delay: "0.7s" },
    { y: 174, label: "MiMo", pass: false, delay: "1.05s" },
  ];
  return (
    <>
      <rect className="d-line" x="44" y="88" width="76" height="64" />
      <path className="d-soft" d="M58 110h48M58 122h36M58 134h42" />
      <text className="d-lbl" x="82" y="78" textAnchor="middle">{t.contrato}</text>

      {/* Caixa de isolamento */}
      <rect className="d-soft" x="166" y="42" width="142" height="156" strokeDasharray="3 4" />
      <text className="d-lbl" x="237" y="32" textAnchor="middle">{t.sandbox}</text>

      {lanes.map((lane) => (
        <g key={lane.label}>
          <path className="d-soft" d={`M120 120C144 120 144 ${lane.y} 180 ${lane.y}`} />
          <rect
            className={lane.pass ? "d-line" : "d-acc-line"}
            x="180"
            y={lane.y - 11}
            width="112"
            height="22"
           
          />
          <text className={lane.pass ? "d-lbl" : "d-lbl-acc"} x="190" y={lane.y + 3}>
            {lane.label}
          </text>
          <text className={lane.pass ? "d-lbl" : "d-lbl-acc"} x="282" y={lane.y + 3} textAnchor="end">
            {lane.pass ? "tar" : "0 B"}
          </text>
          <path
            className={lane.pass ? "d-soft" : "d-acc-line"}
            strokeDasharray={lane.pass ? undefined : "2 4"}
            d={`M292 ${lane.y}h62`}
          />
          {lane.pass ? (
            <circle className="d-dot" r="3" visibility="hidden">
              <set attributeName="visibility" to="visible" begin={lane.delay} />
              <animateMotion
                dur="3.2s"
                begin={lane.delay}
                repeatCount="indefinite"
                path={`M120 120C144 120 144 ${lane.y} 180 ${lane.y}H354`}
              />
            </circle>
          ) : (
            <circle className="d-acc" r="3.4" visibility="hidden">
              <set attributeName="visibility" to="visible" begin={lane.delay} />
              <animateMotion
                dur="3.2s"
                begin={lane.delay}
                repeatCount="indefinite"
                path={`M120 120C144 120 144 ${lane.y} 236 ${lane.y}`}
              />
              <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.75;.85;1" dur="3.2s" begin={lane.delay} repeatCount="indefinite" />
            </circle>
          )}
        </g>
      ))}

      {/* Avaliador externo */}
      <rect className="d-line" x="354" y="60" width="84" height="120" />
      <text className="d-lbl" x="396" y="48" textAnchor="middle">{t.avaliador}</text>
      <text className="d-lbl" x="396" y="106" textAnchor="middle">35 S</text>
      <text className="d-lbl" x="396" y="126" textAnchor="middle">0 V · 0 U</text>
      <path className="d-acc-line" d="M372 152h48" />
      <text className="d-lbl-acc" x="396" y="168" textAnchor="middle">GQM</text>
    </>
  );
}

// 0 · Enki: tanque que esvazia no foco + barra de onda/música + SQLite
function Enki({ t }: { t: Rotulos }) {
  const barras = [10, 22, 16, 28, 12, 24, 18, 14];
  return (
    <>
      <rect x="106" y="112" width="92" height="54" fill="var(--screen-sig)" opacity="0.28">
        <animate attributeName="y" values="80;160;160;80" keyTimes="0;0.8;0.85;1" dur="9s" repeatCount="indefinite" />
        <animate attributeName="height" values="86;6;6;86" keyTimes="0;0.8;0.85;1" dur="9s" repeatCount="indefinite" />
      </rect>
      <rect className="d-line" x="106" y="74" width="92" height="92" />
      <text className="d-lbl" x="152" y="117" textAnchor="middle" style={{ fontSize: "14px", fill: "var(--screen-ink)" }}>
        {t.foco}
      </text>
      <text className="d-lbl-acc" x="152" y="133" textAnchor="middle">GPUI</text>

      {/* Cartão de música / MPRIS */}
      <rect className="d-line" x="248" y="64" width="166" height="52" />
      <g transform="translate(264 76)">
        {barras.map((h, i) => (
          <rect
            key={i}
            x={i * 10}
            y={28 - h}
            width="4"
            height={h}
           
            fill={i === 3 ? "var(--screen-hot)" : "var(--screen-sig)"}
          >
            <animate
              attributeName="height"
              values={`${h};${Math.max(6, (h + 10) % 28)};${h}`}
              dur={`${1.6 + (i % 3) * 0.4}s`}
              repeatCount="indefinite"
            />
            <animate
              attributeName="y"
              values={`${28 - h};${28 - Math.max(6, (h + 10) % 28)};${28 - h}`}
              dur={`${1.6 + (i % 3) * 0.4}s`}
              repeatCount="indefinite"
            />
          </rect>
        ))}
      </g>
      <text className="d-lbl" x="343" y="94">{t.musica}</text>

      {/* SQLite heatmap */}
      <rect className="d-line" x="248" y="130" width="166" height="48" />
      <g transform="translate(264 144)">
        {Array.from({ length: 10 }).map((_, col) =>
          [0, 1].map((row) => {
            const ativo = (col * 3 + row) % 4 === 0;
            return (
              <rect
                key={`${col}-${row}`}
                x={col * 13}
                y={row * 12}
                width="9"
                height="8"
               
                fill={ativo ? "var(--screen-amber)" : "var(--screen-sig)"}
                opacity={ativo ? 0.92 : 0.2 + ((col + row) % 3) * 0.16}
              />
            );
          }),
        )}
      </g>
      <text className="d-lbl" x="331" y="198" textAnchor="middle">SQLite · UUID + CSV</text>
      <path className="d-soft" d="M198 120h50" />
    </>
  );
}

// 1m · Business Tec: portais convergindo para login/permissões unificados
function BusinessTec({ t }: { t: Rotulos }) {
  return (
    <>
      <rect className="d-line" x="58" y="64" width="106" height="42" />
      <text className="d-lbl" x="111" y="89" textAnchor="middle">Useligas</text>
      <rect className="d-line" x="58" y="134" width="106" height="42" />
      <text className="d-lbl" x="111" y="159" textAnchor="middle">{t.portais}</text>
      <path className="d-soft" d="M164 85c48 0 48 35 96 35M164 155c48 0 48-35 96-35" />
      <path className="d-soft" d="M370 120h52" />
      <circle className="d-acc" r="3.6">
        <animateMotion dur="3s" repeatCount="indefinite" path="M164 85C212 85 212 120 260 120H422" />
      </circle>
      <circle className="d-dot" r="3.2" visibility="hidden">
        <set attributeName="visibility" to="visible" begin="1.2s" />
        <animateMotion dur="3s" begin="1.2s" repeatCount="indefinite" path="M164 155C212 155 212 120 260 120H422" />
      </circle>
      <rect x="260" y="92" width="110" height="56" fill="var(--screen)" stroke="var(--screen-sig)" strokeWidth="1.55" />
      <text className="d-lbl-acc" x="315" y="124" textAnchor="middle">{t.acessoUnico}</text>
      <circle className="d-line" cx="430" cy="120" r="8" />
    </>
  );
}

// Arquivo · FieldFlow: filas de eventos com duplicado absorvido
function FieldFlow({ t }: { t: Rotulos }) {
  const leiras = [
    "M6 13h9c8 0 8 11 16 11h11",
    "M6 20.5h9c6 0 6 3.5 14 3.5",
    "M6 27.5h9c6 0 6-3.5 14-3.5",
    "M6 35h9c8 0 8-11 16-11",
  ];
  const trajetos = [
    { d: "M6 13h9c8 0 8 11 16 11h11", inicio: "0s" },
    { d: "M6 27.5h9c6 0 6-3.5 14-3.5h13", inicio: "0.8s" },
    { d: "M6 35h9c8 0 8-11 16-11h11", inicio: "1.6s" },
    { d: "M6 20.5h9c6 0 6 3.5 14 3.5h13", inicio: "2.4s" },
  ];
  const repetido = trajetos[3];
  return (
    <>
      <g transform="translate(96 -24) scale(6)">
        {leiras.map((d) => (
          <path key={d} className="d-line" vectorEffect="non-scaling-stroke" d={d} />
        ))}
        {trajetos.map(({ d, inicio }) => (
          <circle key={d} className="d-dot" r=".7" visibility="hidden">
            <set attributeName="visibility" to="visible" begin={inicio} />
            <animateMotion dur="3.2s" begin={inicio} repeatCount="indefinite" path={d} />
          </circle>
        ))}
        <circle className="d-acc" r=".7" visibility="hidden">
          <set attributeName="visibility" to="visible" begin="2.7s" />
          <animateMotion dur="3.2s" begin="2.7s" repeatCount="indefinite" path={repetido.d} />
          <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.55;.62;1" dur="3.2s" begin="2.7s" repeatCount="indefinite" />
          <animate attributeName="r" values=".7;.7;2.2;2.2" keyTimes="0;.55;.62;1" dur="3.2s" begin="2.7s" repeatCount="indefinite" />
        </circle>
      </g>
      <text className="d-lbl" x="132" y="48">{t.eventos}</text>
      <text className="d-lbl" x="348" y="114">{t.contratacao}</text>
    </>
  );
}

// Arquivo · Biblioteca de grafos: duas comunidades e nó-ponte
function Grafos({ t }: { t: Rotulos }) {
  const nos: Array<[number, number]> = [
    [84, 74], [132, 54], [172, 94], [102, 142], [152, 166], [80, 194],
    [322, 60], [388, 82], [402, 154], [336, 174], [298, 122],
  ];
  return (
    <>
      <path
        className="d-soft"
        d="M84 74L132 54L172 94L102 142L84 74M172 94L152 166L102 142L80 194L152 166M322 60L388 82L402 154L336 174L298 122L322 60M388 82L336 174"
      />
      <path className="d-ponte" d="M240 118L172 94M240 118L152 166M240 118L298 122M240 118L322 60" />
      {nos.map(([x, y]) => (
        <circle key={`${x}-${y}`} className="d-dot" cx={x} cy={y} r="3.8" />
      ))}
      <circle className="d-acc" cx="240" cy="118" r="6.5" />
      <circle cx="240" cy="118" r="11" fill="none" stroke="var(--screen-hot)" strokeWidth="1">
        <animate attributeName="r" values="9;21" dur="2.4s" repeatCount="indefinite" />
        <animate attributeName="opacity" values=".8;0" dur="2.4s" repeatCount="indefinite" />
      </circle>
      <text className="d-lbl" x="84" y="220">{t.comunidadeA}</text>
      <text className="d-lbl" x="330" y="206">{t.comunidadeB}</text>
      <text className="d-lbl-acc" x="240" y="90" textAnchor="middle">{t.popularidade}</text>
    </>
  );
}

function Generico() {
  const pontos: Array<[number, number]> = [];
  for (let x = 60; x <= 420; x += 40) for (let y = 45; y <= 195; y += 38) pontos.push([x, y]);
  return (
    <>
      {pontos.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" fill="var(--screen-muted)" />
      ))}
      <path className="d-acc-line" d="M60 195L420 45" opacity=".7" />
    </>
  );
}

const diagramas: Record<string, (props: { t: Rotulos }) => ReactElement> = {
  "hortifruti-santa-luzia": Hortifruti,
  rodagem: Rodagem,
  biblioo: Biblioo,
  atlasleaf: AtlasLeaf,
  "argos-ndvi": ArgosNdvi,
  "llm-bench": LlmBench,
  enki: Enki,
  "business-tec": BusinessTec,
  fieldflow: FieldFlow,
  "biblioteca-de-grafos": Grafos,
};

export function DiagramaVivo({
  slug,
  idioma,
  className = "",
}: {
  slug: string;
  idioma: Idioma;
  className?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg || !window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    svg.pauseAnimations();
    svg.setCurrentTime(1.2);
  }, []);

  const Diagrama = diagramas[slug] ?? Generico;
  return (
    <svg
      ref={ref}
      viewBox="0 0 480 240"
      aria-hidden
      className={`size-full select-none ${className}`}
    >
      <Diagrama t={textos[idioma].diagrama} />
    </svg>
  );
}
