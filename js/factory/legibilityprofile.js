var LEGIBILITYPROFILE = Object.freeze({
  version: 'wcag22+wcag30wd/6',
  defaults: Object.freeze({ profile: 'aa', maxpasses: 8, mingap: 12 }),
  profiles: Object.freeze({
    aa: Object.freeze({ levels: Object.freeze(['A', 'AA']) }),
    aaa: Object.freeze({ levels: Object.freeze(['A', 'AA', 'AAA']) }),
    compound: Object.freeze({ levels: Object.freeze(['A', 'AA', 'AAA']) })
  }),
  rows: Object.freeze([
    { ROW: 'L01', ORDER: 1, CONCERN: 'colour', DOC: 'WCAG22', SC: '1.4.3', LEVEL: 'AA', METRIC: 'wcag2-ratio', SCOPE: 'CONTEXT', THRESHOLD: 4.5, UNIT: 'ratio', EXEMPT: ['incidental', 'logotype'], FIX: 'text-foreground', ANNOTATE: 'contrast', STATUS: 'VERIFIED', EVIDENCE: 'D2:560-572' },
    { ROW: 'L02', ORDER: 2, CONCERN: 'colour', DOC: 'WCAG22', SC: '1.4.3', LEVEL: 'AA', METRIC: 'wcag2-ratio', SCOPE: 'CONTEXT', THRESHOLD: 3.0, UNIT: 'ratio', EXEMPT: ['incidental', 'logotype'], FIX: 'text-foreground', ANNOTATE: 'contrast-large', STATUS: 'VERIFIED', EVIDENCE: 'D2:562-564,2367-2369' },
    { ROW: 'L03', ORDER: 3, CONCERN: 'colour', DOC: 'WCAG22', SC: '1.4.6', LEVEL: 'AAA', METRIC: 'wcag2-ratio', SCOPE: 'CONTEXT', THRESHOLD: 7.0, UNIT: 'ratio', EXEMPT: ['incidental', 'logotype'], FIX: 'text-foreground', ANNOTATE: 'contrast-enhanced', STATUS: 'VERIFIED', EVIDENCE: 'D2:611-623' },
    { ROW: 'L04', ORDER: 4, CONCERN: 'colour', DOC: 'WCAG22', SC: '1.4.11', LEVEL: 'AA', METRIC: 'wcag2-ratio-nontext', SCOPE: 'CONTEXT', THRESHOLD: 3.0, UNIT: 'ratio', EXEMPT: ['inactive', 'ua-determined'], FIX: 'component-boundary', ANNOTATE: 'nontext-contrast', STATUS: 'VERIFIED', EVIDENCE: 'D2:715-721' },
    { ROW: 'L06', ORDER: 5, CONCERN: 'colour', DOC: 'WCAG22', SC: '1.4.1', LEVEL: 'A', METRIC: 'semantics', SCOPE: 'CONTEXT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: [], FIX: 'underline', ANNOTATE: 'not-colour-only', STATUS: 'VERIFIED', EVIDENCE: 'D2:534' },
    { ROW: 'L07', ORDER: 6, CONCERN: 'size', DOC: 'HOUSE', SC: null, LEVEL: 'HOUSE', METRIC: 'spacing', SCOPE: 'CONTEXT', THRESHOLD: 12, UNIT: 'px', EXEMPT: [], FIX: 'font-size', ANNOTATE: 'text-size', STATUS: 'HOUSE', EVIDENCE: 'renderactorstyle.js:784' },
    { ROW: 'L08', ORDER: 7, CONCERN: 'size', DOC: 'WCAG22', SC: '1.4.12', LEVEL: 'AA', METRIC: 'spacing', SCOPE: 'CONTEXT', THRESHOLD: 1.5, UNIT: 'ratio', EXEMPT: ['script-exempt'], FIX: 'line-height', ANNOTATE: 'text-spacing', STATUS: 'PROXY', EVIDENCE: 'D2:732' },
    { ROW: 'L09', ORDER: 8, CONCERN: 'size', DOC: 'WCAG22', SC: '1.4.12', LEVEL: 'AA', METRIC: 'spacing', SCOPE: 'CONTEXT', THRESHOLD: 2.0, UNIT: 'ratio', EXEMPT: ['script-exempt'], FIX: 'paragraph-spacing', ANNOTATE: 'text-spacing', STATUS: 'PROXY', EVIDENCE: 'D2:733' },
    { ROW: 'L10', ORDER: 9, CONCERN: 'size', DOC: 'WCAG22', SC: '1.4.12', LEVEL: 'AA', METRIC: 'spacing', SCOPE: 'CONTEXT', THRESHOLD: 0.12, UNIT: 'em', EXEMPT: ['script-exempt'], FIX: 'letter-spacing', ANNOTATE: 'text-spacing', STATUS: 'PROXY', EVIDENCE: 'D2:734' },
    { ROW: 'L11', ORDER: 10, CONCERN: 'size', DOC: 'WCAG22', SC: '1.4.12', LEVEL: 'AA', METRIC: 'spacing', SCOPE: 'CONTEXT', THRESHOLD: 0.16, UNIT: 'em', EXEMPT: ['script-exempt'], FIX: 'word-spacing', ANNOTATE: 'text-spacing', STATUS: 'PROXY', EVIDENCE: 'D2:735' },
    { ROW: 'L12', ORDER: 11, CONCERN: 'size', DOC: 'WCAG22', SC: '1.4.8', LEVEL: 'AAA', METRIC: 'size', SCOPE: 'CONTEXT', THRESHOLD: 80, UNIT: 'characters', EXEMPT: [], FIX: null, ANNOTATE: 'line-length', STATUS: 'VERIFIED', EVIDENCE: 'D2:660' },
    { ROW: 'L13', ORDER: 12, CONCERN: 'size', DOC: 'WCAG22', SC: '1.4.8', LEVEL: 'AAA', METRIC: 'size', SCOPE: 'CONTEXT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: [], FIX: 'text-align', ANNOTATE: 'justification', STATUS: 'VERIFIED', EVIDENCE: 'D2:661' },
    { ROW: 'L14', ORDER: 13, CONCERN: 'layout', DOC: 'WCAG22', SC: '1.4.10', LEVEL: 'AA', METRIC: 'structure', SCOPE: 'CONTEXT', THRESHOLD: 320, UNIT: 'px', EXEMPT: ['two-dimensional'], FIX: null, ANNOTATE: 'reflow', STATUS: 'VERIFIED', EVIDENCE: 'D2:693-706' },
    { ROW: 'L15', ORDER: 14, CONCERN: 'layout', DOC: 'WCAG22', SC: '1.4.10', LEVEL: 'AA', METRIC: 'structure', SCOPE: 'CONTEXT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: ['two-dimensional'], FIX: null, ANNOTATE: 'clipping', STATUS: 'PROXY', EVIDENCE: 'D2:693' },
    { ROW: 'L16', ORDER: 15, CONCERN: 'layout', DOC: 'HOUSE', SC: null, LEVEL: 'HOUSE', METRIC: 'structure', SCOPE: 'CONTEXT', THRESHOLD: 12, UNIT: 'px', EXEMPT: [], FIX: null, ANNOTATE: 'block-gap', STATUS: 'HOUSE', EVIDENCE: 'renderactorcorrections.js:32' },
    { ROW: 'L17', ORDER: 16, CONCERN: 'layout', DOC: 'HOUSE', SC: null, LEVEL: 'HOUSE', METRIC: 'structure', SCOPE: 'CONTEXT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: [], FIX: null, ANNOTATE: 'overlap', STATUS: 'HOUSE', EVIDENCE: 'renderactorcorrections.js:82-94' },
    { ROW: 'L18', ORDER: 17, CONCERN: 'layout', DOC: 'HOUSE', SC: null, LEVEL: 'HOUSE', METRIC: 'structure', SCOPE: 'CONTEXT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: [], FIX: null, ANNOTATE: 'overlay-zindex', STATUS: 'HOUSE', EVIDENCE: 'renderactorcorrections.js:117-122' },
    { ROW: 'L19', ORDER: 18, CONCERN: 'target', DOC: 'WCAG22', SC: '2.5.8', LEVEL: 'AA', METRIC: 'target', SCOPE: 'CONTEXT', THRESHOLD: 24, UNIT: 'px', EXEMPT: ['spacing-circle', 'equivalent', 'inline', 'ua-determined', 'essential'], FIX: 'min-target', ANNOTATE: 'target-size', STATUS: 'VERIFIED', EVIDENCE: 'D2:1299-1314' },
    { ROW: 'L20', ORDER: 19, CONCERN: 'target', DOC: 'WCAG22', SC: '2.5.5', LEVEL: 'AAA', METRIC: 'target', SCOPE: 'CONTEXT', THRESHOLD: 44, UNIT: 'px', EXEMPT: ['equivalent', 'inline', 'ua-determined', 'essential'], FIX: 'min-target', ANNOTATE: 'target-size', STATUS: 'VERIFIED', EVIDENCE: 'D2:1252-1264' },
    { ROW: 'L21', ORDER: 20, CONCERN: 'focus', DOC: 'WCAG22', SC: '2.4.7', LEVEL: 'AA', METRIC: 'focus', SCOPE: 'STATE', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: [], FIX: 'outline', ANNOTATE: 'focus-visible', STATUS: 'PROXY', EVIDENCE: 'D2:1070' },
    { ROW: 'L22', ORDER: 21, CONCERN: 'focus', DOC: 'WCAG22', SC: '2.4.11', LEVEL: 'AA', METRIC: 'focus', SCOPE: 'STATE', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: ['user-revealable'], FIX: null, ANNOTATE: 'focus-obscured', STATUS: 'VERIFIED', EVIDENCE: 'D2:1116-1124' },
    { ROW: 'L23', ORDER: 22, CONCERN: 'organization', DOC: 'WCAG22', SC: '1.3.1', LEVEL: 'A', METRIC: 'structure', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'sequence', EXEMPT: [], FIX: null, ANNOTATE: 'heading-order', STATUS: 'PROXY', EVIDENCE: 'D2:462' },
    { ROW: 'L24', ORDER: 23, CONCERN: 'organization', DOC: 'WCAG22', SC: '1.3.1', LEVEL: 'A', METRIC: 'structure', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: [], FIX: null, ANNOTATE: 'landmarks', STATUS: 'PROXY', EVIDENCE: 'D2:462' },
    { ROW: 'L25', ORDER: 24, CONCERN: 'organization', DOC: 'WCAG22', SC: '1.3.1', LEVEL: 'A', METRIC: 'structure', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: [], FIX: null, ANNOTATE: 'list-structure', STATUS: 'PROXY', EVIDENCE: 'D2:462' },
    { ROW: 'L26', ORDER: 25, CONCERN: 'organization', DOC: 'WCAG22', SC: '1.3.1', LEVEL: 'A', METRIC: 'structure', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: [], FIX: null, ANNOTATE: 'table-headers', STATUS: 'PROXY', EVIDENCE: 'D2:462' },
    { ROW: 'L27', ORDER: 26, CONCERN: 'organization', DOC: 'WCAG22', SC: '3.1.1', LEVEL: 'A', METRIC: 'language', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: [], FIX: null, ANNOTATE: 'page-language', STATUS: 'VERIFIED', EVIDENCE: 'D2:1342' },
    { ROW: 'L28', ORDER: 27, CONCERN: 'organization', DOC: 'WCAG22', SC: '2.4.2', LEVEL: 'A', METRIC: 'structure', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: [], FIX: null, ANNOTATE: 'page-title', STATUS: 'VERIFIED', EVIDENCE: 'D2:1025' },
    { ROW: 'L29', ORDER: 28, CONCERN: 'semantics', DOC: 'WCAG22', SC: '1.3.1', LEVEL: 'A', METRIC: 'semantics', SCOPE: 'CONTEXT', THRESHOLD: 1, UNIT: 'string', EXEMPT: [], FIX: null, ANNOTATE: 'derived-kind', STATUS: 'PROXY', EVIDENCE: 'D2:462' },
    { ROW: 'L30', ORDER: 29, CONCERN: 'semantics', DOC: 'WCAG22', SC: '4.1.2', LEVEL: 'A', METRIC: 'semantics', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: ['spec-standard'], FIX: null, ANNOTATE: 'accessible-name', STATUS: 'VERIFIED', EVIDENCE: 'D2:1642-1646' },
    { ROW: 'L31', ORDER: 30, CONCERN: 'meta', DOC: 'HOUSE', SC: null, LEVEL: 'HOUSE', METRIC: 'semantics', SCOPE: 'SELF', THRESHOLD: 1, UNIT: 'string', EXEMPT: [], FIX: null, ANNOTATE: 'provenance', STATUS: 'HOUSE', EVIDENCE: 'legibilityprofile.js' },
    { ROW: 'L32', ORDER: 31, CONCERN: 'focus', DOC: 'WCAG22', SC: '2.4.13', LEVEL: 'AAA', METRIC: 'focus', SCOPE: 'STATE', THRESHOLD: 3.0, UNIT: 'ratio', EXEMPT: ['ua-determined', 'spec-standard'], FIX: null, ANNOTATE: 'focus-appearance', STATUS: 'PROXY', EVIDENCE: 'D2:1146-1154' },
    { ROW: 'L33', ORDER: 32, CONCERN: 'semantics', DOC: 'WCAG22', SC: '1.1.1', LEVEL: 'A', METRIC: 'content', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: ['decorative-role'], FIX: null, ANNOTATE: 'alt', STATUS: 'VERIFIED', EVIDENCE: 'D2:319-360' },
    { ROW: 'L34', ORDER: 33, CONCERN: 'organization', DOC: 'WCAG22', SC: '1.3.1', LEVEL: 'A', METRIC: 'structure', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: [], FIX: null, ANNOTATE: 'fieldset-legend', STATUS: 'PROXY', EVIDENCE: 'D2:462' },
    { ROW: 'L35', ORDER: 34, CONCERN: 'organization', DOC: 'WCAG22', SC: '1.3.1', LEVEL: 'A', METRIC: 'structure', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: [], FIX: null, ANNOTATE: 'th-scope', STATUS: 'PROXY', EVIDENCE: 'D2:462' },
    { ROW: 'L36', ORDER: 35, CONCERN: 'layout', DOC: 'WCAG22', SC: '1.3.2', LEVEL: 'A', METRIC: 'structure', SCOPE: 'CONTEXT', THRESHOLD: 1, UNIT: 'sequence', EXEMPT: ['positioned-reordered'], FIX: null, ANNOTATE: 'dom-order', STATUS: 'PROXY', EVIDENCE: 'D2:490-500' },
    { ROW: 'L37', ORDER: 36, CONCERN: 'semantics', DOC: 'WCAG22', SC: '1.3.5', LEVEL: 'AA', METRIC: 'forms', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: ['no-known-purpose'], FIX: null, ANNOTATE: 'autocomplete', STATUS: 'VERIFIED', EVIDENCE: 'D2:560' },
    { ROW: 'L38', ORDER: 37, CONCERN: 'semantics', DOC: 'WCAG22', SC: '1.4.5', LEVEL: 'AA', METRIC: 'content', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: ['logotype'], FIX: null, ANNOTATE: 'image-of-text', STATUS: 'PROXY', EVIDENCE: 'D2:592' },
    { ROW: 'L39', ORDER: 38, CONCERN: 'layout', DOC: 'WCAG22', SC: '1.4.13', LEVEL: 'AA', METRIC: 'motion', SCOPE: 'STATE', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: ['user-revealable'], FIX: null, ANNOTATE: 'hover-content', STATUS: 'PROXY', EVIDENCE: 'D2:759' },
    { ROW: 'L40', ORDER: 39, CONCERN: 'semantics', DOC: 'WCAG22', SC: '2.1.1', LEVEL: 'A', METRIC: 'forms', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: ['native-control'], FIX: null, ANNOTATE: 'keyboard', STATUS: 'PROXY', EVIDENCE: 'D2:900' },
    { ROW: 'L41', ORDER: 40, CONCERN: 'layout', DOC: 'WCAG22', SC: '2.2.2', LEVEL: 'A', METRIC: 'motion', SCOPE: 'CONTEXT', THRESHOLD: 5, UNIT: 'seconds', EXEMPT: ['user-initiated'], FIX: null, ANNOTATE: 'animation', STATUS: 'PROXY', EVIDENCE: 'D2:960' },
    { ROW: 'L42', ORDER: 41, CONCERN: 'organization', DOC: 'WCAG22', SC: '2.4.1', LEVEL: 'A', METRIC: 'structure', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: ['landmark-set'], FIX: null, ANNOTATE: 'bypass', STATUS: 'VERIFIED', EVIDENCE: 'D2:1010' },
    { ROW: 'L43', ORDER: 42, CONCERN: 'organization', DOC: 'WCAG22', SC: '2.4.3', LEVEL: 'A', METRIC: 'structure', SCOPE: 'CONTEXT', THRESHOLD: 1, UNIT: 'sequence', EXEMPT: [], FIX: 'tabindex', ANNOTATE: 'focus-order', STATUS: 'VERIFIED', EVIDENCE: 'D2:1034' },
    { ROW: 'L44', ORDER: 43, CONCERN: 'semantics', DOC: 'WCAG22', SC: '2.4.4', LEVEL: 'A', METRIC: 'content', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: ['image-link-named'], FIX: null, ANNOTATE: 'link-purpose', STATUS: 'VERIFIED', EVIDENCE: 'D2:1046' },
    { ROW: 'L45', ORDER: 44, CONCERN: 'semantics', DOC: 'WCAG22', SC: '2.4.6', LEVEL: 'AA', METRIC: 'content', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: [], FIX: null, ANNOTATE: 'heading-text', STATUS: 'VERIFIED', EVIDENCE: 'D2:1058' },
    { ROW: 'L46', ORDER: 45, CONCERN: 'organization', DOC: 'WCAG22', SC: '2.4.10', LEVEL: 'AAA', METRIC: 'structure', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: ['single-section'], FIX: null, ANNOTATE: 'section-headings', STATUS: 'PROXY', EVIDENCE: 'D2:1082' },
    { ROW: 'L47', ORDER: 46, CONCERN: 'semantics', DOC: 'WCAG22', SC: '2.5.3', LEVEL: 'A', METRIC: 'forms', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: ['no-visible-label'], FIX: 'accessible-name', ANNOTATE: 'label-in-name', STATUS: 'VERIFIED', EVIDENCE: 'D2:1180' },
    { ROW: 'L48', ORDER: 47, CONCERN: 'semantics', DOC: 'WCAG22', SC: '3.1.2', LEVEL: 'AA', METRIC: 'language', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: ['proper-noun'], FIX: null, ANNOTATE: 'lang-parts', STATUS: 'PROXY', EVIDENCE: 'D2:1354' },
    { ROW: 'L49', ORDER: 48, CONCERN: 'semantics', DOC: 'WCAG22', SC: '3.3.2', LEVEL: 'A', METRIC: 'forms', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: ['no-input'], FIX: null, ANNOTATE: 'label-association', STATUS: 'VERIFIED', EVIDENCE: 'D2:1420' },
    { ROW: 'L50', ORDER: 49, CONCERN: 'semantics', DOC: 'WCAG22', SC: '4.1.2', LEVEL: 'A', METRIC: 'semantics', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: ['spec-standard'], FIX: null, ANNOTATE: 'state-attributes', STATUS: 'VERIFIED', EVIDENCE: 'D2:1642-1646' },
    { ROW: 'L51', ORDER: 50, CONCERN: 'semantics', DOC: 'WCAG22', SC: '4.1.3', LEVEL: 'AA', METRIC: 'content', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: ['static-region'], FIX: null, ANNOTATE: 'live-region', STATUS: 'PROXY', EVIDENCE: 'D2:1660' },
    { ROW: 'L52', ORDER: 51, CONCERN: 'semantics', DOC: 'WCAG21TECH', SC: '1.3.1', LEVEL: 'A', METRIC: 'semantics', SCOPE: 'CONTEXT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: [], FIX: null, ANNOTATE: 'semantic-element', STATUS: 'PROXY', EVIDENCE: 'T:G115' },
    { ROW: 'L53', ORDER: 52, CONCERN: 'organization', DOC: 'WCAG21TECH', SC: '1.3.1', LEVEL: 'A', METRIC: 'structure', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: ['layout-table'], FIX: null, ANNOTATE: 'table-caption', STATUS: 'VERIFIED', EVIDENCE: 'T:H39' },
    { ROW: 'L54', ORDER: 53, CONCERN: 'semantics', DOC: 'WCAG21TECH', SC: '1.1.1', LEVEL: 'A', METRIC: 'forms', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: ['no-input'], FIX: null, ANNOTATE: 'label-for', STATUS: 'VERIFIED', EVIDENCE: 'T:H44' },
    { ROW: 'L55', ORDER: 54, CONCERN: 'organization', DOC: 'WCAG21TECH', SC: '1.3.1', LEVEL: 'A', METRIC: 'structure', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: ['inline-list'], FIX: null, ANNOTATE: 'list-elements', STATUS: 'VERIFIED', EVIDENCE: 'T:H48' },
    { ROW: 'L56', ORDER: 55, CONCERN: 'organization', DOC: 'WCAG21TECH', SC: '1.3.1', LEVEL: 'A', METRIC: 'structure', SCOPE: 'CONTENT', THRESHOLD: 1, UNIT: 'boolean', EXEMPT: [], FIX: 'presentation-table', ANNOTATE: 'tabular-markup', STATUS: 'VERIFIED', EVIDENCE: 'T:H51' }
  ]),
  families: Object.freeze([
    { FAMILY: 'Hue not relied on', DOC: 'WCAG30WD', LINE: 148, CRITERIA: [{ SC: '1.4.1', LEVEL: 'A', LINE: 534 }], ROWS: ['L06'], STATE: 'BOUND' },
    { FAMILY: 'Graphical object contrast sufficient', DOC: 'WCAG30WD', LINE: 149, CRITERIA: [{ SC: '1.4.11', LEVEL: 'AA', LINE: 720 }], ROWS: ['L04'], STATE: 'BOUND' },
    { FAMILY: 'Visual depth not relied on', DOC: 'WCAG30WD', LINE: 150, CRITERIA: [], ROWS: [], STATE: 'UNBOUND' },
    { FAMILY: 'Blocks of text readable (minimum)', DOC: 'WCAG30WD', LINE: 158, CRITERIA: [{ SC: '1.4.8', LEVEL: 'AAA', LINE: 660 }], ROWS: ['L12', 'L13'], STATE: 'BOUND' },
    { FAMILY: 'Text style readable (minimum)', DOC: 'WCAG30WD', LINE: 159, CRITERIA: [{ SC: '1.4.8', LEVEL: 'AAA', LINE: 660 }], ROWS: ['L12', 'L13'], STATE: 'BOUND' },
    { FAMILY: 'Text contrast sufficient (minimum)', DOC: 'WCAG30WD', LINE: 160, CRITERIA: [{ SC: '1.4.3', LEVEL: 'AA', LINE: 560 }], ROWS: ['L01', 'L02'], STATE: 'BOUND' },
    { FAMILY: 'Blocks of text adjustable', DOC: 'WCAG30WD', LINE: 161, CRITERIA: [{ SC: '1.4.12', LEVEL: 'AA', LINE: 730 }], ROWS: ['L08', 'L09', 'L10', 'L11'], STATE: 'BOUND-MECHANISM' },
    { FAMILY: 'Text style adjustable', DOC: 'WCAG30WD', LINE: 162, CRITERIA: [{ SC: '1.4.12', LEVEL: 'AA', LINE: 734 }], ROWS: ['L10', 'L11'], STATE: 'BOUND-MECHANISM' },
    { FAMILY: 'Text size adjustable', DOC: 'WCAG30WD', LINE: 163, CRITERIA: [{ SC: '1.4.4', LEVEL: 'AA', LINE: 581 }], ROWS: ['L07'], STATE: 'BOUND-MECHANISM' },
    { FAMILY: 'Text color adjustable', DOC: 'WCAG30WD', LINE: 164, CRITERIA: [{ SC: '1.4.8', LEVEL: 'AAA', LINE: 659 }], ROWS: [], STATE: 'BOUND-MECHANISM' },
    { FAMILY: 'Blocks of text readable (enhanced)', DOC: 'WCAG30WD', LINE: 165, CRITERIA: [{ SC: '1.4.6', LEVEL: 'AAA', LINE: 611 }], ROWS: ['L03'], STATE: 'BOUND' },
    { FAMILY: 'Text style readable (enhanced)', DOC: 'WCAG30WD', LINE: 166, CRITERIA: [{ SC: '1.4.6', LEVEL: 'AAA', LINE: 611 }], ROWS: ['L03'], STATE: 'BOUND' },
    { FAMILY: 'Text contrast sufficient (enhanced)', DOC: 'WCAG30WD', LINE: 167, CRITERIA: [{ SC: '1.4.6', LEVEL: 'AAA', LINE: 611 }], ROWS: ['L03'], STATE: 'BOUND' },
    { FAMILY: 'Text customizations retained', DOC: 'WCAG30WD', LINE: 168, CRITERIA: [{ SC: '1.4.12', LEVEL: 'AA', LINE: 730 }, { SC: '1.4.4', LEVEL: 'AA', LINE: 581 }], ROWS: ['L08', 'L09', 'L10', 'L11'], STATE: 'BOUND-MECHANISM' },
    { FAMILY: 'Human language detectable', DOC: 'WCAG30WD', LINE: 171, CRITERIA: [{ SC: '3.1.1', LEVEL: 'A', LINE: 1342 }], ROWS: ['L27'], STATE: 'BOUND' },
    { FAMILY: 'Default focus indicator used', DOC: 'WCAG30WD', LINE: 185, CRITERIA: [{ SC: '2.4.7', LEVEL: 'AA', LINE: 1070 }], ROWS: ['L21'], STATE: 'BOUND' },
    { FAMILY: 'Focus indicator contrast sufficient', DOC: 'WCAG30WD', LINE: 186, CRITERIA: [{ SC: '2.4.13', LEVEL: 'AAA', LINE: 1146 }], ROWS: ['L21', 'L32'], STATE: 'BOUND' },
    { FAMILY: 'Focus indicator size sufficient', DOC: 'WCAG30WD', LINE: 187, CRITERIA: [{ SC: '2.4.13', LEVEL: 'AAA', LINE: 1148 }], ROWS: ['L32'], STATE: 'BOUND' },
    { FAMILY: 'Pointer contrast sufficient', DOC: 'WCAG30WD', LINE: 192, CRITERIA: [{ SC: '1.4.11', LEVEL: 'AA', LINE: 717 }], ROWS: ['L04'], STATE: 'BOUND' },
    { FAMILY: 'Pointer visible', DOC: 'WCAG30WD', LINE: 195, CRITERIA: [{ SC: '2.4.7', LEVEL: 'AA', LINE: 1070 }], ROWS: ['L21'], STATE: 'BOUND-MECHANISM' },
    { FAMILY: 'Focus order meaningful', DOC: 'WCAG30WD', LINE: 200, CRITERIA: [{ SC: '2.4.3', LEVEL: 'A', LINE: 1034 }], ROWS: ['L43'], STATE: 'BOUND-MECHANISM' },
    { FAMILY: 'Interactive element contrast sufficient', DOC: 'WCAG30WD', LINE: 206, CRITERIA: [{ SC: '1.4.11', LEVEL: 'AA', LINE: 717 }], ROWS: ['L04'], STATE: 'BOUND' },
    { FAMILY: 'Interactive element names available', DOC: 'WCAG30WD', LINE: 207, CRITERIA: [{ SC: '4.1.2', LEVEL: 'A', LINE: 1642 }], ROWS: ['L30', 'L50'], STATE: 'BOUND' },
    { FAMILY: 'Label included in programmatic name', DOC: 'WCAG30WD', LINE: 210, CRITERIA: [{ SC: '4.1.2', LEVEL: 'A', LINE: 1642 }], ROWS: ['L47', 'L54'], STATE: 'BOUND' },
    { FAMILY: 'Roles, values, states, properties available', DOC: 'WCAG30WD', LINE: 211, CRITERIA: [{ SC: '4.1.2', LEVEL: 'A', LINE: 1642 }], ROWS: ['L29', 'L30'], STATE: 'BOUND' }
  ]),
  extra: Object.freeze([
    { ROW: 'L14', REASON: 'no 3.0 family names a reflow outcome' },
    { ROW: 'L15', REASON: 'no 3.0 family names loss of content on reflow' },
    { ROW: 'L16', REASON: 'house convention, no criterion' },
    { ROW: 'L17', REASON: 'house convention, no criterion' },
    { ROW: 'L18', REASON: 'house convention, no criterion' },
    { ROW: 'L19', REASON: 'no 3.0 family names target size' },
    { ROW: 'L20', REASON: 'no 3.0 family names target size' },
    { ROW: 'L22', REASON: 'no 3.0 family names focus not obscured' },
    { ROW: 'L23', REASON: 'no 3.0 family names heading order' },
    { ROW: 'L24', REASON: 'no 3.0 family names landmarks' },
    { ROW: 'L25', REASON: 'no 3.0 family names list structure' },
    { ROW: 'L26', REASON: 'no 3.0 family names table headers' },
    { ROW: 'L28', REASON: 'no 3.0 family names page title' },
    { ROW: 'L31', REASON: 'audit provenance, not a criterion' },
    { ROW: 'L33', REASON: 'text alternatives are content, not presentation' },
    { ROW: 'L34', REASON: 'grouping structure, no 3.0 family' },
    { ROW: 'L35', REASON: 'header scope, no 3.0 family' },
    { ROW: 'L36', REASON: 'reading order, no 3.0 family' },
    { ROW: 'L37', REASON: 'input purpose, no 3.0 family' },
    { ROW: 'L38', REASON: 'images of text, no 3.0 family' },
    { ROW: 'L39', REASON: 'hover/focus content, no 3.0 family' },
    { ROW: 'L40', REASON: 'keyboard reachability, no 3.0 family' },
    { ROW: 'L41', REASON: 'animation duration, no 3.0 family' },
    { ROW: 'L42', REASON: 'bypass mechanism, no 3.0 family' },
    { ROW: 'L44', REASON: 'link purpose, no 3.0 family' },
    { ROW: 'L45', REASON: 'heading and label text, no 3.0 family' },
    { ROW: 'L46', REASON: 'section headings, no 3.0 family' },
    { ROW: 'L48', REASON: 'language of parts, no 3.0 family' },
    { ROW: 'L49', REASON: 'label association, no 3.0 family' },
    { ROW: 'L51', REASON: 'status messages, no 3.0 family' },
    { ROW: 'L52', REASON: 'semantic markup technique G115' },
    { ROW: 'L53', REASON: 'table caption technique H39' },
    { ROW: 'L55', REASON: 'list markup technique H48' },
    { ROW: 'L56', REASON: 'tabular markup technique H51' }
  ]),
  notes: Object.freeze([
    { NOTE: 'wcag3.text-contrast-measure', DOC: 'WCAG30WD', LINE: 1534, TEXT: 'The default visual presentation of text meets @@[contrast measure to be determined]' },
    { NOTE: 'wcag3.contrast-algorithm', DOC: 'WCAG30WD', LINE: 1553, TEXT: 'The contrast algorithm used in WCAG 3 is yet to be determined. For this draft, the requirement assumes the algorithm will include a size/weight factor.' },
    { NOTE: 'wcag3.blocks-of-text-values', DOC: 'WCAG30WD', LINE: 1563, TEXT: 'The presentation of blocks of text can be adjusted ... to meet the @@ [values to be determined]' }
  ]),
  excluded: Object.freeze([
    { FAMILY: 'Transcripts (prerecorded, live)', LINE: 100, REASON: 'content-not-presentation' },
    { FAMILY: 'Captions (prerecorded, live)', LINE: 110, REASON: 'content-not-presentation' },
    { FAMILY: 'Audio descriptions', LINE: 127, REASON: 'content-not-presentation' },
    { FAMILY: 'Sign language', LINE: 143, REASON: 'content-not-presentation' },
    { FAMILY: 'Text detectable / numerical metadata available', LINE: 169, REASON: 'no-page-property' }
  ])
});

var LEGIBILITYROWTYPE = Object.freeze({
  FIELDS: Object.freeze(['ROW', 'ORDER', 'CONCERN', 'DOC', 'SC', 'LEVEL', 'METRIC', 'SCOPE', 'THRESHOLD', 'UNIT', 'EXEMPT', 'FIX', 'ANNOTATE', 'STATUS', 'EVIDENCE']),
  METRICS: Object.freeze(['wcag2-ratio', 'wcag2-ratio-nontext', 'spacing', 'size', 'target', 'focus', 'structure', 'semantics', 'content', 'forms', 'language', 'motion']),
  UNITS: Object.freeze(['ratio', 'boolean', 'px', 'em', 'characters', 'sequence', 'string', 'seconds']),
  LEVELS: Object.freeze(['A', 'AA', 'AAA', 'HOUSE']),
  STATUSES: Object.freeze(['VERIFIED', 'PROXY', 'HOUSE']),
  FIXES: legibilityfixnames(),
  SCOPES: legibilityscopes(),
  EXEMPTTOKENS: Object.freeze([
    'incidental', 'logotype', 'inactive', 'ua-determined', 'script-exempt', 'two-dimensional',
    'spacing-circle', 'equivalent', 'inline', 'essential', 'user-revealable', 'spec-standard',
    'decorative-role', 'positioned-reordered', 'no-known-purpose', 'native-control', 'user-initiated',
    'landmark-set', 'image-link-named', 'single-section', 'no-visible-label', 'proper-noun',
    'no-input', 'static-region', 'layout-table', 'inline-list'
  ])
});

function LEGIBILITYPARSEFAIL(reason, path, expected, received) {
  return { ok: false, value: null, error: { reason: reason, path: path, expected: expected, received: received } };
}

function LEGIBILITYPARSEROW(row, INDEX) {
  var PATH = 'rows[' + INDEX + ']';
  if (row === null || typeof row !== 'object' || Array.isArray(row)) {
    return LEGIBILITYPARSEFAIL('KIND', PATH, 'object', row === null ? 'null' : (Array.isArray(row) ? 'array' : typeof row));
  }
  var FIELDS = LEGIBILITYROWTYPE.FIELDS;
  for (var F = 0; F < FIELDS.length; F += 1) {
    var KEY = FIELDS[F];
    if (!Object.prototype.hasOwnProperty.call(row, KEY)) {
      return LEGIBILITYPARSEFAIL('MISSING', PATH + '.' + KEY, 'field', 'absent');
    }
  }
  if (typeof row.ROW !== 'string' || row.ROW.length === 0) return LEGIBILITYPARSEFAIL('KIND', PATH + '.ROW', 'non-empty string', typeof row.ROW);
  if (typeof row.ORDER !== 'number' || !isFinite(row.ORDER)) return LEGIBILITYPARSEFAIL('KIND', PATH + '.ORDER', 'finite number', typeof row.ORDER);
  if (typeof row.THRESHOLD !== 'number' || !isFinite(row.THRESHOLD)) return LEGIBILITYPARSEFAIL('KIND', PATH + '.THRESHOLD', 'finite number', typeof row.THRESHOLD);
  if (LEGIBILITYROWTYPE.METRICS.indexOf(row.METRIC) === -1) return LEGIBILITYPARSEFAIL('ENUM', PATH + '.METRIC', LEGIBILITYROWTYPE.METRICS, String(row.METRIC));
  if (LEGIBILITYROWTYPE.UNITS.indexOf(row.UNIT) === -1) return LEGIBILITYPARSEFAIL('ENUM', PATH + '.UNIT', LEGIBILITYROWTYPE.UNITS, String(row.UNIT));
  if (LEGIBILITYROWTYPE.SCOPES.indexOf(row.SCOPE) === -1) return LEGIBILITYPARSEFAIL('ENUM', PATH + '.SCOPE', LEGIBILITYROWTYPE.SCOPES, String(row.SCOPE));
  if (LEGIBILITYROWTYPE.LEVELS.indexOf(row.LEVEL) === -1) return LEGIBILITYPARSEFAIL('ENUM', PATH + '.LEVEL', LEGIBILITYROWTYPE.LEVELS, String(row.LEVEL));
  if (LEGIBILITYROWTYPE.STATUSES.indexOf(row.STATUS) === -1) return LEGIBILITYPARSEFAIL('ENUM', PATH + '.STATUS', LEGIBILITYROWTYPE.STATUSES, String(row.STATUS));
  if (row.FIX !== null && LEGIBILITYROWTYPE.FIXES.indexOf(row.FIX) === -1) return LEGIBILITYPARSEFAIL('ENUM', PATH + '.FIX', LEGIBILITYROWTYPE.FIXES, String(row.FIX));
  if (!Array.isArray(row.EXEMPT)) return LEGIBILITYPARSEFAIL('KIND', PATH + '.EXEMPT', 'array', typeof row.EXEMPT);
  for (var E = 0; E < row.EXEMPT.length; E += 1) {
    if (LEGIBILITYROWTYPE.EXEMPTTOKENS.indexOf(row.EXEMPT[E]) === -1) {
      return LEGIBILITYPARSEFAIL('ENUM', PATH + '.EXEMPT[' + E + ']', LEGIBILITYROWTYPE.EXEMPTTOKENS, String(row.EXEMPT[E]));
    }
  }
  if (row.STATUS === 'VERIFIED' && (typeof row.EVIDENCE !== 'string' || row.EVIDENCE.length === 0)) {
    return LEGIBILITYPARSEFAIL('KIND', PATH + '.EVIDENCE', 'non-empty string for VERIFIED', 'absent');
  }
  return { ok: true, value: row, error: null };
}

function PARSELEGIBILITYPROFILE(PROFILE) {
  if (!PROFILE || typeof PROFILE !== 'object' || !Array.isArray(PROFILE.rows)) {
    return LEGIBILITYPARSEFAIL('KIND', 'profile', 'object with rows array', PROFILE === null ? 'null' : typeof PROFILE);
  }
  for (var I = 0; I < PROFILE.rows.length; I += 1) {
    var R = LEGIBILITYPARSEROW(PROFILE.rows[I], I);
    if (R.ok !== true) return R;
  }
  return { ok: true, value: PROFILE.rows, error: null };
}

function legibilityfixnames() {
  return Object.freeze(['text-foreground', 'font-size', 'line-height', 'letter-spacing', 'word-spacing', 'paragraph-spacing', 'min-target', 'text-align', 'outline', 'component-boundary', 'underline', 'tabindex', 'accessible-name', 'presentation-table']);
}

function legibilityscopes() {
  return Object.freeze(['SELF', 'CONTEXT', 'CONTENT', 'STATE', 'PROCESS']);
}

function legibilityfamilies() {
  return LEGIBILITYPROFILE.families;
}

function legibilityrow(rowid) {
  var found = null;
  LEGIBILITYPROFILE.rows.forEach(function(row) {
    if (row.ROW === rowid) found = row;
  });
  return found;
}

function legibilitythreshold(rowid) {
  var row = legibilityrow(rowid);
  return row === null ? null : row.THRESHOLD;
}

function legibilitylevels(profile) {
  var named = LEGIBILITYPROFILE.profiles[profile];
  if (named === undefined) return null;
  return named.levels;
}

function legibilityrows(profile) {
  var PARSE = PARSELEGIBILITYPROFILE(LEGIBILITYPROFILE);
  if (PARSE.ok !== true) {
    var PARSEERR = new Error('[LEGIBILITY] profile row ' + PARSE.error.path + ' failed parse: expected ' + String(PARSE.error.expected) + ' got ' + String(PARSE.error.received));
    PARSEERR.diagnostic = { KIND: 'legibility-profile-invalid', PATH: PARSE.error.path, REASON: PARSE.error.reason, EXPECTED: PARSE.error.expected, RECEIVED: PARSE.error.received };
    throw PARSEERR;
  }
  var levels = legibilitylevels(profile);
  if (levels === null) return [];
  var enabled = [];
  LEGIBILITYPROFILE.rows.forEach(function(row) {
    if (row.LEVEL === 'HOUSE') enabled.push(row);
    else if (levels.indexOf(row.LEVEL) !== -1) enabled.push(row);
  });
  return enabled;
}

function legibilityisrow(row) {
  var errors = [];
  if (row === null || typeof row !== 'object') {
    return { valid: false, errors: ['row must be an object'] };
  }
  var LABEL = 'row ' + String(row.ROW);
  if (typeof row.THRESHOLD !== 'number' || !isFinite(row.THRESHOLD)) {
    errors.push(LABEL + ' has no numeric threshold');
  }
  if (LEGIBILITYROWTYPE.SCOPES.indexOf(row.SCOPE) === -1) {
    errors.push(LABEL + ' has no known scope');
  }
  if (row.STATUS === 'VERIFIED' && (typeof row.EVIDENCE !== 'string' || row.EVIDENCE.length === 0)) {
    errors.push(LABEL + ' is VERIFIED without evidence');
  }
  if (row.FIX !== null && LEGIBILITYROWTYPE.FIXES.indexOf(row.FIX) === -1) {
    errors.push(LABEL + ' carries an unknown FIX');
  }
  if (LEGIBILITYROWTYPE.METRICS.indexOf(row.METRIC) === -1) {
    errors.push(LABEL + ' carries an unknown METRIC ' + String(row.METRIC));
  }
  if (LEGIBILITYROWTYPE.LEVELS.indexOf(row.LEVEL) === -1) {
    errors.push(LABEL + ' carries an unknown LEVEL ' + String(row.LEVEL));
  }
  if (LEGIBILITYROWTYPE.STATUSES.indexOf(row.STATUS) === -1) {
    errors.push(LABEL + ' carries an unknown STATUS ' + String(row.STATUS));
  }
  if (LEGIBILITYROWTYPE.UNITS.indexOf(row.UNIT) === -1) {
    errors.push(LABEL + ' carries an unknown UNIT ' + String(row.UNIT));
  }
  if (!Array.isArray(row.EXEMPT)) {
    errors.push(LABEL + ' carries no EXEMPT list');
  } else {
    for (var E = 0; E < row.EXEMPT.length; E += 1) {
      if (LEGIBILITYROWTYPE.EXEMPTTOKENS.indexOf(row.EXEMPT[E]) === -1) {
        errors.push(LABEL + ' carries an unknown EXEMPT token ' + String(row.EXEMPT[E]));
      }
    }
  }
  return { valid: errors.length === 0, errors: errors };
}

function legibilityisclaimed(rowid) {
  var infamily = 0;
  LEGIBILITYPROFILE.families.forEach(function(family) {
    if (family.ROWS.indexOf(rowid) !== -1) infamily = infamily + 1;
  });
  var inextra = 0;
  LEGIBILITYPROFILE.extra.forEach(function(entry) {
    if (entry.ROW === rowid) inextra = inextra + 1;
  });
  var byfamily = infamily > 0 && inextra === 0;
  var byextra = infamily === 0 && inextra === 1;
  return { claimed: byfamily || byextra, infamily: infamily, inextra: inextra };
}

function legibilityfamilystate(family, profile) {
  if (family.ROWS.length === 0) return 'UNCHECKED';
  var levels = legibilitylevels(profile);
  if (levels === null) return 'UNCHECKED';
  var inscope = 0;
  family.ROWS.forEach(function(rowid) {
    var row = legibilityrow(rowid);
    if (row === null) return;
    if (row.LEVEL === 'HOUSE' || levels.indexOf(row.LEVEL) !== -1) inscope = inscope + 1;
  });
  return inscope === 0 ? 'UNCHECKED' : 'CHECKED';
}
