/* ============================================================
   Formatação de texto e código das perguntas
   ------------------------------------------------------------
   Nada aqui altera o conteúdo das questões: o texto do JSON é
   apenas escapado e, quando `code` está ligado, os trechos que
   são código ganham marcação (<pre>/<code>) e realce de sintaxe.
   ============================================================ */
(function (root) {
  'use strict';

  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ──────────────────────────────────────────
     Classificação: o que é código?
     ────────────────────────────────────────── */
  const CODE_LINE_END = /[;{}]\s*$/;
  const CODE_LINE_START = /^(\s{2,}\S|@[A-Za-z]|<\/?[A-Za-z][\w:-]*[\s>\/]|\/\/|\/\*)/;

  function isCodeLine(line) {
    return CODE_LINE_END.test(line) || CODE_LINE_START.test(line);
  }

  /** Divide o enunciado em blocos de texto e de código. */
  function splitQuestion(text) {
    const parts = [];
    const push = (type, value) => {
      const last = parts[parts.length - 1];
      // blocos de código vizinhos (separados por linha em branco) são um só
      if (type === 'code' && last && last.type === 'code') last.value += '\n\n' + value;
      else parts.push({ type, value });
    };

    text.split(/\n{2,}/).forEach(para => {
      const lines = para.split('\n');
      if (lines.length === 1) {
        push(isCodeLine(para) ? 'code' : 'text', para);
        return;
      }
      if (!lines.some(isCodeLine)) {
        push('text', para);
        return;
      }
      // rótulo antes do trecho ("Custom controller code:")
      if (/:\s*$/.test(lines[0]) && !isCodeLine(lines[0])) {
        push('text', lines[0]);
        push('code', lines.slice(1).join('\n'));
      } else {
        push('code', para);
      }
    });
    return parts;
  }

  /** Uma alternativa inteira é código? */
  function isCodeOption(t) {
    if (t.includes('\n')) return true;
    if (/^@[A-Za-z]/.test(t)) return true;                                   // @AuraEnabled
    if (/^<[A-Za-z][\w:-]*[\s\S]*>$/.test(t)) return true;                   // <apex:page ...>
    if (/[;}]$/.test(t)) return true;                                        // instruções
    if (/^\[?(SELECT|FIND)\s/.test(t)) return true;                          // SOQL / SOSL
    if (/^(public|private|global|protected|webservice|trigger|import|new|throw)\s/.test(t)) return true;
    if (/^(insert|update|upsert|delete|undelete|merge)\s+\w+\.?$/.test(t)) return true;
    if (/^[A-Za-z_$][\w$]*(\.[\w$]+)*\([^()]*\)$/.test(t)) return true;            // Database.insert(records, false)
    if (/^\S+$/.test(t) && /[A-Za-z]/.test(t) && (/\w\(/.test(t) || /\w\.\w/.test(t) || /^\$/.test(t))) return true; // emit(), a.b.c()
    return false;
  }

  /* ──────────────────────────────────────────
     Código em linha, dentro de texto corrido
     ────────────────────────────────────────── */
  const INLINE = new RegExp([
    /<([A-Za-z][\w:-]*)(?:\s[^<>]*)?>[^<>]*<\/\1>/,                          // <isExposed>true</isExposed>
    /<\/?[A-Za-z][\w:-]*(?:\s[^<>]*)?\/?>/,                                  // <apex:message>
    /\b(?:List|Set|Map)<[\w<>, ]+>/,                                         // List<Account>
    /@[A-Za-z]\w*(?:\s?\(\s?\w+\s?=[^()]*\))?/,                              // @AuraEnabled(cacheable=true)
    /\$[A-Za-z]\w*(?:\.\w+)+/,                                               // $Lightning.use
    /\bif \(.*\)/,                                                           // if (Schema...isUpdateable())
    /\b[A-Za-z_][\w$]*(?:\([^()]*\))?(?:\.[A-Za-z_$][\w$-]*(?:\([^()]*\))?)+/, // System.debug(), Trigger.new
    /\b[A-Za-z]\w*__(?:c|r|mdt|e|x|b)\b/,                                    // Order__c
    /\b[A-Za-z_]\w*\((?:'[^']*'|"[^"]*")?\)/,                                // execute(), get('id')
    /\(\w+=\w+\)/,                                                           // (cacheable=true)
    /\b(?:with|without|inherited) sharing\b/,
    /\b[a-z][a-z0-9]*[A-Z]\w*\b/,                                            // camelCase
  ].map(r => r.source).join('|'), 'g');

  const INLINE_SKIP = new Set(['e.g', 'i.e', 'Force.com']);

  function inlineMatches(text) {
    const out = [];
    let m;
    INLINE.lastIndex = 0;
    while ((m = INLINE.exec(text))) {
      const tok = m[0];
      const prev = text[m.index - 1] || '';
      if (INLINE_SKIP.has(tok)) continue;
      if (tok[0] === '@' && /[\w/.]/.test(prev)) continue;                   // e-mails, caminhos
      out.push({ index: m.index, text: tok });
    }
    return out;
  }

  function inlineFormat(text) {
    let html = '';
    let pos = 0;
    inlineMatches(text).forEach(({ index, text: tok }) => {
      html += esc(text.slice(pos, index)) + '<code class="code-inline">' + esc(tok) + '</code>';
      pos = index + tok.length;
    });
    return html + esc(text.slice(pos));
  }

  /* ──────────────────────────────────────────
     Realce de sintaxe (Apex / SOQL / JS / markup)
     ────────────────────────────────────────── */
  const KEYWORDS = new Set((
    'public private global protected static void class interface virtual abstract override extends implements ' +
    'with without sharing new return if else for while do try catch finally throw insert update upsert delete ' +
    'undelete merge trigger on before after webservice final this super instanceof break continue import ' +
    'AND OR NOT IN BY ORDER GROUP ALL FIELDS RETURNING'
  ).split(' '));
  const SOQL_WORDS = /^(select|from|where|limit|like|find)$/i;
  const LITERALS = new Set(['true', 'false', 'null', 'TRUE', 'FALSE', 'True', 'False']);
  const TYPES = new Set((
    'String Integer Boolean Decimal Double Long Date Datetime Id ID List Set Map Object sObject SObject Blob ' +
    'Exception DmlException'
  ).split(' '));

  const span = (cls, s) => '<span class="tok-' + cls + '">' + esc(s) + '</span>';

  function highlightCodeLine(line) {
    const re = /(\/\*.*?(?:\*\/|$)|\/\/.*$)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")|(@[A-Za-z]\w*)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)/g;
    let html = '';
    let pos = 0;
    let m;
    while ((m = re.exec(line))) {
      html += esc(line.slice(pos, m.index));
      pos = m.index + m[0].length;
      if (m[1]) html += span('comment', m[1]);
      else if (m[2]) html += span('string', m[2]);
      else if (m[3]) html += span('annotation', m[3]);
      else if (m[4]) html += span('number', m[4]);
      else if (KEYWORDS.has(m[5]) || SOQL_WORDS.test(m[5])) html += span('keyword', m[5]);
      else if (LITERALS.has(m[5])) html += span('number', m[5]);
      else if (TYPES.has(m[5])) html += span('type', m[5]);
      else html += esc(m[5]);
    }
    return html + esc(line.slice(pos));
  }

  function highlightMarkupLine(line) {
    const re = /(<\/?[A-Za-z][\w:-]*|\/?>)|("[^"]*"|'[^']*')|([\w:-]+)(?==)|(\{![^}]*\})/g;
    let html = '';
    let pos = 0;
    let m;
    while ((m = re.exec(line))) {
      html += esc(line.slice(pos, m.index));
      pos = m.index + m[0].length;
      if (m[1]) html += span('keyword', m[1]);
      else if (m[2]) html += span('string', m[2]);
      else if (m[3]) html += span('type', m[3]);
      else html += span('annotation', m[4]);
    }
    return html + esc(line.slice(pos));
  }

  function detectLanguage(code) {
    const t = code.trim();
    if (/^<apex:/.test(t) || /\{!/.test(t)) return { markup: true, label: 'Visualforce' };
    if (/^<aura:/.test(t)) return { markup: true, label: 'Aura' };
    if (/^<lightning-/.test(t)) return { markup: true, label: 'HTML' };
    if (/^</.test(t)) return { markup: true, label: 'XML' };
    if (/^import\s.+\sfrom\s|@wire\b/.test(t)) return { markup: false, label: 'JavaScript' };
    if (/^\[?SELECT\s/.test(t)) return { markup: false, label: 'SOQL' };
    if (/^\[?FIND\s/.test(t)) return { markup: false, label: 'SOSL' };
    return { markup: false, label: 'Apex' };
  }

  /** Linhas com recuo preservado: ao quebrar, a continuação fica recuada. */
  function codeLines(code, markup) {
    return code.split('\n').map(line => {
      const indent = line.match(/^ */)[0].length;
      const body = markup ? highlightMarkupLine(line) : highlightCodeLine(line);
      return '<span class="code-line" style="--indent:' + indent + '">' + (body || ' ') + '</span>';
    }).join('');
  }

  function codeBlock(code) {
    const lang = detectLanguage(code);
    return '<figure class="code-block"><figcaption class="code-block__lang">' + lang.label + '</figcaption>' +
      '<pre><code>' + codeLines(code, lang.markup) + '</code></pre></figure>';
  }

  /* ──────────────────────────────────────────
     API
     ────────────────────────────────────────── */

  /** Enunciado → HTML. */
  function question(text, opts) {
    const code = !!(opts && opts.code);
    if (!code) {
      return text.split(/\n+/).map(p => '<p>' + esc(p) + '</p>').join('');
    }
    return splitQuestion(text).map(part =>
      part.type === 'code'
        ? codeBlock(part.value)
        : part.value.split('\n').map(p => '<p>' + inlineFormat(p) + '</p>').join('')
    ).join('');
  }

  /** Alternativa → { html, isCode }. */
  function option(text, opts) {
    const code = !!(opts && opts.code);
    if (code && isCodeOption(text)) {
      const lang = detectLanguage(text);
      return { isCode: true, html: '<code class="code-option">' + codeLines(text, lang.markup) + '</code>' };
    }
    return { isCode: false, html: code ? inlineFormat(text) : esc(text) };
  }

  const api = { esc, question, option, splitQuestion, isCodeOption, inlineMatches, detectLanguage };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.QuizFormat = api;
})(typeof window !== 'undefined' ? window : globalThis);
