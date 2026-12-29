var pipelinesmanifest = [
  { src: 'core.js',
    requires: [],
    provides: [
            'copymap',
      'theoryfnregistry',
      'theoryfn',
      'theoryfns',
      'theorycall',
      'lpproblem',
      'lpvariable',
      'lprule',
      'lpgoal',
      'lpsolve',
      'ERRORCAUSECHAIN',
      'WCINTERACTIVES',
      'WCAGFACTS',
      'wcagfacts',
      'wcagcontrastfloor',
      'wcagtargetfloor',
      'wcshiftlight',
      'wcpairtheory',
      'wcagpairs',
      'lpterms',
      'lpsystemrows',
      'lpfromvector',
      'lpprojection',
      'lpbounds',
      'lpsolvekaczmarz',
      'lpsignature',
      'lpmemocache',
      'lpmemorize',
      'lpmemofetch',
      'lpmemoclear',
      'lpsimplexsolve',
      'lptableau',
      'lpcolumns',
      'lpmatrix',
      'ltableau',
      'ltobject',
      'ltcandidate',
      'ltclause',
      'ltall',
      'ltprefer',
      'ltdegree',
      'ltnumber',
      'ltsolve',
'trampoline', 'copykeys', 'iswhitespace', 'ishexdigit',
      'rangemap', 'deepmerge', 'resolvepath', 'escapehtml', 'MESSAGETYPESBLOCK',
      'MESSAGEENVELOPEKEYS', 'messagetypevalidkinds', 'GETMESSAGETYPE', 'MESSAGETYPEEXISTS', 'copiespec',
      'kindmatches', 'stringtype', 'numbertype', 'booleantype', 'functiontype',
      'anytype', 'objecttype', 'arraytype', 'optionaltype', 'replyonlytype',
      'defaultedtype', 'memberdescriptor', 'messagetype', 'REGISTERMESSAGETYPE', 'MAILPARSEFAIL',
      'MAILPARSEARRAY', 'MAILPARSEMEMBERMAP', 'MAILPARSE', 'createverbosityconstants', 'verbosityconstantsblock',
      'resolvelevel', 'getverbosity', 'emitlog', 'makeloglevel', 'logerror',
      'logwarn', 'loginfo', 'logdebug', 'logblockdebug', 'verbositylevel',
      'just', 'nothing', 'maybemap', 'maybechain', 'getorelse',
      'getorelselazy', 'evalstackidentity', 'initialevalstack', 'pushframe', 'popframe',
      'snapshotstack', 'callstackblock', 'safeshallowclone', 'applyccc', 'callwithstack',
      'WORLDMAPACTORNAME', 'WORLDMAPREGISTRATIONS', 'WORLDMAPBLOCK', 'ACTORREGISTRYBLOCK', 'DISPATCHBLOCK',
      'GETACTORCONSUMER', 'REGISTERDISPATCH', 'REGISTERACTORAFTERHOOK', 'GETACTORAFTERHOOKS', 'DISPATCHAFTERHOOKS',
      'GETENVFROMWORLDMAP', 'UPDATEWORLDMAP', 'READWORLDMAP', 'MERGEWORLDMAP', 'WITHWORLDMAP',
      'REGISTERSLOT', 'GETSLOT', 'REGISTERACTORSTATE', 'GETACTORSTATE', 'SETACTORSTATE',
      'SETDISPATCHVERBOSITY', 'SETWORLDMAPVERBOSITY', 'ENSUREENVSLICE', 'DISPATCHPROJECT', 'DISPATCHPUBLISH',
      'DISPATCHRESPOND', 'DISPATCHINSTALL', 'DISPATCHTOACTOR', 'DISPATCHIMMUTABLE', 'CREATETRIGGERREGISTRY',
      'REGISTERTRIGGER', 'UNREGISTERTRIGGER', 'GETTRIGGERMAP', 'CREATEGARBAGECOLLECTOR', 'REGISTEROBJECT',
      'LISTOBJECTS', 'GCFINDOBJECT', 'INCREMENTSENT', 'COLLECTENDED', 'GETSCRIPTLOADTIMEOUT',
      'SETSCRIPTLOADTIMEOUT', 'REGISTERINSET', 'GETPOLLERRECIPIENTS', 'REGISTERPOLLERRECIPIENT', 'GETBROADCASTRECIPIENTS',
      'REGISTERBROADCASTRECIPIENT', 'GETSUPPRESSIBLETYPES', 'REGISTERSUPPRESSIBLETYPE', 'GETBATCHABLETYPES', 'REGISTERBATCHABLETYPE',
      'GETRESPONSETYPES', 'REGISTERRESPONSETYPE', 'GETBATCHWINDOWS', 'GETVERBOSITYTHRESHOLD', 'SETBATCHWINDOW',
      'SETVERBOSITYTHRESHOLD', 'INFERDISPATCHSTRATEGY', 'REGISTERCCCHANDLER', 'UNREGISTERCCCHANDLER', 'CCCNOTIFY',
      'BATCHKEY', 'ENQUEUEBATCH', 'FLUSHBATCH', 'makebehaviour', 'colorcore',
      'colorharmony', 'colorcontrast', 'colorpalettes', 'colorcoreof', 'scannumberend',
      'stylizercore', 'formatdebugtrace', 'apiconfigblock', 'setapiconfig', 'setapidebug',
      'apidebugenabled', 'createapiconstants', 'legibilityrowsfrom', 'legibilityfixnames', 'legibilityscopes',
      'legibilityprofile', 'legibilityrowtype', 'legibilityparsefail', 'legibilityparserow', 'parselegibilityprofile',
      'legibilityrow', 'legibilitylevels', 'legibilityrows', 'legibilityfamilystate', 'frameworkblockblock',
      'registerframeworkblock', 'frameworkblockfn', 'frameworkblockids', 'wtvoidtags', 'wtrawtexttags', 'wtnonvisualtags', 'wtcloneattrs',
      'wtsplitclasses', 'wtaddclasstoken', 'wtmakenode', 'wttrim', 'wtfindtagend',
      'wtfindspace', 'wtskipws', 'wtreadattrkey', 'wtreadunquotedval', 'wtparseattrs',
      'wtfindrawtextclose', 'wtparsetag', 'wtparsehtml', 'wtserializeattr', 'wtserializesingle',
      'wtserializenode', 'wtvalidaterule', 'wtbuildset', 'iswritertransformerset', 'makewritertransformerset',
      'replacewritertransformer', 'wrapwritertransformer', 'addwritertransformer', 'removewritertransformer', 'mergewritertransformers',
      'wtcomputechildstats', 'wtcountlisttags', 'wtdomlistancestors', 'wthasdirectchildlist', 'wtislistcontext',
      'wtruleenclosingdiv', 'wtrulenestedlist', 'wtruleinnerdivs', 'writertransformerblock', 'getwritertransformerset',
      'setwritertransformerset', 'updatewritertransformerset', 'wtflattenresults', 'wtrunruleonnodes', 'wtstepnodes',
      'applywritertransformers', 'SETRENDERACTOR', 'GETRENDERACTOR', 'rawmap',
      'domrefidcounter', 'generatedomrefid', 'setrawelement', 'getrawelement', 'removerawelementref',
      'createdomref', 'removeref', 'isvaliddomref', 'typeschema', 'validatefields',
      'validate',
      
    ] },
  { src: 'parser.js',
    requires: [
      'trampoline', 'iswhitespace', 'frameworkblockids', 'callwithstack',
      'logdebug', 'logwarn', 'loginfo', 'logerror', 'logblockdebug', 'createverbosityconstants',
      'GETMESSAGETYPE', 'GETRESPONSETYPES', 'MESSAGEENVELOPEKEYS',
      'REGISTERCCCHANDLER', 'UNREGISTERCCCHANDLER',
      'getwritertransformerset', 'mergewritertransformers',
      'ltableau', 'ltobject', 'ltcandidate', 'ltall', 'ltprefer', 'ltsolve',
      'legibilityprofile', 'legibilityrows'
    ],
    provides: [
      'MAILBOXCONFIG',
      'MAILBOXCONFIGFIELDORDER',
      'MAILBOXCONFIGBLOCK',
      'mailboxconfigvalid',
      'mailboxconfigapply',
      'mailboxresolve',
      'bootloadermailboxconfig',
      'fnmaxsourcechars',
      'makecontract',
      'isvalidtheoryfunction',
      'isvalidwitness',
      'isvalidtheory',
      'isvalidtheoryblock',
      'failtheorycontract',
      'maketheoryfunction',
      'makewitness',
      'maketheory',
      'maketheoryblock',
      'addtheoryfunction',
      'addtheory',
      'runtheories',
      'setaccent',
      'emitinitializationroster',
      'hasown',
      'cloneobj',
      'has',
      'contains',
      'islineterminator',
      'isdigit',
      'isidentifierstart',
      'isidentifierpart',
      'reserved',
      'builtins',
      'isreserved',
      'isbuiltin',
      'punctuators',
      'startswithat',
      'matchpunctuator',
      'skiplinecomment',
      'skipblockcomment',
      'scanregexp',
      'scanstring',
      'scantemplate',
      'scannumber',
      'maketoken',
      'tokenize',
      'createstate',
      'peek',
      'assertparserstate',
      'nextis',
      'iteratestates',
      'advance',
      'clonefreevars',
      'addfreevar',
      'pushscope',
      'popscope',
      'declare',
      'isdeclared',
      'declareifidentifier',
      'pushcontext',
      'popcontext',
      'isarrowfunctionstart',
      'isasyncarrowstart',
      'parseprogram',
      'parsestatement',
      'parseblock',
      'parsevariabledeclaration',
      'parsebindingpattern',
      'parsefunctiondeclaration',
      'parsefunctionbody',
      'parseifstatement',
      'parseforstatement',
      'parsewhilestatement',
      'parsedostatement',
      'parsetrystatement',
      'parseswitchstatement',
      'parseclassdeclaration',
      'parseexpression',
      'parseassignmentexpression',
      'parseconditionalexpression',
      'parsebinaryexpression',
      'parseunaryexpression',
      'parsepostfixexpression',
      'parseprimaryandmemberandcall',
      'parsetemplatetoken',
      'parseobjectliteral',
      'parsearrayliteral',
      'parsearguments',
      'parsearrowfunctionfromtokens',
      'consumesemicolon',
      'expect',
      'expectpunctuator',
      'expectkeyword',
      'detectfreeidentifiers',
      'parsesource',
      'BLOCKINTERFACESBLOCK',
      'blockparams',
      'blockparamallowed',
      'makeblockinterface',
      'blockinterface',
      'getblockinterface',
      'getblockinterfaces',
      'objectblock',
      'bothblock',
      'validateblockparams',
      'creatednaserializerconstants',
      'containsidentifier',
      'stripcomments',
      'checkfnvalue',
      'validaterevivablefunctionblock',
      'containsstyleaccess',
      'MATCHESTYPES',
      'DESCRIBEOBSERVED',
      'mapoutputs',
      'assertdefinedinputs',
      'analyzecontainerusage',
      'analyzeinputusage',
      'analyzedepusage',
      'analyzefnblock',
      'createblockanalyzers',
      'compilefnblock',
      'makelib',
      'makeprogram',
      'makestage',
      'REFREGISTRYBLOCK',
      'registerref',
      'getref',
      'hasref',
      'makeblockref',
      'makestageref',
      'makeblock',
      'makegenerator',
      'makepipelineelement',
      'pipeline',
      'shallowclone',
      'appendelement',
      'pipelinewith',
      'appendat',
      'nodeat',
      'nodeatat',
      'appendstage',
      'execappend',
      'insertchildbytoken',
      'appendblock',
      'appendpipelineelement',
      'appendlib',
      'appendprogram',
      'cloneobject',
      'stripquotes',
      'splitpathsegments',
      'containspathaccessorchars',
      'compilepathaccessor',
      'setblockcompilertools',
      'createpersistentelementwrapper',
      'COREBLOCKPARAMS',
      'makecompilerconstants',
      'resolveblockref',
      'compileblock',
      'exchange',
      'sendandawait',
      'loadscriptwithwitness',
      'loadscripts',
      'wrapcompiledfn',
      'tagfn',
      'resolvenextelement',
      'processelement',
      'loadpipelinedependencies',
      'processpipelineelement',
      'resolvestageelement',
      'stageruntype',
      'registereventstage',
      'processnestedstage',
      'buildrecoveryerrorstate',
      'dispatchcccrecovery',
      'runrecovery',
      'runstage',
      'runloop',
      'orchestratestage',
      'waitforwitness',
      'loadscriptssequentially',
      'normalizeentries',
      'loadframeworklibs',
      'loadfrontendprograms',
      'orchestratepipeline',
      'loadpipelineresources',
      'run',
      'compile',
      'buildproperties',
      'buildblockproperties',
      'RESOLVEDEPSLIST',
      'buildpayload',
      'buildresponse',
      'createerrorcontext',
      'unwrap',
      'wrapblockresult',
      'makecaptureerror',
      'submitwrapped',
      'compilehttpblock',
      'loaderexpressionsignature',
      'compileloaderblock',
      'buildtheoriesdebug_full',
      'DOMQUERYMSGTYPEFOR',
      'DOMQUERYACTORFOR',
      'createblockcompilers',
      'blockcompilerstate',
      'frontendbase',
      'blockcompilertools',
      'createblockcompilerconstants',
      'buildtheoriesdebug',
      'removenodefromast',
      'countnodes',
      'runregionfixpoint',
      'runnamefixpoint',
      'TRIGGERELEMENTEVENTS',
      'TRIGGERWINDOWEVENTS',
      'TRIGGEREVENTALIASES',
      'TRIGGERLISTCONTAINS',
      'TRIGGERFAIL',
      'TRIGGERELEMENTCOMPILER',
      'TRIGGERWINDOWCOMPILER',
      'TRIGGERLOCATIONCOMPILER',
      'TRIGGERVIEWPORTCOMPILER',
      'TRIGGERTIMECOMPILER',
      'TRIGGERVALUECOMPILER',
      'OPTIONVALUE',
      'ANIMATIONERROR',
      'ANIMATIONCONDITION',
      'ANIMATIONMOTION',
      'LEGIBILITYMAXPASSES',
      'DOMAINRESOLVESUBJECT',
      'LEGIBILITYRESOLVESUBJECT',
      'LEGIBILITYAUDITBIND',
      'LEGIBILITYSEND',
      'LEGIBILITYCENSUSOF',
      'LEGIBILITYSTEP',
      'compilelegibilityauditblock',
      'LAYOUTMAXPASSES',
      'LAYOUTRESOLVESUBJECT',
      'LAYOUTRULEIDS',
      'DOMAINSEND',
      'LAYOUTSEND',
      'LAYOUTCENSUSOF',
      'LAYOUTBIND',
      'LAYOUTSTEP',
      'compilelayoutrectifyblock',
      'BLOCKPARAMORDER',
      'PARAMSTONAMED',
      'BLOCKPARAMS',
      'PARAMRESOLVE',
      'DOMIDOF',
      'PARAMSMODE',
      'GOALCOMMANDOF',
      'GOALPAYLOAD',
      'GOALPAYLOADSEND',
      'RUNGOALS',
      'APPLYBLOCKCOMPILER',
      'STYLERBLOCKCOMPILER',
      'LAYOUTBLOCKCOMPILER',
      'STYLERAPPEARANCEPROPS',
      'stylernormalizeprop',
      'stylerisappearanceprop',
      'stylercheckstylemap',
      'validatestylervocabulary',
      'analyzestylerblock',
      'analyzeresizeblock',
      'compileresizeblock',
      'analyzehideblock',
      'compilehideblock',
      'analyzeshowblock',
      'compileshowblock',
      'compileorganizationauditblock',
      'OPTIMIZERGOALTYPES',
      'OPTIMIZERSINGLETYPES',
      'optimizerblock',
      'STYLEOPTIMIZEGOALS',
      'LAYOUTOPTIMIZEGOALS',
      'OPTIMIZEBLOCKCOMPILER',
      'compileStyleOptimizeBlock',
      'compileLayoutOptimizeBlock',
      'compileOptimizeContrastBlock',
      'compileOptimizeHarmonyBlock',
      'compileOptimizeLayoutBlock',
      'WRITERAPPLYCOMPILER',
      'ASCIIRESOLVESUBJECT',
      'ASCIISEND',
      'ASCIICENSUSOF',
      'ASCIIOBJECTS',
      'ASCIILAYERS',
      'ASCIILAID',
      'ASCIIBIND',
      'compileasciilayoutblock',
      'asciistoreload',
      'asciistreeroot',
      'relayoutentry',
      'relayoutentryat',
      'relayoutfit',
      'relayoutchoice',
      'relayoutmeasure',
      'relayoutreconcile',
      'relayoutstream',
      'asciistoreclear',
      'compilerelayoutblock',
      'OPTIMIZERBLOCK',
      'optimizertype',
      'getoptimizer',
      'optimizerlist',
      'optimizercheck',
      'optimizerapply',
      'optimizerforcommand',
      'OPTIMIZERARGS',
      'OPTIMIZERCOMMANDHANDLER',
      'OPTIMIZERHANDLERFOR',
      'OPTIMIZERHANDLERCACHE',
      'LAYOUTOPTIONSVIEWPORT',
      'LAYOUTOPTIONSMINGAP',
      'LAYOUTCORRECTIONRESULT',
      'WRITEROBJECTNAME',
      'POLICYKINDS',
      'POLICYMODES',
      'POLICYVERBS',
      'POLICYREJECT',
      'POLICYRAISED',
      'analyzepolicyblock',
      'compilepolicyblock'
    ] },
  { src: 'actors/mailactor.js',
    requires: [
      'messagetype', 'stringtype', 'objecttype', 'arraytype', 'anytype',
      'optionaltype', 'REGISTERMESSAGETYPE', 'REGISTERRESPONSETYPE', 'MAILPARSE', 'GETMESSAGETYPE',
      'MESSAGETYPEEXISTS', 'MESSAGEENVELOPEKEYS', 'copykeys',
      'GETACTORSTATE', 'SETACTORSTATE', 'ENSUREENVSLICE', 'GETACTORCONSUMER',
      'createverbosityconstants', 'verbositylevel', 'logwarn', 'logdebug',
      'REGISTERDISPATCH', 'DISPATCHTOACTOR', 'DISPATCHAFTERHOOKS', 'INFERDISPATCHSTRATEGY', 'ENQUEUEBATCH',
      'SETWORLDMAPVERBOSITY', 'mailboxresolve'
    ],
    provides: [
      'DBBEHAVIOR',
      'DBSTORE',
      'DBRESTORE',
      'DBLIST',
      'DBDELETE',
      'STARTDBACTOR',
      'GENERATEDBTAG',
      'SENDDBINSTRUCTION',
      'DBLISTPREFIX',
      'GENERATETAG',
      'SENDINSTRUCTION',
      'SENDRESPONSE',
      'WAITFORMAILBOX',
      'MAILACTORVOCABULARY',
      'REGISTERACTORMESSAGE',
      'RESOLVEHANDLER',
      'EXTRACTPAYLOAD',
      'INVOKEHANDLER',
      'ACTORTYPEBOUND',
      'ACTORFORTYPE',
      'GETBROADCASTTYPES',
      'REGISTERBROADCASTTYPE',
      'MAILACTORVALIDATE',
      'MAILACTORINTERFACES',
      'MAILACTORENVELOPEKEYS',
      'MAILACTORBUILD',
      'PINGTYPE'
    ] },
  { src: 'actors/layoutrules.js',
    requires: [
      'messagetype', 'stringtype', 'numbertype', 'anytype', 'optionaltype', 'arraytype', 'REGISTERACTORMESSAGE'
    ],
    provides: [
      'LAYOUTRULESKINDS',
      'LAYOUTRULESWEIGHTKEYS',
      'LAYOUTRULESLADDER',
      'LAYOUTRULESSHAPES',
      'LAYOUTRULESREADINGS',
      'LAYOUTRULESPEC',
      'LAYOUTBASETABLE',
      'LAYOUTRULESvalidate',
      'LAYOUTRULESTATE',
      'LAYOUTRULESdefaults',
      'LAYOUTRULESelement',
      'LAYOUTRULESmerge',
      'LAYOUTRULESfor',
      'LAYOUTSIGNALSTATE',
      'LAYOUTSIGNALTARGET',
      'LAYOUTSIGNALRESOLVE',
      'LAYOUTSIGNALCLAIM',
      'LAYOUTSIGNALPOST',
      'LAYOUTSIGNALFORGET',
      'LAYOUTSIGNALVIEW',
      'LAYOUTSIGNALIDS',
      'LAYOUTSIGNALREPORT',
      'LAYOUTSIGNALRESET',
      'LAYOUTHARDRULES',
      'LAYOUTHARDINTERACTIVE',
      'LAYOUTPLACEMENTFIELDS',
      'LAYOUTPLACEMENTFOR',
      'LAYOUTRULESasciiview',
      'LAYOUTSETRULESTYPE',
      'LAYOUTDROPRULESTYPE',
      'LAYOUTRULESQUERYTYPE',
      'LAYOUTSIGNALTYPE',
      'LAYOUTSIGNALSTYPE',
      'LAYOUTFORGETTYPE'
    ] },
  { src: 'actors/runtimeactors.js',
    requires: [
      'messagetype', 'stringtype', 'numbertype', 'booleantype', 'objecttype', 'arraytype', 'anytype',
      'optionaltype', 'functiontype', 'REGISTERMESSAGETYPE', 'REGISTERRESPONSETYPE',
      'createverbosityconstants', 'verbositylevel', 'logwarn', 'logdebug', 'loginfo', 'logerror',
      'GETACTORSTATE', 'SETACTORSTATE', 'REGISTERACTORSTATE', 'ENSUREENVSLICE', 'MERGEWORLDMAP',
      'REGISTERDISPATCH', 'DISPATCHTOACTOR', 'SETWORLDMAPVERBOSITY', 'SETBATCHWINDOW',
      'apidebugenabled', 'createapiconstants', 'formatdebugtrace', 'trampoline', 'makebehaviour',
      'DBSTORE', 'DBRESTORE', 'REGISTERACTORMESSAGE', 'GENERATETAG', 'SENDINSTRUCTION', 'SENDRESPONSE',
      'ACTORTYPEBOUND', 'INVOKEHANDLER', 'PINGTYPE'
    ],
    provides: [
      'WORLDMAPBEHAVIOR',
      'STARTWORLDMAPACTOR',
      'SENDWORLDMAPPATCH',
      'UPDATEWORLDMAPFN',
      'GETWORLDMAP',
      'APIBEHAVIOR',
      'ENQUEUEAPI',
      'ENQUEUEFETCH',
      'DEBUGBEHAVIOR',
      'ENQUEUEDEBUGPING',
      'ENQUEUEDEBUGRECOVER',
      'DEBUGACTORSHOWTYPENAME',
      'EXECUTIONBEHAVIOR',
      'ENQUEUEEXECUTIONPIPELINELOADED',
      'ENQUEUEEXECUTIONSUBMIT',
      'ENQUEUEEXECUTIONAWAITTASK',
      'ENQUEUEEXECUTIONGETTASKS',
      'ENQUEUEEXECUTIONGETTASKSTATUS',
      'ENQUEUEEXECUTIONCANCELTASK',
      'ENQUEUEEXECUTIONSTOPTASK',
      'ENQUEUEEXECUTIONGETSTATUS',
      'ENQUEUEEXECUTIONENVUPDATED',
      'ENQUEUEEXECUTIONCCCABORT',
      'ENQUEUEEXECUTIONCCCCONTINUE',
      'ENQUEUEEXECUTIONCCCRETRY',
      'ENQUEUEEXECUTIONREGISTERPIPELINE',
      'ENQUEUEEXECUTIONRECOVER',
      'ENQUEUEEXECUTIONPING',
      'STARTEXECUTIONACTOR',
      'EXECUTIONACTORSUBMISSIONTYPES',
      'GETENVTYPE',
      'RECOVERTYPE',
      'REGISTERPIPELINETYPE'
    ] },
  { src: 'actors/renderactors.js',
    requires: [ 'wcagcontrastfloor', 'wcagfacts',
      'messagetype', 'stringtype', 'objecttype', 'arraytype', 'optionaltype', 'anytype',
      'REGISTERMESSAGETYPE', 'REGISTERRESPONSETYPE', 'REGISTERACTORMESSAGE', 'GENERATETAG', 'SENDINSTRUCTION',
      'ENSUREENVSLICE', 'CREATETRIGGERREGISTRY', 'GETTRIGGERMAP', 'REGISTERTRIGGER', 'UNREGISTERTRIGGER',
      'CREATEGARBAGECOLLECTOR', 'COLLECTENDED', 'LISTOBJECTS', 'INCREMENTSENT',
      'loginfo', 'makebehaviour', 'REGISTERDISPATCH',
      'ishexdigit', 'colorcoreof', 'colorcontrast', 'colorharmony', 'trampoline',
      'TRIGGERLISTCONTAINS', 'exchange'
    ],
    provides: [
      'DOMQUERYCOMMANDS',
      'EVENTLISTENERREGISTEREDTYPE',
      'EVENTMONITORBLOCK',
      'EVENTMONITOR',
      'EVENTMONITORRECORD',
      'ENSUREEVENTSLICE',
      'LCISINTENTIONALCLIP',
      'SCHEDULEGCCYCLE',
      'TRIGGERKINDOBSERVERS',
      'TRIGGERKEY',
      'TRIGGERMAPOF',
      'TRIGGERFIRE',
      'TRIGGERMATCHING',
      'ENSUREWINDOWTRIGGEROBSERVER',
      'TRIGGERWINDOWDISPATCH',
      'ENSUREWINDOWKINDS',
      'ENSUREEVENTOBSERVER',
      'REGISTEREVENTLISTENERTYPE',
      'UNREGISTERTRIGGERTYPE',
      'EVENTHANDLER_REGISTEREVENTLISTENER',
      'EVENTHANDLER_UNREGISTERTRIGGER',
      'DOMEVENTVOCABULARY',
      'DOMEVENTALLOWED',
      'WATCHVARIABLETYPE',
      'EVENTHANDLER_WATCHVARIABLE',
      'EVENTBEHAVIOR',
      'STYLETABLEBLOCK',
      'STYLETABLE',
      'STYLETABLEGET',
      'STYLETABLERECORD',
      'STYLETABLECLEAR',
      'styledcontextofl',
      'ENSURESTYLESLICE',
      'STYLEBEHAVIOR',
      'LAYOUTTABLEBLOCK',
      'LAYOUTTABLE',
      'LAYOUTTABLEGET',
      'LAYOUTTABLERECORD',
      'LAYOUTTABLECLEAR',
      'layoutcontextofl',
      'ENSURELAYOUTSLICE',
      'LAYOUTBEHAVIOR',
      'sasplitwhitespace',
      'LCCORRECTIONMAXITER',
      'LCGETCANDIDATEELEMENTS',
      'LCZINDEXOF',
      'LCLAYERSAME',
      'LCGEOBOX',
      'LCGAPPIX',
      'LCCHECKSPACINGDOC',
      'LCCORRECTSPACINGDOC',
      'LCCHECKOVERLAPDOC',
      'LCCORRECTOVERLAPDOC',
      'LCCHECKSCROLLABILITYDOC',
      'LCCORRECTSCROLLABILITYDOC',
      'LCCHECKCONTROLLEDOVERLAYDOC',
      'LCCORRECTCONTROLLEDOVERLAYDOC',
      'LCCHECKOVERFLOWDOC',
      'LCCORRECTOVERFLOWDOC',
      'WAITFORDOMREADY',
      'WITHELEMENTRETRY',
      'WITHELEMENT',
      'REINJECTSCRIPTTAGS',
      'SUDETECTVIEWPORTWIDTH',
      'SUDETECTVIEWPORTHEIGHT',
      'sukindof',
      'SUGETEFFECTIVEBACKGROUND',
      'SUGETRGBHEX',
      'SUREWRITESTYLEATTRS',
      'SUOPTIMIZECONTRAST',
      'SUCHECKFOCUSVISIBILITY',
      'STYLERULEAXISOPS',
      'STYLERULETRANSFORMKINDS',
      'stylerulechecktransforms',
      'STYLERULESVALIDATE',
      'STYLERULESTATE',
      'STYLESETRULESTYPE',
      'STYLEDROPRULESTYPE',
      'STYLERULESQUERYTYPE',
      'STYLEHANDLER_SETRULES',
      'STYLEHANDLER_DROPRULES',
      'STYLEHANDLER_QUERYRULES',
      'STYLERULESREAPPLYTARGET',
      'STYLERULESREAPPLY',
      ] },
  { src: 'actors/renderactorhandlers.js',
    requires: [
      'messagetype',
      'stringtype',
      'numbertype',
      'booleantype',
      'objecttype',
      'arraytype',
      'anytype',
      'optionaltype',
      'functiontype',
      'REGISTERMESSAGETYPE',
      'REGISTERACTORMESSAGE', 'wcagcontrastfloor', 'wcagfacts', 'wcagtargetfloor', 'wcpairtheory',
      'createdomref', 'colorcore', 'colorcontrast', 'getwritertransformerset', 'applywritertransformers',
      'stylizercore', 'GETSCRIPTLOADTIMEOUT', 'OPTIMIZERHANDLERFOR', 'LAYOUTSIGNALCLAIM',
      'DBRESTORE', 'SENDINSTRUCTION', 'GENERATETAG', 'PINGTYPE', 'RECOVERTYPE',
      'WITHELEMENT', 'WAITFORDOMREADY', 'WITHELEMENTRETRY', 'STYLETABLERECORD', 'LAYOUTTABLERECORD',
      'SUREWRITESTYLEATTRS', 'SCHEDULEGCCYCLE', 'REINJECTSCRIPTTAGS', 'stylercheckstylemap',
      'stylerisappearanceprop', 'STYLETABLE', 'LAYOUTTABLE', 'LCCHECKOVERLAPDOC', 'LCCHECKOVERFLOWDOC',
      'LCCHECKSPACINGDOC', 'LCCHECKSCROLLABILITYDOC', 'LCCHECKCONTROLLEDOVERLAYDOC'
    ],
    provides: [
      'GETHTMLTYPE',
      'GETVALUETYPE',
      'GETSTYLETYPE',
      'GETPOSITIONTYPE',
      'GETLAYOUTTYPE',
      'GETVIEWPORTTYPE',
      'GETSCREENTYPE',
      'MATCHMEDIATYPE',
      'GETBODYHTMLTYPE',
      'GETELEMENTSTYPE',
      'GETELEMENTTYPE',
      'RENDERHANDLER_GETHTML',
      'RENDERHANDLER_GETVALUE',
      'RENDERHANDLER_GETSTYLE',
      'RENDERHANDLER_GETPOSITION',
      'RENDERHANDLER_GETLAYOUT',
      'RENDERHANDLER_GETVIEWPORT',
      'RENDERHANDLER_GETSCREEN',
      'RENDERHANDLER_MATCHMEDIA',
      'RENDERHANDLER_GETBODYHTML',
      'RENDERHANDLER_GETELEMENTS',
      'RENDERHANDLER_GETELEMENT',
      'BOARDRECORDS',
      'BOARDOFOBJECT',
      'BOARDOFTYPE',
      'RENDERHANDLER_BOARDOF',
      'ELEMENTCENSUSTYPE',
      'SUCENSUSRECORD',
      'SUCENSUSOFFSETPARENT',
      'SUCENSUSANCESTORS',
      'SUCENSUSSIBLINGS',
      'SUCENSUSCHILDREN',
      'SUCENSUSRESOLVE',
      'RENDERHANDLER_ELEMENTCENSUS',
      'DRAWTYPE',
      'DRAWNUMBER',
      'DRAWENSURE',
      'DRAWWRITE',
      'DRAWWALK',
      'RENDERHANDLER_DRAW',
      'RENDERTYPE',
      'CLEARTYPE',
      'HTMLTYPE',
      'REMOVETYPE',
      'SETSTYLESTYPE',
      'SETATTRTYPE',
      'TOGGLECLASSTYPE',
      'SETHTMLTYPE',
      'SETPOSITIONTYPE',
      'SETSTYLETYPE',
      'SETVALUETYPE',
      'SETLAYOUTTYPE',
      'LAYOUTRESIZETYPE',
      'LAYOUTHIDETYPE',
      'LAYOUTSHOWTYPE',
      'ORGANIZATIONAUDITTYPE',
      'RESTOREBODYHTMLTYPE',
      'RENDERHANDLER_RENDER',
      'RENDERHANDLER_CLEAR',
      'RENDERHANDLER_REMOVE',
      'DESCRIBEDOMELEMENT',
      'BUILDWRITERDOMCONTEXT',
      'RENDERHANDLER_HTML',
      'WRITERDETACHTYPE',
      'RENDERHANDLER_WRITERDETACH',
      'applystylemap',
      'RENDERHANDLER_SETSTYLES',
      'RENDERHANDLER_SETATTR',
      'RENDERHANDLER_TOGGLECLASS',
      'RENDERHANDLER_SETHTML',
      'RENDERHANDLER_SETPOSITION',
      'RENDERHANDLER_SETSTYLE',
      'RENDERHANDLER_SETVALUE',
      'RENDERHANDLER_SETLAYOUT',
      'LAYOUTHANDLER_RESIZE',
      'LAYOUTHANDLER_HIDE',
      'LAYOUTHANDLER_SHOW',
      'auditelementrect',
      'RENDERHANDLER_ORGANIZATIONAUDIT',
      'RENDERHANDLER_RESTOREBODYHTML',
      'PALETTEGENERATETYPE',
      'SETACCENTTYPE',
      'OPTIMIZECONTRASTTYPE',
      'OPTIMIZEHARMONYTYPE',
      'OPTIMIZETEXTVISIBILITYTYPE',
      'OPTIMIZEBUTTONVISIBILITYTYPE',
      'VERIFYCONTRASTTYPE',
      'VERIFYTEXTVISIBILITYTYPE',
      'VERIFYBUTTONVISIBILITYTYPE',
      'VERIFYHARMONYTYPE',
      'CHECKFOCUSVISIBILITYTYPE',
      'RENDERHANDLER_PALETTEGENERATE',
      'RENDERHANDLER_SETACCENT',
      'RENDERHANDLER_OPTIMIZECONTRAST',
      'RENDERHANDLER_OPTIMIZEHARMONY',
      'RENDERHANDLER_OPTIMIZETEXTVISIBILITY',
      'RENDERHANDLER_OPTIMIZEBUTTONVISIBILITY',
      'RENDERHANDLER_VERIFYCONTRAST',
      'RENDERHANDLER_VERIFYTEXTVISIBILITY',
      'RENDERHANDLER_VERIFYBUTTONVISIBILITY',
      'RENDERHANDLER_VERIFYHARMONY',
      'RENDERHANDLER_CHECKFOCUSVISIBILITY',
      'requireelement',
      'getstylizercore',
      'CRYPTOTYPE',
      'PERSISTENCETYPE',
      'CREATEELEMENTTYPE',
      'CREATEDIVTYPE',
      'CREATEFROMHTMLTYPE',
      'PROPERTYTYPE',
      'GEOLOCATIONTYPE',
      'LOADSCRIPTTYPE',
      'LOADINGINDICATORTYPE',
      'RENDERHANDLER_PING',
      'RENDERHANDLER_CRYPTO',
      'RENDERHANDLER_PERSISTENCE',
      'RENDERHANDLER_CREATEELEMENT',
      'RENDERHANDLER_CREATEDIV',
      'RENDERHANDLER_CREATEFROMHTML',
      'RENDERHANDLER_PROPERTY',
      'RENDERHANDLER_GEOLOCATION',
      'RENDERHANDLER_LOADSCRIPT',
      'RENDERHANDLER_RECOVER',
      'RENDERHANDLER_LOADINGINDICATOR',
      'FAILEDELEMENT',
      'GRAPHICDETACHTYPE',
      'GRAPHICANIMATETYPE',
      'ANIMATIONMOTIONIDS',
      'ANIMATIONNODE',
      'ANIMATIONCMDVALUE',
      'ANIMATIONSTEPS',
      'ANIMATIONPOSEWRITE',
      'ANIMATIONFRAMESWRITE',
      'ANIMATIONFRAME',
      'GRAPHICRUNS',
      'GRAPHICNODE',
      'GRAPHICNUMBER',
      'GRAPHICRUNBUILD',
      'GRAPHICRESPONSE',
      'GRAPHICRETIRE',
      'GRAPHICFINISH',
      'GRAPHICNATIVE',
      'GRAPHICPOSE',
      'GRAPHICLOOP',
      'GRAPICHOLD',
      'GRAPHICDISPATCH',
      'RENDERHANDLER_GRAPHICANIMATE',
      'RENDERHANDLER_GRAPHICDETACH',
      'GRAPHICSTART',
      'GRAPHICUPDATE',
      'HYGIENEREMOVALS',
      'HYGIENEURLKEYS',
      'HYGIENEISJSURL',
      'HYGIENESTRIP',
      'HYGIENEWALK',
      'WRITEHYGIENE',
      'WRITEPROOF',
      'WRITERENDERSOURCE'
    ] },
  { src: 'actors/layoutengine.js',
    requires: [
      'sendandawait',
      'LAYOUTRULESfor',
      'LAYOUTSIGNALCLAIM',
      'messagetype',
      'stringtype',
      'numbertype',
      'booleantype',
      'objecttype',
      'arraytype',
      'anytype',
      'optionaltype',
      'REGISTERMESSAGETYPE',
      'REGISTERACTORMESSAGE',
      'colorcoreof', 'colorcontrast', 'colorharmony',
      'legibilityrowtype', 'legibilityrow', 'legibilityrows', 'legibilityprofile', 'parselegibilityprofile',
      'legibilityfamilystate',
      'OPTIMIZERHANDLERFOR', 'optimizerapply', 'optimizercheck',
      'LAYOUTTABLERECORD', 'SUDETECTVIEWPORTWIDTH', 'SUDETECTVIEWPORTHEIGHT', 'SUGETEFFECTIVEBACKGROUND',
      'SUGETRGBHEX', 'sukindof', 'LCLAYERSAME', 'LCGAPPIX',
      'LCCHECKSPACINGDOC', 'LCCHECKOVERLAPDOC', 'LCCHECKCONTROLLEDOVERLAYDOC', 'LCCHECKOVERFLOWDOC',
      'requireelement', 'getstylizercore', 'FAILEDELEMENT'
    ],
    provides: [
      'LAYOUTRECTIFYTYPE',
      'LAYOUTRECORDSOFCENSUS',
      'LAYOUTRESOLVEIDS',
      'LAYOUTRESOLVERULES',
      'LAYOUTRULEDEFAULTS',
      'LAYOUTRELATIONS',
      'LAYOUTRECTKEYS',
      'layoutmaxwidthpx',
      'layoutboardrect',
      'layoutdeclaredrect',
      'layoutrules',
      'layoutrectread',
      'layoutrectwrite',
      'layoutviolationsof',
      'layoutpassonce',
      'layoutrectsame',
      'RENDERHANDLER_LAYOUTRECTIFY',
      'LEGIBILITYAUDITTYPE',
      'LEGIBILITYNUMBER',
      'LEGIBILITYPX',
      'LEGIBILITYELEMENTS',
      'LEGIBILITYHASTEXT',
      'LEGIBILITYSTYLEOF',
      'LEGIBILITYELEMENTID',
      'LEGIBILITYTOKENHAS',
      'LEGIBILITYFONTSIZE',
      'LEGIBILITYFONTWEIGHT',
      'LEGIBILITYISLARGE',
      'LEGIBILITYBACKGROUND',
      'LEGIBILITYHEX',
      'LEGIBILITYRATIO',
      'LEGIBILITYEXEMPT',
      'LEGIBILITYFINDING',
      'SUCHECKTEXTCONTRAST',
      'SUCHECKNONTEXTCONTRAST',
      'SUCHECKTEXTSPACING',
      'LCPARAGRAPHGAP',
      'LEGIBILITYEFFECTIVESIZE',
      'LEGIBILITYINLINE',
      'SUCHECKTARGETSIZE',
      'SUCHECKFOCUS',
      'SUCHECKSTRUCTURE',
      'LEGIBILITYACCESSIBLENAME',
      'SUCHECKSEMANTICS',
      'SUCHECKCONTENT',
      'LEGIBILITYCHECKDISPATCH',
      'SULEGIBILITYCHECK',
      'LEGIBILITYSOLVEFOREGROUND',
      'LEGIBILITYAPPLY',
      'SULEGIBILITYCORRECT',
      'LEGIBILITYPATH',
      'LEGIBILITYAT',
      'LEGIBILITYPATHEQUAL',
      'LEGIBILITYBINDREPORT',
      'LEGIBILITYTEXTOF',
      'LEGIBILITYDERIVEKIND',
      'SULEGIBILITYSEMANTICS',
      'LEGIBILITYFAMILYVERDICTS',
      'LEGIBILITYOBJECTROOT',
      'LEGIBILITYOBJECTEXPORT',
      'RENDERHANDLER_LEGIBILITYAUDIT'
    ] },
  { src: 'actors/renderactor.js',
    requires: [
      'sendandawait',
      'LAYOUTRULESmerge',
      'LAYOUTRULESfor',
      'LAYOUTRULESLADDER',
      'LAYOUTRULESLADDER',
      'LAYOUTSIGNALPOST',
      'LAYOUTSIGNALCLAIM',
      'LAYOUTSIGNALFORGET',
      'LAYOUTSIGNALRESET',
      'LAYOUTSIGNALREPORT',
      'LAYOUTSIGNALIDS',
      'LAYOUTSIGNALVIEW',
      'LAYOUTSIGNALRESOLVE',
      'LAYOUTHARDRULES',
      'LAYOUTHARDINTERACTIVE',
      'LAYOUTPLACEMENTFOR',
      'messagetype', 'stringtype', 'objecttype', 'optionaltype',
      'REGISTERMESSAGETYPE', 'REGISTERRESPONSETYPE', 'REGISTERACTORMESSAGE', 'GENERATETAG', 'SENDINSTRUCTION',
      'makebehaviour', 'REGISTERDISPATCH', 'REGISTERACTORAFTERHOOK',
      'GETACTORSTATE', 'DISPATCHTOACTOR', 'SETWORLDMAPVERBOSITY', 'createdomref',
      'getstylizercore', 'requireelement',
      'LCCHECKOVERFLOWDOC', 'LCCHECKOVERLAPDOC', 'LCCHECKSPACINGDOC',
      'LCCORRECTOVERFLOWDOC', 'LCCORRECTSPACINGDOC', 'LCCORRECTOVERLAPDOC', 'LCCORRECTSCROLLABILITYDOC',
      'LCCORRECTCONTROLLEDOVERLAYDOC', 'SUOPTIMIZECONTRAST', 'SUCHECKFOCUSVISIBILITY', 'STYLERULESREAPPLY'
    ],
    provides: [
      'LAYOUTSTATE',
      'RELAYOUTRECORDENTRIES',
      'RELAYOUTRECORDPUSH',
      'RELAYOUTRECORDCLEAR',
      'RELAYOUTTRIGGERTYPES',
      'RELAYOUTCONTEXT',
      'RELAYOUTCENSUS',
      'RELAYOUTMEASURE',
      'RELAYOUTPASS',
      'RELAYOUTAPPLY',
      'RELAYOUTSCHEDULE',
      'RELAYOUTTYPE',
      'RENDERHANDLER_RELAYOUT',
      'RENDERRELAYOUTAFTER',
      'RENDERRELAYOUTWATCH',
      'RENDERBEHAVIOR',
      'ENQUEUERENDER',
      'ENQUEUECLEAR',
      'ENQUEUEHTML',
      'ENQUEUEREMOVE',
      'ENQUEUESTYLES',
      'ENQUEUESETATTR',
      'ENQUEUETOGGLECLASS',
      'ENQUEUECREATEELEMENT',
      'ENQUEUECREATEDIV',
      'ENQUEUECREATEFROMHTML',
      'ENQUEUEGETHTML',
      'ENQUEUEGETVALUE',
      'ENQUEUEGETSTYLE',
      'ENQUEUEGETPOSITION',
      'ENQUEUEGETLAYOUT',
      'ENQUEUESETHTML',
      'ENQUEUESETPOSITION',
      'ENQUEUESETSTYLE',
      'ENQUEUESETVALUE',
      'ENQUEUEPROPERTY',
      'ENQUEUESETLAYOUT',
      'ENQUEUEGETVIEWPORT',
      'ENQUEUEGETSCREEN',
      'ENQUEUEMATCHMEDIA',
      'STARTRENDERACTOR',
      'EXPECTELEMENT',
    ] },
  { src: 'factory/design.js',
    requires: [

    ],
    provides: [
      'BOARDREVISION',
      'BOARDSPACINGDEFAULT',
      'BOARDORDER',
      'BOARDCOLUMNS',
      'BOARDBASES',
      'BOARDLABELS',
      'BOARDALIASES',
      'BOARDCANONICAL',
      'BOARDRANKSORT',
      'BOARDRANKS',
      'BOARDBOUNDARYWIDTH',
      'BOARDBOUNDARYHEIGHT',
      'BOARDSPACING',
      'BOARDINBAND',
      'BOARDBANDEDWIDTH',
      'BOARDBANDEDHEIGHT',
      'BOARDSTEPCLASS',
      'BOARDCLASSIFY',
      'BOARDAREA',
      'BOARDKINDOF',
      'BOARDDOMINANTID',
      'BOARDEDGE',
      'BOARDCONTENT',
      'BOARDGEOM',
      'BOARDHARD',
      'BOARDPRE',
      'BOARDPOST',
      'BOARDRAGGED',
      'BOARDRANK',
      'BOARDPROJECTION',
      'BOARDSIGNATURE',
      'BOARDDECIDE',
      'MOTIONKINDS',
      'MOTIONCMDS',
      'MOTIONCLOCKS',
      'MOTIONEASINGS',
      'MOTIONDEFAULTS',
      'MOTIONNATIVE',
      'MOTIONCOMMANDSPEC',
      'MOTIONDAYMILLIS',
      'MOTIONKIND',
      'MOTIONCOMMAND',
      'MOTIONROUTABLE',
      'MOTIONACCUMULABLE',
      'MOTIONMOD',
      'MOTIONCLAMP',
      'MOTIONNUMBER',
      'MOTIONFORMAT',
      'ANIMATIONEASE',
      'ANIMATIONLERP',
      'ANIMATIONPHASE',
      'MOTIONSTEP',
      'MOTIONFRAMEINDEX',
      'MOTIONCLOCKREAD',
      'ASTROUTE',
      'ASTCMD',
      'ASTSTATE',
      'ASTSTART',
      'ASTTIMELINE',
      'MOTIONDESUGAR',
      'MOTIONFAIL',
      'MOTIONPASS',
      'MOTIONISDIGIT',
      'MOTIONSCAN',
      'MOTIONREADHMSAT',
      'MOTIONREADHMS',
      'MOTIONREADOFFSET',
      'MOTIONREADISO',
      'MOTIONREADSTAMP',
      'MOTIONREADORIGIN',
      'MOTIONREADNUMERIC',
      'MOTIONREADCMD',
      'MOTIONREADROUTE',
      'MOTIONREADSTATE',
      'MOTIONREADSTART',
      'MOTIONABSOLUTETIMES',
      'MOTIONEXPANDROUTES',
      'MOTIONCHECKROUTES',
      'MOTIONCHECKTARGETS',
      'MOTIONFREEZEMOTION',
      'ASTNATIVEMOTION',
      'ANIMATIONCOMPILEMOTION'
    ] },
  { src: 'factory/ascii.js',
    requires: [
      'lpproblem', 'lpvariable', 'lprule', 'lpgoal', 'lpsolve',
      'sendandawait', 'mailboxresolve',
      'objectblock', 'getref', 'makeblock', 'makeblockref', 'makestage',
      'appendblock', 'registerref', 'compilepathaccessor'
    ],
    provides: [
      'ASCIIWALLFAMILIES',
      'ASCIIWALLS',
      'ASCIIDEFAULTS',
      'asciicharat',
      'asciigrid',
      'asciiiswall',
      'asciiisword',
      'asciihasalnum',
      'asciiallidword',
      'asciistriphash',
      'asciitokens',
      'asciikindsof',
      'asciikindof',
      'asciiwallisblocked',
      'asciiframe',
      'asciiregion',
      'asciipartition',
      'asciicontainsbox',
      'asciidepths',
      'asciiringof',
      'asciichainof',
      'asciirectof',
      'asciirules',
      'asciifail',
      'asciibounds',
      'asciinamematch',
      'asciiplan',
      'asciibyid',
      'asciiplace',
      'asciicropreport',
      'asciiname',
      'ascikey',
      'asciidrawcells',
      'ASCIISTOREPREFIX',
      'asciistorekey',
      'asciistoresend',
      'asciistore',
      'asciiorders',
      'asciisdigits',
      'asciimeasureat',
      'asciimeasures',
      'asciifactsof',
      'asciionframewall',
      'asciiproposals',
      'asciitheory',
      'asciicommitreadings',
      'asciimeasuresfor',
      'asciiswallrow',
      'asciiframecheck',
      'asciidiags',
      'asciiapplymeasure',
      'asciihangowners',
      'ASCIIREADINGS',
      'ASCIIINTERFACES',
      'asciitype',
      'asciivalidate',
      'asciivaluelist',
      'asciihealwalls',
      'ASCIIWIREGLYPHS',
      'ASCIIWIREELEMENTS',
      'ASCIIWIRETRIGGERS',
      'ASCIIWIREMETHODS',
      'ASCIIWIREBLOCKS',
      'ASCIIWIRESTAMPATTRS',
      'ASCIIWIRETEXTKINDS',
      'asciiwirelower',
      'asciiwiretrim',
      'asciiwirevalidname',
      'asciiwiretoken',
      'asciiwirewords',
      'asciiwiregroup',
      'asciiwireparseargs',
      'asciiwireretired',
      'asciiwiresplit',
      'asciiwirehulls',
      'asciiwireisboardwall',
      'asciiwirebind',
      'asciiwireenvelope',
      'asciiwireonly',
      'asciiwirerefobjname',
      'asciiwirematchref',
      'asciiwiretypecheck',
      'asciiwireroutefields',
      'asciiwiregenerate',
      'asciiwireplan',
      'compileasciigatherblock',
      'compilewireblock',
      'relisframebox',
      'relparentbox',
      'asciiids',
      'RELDEFAULTS',
      'relrules',
      'relnode',
      'relboxindex',
      'relparent',
      'relordered',
      'relbands',
      'relgap',
      'relwidth',
      'relheight',
      'relbottom',
      'relsharesrows',
      'relsharescols',
      'relsiblings',
      'relsamewidth',
      'relcontainerof',
      'relcentre',
      'relfraction',
      'relneighbours',
      'relbandfacts',
      'relcontainers',
      'relrelate'
    ] },
  { src: 'actors/drawing.js',
    requires: [
      'messagetype',
      'stringtype',
      'numbertype',
      'objecttype',
      'arraytype',
      'booleantype',
      'anytype',
      'optionaltype',
      'REGISTERMESSAGETYPE',
      'REGISTERACTORMESSAGE',
      'DRAWWALK',
      'ENSUREENVSLICE', 'logwarn', 'REGISTERDISPATCH', 'verbositylevel', 'SETWORLDMAPVERBOSITY',
      'GETACTORSTATE', 'DISPATCHTOACTOR', 'orchestratestage',
      'DBRESTORE', 'SENDINSTRUCTION', 'GENERATETAG', 'PINGTYPE', 'INVOKEHANDLER',
      'SENDWORLDMAPPATCH', 'GETENVTYPE', 'REGISTERPIPELINETYPE', 'RECOVERTYPE'
    ],
    provides: [
      'DRAWOBJECTS',
      'CARDSSTATE',
      'CARDBUILDTYPE',
      'CARDASKTYPE',
      'CARDLISTTYPE',
      'CARDRELEASETYPE',
      'CARDDIMENSIONTYPE',
      'CARDBEHAVIOR',
      'STARTCARDACTOR',
      'HYPERVISORBEHAVIOR',
      'ENQUEUEHYPERVISORLOAD',
      'ENQUEUEHYPERVISORSAVE',
      'ENQUEUEHYPERVISORGETENV',
      'ENQUEUEHYPERVISORSETENV',
      'ENQUEUEHYPERVISORGETLATESTENV',
      'ENQUEUEHYPERVISORGETRENDERHTML',
      'ENQUEUEHYPERVISORSETRENDERHTML',
      'ENQUEUEHYPERVISORGETEXECUTIONSTACK',
      'ENQUEUEHYPERVISORSETEXECUTIONSTACK',
      'ENQUEUEHYPERVISORGETROUTE',
      'ENQUEUEHYPERVISORSETROUTE',
      'ENQUEUEHYPERVISORGETACTIVEPIPELINES',
      'ENQUEUEHYPERVISORREGISTERPIPELINE',
      'ENQUEUEHYPERVISORUNREGISTERPIPELINE',
      'ENQUEUEHYPERVISORSETPROGRAM',
      'ENQUEUEHYPERVISORGETPROGRAM',
      'ENQUEUEHYPERVISORMARKBOOT',
      'ENQUEUEHYPERVISORPING',
      'ENQUEUEHYPERVISORACTIVATEACTORS',
      'STARTHYPERVISORACTOR',
    ] },
  { src: 'actors/composition.js',
    requires: [
      'messagetype',
      'stringtype',
      'arraytype',
      'optionaltype',
      'anytype',
      'objectblock',
      'sendandawait',
      'wrapblockresult',
      'mailboxresolve',
      'OPTIONVALUE',
      'REGISTERACTORMESSAGE',
      'ACTORTYPEBOUND',
      'WAITFORDOMREADY',
      'ANIMATIONMOTION',
      'ANIMATIONCONDITION',
      'copykeys',
      'ANIMATIONMOTIONIDS',
      'GRAPHICSTART',
      'GRAPHICUPDATE',
      'WRITEHYGIENE',
      'objecttype',
      'createdomref',
      'getrawelement',
      'containspathaccessorchars'
    ],
    provides: [
      'COMPSHAPES',
      'COMPCONTAINERS',
      'COMPINSERTABLE',
      'COMPGROUNDTYPES',
      'MODALSTATES',
      'COMPISTYPEABLE',
      'COMPMOTION',
      'COMPCOND',
      'COMPGATE',
      'COMPSIGNAL',
      'COMPNAMESVALUE',
      'COMPMOTIONTARGETS',
      'COMPCHECKTARGETS',
      'COMPGEOATTRS',
      'COMPREPORT',
      'COMPREQUIREDOUTPUTS',
      'COMPOSITIONERROR',
      'COMPPROPS',
      'COMPOSITIONOPTION',
      'COMPISDYNAMIC',
      'COMPSTATIC',
      'COMPNAME',
      'COMPID',
      'COMPREQUIREDTEXT',
      'COMPSPEC',
      'COMTESCAPE',
      'COMPATTRSTRING',
      'COMPSIZEATTR',
      'COMPCONTAINERATTRS',
      'COMPCONTAINERMARKUP',
      'MODALPARTS',
      'MODALWIRED',
      'MODALWIRE',
      'COMPMARKUP',
      'COMPELEMENTCOMPILER',
      'COMPILERMAKETEXT',
      'COMPILERMAKETITLE',
      'COMPILERMAKEBUTTON',
      'COMPILERMAKELABEL',
      'COMPILERMAKEINPUT',
      'COMPILERMAKESELECT',
      'COMPILERMAKECARD',
      'COMPILERMAKEANIMATION',
      'ELEMENTBUILDTYPE',
      'ELEMENTINSERTTYPE',
      'COMPNODEFROM',
      'COMPRETRY',
      'RENDERHANDLER_ELEMENTBUILD',
      'COMPRETURN',
      'GRAPHICANNOUNCE',
      'RENDERHANDLER_ELEMENTINSERT',
      'COMPBODYID',
      'COMPSHOWN',
      'COMPHIDE',
      'COMPILERBOARD',
      'COMPILERMODAL',
      'COMPISINSERTABLE',
      'COMPISANIMATION',
      'COMPMOTIONISCOHERENT',
      'COMPENTRYBROKEN',
      'COMPILERINSERTELEMENT'
    ] },
];

function getroot() {
  return (typeof window !== 'undefined') ? window : globalThis;
}

function checkexistence(entry) {
  var root = getroot();
  var missing = [];
  entry.provides.forEach(function(name) {
    if (typeof root[name] === 'undefined') missing.push(name);
  });
  return { ok: missing.length === 0, missing: missing };
}

function checkvocabulary() {
  var ROWS = [];
  if (typeof MAILACTORVOCABULARY === 'undefined' || !MAILACTORVOCABULARY) {
    return [{ ACTOR: 'bootloader', TYPE: '-', KIND: 'no-vocabulary' }];
  }
  Object.keys(MAILACTORVOCABULARY).forEach(function (actor) {
    var ENTRY = MAILACTORVOCABULARY[actor] || {};
    Object.keys(ENTRY).forEach(function (type) {
      var BINDING = ENTRY[type];
      if (!BINDING || typeof BINDING !== 'object') {
        ROWS.push({ ACTOR: actor, TYPE: type, KIND: 'binding-not-object' });
        return;
      }
      if (!BINDING.type || typeof BINDING.type !== 'function' || typeof BINDING.type.typename !== 'string') {
        ROWS.push({ ACTOR: actor, TYPE: type, KIND: 'type-not-strongly-typed' });
      } else if (!BINDING.type.iface || typeof BINDING.type.iface !== 'object') {
        ROWS.push({ ACTOR: actor, TYPE: type, KIND: 'missing-iface' });
      }
      if (typeof BINDING.handler !== 'function') {

        var isbroadcast = typeof GETBROADCASTTYPES === 'function' && GETBROADCASTTYPES()[type] === true;
        if (!isbroadcast) ROWS.push({ ACTOR: actor, TYPE: type, KIND: 'missing-handler' });
      }
    });
  });
  return ROWS;
}

function checkworldmapstate() {
  var state = (typeof GETACTORSTATE === 'function') ? GETACTORSTATE('WORLDMAPACTOR') : undefined;
  return { ok: state !== undefined, missing: state === undefined ? 'WORLDMAPACTOR' : null };
}

var BOOTLOADERHOSTGLOBALS = Object.freeze({
  document: true, window: true, globalThis: true, console: true, navigator: true,
  Math: true, JSON: true, Object: true, Array: true, String: true, Number: true,
  Boolean: true, Promise: true, Date: true, RegExp: true, Error: true,
  parseInt: true, parseFloat: true, isNaN: true, isFinite: true,
  setTimeout: true, setInterval: true, clearTimeout: true, clearInterval: true,
  requestAnimationFrame: true, CustomEvent: true, MutationObserver: true
});

function checkrequirements(list) {
  var PROVIDED = {};
  var FAILURES = [];
  (list || []).forEach(function (entry) {
    var REQUIRED = entry.requires || [];
    var HOSTDECLARED = REQUIRED.filter(function (name) {
      return BOOTLOADERHOSTGLOBALS[name] === true;
    });
    if (HOSTDECLARED.length > 0) FAILURES.push({ src: entry.src, hostrequires: HOSTDECLARED });
    var MISSING = REQUIRED.filter(function (name) {
      return BOOTLOADERHOSTGLOBALS[name] !== true && PROVIDED[name] !== true;
    });
    if (MISSING.length > 0) FAILURES.push({ src: entry.src, missingrequires: MISSING });
    (entry.provides || []).forEach(function (name) { PROVIDED[name] = true; });
  });
  return FAILURES;
}

function runpipelineboot(loadprogram, report, manifest) {
  var list = manifest || pipelinesmanifest;
  var index = 0;
  var entries = list.slice();
  var loadfailures = [];
  var existencefailures = [];
  var aggregated = false;

  function aggregate() {
    if (aggregated) return;
    aggregated = true;
    var regfailures = [];
    var vocabulary = checkvocabulary();
    vocabulary.forEach(function (row) {
      regfailures.push({ src: 'vocabulary', actor: row.ACTOR, type: row.TYPE, kind: row.KIND });
    });
    var st = checkworldmapstate();
    if (!st.ok) regfailures.push({ src: 'worldmap', missingstate: st.missing });
    var reqfailures = checkrequirements(entries);
    var manifestdrift = [];
    var allfailures = loadfailures
      .concat(existencefailures)
      .concat(regfailures)
      .concat(reqfailures);
    if (allfailures.length) report({ ok: false, failures: allfailures, loaded: index, manifestdrift: manifestdrift });
    else report({ ok: true, failures: [], loaded: index, manifestdrift: manifestdrift });
  }

  function loadnext() {
    if (index >= entries.length) { aggregate(); return; }
    var entry = entries[index];
    loadprogram(entry, function(err) {
      if (err) {
        loadfailures.push({ src: entry.src, error: err });
      } else {
        var exists = checkexistence(entry);
        if (!exists.ok) existencefailures.push({ src: entry.src, missingglobals: exists.missing });
      }
      index = index + 1;
      loadnext();
    });
  }
  loadnext();
}

var PIPELINESBASEBLOCK = {
  current: (typeof window !== 'undefined' && typeof window.pipelinesbase === 'string' && window.pipelinesbase.length > 0)
    ? window.pipelinesbase
    : 'js/'
};
function getframeworkbase() { return PIPELINESBASEBLOCK.current; }
function setframeworkbase(base) {
  if (typeof base === 'string' && base.length > 0) PIPELINESBASEBLOCK.current = base;
}
function bootpipeline(ondone, options) {
  var mailboxapplied = false;
  function applymailbox() {
    if (mailboxapplied) return;
    if (!(options && options.mailboxconfig && typeof options.mailboxconfig === 'object')) return;
    if (typeof bootloadermailboxconfig !== 'function') return;
    mailboxapplied = true;
    bootloadermailboxconfig(options.mailboxconfig);
  }
  function loadscript(entry, done) {
    var s = document.createElement('script');
    s.src = getframeworkbase() + entry.src;
    s.onload = function() { applymailbox(); done(null); };
    s.onerror = function() { done(new Error('failed to load ' + entry.src)); };
    document.head.appendChild(s);
  }
  runpipelineboot(loadscript, function(result) {
    if (result.ok) {
      console.log('[bootloader] all ' + result.loaded + ' programs loaded, existence tests passed');
    } else {
      console.error('[bootloader] boot failed after ' + result.loaded + ' programs:', JSON.stringify(result.failures));
    }
    if (typeof ondone === 'function') ondone(result);
  });
}
var boot = (function () {
  var selfbase = (function () {
    var s = (typeof document !== 'undefined' && document.currentScript && document.currentScript.src) ? document.currentScript.src : '';
    if (s && s.lastIndexOf('/') !== -1) return s.slice(0, s.lastIndexOf('/') + 1);
    var h = (typeof window !== 'undefined' && window.location && window.location.href) ? window.location.href : '';
    return (h && h.lastIndexOf('/') !== -1) ? h.slice(0, h.lastIndexOf('/') + 1) : 'js/';
  })();
  var state = { started: false, promise: null };
  var loadedscripts = {};
  function isnonempty(s) { return typeof s === 'string' && s.length > 0; }
  function trailingslash(s) { return s.charAt(s.length - 1) === '/' ? s : s + '/'; }
  function pagedir() {
    var h = (typeof window !== 'undefined' && window.location && window.location.href) ? window.location.href : '';
    if (h && h.lastIndexOf('/') !== -1) return h.slice(0, h.lastIndexOf('/') + 1);
    return selfbase;
  }
  function copyobject(src, keys, i, out) {
    if (i >= keys.length) return out;
    out[keys[i]] = src[keys[i]];
    return copyobject(src, keys, i + 1, out);
  }
  function checkinputarray(list, id) {
    if (!Array.isArray(list)) throw new Error('[bootloader] boot config ' + id + ' must be an array');
    function step(i) {
      if (i >= list.length) return;
      if (!isnonempty(list[i])) throw new Error('[bootloader] boot config ' + id + ' entry invalid: ' + i);
      step(i + 1);
    }
    step(0);
  }
  function checkmodules(list, i) {
    if (i >= list.length) return;
    var e = list[i];
    if (!e || typeof e !== 'object' || Array.isArray(e) || !isnonempty(e.src) || !isnonempty(e.testname)) {
      throw new Error('[bootloader] boot config frontmodule entry invalid: ' + i);
    }
    checkmodules(list, i + 1);
  }
  function checkmailboxfields(names, cfg, i) {
    if (i >= names.length) return;
    var v = cfg[names[i]];
    if (typeof v !== 'number' || !isFinite(v) || v <= 0) {
      throw new Error('[bootloader] boot config mailboxconfig.' + names[i] + ' must be a positive finite number');
    }
    checkmailboxfields(names, cfg, i + 1);
  }
  function normalizeconfig(config) {
    if (!config || typeof config !== 'object' || Array.isArray(config)) throw new Error('[bootloader] boot application config must be an object');
    if (!isnonempty(config.rootpipelinefile)) throw new Error('[bootloader] boot config missing rootpipelinefile');
    if (!isnonempty(config.rootpipelineinitname)) throw new Error('[bootloader] boot config missing rootpipelineinitname');
    if (!isnonempty(config.rootpipelineprobename)) throw new Error('[bootloader] boot config missing rootpipelineprobename');
    var frontmodules = config.frontmodules === undefined ? [] : config.frontmodules;
    if (!Array.isArray(frontmodules)) throw new Error('[bootloader] boot config frontmodules must be an array');
    checkmodules(frontmodules, 0);
    if (config.frontendbase !== undefined && !isnonempty(config.frontendbase)) throw new Error('[bootloader] boot config frontendbase must be a non-empty string');
    if (config.frameworkbase !== undefined && !isnonempty(config.frameworkbase)) throw new Error('[bootloader] boot config frameworkbase must be a non-empty string');
    if (config.baseenv !== undefined && (!config.baseenv || typeof config.baseenv !== 'object' || Array.isArray(config.baseenv))) throw new Error('[bootloader] boot config baseenv must be an object');
    var apiconfig = config.apiconfig === undefined ? null : config.apiconfig;
    if (apiconfig !== null) {
      if (!apiconfig || typeof apiconfig !== 'object' || Array.isArray(apiconfig)) throw new Error('[bootloader] boot config apiconfig must be an object');
      if (typeof apiconfig.authurl !== 'string') throw new Error('[bootloader] boot config apiconfig.authurl must be a string');
      if (typeof apiconfig.routerurl !== 'string') throw new Error('[bootloader] boot config apiconfig.routerurl must be a string');
    }
    if (config.autorun !== undefined && typeof config.autorun !== 'boolean') throw new Error('[bootloader] boot config autorun must be a boolean');
    if (config.strictrefonly !== undefined && typeof config.strictrefonly !== 'boolean') throw new Error('[bootloader] boot config strictrefonly must be a boolean');
    if (config.roster !== undefined && typeof config.roster !== 'boolean') throw new Error('[bootloader] boot config roster must be a boolean');
    if (config.loaderid !== undefined && !isnonempty(config.loaderid)) throw new Error('[bootloader] boot config loaderid must be a non-empty string');
    if (config.label !== undefined && !isnonempty(config.label)) throw new Error('[bootloader] boot config label must be a non-empty string');
    var mailboxconfig = config.mailboxconfig === undefined ? null : config.mailboxconfig;
    if (mailboxconfig !== null) {
      if (!mailboxconfig || typeof mailboxconfig !== 'object' || Array.isArray(mailboxconfig)) throw new Error('[bootloader] boot config mailboxconfig must be an object');
      checkmailboxfields(['expectationtimeout', 'pollinterval', 'mailboxwaittimeout', 'scriptwitnesstimeout', 'storewaittimeout'], mailboxconfig, 0);
    }
    var roster = config.roster === true;
    var currentbase = getframeworkbase();
    var defaultframework = (currentbase !== 'js/') ? currentbase : selfbase;
    return {
      rootpipelinefile: config.rootpipelinefile,
      rootpipelineinitname: config.rootpipelineinitname,
      rootpipelineprobename: config.rootpipelineprobename,
      frontmodules: frontmodules,
      frontendbase: trailingslash(config.frontendbase !== undefined ? config.frontendbase : pagedir()),
      frameworkbase: trailingslash(config.frameworkbase !== undefined ? config.frameworkbase : defaultframework),
      mailboxconfig: mailboxconfig,
      baseenv: config.baseenv === undefined ? {} : copyobject(config.baseenv, Object.keys(config.baseenv), 0, {}),
      apiconfig: apiconfig,
      autorun: config.autorun === undefined ? true : config.autorun,
      strictrefonly: config.strictrefonly === undefined ? true : config.strictrefonly,
      roster: roster,
      loaderid: config.loaderid === undefined ? 'bootloader' : config.loaderid,
      label: config.label === undefined ? 'application' : config.label
    };
  }
  function failurepart(failures, i, limit) {
    if (i >= limit) return '';
    var failure = failures[i] || {};
    var name = failure.src ? String(failure.src) : 'unknown program';
    var reason = '';
    if (failure.error) reason = ' — ' + String((failure.error && failure.error.message) ? failure.error.message : failure.error);
    else if (failure.missingglobals) reason = ' — missing ' + String(failure.missingglobals);
    var sep = i === 0 ? '' : '; ';
    return sep + name + reason + failurepart(failures, i + 1, limit);
  }
  function failuresummary(failures) {
    if (!Array.isArray(failures) || failures.length === 0) return 'no detail was reported';
    var limit = failures.length < 5 ? failures.length : 5;
    var parts = failurepart(failures, 0, limit);
    if (failures.length > limit) return parts + '; and ' + (failures.length - limit) + ' more';
    return parts;
  }
  function clearchildren(host) {
    if (!host || !host.firstChild) return;
    host.removeChild(host.firstChild);
    clearchildren(host);
  }
  function loaderhost(cfg) {
    if (typeof document === 'undefined') return null;
    var host = document.getElementById(cfg.loaderid);
    return host || document.getElementById('approot');
  }
  function showprogress() {
    if (typeof showbootloader === 'function') showbootloader();
  }
  function showfailure(cfg, message) {
    var text = 'The ' + cfg.label + ' did not start: ' + message;
    console.error('[bootloader] ' + text);
    if (typeof hidebootloader === 'function') hidebootloader();
    if (typeof document === 'undefined') return;
    var host = loaderhost(cfg);
    var line = document.createElement('p');
    line.setAttribute('role', 'alert');
    line.textContent = text;
    if (host && host.parentNode && host.id === cfg.loaderid) { host.parentNode.replaceChild(line, host); return; }
    if (host) { clearchildren(host); host.appendChild(line); return; }
    if (document.body) document.body.appendChild(line);
  }
  function cleanup(cfg) {
    if (typeof document !== 'undefined') {
      var host = document.getElementById(cfg.loaderid);
      if (host && host.parentNode) host.parentNode.removeChild(host);
    }
    if (typeof hidebootloader === 'function') hidebootloader();
  }
  function waitfordomready(callback) {
    if (typeof document === 'undefined') { callback(); return; }
    function proceedafterload() {
      if (typeof document !== 'undefined' && document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
        document.fonts.ready.then(function() {
          if (typeof requestAnimationFrame === 'function') requestAnimationFrame(callback);
          else callback();
        });
      } else if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(callback);
      } else {
        callback();
      }
    }
    if (document.readyState === 'complete') { proceedafterload(); return; }
    window.addEventListener('load', proceedafterload, { once: true });
  }
  function loadscript(src, base, done) {
    var full = base + src;
    if (loadedscripts[full] === true) { done(null); return; }
    if (typeof document === 'undefined') { done(new Error('failed to load ' + src)); return; }
    var s = document.createElement('script');
    s.src = full;
    s.onload = function() { loadedscripts[full] = true; done(null); };
    s.onerror = function() { done(new Error('failed to load ' + src)); };
    document.head.appendChild(s);
  }
  function loadfrontmodules(base, modules, done) {
    var errors = [];
    function onerror(msg, src, line, col) {
      errors = errors.concat([{ message: String(msg), src: String(src || ''), line: line, col: col }]);
    }
    var previousonerror = window.onerror;
    window.onerror = onerror;
    function restore() { window.onerror = previousonerror; }
    function next(i) {
      if (i >= modules.length) {
        restore();
        if (errors.length > 0) { done(new Error('[loadfrontmodules] top-level exceptions in front modules: ' + JSON.stringify(errors))); return; }
        done(null);
        return;
      }
      var entry = modules[i];
      loadscript(entry.src, base, function(err) {
        if (err) { restore(); done(err); return; }
        if (typeof window[entry.testname] !== 'function') {
          restore();
          done(new Error('FRONT module did not define: ' + entry.testname + ' (src: ' + entry.src + ')'));
          return;
        }
        next(i + 1);
      });
    }
    next(0);
  }
  function loadrootprogram(cfg) {
    return new Promise(function(resolve, reject) {
      if (typeof window !== 'undefined' && typeof window[cfg.rootpipelineinitname] === 'function' && typeof window[cfg.rootpipelineprobename] === 'function') {
        resolve(window[cfg.rootpipelineinitname]);
        return;
      }
      loadscript(cfg.rootpipelinefile, cfg.frontendbase, function(err) {
        if (err) { reject(err); return; }
        if (typeof window[cfg.rootpipelineinitname] !== 'function') { reject(new Error('Root pipeline program did not define: ' + cfg.rootpipelineinitname)); return; }
        if (typeof window[cfg.rootpipelineprobename] !== 'function') { reject(new Error('Root pipeline did not define: ' + cfg.rootpipelineprobename)); return; }
        resolve(window[cfg.rootpipelineinitname]);
      });
    });
  }
  function apiurls(cfg) {
    if (cfg.apiconfig !== null) return { authurl: String(cfg.apiconfig.authurl), routerurl: String(cfg.apiconfig.routerurl) };
    if (typeof createapiconstants === 'function') {
      var c = createapiconstants();
      if (c) return { authurl: typeof c.AUTHURL === 'string' ? c.AUTHURL : '', routerurl: typeof c.ROUTERURL === 'string' ? c.ROUTERURL : '' };
    }
    if (typeof window !== 'undefined' && window.__API_CONFIG__ && typeof window.__API_CONFIG__ === 'object') {
      return {
        authurl: typeof window.__API_CONFIG__.authUrl === 'string' ? window.__API_CONFIG__.authUrl : '',
        routerurl: typeof window.__API_CONFIG__.routerUrl === 'string' ? window.__API_CONFIG__.routerUrl : ''
      };
    }
    return { authurl: '', routerurl: '' };
  }
  function invokerootprogram(cfg, initfn) {
    var baseenv = copyobject(cfg.baseenv, Object.keys(cfg.baseenv), 0, {});
    if (baseenv.apicfg === undefined) baseenv.apicfg = apiurls(cfg);
    if (typeof setapiconfig === 'function') setapiconfig(baseenv.apicfg);
    return Promise.resolve().then(function() {
      return initfn({
        autorun: cfg.autorun,
        baseenv: baseenv,
        frontendbase: cfg.frontendbase,
        strictrefonly: cfg.strictrefonly,
        roster: cfg.roster
      });
    });
  }
  function startworldmap() {
    if (typeof STARTWORLDMAPACTOR !== 'function') return Promise.reject(new Error('[bootloader] STARTWORLDMAPACTOR is not available'));
    return Promise.resolve(STARTWORLDMAPACTOR());
  }
  return function boot(config, ondone) {
    if (state.started) return state.promise;
    state.started = true;
    state.promise = new Promise(function (resolve, reject) {
      var cfg;
      try { cfg = normalizeconfig(config); } catch (err) { reject(err); return; }
      function finish(result) {
        if (typeof ondone === 'function') ondone(result);
        resolve(result);
      }
      function fail(phase, failures, loaded, manifestdrift, message) {
        showfailure(cfg, message);
        finish({ ok: false, phase: phase, failures: failures || [], loaded: loaded || 0, manifestdrift: manifestdrift || [], appresult: null, error: message });
      }
      setframeworkbase(cfg.frameworkbase);
      bootpipeline(function(result) {
        if (!result.ok) {
          fail('framework', result.failures, result.loaded, result.manifestdrift, 'shared boot failed: ' + failuresummary(result.failures));
          return;
        }
        console.log('[bootloader] framework boot succeeded:', result.loaded, 'programs');
        showprogress();
        waitfordomready(function() {
          ENSURESHELL();
          startworldmap().then(function() {
            loadfrontmodules(cfg.frontendbase, cfg.frontmodules, function(errfront) {
              if (errfront) { fail('frontmodules', [], result.loaded, result.manifestdrift, String(errfront.message || errfront)); return; }
              loadrootprogram(cfg).then(function(initfn) {
                invokerootprogram(cfg, initfn).then(function(appresult) {
                  cleanup(cfg);
                  console.log('[bootloader] application booted:', appresult);
                  finish({ ok: true, phase: 'complete', failures: [], loaded: result.loaded, manifestdrift: result.manifestdrift, appresult: appresult, error: null });
                }).catch(function(errinvoke) {
                  fail('invoke', [], result.loaded, result.manifestdrift, String(errinvoke && errinvoke.message ? errinvoke.message : errinvoke));
                });
              }).catch(function(errroot) {
                fail('rootprogram', [], result.loaded, result.manifestdrift, String(errroot && errroot.message ? errroot.message : errroot));
              });
            });
          }).catch(function(errworld) {
            fail('worldmap', [], result.loaded, result.manifestdrift, 'world map restore failed: ' + String(errworld && errworld.message ? errworld.message : errworld));
          });
        });
      }, { mailboxconfig: cfg.mailboxconfig });
    });
    return state.promise;
  };
})();

function ENSURESHELL() {
  if (typeof document === 'undefined' || !document.createElement || !document.body) return null;
  var APP = document.getElementById('approot');
  if (!APP) {
    APP = document.createElement('div');
    APP.id = 'approot';
    document.body.appendChild(APP);
  }
  var SHELL = document.getElementById('shellroot');
  if (!SHELL) {
    SHELL = document.createElement('div');
    SHELL.id = 'shellroot';
    if (APP.parentNode) APP.parentNode.insertBefore(SHELL, APP.nextSibling);
    else document.body.appendChild(SHELL);
  }
  return SHELL;
}

var bootapplication = boot;
