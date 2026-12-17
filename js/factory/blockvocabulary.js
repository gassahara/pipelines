var LAYOUTRULEVOCABULARY = Object.freeze({
  keys: Object.freeze(Object.keys(LAYOUTRULEDEFAULTS)),
  defaults: LAYOUTRULEDEFAULTS,
  numbers: Object.freeze(['minwidth', 'minheight', 'maxwidth', 'maxheight', 'gap']),
  enums: Object.freeze({
    overlap: Object.freeze(['ban', 'allow']),
    axis: Object.freeze(['x-first', 'y-first'])
  }),
  bounds: Object.freeze({
    keys: Object.freeze(['left', 'top', 'right', 'bottom']),
    type: 'number',
    idstring: true,
    defaults: LAYOUTRULEDEFAULTS.bounds
  }),
  rect: Object.freeze({
    required: Object.freeze(['left', 'top', 'width', 'height']),
    optional: Object.freeze(['z']),
    aliases: LAYOUTRECTKEYS
  }),
  relations: LAYOUTRELATIONS,
  obligation: Object.freeze({
    keys: Object.freeze(['relation', 'target', 'gap']),
    relation: LAYOUTRELATIONS,
    target: 'rect object, or an id string naming a rect in others or in the census',
    gap: 'non-negative number'
  }),
  others: 'array of rect objects (left, top, width, height, optional z) or id strings resolved from the census',
  overlapallow: 'array of ids exempt from the overlap ban'
});

function blockvocabularydomqueryentry(NAME) {
  var RECORD = DOMQUERYCOMMANDS[NAME];
  return Object.freeze({
    COMMAND: RECORD.CMD,
    kind: RECORD.KIND,
    properties: RECORD.BLOCKPROPS,
    required: RECORD.REQUIREDPROPS,
    fields: RECORD.MEMBERS,
    idexempt: RECORD.IDEXEMPT
  });
}

function blockvocabularydomquerycommands() {
  var OUT = {};
  Object.keys(DOMQUERYCOMMANDS).forEach(function (NAME) {
    OUT[NAME] = blockvocabularydomqueryentry(NAME);
  });
  return Object.freeze(OUT);
}

var MOTIONVOCABULARY = Object.freeze({
  kinds: MOTIONKINDS,
  commands: MOTIONCMDS,
  clocks: MOTIONCLOCKS,
  easings: MOTIONEASINGS,
  defaults: MOTIONDEFAULTS,
  commandspec: MOTIONCOMMANDSPEC
});

var ANIMATIONBLOCKVOCABULARY = Object.freeze({
  kind: 'block',
  properties: Object.freeze([
    'id', 'startname', 'status', 'completion', 'condition',
    'motion', 'interval', 'timeout', 'dwell', 'autostart'
  ]),
  outputs: Object.freeze(['id', 'object', 'report', 'startname'])
});

var CONTAINERPROPERTYVOCABULARY = Object.freeze([
  'objectname', 'spec', 'shape', 'height', 'viewport', 'transformers', 'relayout',
  'panel', 'sibling', 'expectfollowing', 'open', 'closeon', 'focus', 'inert',
  'backdrop', 'parent', 'columns', 'span', 'paneid', 'distribute', 'gap', 'reserve'
]);

var BLOCKVOCABULARY = Object.freeze({
  layoutrules: Object.freeze({
    kind: 'function',
    name: 'layoutrules',
    rules: LAYOUTRULEVOCABULARY
  }),
  layoutrectify: Object.freeze({
    kind: 'block',
    type: 'layoutrectify',
    properties: Object.freeze(['id', 'value', 'rules']),
    subject: 'exactly one of id: or value:',
    rules: LAYOUTRULEVOCABULARY,
    outputs: Object.freeze([
      'rectifiedid', 'rectifiedobject', 'rectifiedcontext',
      'rectifiedrelations', 'rectifiedreport'
    ])
  }),
  domquery: Object.freeze({
    kind: 'block',
    type: 'domquery',
    properties: Object.freeze(['COMMAND', 'properties']),
    commands: blockvocabularydomquerycommands(),
    commandnames: Object.freeze(Object.keys(DOMQUERYCOMMANDS))
  }),
  triggerelement: Object.freeze({
    kind: 'block',
    type: 'triggerelement',
    attributes: Object.freeze({
      sourceid: Object.freeze({ type: 'string', required: true, minlength: 1 }),
      event: Object.freeze({ type: 'enum', required: true, values: TRIGGERELEMENTEVENTS })
    }),
    aliases: TRIGGEREVENTALIASES,
    payload: Object.freeze(['KIND', 'TYPE', 'DOMEVENT', 'TARGETID', 'TIMESTAMP'])
  }),
  triggerwindow: Object.freeze({
    kind: 'block',
    type: 'triggerwindow',
    attributes: Object.freeze({
      event: Object.freeze({ type: 'enum', required: true, values: TRIGGERWINDOWEVENTS })
    }),
    payload: Object.freeze(['KIND', 'TYPE', 'TIMESTAMP'])
  }),
  triggerlocation: Object.freeze({
    kind: 'block',
    type: 'triggerlocation',
    attributes: Object.freeze({}),
    payload: Object.freeze(['KIND', 'TYPE', 'LOCATION', 'TIMESTAMP'])
  }),
  triggerviewport: Object.freeze({
    kind: 'block',
    type: 'triggerviewport',
    attributes: Object.freeze({
      minwidthdelta: Object.freeze({ type: 'number', min: 0, default: 8 }),
      minheightdelta: Object.freeze({ type: 'number', min: 0, default: 0 })
    }),
    payload: Object.freeze(['KIND', 'TYPE', 'VIEWPORT', 'TIMESTAMP'])
  }),
  triggertime: Object.freeze({
    kind: 'block',
    type: 'triggertime',
    attributes: Object.freeze({
      delay: Object.freeze({ type: 'number', exclusiveMin: 0, required: true }),
      repeat: Object.freeze({ type: 'boolean', default: false })
    }),
    payload: Object.freeze(['KIND', 'TYPE', 'DELAY', 'FIRECOUNT', 'TIMESTAMP'])
  }),
  animation: Object.freeze({
    kind: 'vocabulary',
    motion: MOTIONVOCABULARY,
    modalanimation: ANIMATIONBLOCKVOCABULARY,
    paneanimation: ANIMATIONBLOCKVOCABULARY,
    animationupdate: ANIMATIONBLOCKVOCABULARY
  }),
  panelcontainer: Object.freeze({
    kind: 'block',
    type: 'panelcontainer',
    properties: CONTAINERPROPERTYVOCABULARY,
    outputs: Object.freeze([
      'objectname', 'panelid', 'panelement', 'panelobject', 'panellayout', 'panelsettle'
    ])
  }),
  panecontainer: Object.freeze({
    kind: 'block',
    type: 'panecontainer',
    properties: CONTAINERPROPERTYVOCABULARY,
    outputs: Object.freeze([
      'objectname', 'paneid', 'paneelement', 'paneobject', 'panellayout', 'panesettle',
      'panelid', 'panelayout', 'panecontext', 'panecontent'
    ])
  }),
  modalpanel: Object.freeze({
    kind: 'block',
    type: 'modalpanel',
    properties: CONTAINERPROPERTYVOCABULARY,
    outputs: Object.freeze([
      'objectname', 'modalpanelid', 'modalpanelement', 'modalpanelobject',
      'modalpanellayout', 'modalpanelsettle', 'modalparts'
    ])
  }),
  modalform: Object.freeze({
    kind: 'block',
    type: 'modalform',
    properties: CONTAINERPROPERTYVOCABULARY,
    outputs: Object.freeze([
      'objectname', 'modalformid', 'modalpanelement', 'modalformobject',
      'modalformlayout', 'modalformsettle', 'modalparts'
    ])
  }),
  legibilityaudit: Object.freeze({
    kind: 'block',
    type: 'legibilityaudit',
    properties: Object.freeze(['id', 'value', 'fn', 'correct', 'options']),
    subject: 'exactly one of id:, value:, fn:',
    profiles: Object.freeze(['aa', 'aaa', 'compound']),
    outputs: Object.freeze(['auditid', 'auditobject', 'auditreport'])
  }),
  asciilayout: Object.freeze({
    kind: 'block',
    type: 'asciilayout',
    properties: Object.freeze(['objects', 'id', 'design', 'bounds', 'cells', 'relations']),
    subject: 'exactly one of objects: or id:',
    outputs: Object.freeze([
      'asciifield', 'asciiobjects', 'asciitokens',
      'asciicontainers', 'asciirelations', 'asciimeasured'
    ])
  }),
  executionquery: Object.freeze({
    kind: 'block',
    type: 'executionquery',
    commands: Object.freeze(['get', 'tasks', 'taskstatus', 'awaittask', 'canceltask', 'stoptask'])
  })
});

function blockvocabulary(NAME) {
  if (typeof NAME !== 'string') return null;
  if (!Object.prototype.hasOwnProperty.call(BLOCKVOCABULARY, NAME)) return null;
  return BLOCKVOCABULARY[NAME];
}

function blockvocabularynames() {
  return Object.keys(BLOCKVOCABULARY);
}
