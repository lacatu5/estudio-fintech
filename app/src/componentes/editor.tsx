"use client";
import { useEffect, useRef, useState } from "react";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { cpp } from "@codemirror/lang-cpp";
import { javascript } from "@codemirror/lang-javascript";
import { StandardSQL, sql } from "@codemirror/lang-sql";
import { HighlightStyle, StreamLanguage, bracketMatching, indentOnInput, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { pig } from "@codemirror/legacy-modes/mode/pig";
import { EditorState, Prec } from "@codemirror/state";
import { EditorView, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers, placeholder } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";
import type { Lenguaje } from "@/nucleo/tipos";

const LENGUA = { cpp: () => cpp(), mongo: () => javascript(), hive: () => sql({ dialect: StandardSQL }), pig: () => StreamLanguage.define(pig) };
// Un solo color, el de la asignatura, en distintos pesos: el verde y el rojo se reservan para corregir
const COLORES = HighlightStyle.define([
  { tag: [t.keyword, t.typeName, t.standard(t.name), t.controlKeyword, t.modifier], color: "var(--tinta)", fontWeight: "500" },
  { tag: [t.string, t.number, t.bool, t.null], color: "color-mix(in oklab, var(--tinta) 65%, var(--foreground))" },
  { tag: t.comment, color: "var(--muted-foreground)", fontStyle: "italic" },
]);
const TEMA = EditorView.theme({
  "&": { backgroundColor: "transparent", color: "var(--foreground)", fontSize: "13px" },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": { fontFamily: "var(--font-geist-mono), monospace", lineHeight: "1.65" },
  ".cm-placeholder": { color: "var(--muted-foreground)" },
  ".cm-content": { padding: "12px 0 72px", caretColor: "var(--foreground)" },
  ".cm-line": { padding: "0 16px 0 8px" },
  ".cm-gutters": { backgroundColor: "transparent", border: "none", color: "var(--muted-foreground)" },
  ".cm-lineNumbers .cm-gutterElement": { minWidth: "40px", padding: "0 8px 0 12px" },
  ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "transparent" },
  "&.cm-focused .cm-activeLine, &.cm-focused .cm-activeLineGutter": { backgroundColor: "color-mix(in oklab, var(--tinta) 7%, transparent)" },
  ".cm-cursor": { borderLeftColor: "var(--foreground)" },
  "&.cm-focused .cm-matchingBracket": { backgroundColor: "color-mix(in oklab, var(--tinta) 22%, transparent)" },
});

export function Editor({ valor, lengua, nombre, alCambiar, alEjecutar, alSalir }: { valor: string; lengua: Lenguaje; nombre: string; alCambiar: (v: string) => void; alEjecutar: () => void; alSalir: () => void }) {
  const caja = useRef<HTMLDivElement>(null), vista = useRef<EditorView>(null), f = useRef({ alCambiar, alEjecutar, alSalir }), primero = useRef(valor);
  useEffect(() => { f.current = { alCambiar, alEjecutar, alSalir }; });
  useEffect(() => {
    const v = new EditorView({
      parent: caja.current!,
      state: EditorState.create({
        doc: primero.current,
        extensions: [
          Prec.highest(keymap.of([{ key: "Mod-Enter", run: () => { f.current.alEjecutar(); return true; } }])),
          lineNumbers(), placeholder("Escribe aquí tu código"), history(), highlightActiveLine(), highlightActiveLineGutter(), indentOnInput(), bracketMatching(), indentUnit.of(lengua === "cpp" ? "    " : "  "),
          keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]), LENGUA[lengua](), syntaxHighlighting(COLORES), TEMA,
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({ "aria-label": nombre, spellcheck: "false", autocorrect: "off", autocapitalize: "off" }),
          EditorView.updateListener.of((u) => { if (u.docChanged) f.current.alCambiar(u.state.doc.toString()); }),
          EditorView.domEventHandlers({ blur: () => { f.current.alSalir(); } }),
        ],
      }),
    });
    vista.current = v;
    return () => v.destroy();
  }, [lengua, nombre]);
  // Solo cuando el texto cambia desde fuera, como al restaurar
  useEffect(() => {
    const v = vista.current;
    if (v && v.state.doc.toString() !== valor) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: valor } });
  }, [valor]);
  const [primeroVacio] = useState(!valor.trim());
  return <div ref={caja} style={{ minHeight: Math.max(valor.split("\n").length, primeroVacio ? 10 : 1) * 21.45 + 24 }} />;
}
