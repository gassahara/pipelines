// framework bootloader — loads the framework VOCAB through the dependency map
// map: file -> { require, provide } exactly as read from js/ sources (tools/dependencymap.js)
// mechanism: buildloadorder(map, sizes): require.load edges are HARD slot constraints (provider in a
// strictly earlier awaited slot); require.call edges are SOFT (they attract dependents into the same
// or neighboring slot but never block). Score: width + bigger-first + call-flow; core.js head.
// runloadorder awaits one loadwithwitness(files, witnesses) per slot.
var frameworkdependencies = {
  "core.js": {
    "require": [
      {
        "name": "mailboxresolve",
        "type": "call"
      }
    ],
    "provide": [
      "trampoline",
      "copykeys",
      "iswhitespace",
      "ishexdigit",
      "rangemap",
      "deepmerge",
      "resolvepath",
      "escapehtml",
      "MESSAGETYPESBLOCK",
      "MESSAGEENVELOPEKEYS",
      "messagetypevalidkinds",
      "GETMESSAGETYPE",
      "MESSAGETYPEEXISTS",
      "copiespec",
      "kindmatches",
      "stringtype",
      "numbertype",
      "booleantype",
      "functiontype",
      "anytype",
      "objecttype",
      "arraytype",
      "optionaltype",
      "replyonlytype",
      "defaultedtype",
      "memberdescriptor",
      "messagetype",
      "REGISTERMESSAGETYPE",
      "MAILPARSEFAIL",
      "MAILPARSEARRAY",
      "MAILPARSEMEMBERMAP",
      "MAILPARSE",
      "createverbosityconstants",
      "verbosityconstantsblock",
      "resolvelevel",
      "getverbosity",
      "emitlog",
      "makeloglevel",
      "logerror",
      "logwarn",
      "loginfo",
      "logdebug",
      "logblockdebug",
      "verbositylevel",
      "just",
      "nothing",
      "maybemap",
      "maybechain",
      "getorelse",
      "getorelselazy",
      "evalstackidentity",
      "initialevalstack",
      "pushframe",
      "popframe",
      "snapshotstack",
      "callstackblock",
      "safeshallowclone",
      "applyccc",
      "callwithstack",
      "WORLDMAPACTORNAME",
      "WORLDMAPREGISTRATIONS",
      "WORLDMAPBLOCK",
      "ACTORREGISTRYBLOCK",
      "DISPATCHBLOCK",
      "GETACTORCONSUMER",
      "REGISTERDISPATCH",
      "REGISTERACTORAFTERHOOK",
      "GETACTORAFTERHOOKS",
      "DISPATCHAFTERHOOKS",
      "GETENVFROMWORLDMAP",
      "UPDATEWORLDMAP",
      "READWORLDMAP",
      "MERGEWORLDMAP",
      "WITHWORLDMAP",
      "REGISTERSLOT",
      "GETSLOT",
      "REGISTERACTORSTATE",
      "GETACTORSTATE",
      "SETACTORSTATE",
      "SETDISPATCHVERBOSITY",
      "SETWORLDMAPVERBOSITY",
      "ENSUREENVSLICE",
      "DISPATCHPROJECT",
      "DISPATCHPUBLISH",
      "ERRORCAUSECHAIN",
      "DISPATCHRESPOND",
      "DISPATCHINSTALL",
      "DISPATCHTOACTOR",
      "DISPATCHIMMUTABLE",
      "CREATETRIGGERREGISTRY",
      "REGISTERTRIGGER",
      "UNREGISTERTRIGGER",
      "GETTRIGGERMAP",
      "CREATEGARBAGECOLLECTOR",
      "REGISTEROBJECT",
      "LISTOBJECTS",
      "GCFINDOBJECT",
      "INCREMENTSENT",
      "COLLECTENDED",
      "GETSCRIPTLOADTIMEOUT",
      "SETSCRIPTLOADTIMEOUT",
      "REGISTERINSET",
      "GETPOLLERRECIPIENTS",
      "REGISTERPOLLERRECIPIENT",
      "GETBROADCASTRECIPIENTS",
      "REGISTERBROADCASTRECIPIENT",
      "GETSUPPRESSIBLETYPES",
      "REGISTERSUPPRESSIBLETYPE",
      "GETBATCHABLETYPES",
      "REGISTERBATCHABLETYPE",
      "GETRESPONSETYPES",
      "REGISTERRESPONSETYPE",
      "GETBATCHWINDOWS",
      "GETVERBOSITYTHRESHOLD",
      "SETBATCHWINDOW",
      "SETVERBOSITYTHRESHOLD",
      "INFERDISPATCHSTRATEGY",
      "REGISTERCCCHANDLER",
      "UNREGISTERCCCHANDLER",
      "CCCNOTIFY",
      "BATCHKEY",
      "ENQUEUEBATCH",
      "FLUSHBATCH",
      "makebehaviour",
      "colorcore",
      "colorharmony",
      "colorcontrast",
      "colorpalettes",
      "colorcoreof",
      "scannumberend",
      "stylizercore",
      "formatdebugtrace",
      "apiconfigblock",
      "setapiconfig",
      "setapidebug",
      "apidebugenabled",
      "createapiconstants",
      "legibilityrowsfrom",
      "legibilityfixnames",
      "legibilityscopes",
      "legibilityprofile",
      "legibilityrowtype",
      "legibilityparsefail",
      "legibilityparserow",
      "parselegibilityprofile",
      "legibilityrow",
      "legibilitylevels",
      "legibilityrows",
      "legibilityfamilystate",
      "frameworkblockblock",
      "registerframeworkblock",
      "frameworkblockfn",
      "frameworkblockids",
      "wtvoidtags",
      "wtrawtexttags",
      "wtnonvisualtags",
      "wtcloneattrs",
      "wtsplitclasses",
      "wtaddclasstoken",
      "wtmakenode",
      "wttrim",
      "wtfindtagend",
      "wtfindspace",
      "wtskipws",
      "wtreadattrkey",
      "wtreadunquotedval",
      "wtparseattrs",
      "wtfindrawtextclose",
      "wtparsetag",
      "wtparsehtml",
      "wtserializeattr",
      "wtserializesingle",
      "wtserializenode",
      "wtvalidaterule",
      "wtbuildset",
      "iswritertransformerset",
      "makewritertransformerset",
      "replacewritertransformer",
      "wrapwritertransformer",
      "addwritertransformer",
      "removewritertransformer",
      "mergewritertransformers",
      "wtcomputechildstats",
      "wtcountlisttags",
      "wtdomlistancestors",
      "wthasdirectchildlist",
      "wtislistcontext",
      "wtruleenclosingdiv",
      "wtrulenestedlist",
      "wtruleinnerdivs",
      "writertransformerblock",
      "getwritertransformerset",
      "setwritertransformerset",
      "updatewritertransformerset",
      "wtflattenresults",
      "wtrunruleonnodes",
      "wtstepnodes",
      "applywritertransformers",
      "SETRENDERACTOR",
      "GETRENDERACTOR",
      "rawmap",
      "domrefidcounter",
      "generatedomrefid",
      "setrawelement",
      "getrawelement",
      "removerawelementref",
      "createdomref",
      "removeref",
      "isvaliddomref",
      "typeschema",
      "validatefields",
      "validate",
      "theoryfnregistry",
      "copymap",
      "theoryfn",
      "theoryfns",
      "theorycall",
      "lpproblem",
      "lpvariable",
      "lprule",
      "lpgoal",
      "lptableau",
      "lpcolumns",
      "lpmatrix",
      "lpsystem",
      "lpsimplexsolve",
      "ltableau",
      "ltobject",
      "ltcandidate",
      "ltclause",
      "ltall",
      "ltprefer",
      "ltdegree",
      "ltnumber",
      "ltsolve",
      "lpterms",
      "lpsystemrows",
      "lpfromvector",
      "lpprojection",
      "lpbounds",
      "lpsolvekaczmarz",
      "lpsignature",
      "lpmemocache",
      "lpmemorize",
      "lpmemofetch",
      "lpmemoclear",
      "WCINTERACTIVES",
      "WCAGFACTS",
      "wcagfacts",
      "wcagcontrastfloor",
      "wcagtargetfloor",
      "wcshiftlight",
      "wcpairtheory",
      "wcagpairs",
      "lpsolve"
    ]
  },
  "factory/design.js": {
    "require": [],
    "provide": [
      "BOARDREVISION",
      "BOARDSPACINGDEFAULT",
      "BOARDORDER",
      "BOARDCOLUMNS",
      "BOARDBASES",
      "BOARDLABELS",
      "BOARDALIASES",
      "BOARDCANONICAL",
      "BOARDRANKSORT",
      "BOARDRANKS",
      "BOARDBOUNDARYWIDTH",
      "BOARDBOUNDARYHEIGHT",
      "BOARDSPACING",
      "BOARDINBAND",
      "BOARDBANDEDWIDTH",
      "BOARDBANDEDHEIGHT",
      "BOARDSTEPCLASS",
      "BOARDPOSWEIGHT",
      "BOARDPOSOF",
      "BOARDPOS",
      "BOARDCLASSIFY",
      "BOARDAREA",
      "BOARDKINDOF",
      "BOARDDOMINANTID",
      "BOARDEDGE",
      "BOARDCONTENT",
      "BOARDGEOM",
      "BOARDHARD",
      "BOARDPRE",
      "BOARDPOST",
      "BOARDRAGGED",
      "BOARDRANK",
      "BOARDPROJECTION",
      "BOARDSIGNATURE",
      "BOARDDECIDE",
      "MOTIONKINDS",
      "MOTIONCMDS",
      "MOTIONCLOCKS",
      "MOTIONEASINGS",
      "MOTIONDEFAULTS",
      "MOTIONNATIVE",
      "MOTIONCOMMANDSPEC",
      "MOTIONDAYMILLIS",
      "MOTIONKINDVALUES",
      "MOTIONEASERFUNCTIONS",
      "MOTIONPARSEFAIL",
      "PARSEMOTIONNUMBER",
      "MOTIONKIND",
      "MOTIONCOMMAND",
      "MOTIONROUTABLE",
      "MOTIONACCUMULABLE",
      "MOTIONMOD",
      "MOTIONCLAMP",
      "MOTIONNUMBER",
      "MOTIONFORMAT",
      "ANIMATIONEASE",
      "ANIMATIONLERP",
      "ANIMATIONPHASE",
      "MOTIONSTEP",
      "MOTIONFRAMEINDEX",
      "MOTIONCLOCKREAD",
      "ASTROUTE",
      "ASTCMD",
      "ASTSTATE",
      "ASTSTART",
      "ASTTIMELINE",
      "MOTIONDESUGAR",
      "MOTIONFAIL",
      "MOTIONPASS",
      "MOTIONISDIGIT",
      "MOTIONSCAN",
      "MOTIONREADHMSAT",
      "MOTIONREADHMS",
      "MOTIONREADOFFSET",
      "MOTIONREADISO",
      "MOTIONREADSTAMP",
      "MOTIONREADORIGIN",
      "MOTIONREADNUMERIC",
      "MOTIONREADCMD",
      "MOTIONREADROUTE",
      "MOTIONREADSTATE",
      "MOTIONREADSTART",
      "MOTIONABSOLUTETIMES",
      "MOTIONEXPANDROUTES",
      "MOTIONCHECKROUTES",
      "MOTIONCHECKTARGETS",
      "MOTIONFREEZEMOTION",
      "ASTNATIVEMOTION",
      "ANIMATIONCOMPILEMOTION"
    ]
  },
  "parser.js": {
    "require": [
      {
        "name": "createverbosityconstants",
        "type": "load"
      },
      {
        "name": "trampoline",
        "type": "call"
      },
      {
        "name": "MESSAGEENVELOPEKEYS",
        "type": "call"
      },
      {
        "name": "GETMESSAGETYPE",
        "type": "call"
      },
      {
        "name": "GETRESPONSETYPES",
        "type": "call"
      },
      {
        "name": "callwithstack",
        "type": "call"
      },
      {
        "name": "logdebug",
        "type": "call"
      },
      {
        "name": "loginfo",
        "type": "call"
      },
      {
        "name": "logwarn",
        "type": "call"
      },
      {
        "name": "logerror",
        "type": "call"
      },
      {
        "name": "logblockdebug",
        "type": "call"
      },
      {
        "name": "legibilityprofile",
        "type": "call"
      },
      {
        "name": "legibilityrows",
        "type": "call"
      },
      {
        "name": "frameworkblockids",
        "type": "call"
      },
      {
        "name": "getwritertransformerset",
        "type": "call"
      },
      {
        "name": "mergewritertransformers",
        "type": "call"
      },
      {
        "name": "SENDINSTRUCTION",
        "type": "call"
      },
      {
        "name": "GENERATETAG",
        "type": "call"
      },
      {
        "name": "WAITFORMAILBOX",
        "type": "call"
      },
      {
        "name": "ACTORFORTYPE",
        "type": "call"
      },
      {
        "name": "ACTORTYPEBOUND",
        "type": "call"
      },
      {
        "name": "SETINPATH",
        "type": "call"
      },
      {
        "name": "REGISTERAPIDEBUGSITE",
        "type": "call"
      },
      {
        "name": "EXECUTIONACTORSUBMISSIONTYPES",
        "type": "call"
      },
      {
        "name": "DOMQUERYCOMMANDS",
        "type": "call"
      },
      {
        "name": "DOMQUERYMESSAGEFIELDS",
        "type": "call"
      },
      {
        "name": "DOMQUERYBLOCKPROPERTIES",
        "type": "call"
      },
      {
        "name": "DOMEVENTALLOWED",
        "type": "call"
      },
      {
        "name": "STYLERULESVALIDATE",
        "type": "call"
      },
      {
        "name": "SUOPTIMIZECONTRAST",
        "type": "call"
      },
      {
        "name": "SUVERIFYCONTRAST",
        "type": "call"
      },
      {
        "name": "SUOPTIMIZEHARMONY",
        "type": "call"
      },
      {
        "name": "SUVERIFYHARMONY",
        "type": "call"
      },
      {
        "name": "SUOPTIMIZETEXTVISIBILITY",
        "type": "call"
      },
      {
        "name": "SUVERIFYTEXTVISIBILITY",
        "type": "call"
      },
      {
        "name": "SUOPTIMIZEBUTTONVISIBILITY",
        "type": "call"
      },
      {
        "name": "SUVERIFYBUTTONVISIBILITY",
        "type": "call"
      },
      {
        "name": "SUCHECKFOCUSVISIBILITY",
        "type": "call"
      },
      {
        "name": "SUREWRITESTYLEATTRS",
        "type": "call"
      },
      {
        "name": "SUCONSOLIDATESTYLES",
        "type": "call"
      },
      {
        "name": "LCCHECKOVERFLOWDOC",
        "type": "call"
      },
      {
        "name": "LCCORRECTOVERFLOWDOC",
        "type": "call"
      },
      {
        "name": "LCCHECKSPACINGDOC",
        "type": "call"
      },
      {
        "name": "LCCORRECTSPACINGDOC",
        "type": "call"
      },
      {
        "name": "LCCHECKOVERLAPDOC",
        "type": "call"
      },
      {
        "name": "LCCORRECTOVERLAPDOC",
        "type": "call"
      },
      {
        "name": "LCCHECKSCROLLABILITYDOC",
        "type": "call"
      },
      {
        "name": "LCCORRECTSCROLLABILITYDOC",
        "type": "call"
      },
      {
        "name": "LCCHECKCONTROLLEDOVERLAYDOC",
        "type": "call"
      },
      {
        "name": "LCCORRECTCONTROLLEDOVERLAYDOC",
        "type": "call"
      },
      {
        "name": "SUDETECTVIEWPORTWIDTH",
        "type": "call"
      },
      {
        "name": "RELAYOUTSCHEDULE",
        "type": "call"
      },
      {
        "name": "requireelement",
        "type": "call"
      },
      {
        "name": "FAILEDELEMENT",
        "type": "call"
      },
      {
        "name": "getstylizercore",
        "type": "call"
      },
      {
        "name": "LAYOUTRULESvalidate",
        "type": "call"
      },
      {
        "name": "LAYOUTRULESasciiview",
        "type": "call"
      },
      {
        "name": "layoutviolationsof",
        "type": "call"
      },
      {
        "name": "layoutpassonce",
        "type": "call"
      },
      {
        "name": "SULEGIBILITYCHECK",
        "type": "call"
      },
      {
        "name": "SULEGIBILITYCORRECT",
        "type": "call"
      },
      {
        "name": "LEGIBILITYBINDREPORT",
        "type": "call"
      },
      {
        "name": "ANIMATIONCOMPILEMOTION",
        "type": "call"
      },
      {
        "name": "BOARDDECIDE",
        "type": "call"
      },
      {
        "name": "asciiplan",
        "type": "call"
      },
      {
        "name": "asciiplace",
        "type": "call"
      },
      {
        "name": "asciiorders",
        "type": "call"
      },
      {
        "name": "asciiname",
        "type": "call"
      },
      {
        "name": "asciistoresend",
        "type": "call"
      },
      {
        "name": "ASCIISTOREPREFIX",
        "type": "call"
      },
      {
        "name": "relrelate",
        "type": "call"
      },
      {
        "name": "asciicropreport",
        "type": "call"
      },
      {
        "name": "asciiids",
        "type": "call"
      },
      {
        "name": "asciidrawcells",
        "type": "call"
      }
    ],
    "provide": [
      "MAILBOXCONFIG",
      "MAILBOXCONFIGFIELDORDER",
      "MAILBOXCONFIGBLOCK",
      "mailboxconfigvalid",
      "mailboxconfigapply",
      "mailboxresolve",
      "bootloadermailboxconfig",
      "fnmaxsourcechars",
      "makecontract",
      "isvalidtheoryfunction",
      "isvalidwitness",
      "isvalidtheory",
      "isvalidtheoryblock",
      "failtheorycontract",
      "maketheoryfunction",
      "makewitness",
      "maketheory",
      "maketheoryblock",
      "addtheoryfunction",
      "addtheory",
      "runtheories",
      "setaccent",
      "emitinitializationroster",
      "hasown",
      "cloneobj",
      "has",
      "contains",
      "islineterminator",
      "isdigit",
      "isidentifierstart",
      "isidentifierpart",
      "reserved",
      "builtins",
      "isreserved",
      "isbuiltin",
      "punctuators",
      "startswithat",
      "matchpunctuator",
      "skiplinecomment",
      "skipblockcomment",
      "scanregexp",
      "scanstring",
      "scantemplate",
      "scannumber",
      "maketoken",
      "tokenize",
      "createstate",
      "peek",
      "assertparserstate",
      "nextis",
      "iteratestates",
      "advance",
      "clonefreevars",
      "addfreevar",
      "pushscope",
      "popscope",
      "declare",
      "isdeclared",
      "declareifidentifier",
      "pushcontext",
      "popcontext",
      "isarrowfunctionstart",
      "isasyncarrowstart",
      "parseprogram",
      "parsestatement",
      "parseblock",
      "parsevariabledeclaration",
      "parsebindingpattern",
      "parsefunctiondeclaration",
      "parsefunctionbody",
      "parseifstatement",
      "parseforstatement",
      "parsewhilestatement",
      "parsedostatement",
      "parsetrystatement",
      "parseswitchstatement",
      "parseclassdeclaration",
      "parseexpression",
      "parseassignmentexpression",
      "parseconditionalexpression",
      "parsebinaryexpression",
      "parseunaryexpression",
      "parsepostfixexpression",
      "parseprimaryandmemberandcall",
      "parsetemplatetoken",
      "parseobjectliteral",
      "parsearrayliteral",
      "parsearguments",
      "parsearrowfunctionfromtokens",
      "consumesemicolon",
      "expect",
      "expectpunctuator",
      "expectkeyword",
      "detectfreeidentifiers",
      "parsesource",
      "BLOCKINTERFACESBLOCK",
      "blockparams",
      "blockparamallowed",
      "makeblockinterface",
      "blockinterface",
      "getblockinterface",
      "getblockinterfaces",
      "objectblock",
      "bothblock",
      "validateblockparams",
      "creatednaserializerconstants",
      "containsidentifier",
      "stripcomments",
      "checkfnvalue",
      "validaterevivablefunctionblock",
      "containsstyleaccess",
      "MATCHESTYPES",
      "DESCRIBEOBSERVED",
      "mapoutputs",
      "assertdefinedinputs",
      "analyzecontainerusage",
      "analyzeinputusage",
      "analyzedepusage",
      "analyzefnblock",
      "createblockanalyzers",
      "compilefnblock",
      "makelib",
      "makeprogram",
      "makestage",
      "REFREGISTRYBLOCK",
      "registerref",
      "getref",
      "hasref",
      "makeblockref",
      "makestageref",
      "blockdeferror",
      "blockdefchain",
      "blockinterfacetyped",
      "definecheckblock",
      "makeblock",
      "makegenerator",
      "makepipelineelement",
      "pipeline",
      "shallowclone",
      "appendelement",
      "pipelinewith",
      "appendat",
      "nodeat",
      "nodeatat",
      "appendstage",
      "execappend",
      "insertchildbytoken",
      "appendblock",
      "appendpipelineelement",
      "appendlib",
      "appendprogram",
      "cloneobject",
      "stripquotes",
      "splitpathsegments",
      "containspathaccessorchars",
      "compilepathaccessor",
      "setblockcompilertools",
      "createpersistentelementwrapper",
      "COREBLOCKPARAMS",
      "makecompilerconstants",
      "resolveblockref",
      "compileblock",
      "exchange",
      "sendandawait",
      "wrapcompiledfn",
      "tagfn",
      "resolvenextelement",
      "processelement",
      "loadpipelinedependencies",
      "processpipelineelement",
      "resolvestageelement",
      "stageruntype",
      "MONITOREDREGISTRY",
      "registermonitoredvariable",
      "registereventstage",
      "processnestedstage",
      "buildrecoveryerrorstate",
      "dispatchcccrecovery",
      "runrecovery",
      "runstage",
      "runloop",
      "orchestratestage",
      "orchestratepipeline",
      "loadpipelineresources",
      "run",
      "compile",
      "buildproperties",
      "buildblockproperties",
      "RESOLVEDEPSLIST",
      "buildpayload",
      "buildresponse",
      "createerrorcontext",
      "unwrap",
      "wrapblockresult",
      "makecaptureerror",
      "submitwrapped",
      "compilehttpblock",
      "loaderexpressionsignature",
      "compileloaderblock",
      "buildtheoriesdebug_full",
      "DOMQUERYMSGTYPEFOR",
      "DOMQUERYACTORFOR",
      "WRITEROBJECTNAME",
      "createblockcompilers",
      "blockcompilerstate",
      "frontendbase",
      "blockcompilertools",
      "createblockcompilerconstants",
      "buildtheoriesdebug",
      "removenodefromast",
      "countnodes",
      "runregionfixpoint",
      "runnamefixpoint",
      "TRIGGERELEMENTEVENTS",
      "TRIGGERWINDOWEVENTS",
      "TRIGGEREVENTALIASES",
      "TRIGGERLISTCONTAINS",
      "TRIGGERFAIL",
      "TRIGGERELEMENTCOMPILER",
      "TRIGGERWINDOWCOMPILER",
      "TRIGGERLOCATIONCOMPILER",
      "TRIGGERVIEWPORTCOMPILER",
      "TRIGGERTIMECOMPILER",
      "TRIGGERVALUECOMPILER",
      "PATHLIKE",
      "OPTIONVALUE",
      "ANIMATIONERROR",
      "ANIMATIONCONDITION",
      "ANIMATIONMOTION",
      "LEGIBILITYMAXPASSES",
      "DOMAINRESOLVESUBJECT",
      "LEGIBILITYRESOLVESUBJECT",
      "LEGIBILITYAUDITBIND",
      "LEGIBILITYSEND",
      "LEGIBILITYCENSUSOF",
      "LEGIBILITYSTEP",
      "compilelegibilityauditblock",
      "LAYOUTMAXPASSES",
      "LAYOUTRESOLVESUBJECT",
      "LAYOUTRULEIDS",
      "DOMAINSEND",
      "LAYOUTSEND",
      "LAYOUTCENSUSOF",
      "LAYOUTBIND",
      "LAYOUTSTEP",
      "compilelayoutrectifyblock",
      "BLOCKPARAMORDER",
      "PARAMSTONAMED",
      "BLOCKPARAMS",
      "PARAMRESOLVE",
      "DOMIDOF",
      "PARAMSMODE",
      "GOALCOMMANDOF",
      "GOALPAYLOAD",
      "GOALPAYLOADSEND",
      "RUNGOALS",
      "STYLERAPPEARANCEPROPS",
      "stylernormalizeprop",
      "stylerisappearanceprop",
      "stylercheckstylemap",
      "stylercheckrule",
      "validatestylervocabulary",
      "analyzestylerblock",
      "APPLYBLOCKCOMPILER",
      "STYLERBLOCKCOMPILER",
      "LAYOUTBLOCKCOMPILER",
      "OPTIMIZERGOALTYPES",
      "OPTIMIZERSINGLETYPES",
      "optimizerblock",
      "STYLEOPTIMIZEGOALS",
      "LAYOUTOPTIMIZEGOALS",
      "OPTIMIZEBLOCKCOMPILER",
      "compileStyleOptimizeBlock",
      "compileLayoutOptimizeBlock",
      "compileOptimizeContrastBlock",
      "compileOptimizeHarmonyBlock",
      "compileOptimizeLayoutBlock",
      "WRITERAPPLYCOMPILER",
      "RESIZEDIMKEYS",
      "analyzeresizeblock",
      "compileresizeblock",
      "analyzehideblock",
      "compilehideblock",
      "analyzeshowblock",
      "compileshowblock",
      "compileorganizationauditblock",
      "POLICYKINDS",
      "POLICYMODES",
      "POLICYVERBS",
      "POLICYREJECT",
      "POLICYRAISED",
      "analyzepolicyblock",
      "compilepolicyblock",
      "ASCIIRESOLVESUBJECT",
      "ASCIISEND",
      "ASCIICENSUSOF",
      "ASCIIOBJECTS",
      "ASCIILAYERS",
      "ASCIILAID",
      "ASCIIBIND",
      "compileasciilayoutblock",
      "asciistoreload",
      "asciistreeroot",
      "relayoutplan",
      "relayoutchoice",
      "relayoutreconcile",
      "relayoutstream",
      "compilerelayoutblock",
      "asciistoreclear",
      "OPTIMIZERBLOCK",
      "relayoutmeasure",
      "relayoutentry",
      "relayoutframeof",
      "relayoutentryat",
      "relayouttranslate",
      "relayoutfit",
      "optimizertype",
      "getoptimizer",
      "optimizerlist",
      "optimizercheck",
      "optimizerapply",
      "optimizerforcommand",
      "OPTIMIZERARGS",
      "OPTIMIZERCOMMANDHANDLER",
      "OPTIMIZERHANDLERCACHE",
      "OPTIMIZERHANDLERFOR",
      "LAYOUTOPTIONSVIEWPORT",
      "LAYOUTOPTIONSMINGAP",
      "LAYOUTCORRECTIONRESULT",
      "LAYOUTCORRECTSNAPS"
    ]
  },
  "factory/ascii.js": {
    "require": [
      {
        "name": "objectblock",
        "type": "load"
      },
      {
        "name": "lpproblem",
        "type": "call"
      },
      {
        "name": "lpvariable",
        "type": "call"
      },
      {
        "name": "lprule",
        "type": "call"
      },
      {
        "name": "lpgoal",
        "type": "call"
      },
      {
        "name": "lpsolve",
        "type": "call"
      },
      {
        "name": "sendandawait",
        "type": "call"
      },
      {
        "name": "mailboxresolve",
        "type": "call"
      },
      {
        "name": "getref",
        "type": "call"
      },
      {
        "name": "makeblock",
        "type": "call"
      },
      {
        "name": "makeblockref",
        "type": "call"
      },
      {
        "name": "makestage",
        "type": "call"
      },
      {
        "name": "appendblock",
        "type": "call"
      },
      {
        "name": "registerref",
        "type": "call"
      },
      {
        "name": "compilepathaccessor",
        "type": "call"
      }
    ],
    "provide": [
      "ASCIIWALLFAMILIES",
      "ASCIIWALLS",
      "ASCIIDEFAULTS",
      "asciicharat",
      "asciigrid",
      "asciiiswall",
      "asciiisword",
      "asciihasalnum",
      "asciiallidword",
      "asciistriphash",
      "asciitokens",
      "asciikindsof",
      "asciikindof",
      "asciiwallisblocked",
      "asciiframe",
      "asciiregion",
      "asciipartition",
      "asciicontainsbox",
      "asciidepths",
      "asciiringof",
      "asciichainof",
      "asciirectof",
      "asciidiags",
      "asciiswallrow",
      "asciiframecheck",
      "asciifactsof",
      "asciionframewall",
      "asciihangowners",
      "asciiproposals",
      "asciitheory",
      "asciicommitreadings",
      "ASCIIREADINGS",
      "ASCIIINTERFACES",
      "asciitype",
      "asciivalidate",
      "asciivaluelist",
      "asciirules",
      "asciifail",
      "asciibounds",
      "asciinamematch",
      "asciiplan",
      "asciibyid",
      "asciiplace",
      "asciiorders",
      "asciisdigits",
      "asciimeasureat",
      "asciimeasures",
      "asciihealwalls",
      "asciimeasuresfor",
      "asciiapplymeasure",
      "asciiname",
      "ascikey",
      "asciidrawcells",
      "ASCIISTOREPREFIX",
      "asciistorekey",
      "asciistoresend",
      "asciistore",
      "asciicropreport",
      "asciiids",
      "RELDEFAULTS",
      "relrules",
      "relparentbox",
      "relisframebox",
      "relnode",
      "relboxindex",
      "relparent",
      "relordered",
      "relbands",
      "relgap",
      "relwidth",
      "relsamewidth",
      "relcontainerof",
      "relcentre",
      "relfraction",
      "relheight",
      "relbottom",
      "relsharesrows",
      "relsharescols",
      "relsiblings",
      "relneighbours",
      "relbandfacts",
      "relcontainers",
      "relrelate",
      "ASCIIWIREGLYPHS",
      "ASCIIWIREELEMENTS",
      "ASCIIWIRETRIGGERS",
      "ASCIIWIREMETHODS",
      "ASCIIWIREBLOCKS",
      "ASCIIWIRESTAMPATTRS",
      "ASCIIWIRETEXTKINDS",
      "ASCIIWIREORDERS",
      "ASCIIWIREAXES",
      "asciiwirelower",
      "asciiwiretrim",
      "asciiwirevalidname",
      "asciiwiretoken",
      "asciiwirewords",
      "asciiwiregroup",
      "asciiwireparseargs",
      "asciiwireretired",
      "asciiwiresplit",
      "asciiwirehulls",
      "asciiwirefit",
      "asciiwireisboardwall",
      "ASCIIWIREFLOATWORD",
      "asciiwirefloat",
      "asciiwireorigin",
      "asciiwirebind",
      "asciiwireenvelope",
      "asciiwireonly",
      "asciiwirerefobjname",
      "asciiwirematchref",
      "asciiwiretypecheck",
      "asciiwireroutefields",
      "asciiwiregenerate",
      "asciiwireplan",
      "compileasciigatherblock",
      "compilewireblock"
    ]
  },
  "actors/mailactor.js": {
    "require": [
      {
        "name": "messagetype",
        "type": "load"
      },
      {
        "name": "stringtype",
        "type": "load"
      },
      {
        "name": "anytype",
        "type": "load"
      },
      {
        "name": "objecttype",
        "type": "load"
      },
      {
        "name": "arraytype",
        "type": "load"
      },
      {
        "name": "optionaltype",
        "type": "load"
      },
      {
        "name": "REGISTERMESSAGETYPE",
        "type": "load"
      },
      {
        "name": "REGISTERRESPONSETYPE",
        "type": "load"
      },
      {
        "name": "REGISTERDISPATCH",
        "type": "load"
      },
      {
        "name": "createverbosityconstants",
        "type": "load"
      },
      {
        "name": "MESSAGEENVELOPEKEYS",
        "type": "load"
      },
      {
        "name": "mailboxresolve",
        "type": "load"
      },
      {
        "name": "MAILPARSE",
        "type": "call"
      },
      {
        "name": "GETMESSAGETYPE",
        "type": "call"
      },
      {
        "name": "MESSAGETYPEEXISTS",
        "type": "call"
      },
      {
        "name": "copykeys",
        "type": "call"
      },
      {
        "name": "logwarn",
        "type": "call"
      },
      {
        "name": "logdebug",
        "type": "call"
      },
      {
        "name": "verbositylevel",
        "type": "call"
      },
      {
        "name": "SETWORLDMAPVERBOSITY",
        "type": "call"
      },
      {
        "name": "GETACTORSTATE",
        "type": "call"
      },
      {
        "name": "SETACTORSTATE",
        "type": "call"
      },
      {
        "name": "ENSUREENVSLICE",
        "type": "call"
      },
      {
        "name": "DISPATCHTOACTOR",
        "type": "call"
      },
      {
        "name": "GETACTORCONSUMER",
        "type": "call"
      },
      {
        "name": "INFERDISPATCHSTRATEGY",
        "type": "call"
      },
      {
        "name": "ENQUEUEBATCH",
        "type": "call"
      },
      {
        "name": "DISPATCHAFTERHOOKS",
        "type": "call"
      }
    ],
    "provide": [
      "STORETYPE",
      "RESTORETYPE",
      "LISTTYPE",
      "DELETETYPE",
      "DBRESULTTYPE",
      "DBTAGCOUNTER",
      "GENERATEDBTAG",
      "SENDDBINSTRUCTION",
      "DBVERBOSITYCONSTANTS",
      "DBSTATE",
      "ROOTKEY",
      "MAXKEYS",
      "MAXENTRYBYTES",
      "GETSTORAGE",
      "ENSUREDBSLICE",
      "SERIALIZEFORPERSISTENCE",
      "PERSISTATTEMPT",
      "PERSIST",
      "PAIRSTORE",
      "PAIRCOUNTER",
      "PAIRIDENTITY",
      "STOREPAIR",
      "CONSOLIDATEGRAPH",
      "RESTOREGRAPH",
      "DBBEHAVIORSTORE",
      "DBBEHAVIORRESTORE",
      "DBBEHAVIORLIST",
      "DBBEHAVIORDELETE",
      "DBBEHAVIORDEFAULT",
      "DBBEHAVIORDISPATCH",
      "DBBEHAVIOR",
      "makedbverb",
      "DBSTORESEND",
      "DBRESTORESEND",
      "DBLISTSEND",
      "DBLISTPREFIXSEND",
      "DBDELETESEND",
      "DBSTORE",
      "DBRESTORE",
      "DBLIST",
      "DBLISTPREFIX",
      "DBDELETE",
      "STARTDBACTOR",
      "MAILVERBOSITYCONSTANTS",
      "MAILSTATE",
      "PINGTYPE",
      "RESPONSETYPE",
      "SENDTYPE",
      "ACKTYPE",
      "MAILACTORVOCABULARY",
      "MAILACTORENVELOPEKEYS",
      "ACTORTYPEBOUND",
      "ACTORFORTYPE",
      "MAILACTORINTERFACES",
      "MAILACTORRESOLVETYPE",
      "MAILACTORVALIDATE",
      "MAILACTORBUILD",
      "REGISTERACTORMESSAGE",
      "RESOLVEHANDLER",
      "EXTRACTPAYLOAD",
      "INVOKEHANDLER",
      "EXPECTATIONS",
      "BROADCASTTYPESREF",
      "GETBROADCASTTYPES",
      "REGISTERBROADCASTTYPE",
      "MAILBOXEXEMPTREF",
      "REGISTERMAILBOXEXEMPT",
      "CREATEEXPECTATION",
      "ARMEXPECTATIONRESOLVER",
      "RESOLVEEXPECTATION",
      "REJECTEXPECTATION",
      "BLOCKEXECUTEDTYPE",
      "BLOCKFAILEDTYPE",
      "WAITFORMAILBOX",
      "BROADCASTSUBSCRIPTIONS",
      "BROADCASTSUBCOUNTER",
      "SUBSCRIBEBROADCAST",
      "UNSUBSCRIBEBROADCAST",
      "PATTERNMATCHES",
      "DISPATCHBROADCAST",
      "GENERATETAG",
      "SENDINSTRUCTION",
      "SENDRESPONSE",
      "MAILUNOPENEDCOUNT",
      "MAILOPENEDCOUNT",
      "MAILCONSUMERBOOTED",
      "MAILCONSUMERSTEP",
      "MAILGCSTEP",
      "MAILREADSTEP",
      "MAILCONSUMEONE",
      "MAILDELIVER",
      "MAILCONSUMERINTERVALID",
      "MAILCONSUMERSCHEDULE"
    ]
  },
  "actors/layoutrules.js": {
    "require": [
      {
        "name": "messagetype",
        "type": "load"
      },
      {
        "name": "stringtype",
        "type": "load"
      },
      {
        "name": "numbertype",
        "type": "load"
      },
      {
        "name": "anytype",
        "type": "load"
      },
      {
        "name": "arraytype",
        "type": "load"
      },
      {
        "name": "optionaltype",
        "type": "load"
      },
      {
        "name": "REGISTERACTORMESSAGE",
        "type": "load"
      }
    ],
    "provide": [
      "LAYOUTRULESKINDS",
      "LAYOUTHARDRULES",
      "LAYOUTPLACEMENTFIELDS",
      "LAYOUTHARDINTERACTIVE",
      "LAYOUTRULESWEIGHTKEYS",
      "LAYOUTRULESLADDER",
      "LAYOUTRULESSHAPES",
      "LAYOUTRULESREADINGS",
      "LAYOUTRULESPEC",
      "LAYOUTBASETABLE",
      "layoutruleisnumber",
      "layoutrulecheckparam",
      "LAYOUTPLACEMENTFOR",
      "LAYOUTRULESvalidate",
      "LAYOUTRULESTATE",
      "LAYOUTRULESdefaults",
      "LAYOUTRULESelement",
      "LAYOUTRULESmerge",
      "LAYOUTRULESfor",
      "LAYOUTSIGNALSTATE",
      "LAYOUTSIGNALTARGET",
      "LAYOUTSIGNALRESOLVE",
      "LAYOUTSIGNALCLAIM",
      "LAYOUTSIGNALPOST",
      "LAYOUTSIGNALFORGET",
      "LAYOUTSIGNALVIEW",
      "LAYOUTSIGNALIDS",
      "LAYOUTSIGNALREPORT",
      "LAYOUTSIGNALRESET",
      "LAYOUTSIGNALTYPE",
      "LAYOUTSIGNALSTYPE",
      "LAYOUTFORGETTYPE",
      "LAYOUTSIGNALHANDLERPOST",
      "LAYOUTSIGNALHANDLERVIEW",
      "LAYOUTSIGNALHANDLERFORGET",
      "LAYOUTRULESasciiview",
      "LAYOUTSETRULESTYPE",
      "LAYOUTDROPRULESTYPE",
      "LAYOUTRULESQUERYTYPE",
      "LAYOUTrulesHANDLERSET",
      "LAYOUTrulesHANDLERDROP",
      "LAYOUTrulesHANDLERQUERY"
    ]
  },
  "actors/runtimeactors.js": {
    "require": [
      {
        "name": "messagetype",
        "type": "load"
      },
      {
        "name": "stringtype",
        "type": "load"
      },
      {
        "name": "arraytype",
        "type": "load"
      },
      {
        "name": "functiontype",
        "type": "load"
      },
      {
        "name": "objecttype",
        "type": "load"
      },
      {
        "name": "optionaltype",
        "type": "load"
      },
      {
        "name": "numbertype",
        "type": "load"
      },
      {
        "name": "anytype",
        "type": "load"
      },
      {
        "name": "booleantype",
        "type": "load"
      },
      {
        "name": "createverbosityconstants",
        "type": "load"
      },
      {
        "name": "REGISTERMESSAGETYPE",
        "type": "load"
      },
      {
        "name": "REGISTERRESPONSETYPE",
        "type": "load"
      },
      {
        "name": "REGISTERDISPATCH",
        "type": "load"
      },
      {
        "name": "REGISTERACTORSTATE",
        "type": "load"
      },
      {
        "name": "makebehaviour",
        "type": "load"
      },
      {
        "name": "SETBATCHWINDOW",
        "type": "load"
      },
      {
        "name": "REGISTERACTORMESSAGE",
        "type": "load"
      },
      {
        "name": "PINGTYPE",
        "type": "load"
      },
      {
        "name": "trampoline",
        "type": "call"
      },
      {
        "name": "logwarn",
        "type": "call"
      },
      {
        "name": "logdebug",
        "type": "call"
      },
      {
        "name": "loginfo",
        "type": "call"
      },
      {
        "name": "logerror",
        "type": "call"
      },
      {
        "name": "MERGEWORLDMAP",
        "type": "call"
      },
      {
        "name": "GETACTORSTATE",
        "type": "call"
      },
      {
        "name": "SETACTORSTATE",
        "type": "call"
      },
      {
        "name": "verbositylevel",
        "type": "call"
      },
      {
        "name": "SETWORLDMAPVERBOSITY",
        "type": "call"
      },
      {
        "name": "ENSUREENVSLICE",
        "type": "call"
      },
      {
        "name": "apidebugenabled",
        "type": "call"
      },
      {
        "name": "createapiconstants",
        "type": "call"
      },
      {
        "name": "formatdebugtrace",
        "type": "call"
      },
      {
        "name": "DISPATCHTOACTOR",
        "type": "call"
      },
      {
        "name": "GENERATETAG",
        "type": "call"
      },
      {
        "name": "SENDINSTRUCTION",
        "type": "call"
      },
      {
        "name": "SENDRESPONSE",
        "type": "call"
      },
      {
        "name": "INVOKEHANDLER",
        "type": "call"
      },
      {
        "name": "DBSTORE",
        "type": "call"
      },
      {
        "name": "DBRESTORE",
        "type": "call"
      },
      {
        "name": "ACTORTYPEBOUND",
        "type": "call"
      }
    ],
    "provide": [
      "UPDATETYPE",
      "UPDATEFNTYPE",
      "OBSERVETYPE",
      "UNOBSERVETYPE",
      "GETWORLDMAPTYPE",
      "GETENVTYPE",
      "WORLDMAPSTATE",
      "EXECUTIONSTATE",
      "APISTATE",
      "DEBUGACTORSTATE",
      "PERSISTENTSLICES",
      "PERSISTDEBOUNCE",
      "PERSISTMAXDEFER",
      "PERSISTTIMER",
      "PERSISTMAXTIMER",
      "PERSISTPENDING",
      "ISSETTLEDTASK",
      "SELECTPERSISTENTSLICES",
      "SETINPATH",
      "APPLYVALUESET",
      "PERSISTENV",
      "DOPERSIST",
      "RECOVERENV",
      "WORLDMAPBEHAVIORUPDATE",
      "WORLDMAPBEHAVIORUPDATEFN",
      "WORLDMAPBEHAVIOROBSERVE",
      "WORLDMAPBEHAVIORUNOBSERVE",
      "WORLDMAPBEHAVIORGETENV",
      "WORLDMAPBEHAVIOR",
      "STARTWORLDMAPACTOR",
      "SENDWORLDMAPPATCH",
      "UPDATEWORLDMAPFN",
      "GETWORLDMAP",
      "createinitialworldmap",
      "updateworldmap",
      "APITYPE",
      "FETCHTYPE",
      "APIRESULTTYPE",
      "FETCHRESULTTYPE",
      "APIDEBUGSITEREF",
      "REGISTERAPIDEBUGSITE",
      "EMITAPIDEBUG",
      "APIREQUESTCORE",
      "APIHANDLER_API",
      "APIHANDLER_FETCH",
      "APIBEHAVIOR",
      "makeenqueue",
      "ENQUEUEAPI",
      "ENQUEUEFETCH",
      "INITOVERLAYTYPE",
      "SHOWTYPE",
      "HIDETYPE",
      "LOGLINETYPE",
      "RECOVERTYPE",
      "GETLOGSTYPE",
      "DEBUGACTORSHOWTYPENAME",
      "DEBUGLOGSMAX",
      "DEBUGLOGSMIRROR",
      "DEBUGLOGDATAMAX",
      "DEBUGSLICEUPDATEDEBOUNCE",
      "DEBUGSLICEUPDATETIMER",
      "DEBUGSLICEUPDATEENV",
      "TRUNCATELOGDATA",
      "SCHEDULEDEBUGSLICEUPDATE",
      "GETCTX",
      "BTN",
      "ENSUREOVERLAY",
      "ENSUREDEBUGSLICE",
      "BUILDLOGVIEWERHTML",
      "POSITIONLOGVIEWER",
      "DEBUGBEHAVIORPING",
      "DEBUGBEHAVIORINITOVERLAY",
      "DEBUGBEHAVIORHIDE",
      "DEBUGBEHAVIORSHOW",
      "DEBUGBEHAVIORLOGLINE",
      "DEBUGBEHAVIORRECOVER",
      "DEBUGBEHAVIORGETLOGS",
      "DEBUGBEHAVIOR",
      "ENQUEUEDEBUGPING",
      "ENQUEUEDEBUGRECOVER",
      "PUBLISHDEBUGSLICE",
      "PIPELINELOADEDTYPE",
      "ENVUPDATEDTYPE",
      "GETSTATUSTYPE",
      "EXECUTEELEMENTTYPE",
      "AWAITTASKTYPE",
      "GETTASKSTYPE",
      "GETTASKSTATUSTYPE",
      "CANCELTASKTYPE",
      "STOPTASKTYPE",
      "CCCABORTTYPE",
      "CCCCONTINUETYPE",
      "CCCRETRYTYPE",
      "TASKSETTLEDTYPE",
      "REGISTERPIPELINETYPE",
      "TASKRESULTTYPE",
      "EXECUTIONACTORSUBMISSIONTYPES",
      "TASKHISTORYMAX",
      "SANITIZEFORSTATE",
      "ENSUREEXECUTIONSLICE",
      "NEXTTASKID",
      "ISSETTLED",
      "SWEEPSETTLEDTASKS",
      "REMOVETASKFROMHISTORY",
      "TRIMTASKORDER",
      "MAKETASK",
      "CANCELTASK",
      "STOPTASK",
      "ENSUREPIPELINE",
      "SENDEXECUTIONUPDATE",
      "EXECUTIONBEHAVIORPIPELINELOADED",
      "EXECUTIONBEHAVIORENVUPDATED",
      "EXECUTIONBEHAVIORGETSTATUS",
      "EXECUTIONBEHAVIOREXECUTEELEMENT",
      "EXECUTIONBEHAVIORAWAITTASK",
      "EXECUTIONBEHAVIORGETTASKS",
      "EXECUTIONBEHAVIORGETTASKSTATUS",
      "EXECUTIONBEHAVIORCANCELTASK",
      "EXECUTIONBEHAVIORSTOPTASK",
      "EXECUTIONBEHAVIORCCCCONTINUE",
      "EXECUTIONBEHAVIORCCCRETRY",
      "EXECUTIONBEHAVIORCCCABORT",
      "EXECUTIONBEHAVIORTASKSETTLED",
      "EXECUTIONBEHAVIORRECOVER",
      "EXECUTIONBEHAVIORREGISTERPIPELINE",
      "EXECUTIONBEHAVIORPING",
      "EXECUTIONBEHAVIOR",
      "SETTLETASK",
      "RUNELEMENTTASK",
      "ENQUEUEEXECUTIONPIPELINELOADED",
      "ENQUEUEEXECUTIONSUBMIT",
      "ENQUEUEEXECUTIONAWAITTASK",
      "ENQUEUEEXECUTIONGETTASKS",
      "ENQUEUEEXECUTIONGETTASKSTATUS",
      "ENQUEUEEXECUTIONCANCELTASK",
      "ENQUEUEEXECUTIONSTOPTASK",
      "ENQUEUEEXECUTIONGETSTATUS",
      "ENQUEUEEXECUTIONENVUPDATED",
      "ENQUEUEEXECUTIONCCCABORT",
      "ENQUEUEEXECUTIONCCCCONTINUE",
      "ENQUEUEEXECUTIONCCCRETRY",
      "ENQUEUEEXECUTIONREGISTERPIPELINE",
      "ENQUEUEEXECUTIONRECOVER",
      "ENQUEUEEXECUTIONPING",
      "STARTEXECUTIONACTOR"
    ]
  },
  "actors/renderactor.js": {
    "require": [
      {
        "name": "messagetype",
        "type": "load"
      },
      {
        "name": "stringtype",
        "type": "load"
      },
      {
        "name": "optionaltype",
        "type": "load"
      },
      {
        "name": "objecttype",
        "type": "load"
      },
      {
        "name": "REGISTERACTORMESSAGE",
        "type": "load"
      },
      {
        "name": "REGISTERMESSAGETYPE",
        "type": "load"
      },
      {
        "name": "REGISTERRESPONSETYPE",
        "type": "load"
      },
      {
        "name": "REGISTERDISPATCH",
        "type": "load"
      },
      {
        "name": "REGISTERACTORAFTERHOOK",
        "type": "load"
      },
      {
        "name": "makebehaviour",
        "type": "load"
      },
      {
        "name": "LAYOUTSIGNALFORGET",
        "type": "call"
      },
      {
        "name": "LAYOUTSIGNALIDS",
        "type": "call"
      },
      {
        "name": "LAYOUTSIGNALVIEW",
        "type": "call"
      },
      {
        "name": "LAYOUTSIGNALRESOLVE",
        "type": "call"
      },
      {
        "name": "LAYOUTSIGNALRESET",
        "type": "call"
      },
      {
        "name": "LAYOUTSIGNALREPORT",
        "type": "call"
      },
      {
        "name": "LAYOUTSIGNALCLAIM",
        "type": "call"
      },
      {
        "name": "LAYOUTSIGNALPOST",
        "type": "call"
      },
      {
        "name": "LAYOUTRULESfor",
        "type": "call"
      },
      {
        "name": "LAYOUTRULESmerge",
        "type": "call"
      },
      {
        "name": "LAYOUTPLACEMENTFOR",
        "type": "call"
      },
      {
        "name": "LAYOUTHARDRULES",
        "type": "call"
      },
      {
        "name": "LAYOUTHARDINTERACTIVE",
        "type": "call"
      },
      {
        "name": "LAYOUTRULESLADDER",
        "type": "call"
      },
      {
        "name": "LCCORRECTOVERFLOWDOC",
        "type": "call"
      },
      {
        "name": "LCCORRECTCONTROLLEDOVERLAYDOC",
        "type": "call"
      },
      {
        "name": "LCCORRECTOVERLAPDOC",
        "type": "call"
      },
      {
        "name": "LCCORRECTSPACINGDOC",
        "type": "call"
      },
      {
        "name": "LCCORRECTSCROLLABILITYDOC",
        "type": "call"
      },
      {
        "name": "LCCHECKOVERFLOWDOC",
        "type": "call"
      },
      {
        "name": "LCCHECKOVERLAPDOC",
        "type": "call"
      },
      {
        "name": "LCCHECKSPACINGDOC",
        "type": "call"
      },
      {
        "name": "SUOPTIMIZECONTRAST",
        "type": "call"
      },
      {
        "name": "SUCHECKFOCUSVISIBILITY",
        "type": "call"
      },
      {
        "name": "STYLERULESREAPPLY",
        "type": "call"
      },
      {
        "name": "requireelement",
        "type": "call"
      },
      {
        "name": "getstylizercore",
        "type": "call"
      },
      {
        "name": "sendandawait",
        "type": "call"
      },
      {
        "name": "GENERATETAG",
        "type": "call"
      },
      {
        "name": "SENDINSTRUCTION",
        "type": "call"
      },
      {
        "name": "SETWORLDMAPVERBOSITY",
        "type": "call"
      },
      {
        "name": "GETACTORSTATE",
        "type": "call"
      },
      {
        "name": "DISPATCHTOACTOR",
        "type": "call"
      },
      {
        "name": "createdomref",
        "type": "call"
      }
    ],
    "provide": [
      "LAYOUTSTATE",
      "RELAYOUTRECORDENTRIES",
      "RELAYOUTRECORDPUSH",
      "RELAYOUTRECORDCLEAR",
      "RELAYOUTSIBLINGS",
      "RELAYOUTCROSS",
      "RELAYOUTAPPLY",
      "RELAYOUTTRIGGERTYPES",
      "RELAYOUTNOW",
      "RELAYOUTROOT",
      "RELAYOUTTAGID",
      "RELAYOUTKIDS",
      "RELAYOUTNUM",
      "RELAYOUTINLINE",
      "RELAYOUTSNAPSHOT",
      "RELAYOUTRESTORE",
      "RELAYOUTRECORDED",
      "RELAYOUTRECORDWRITE",
      "RELAYOUTVIEWPORT",
      "RELAYOUTCONTEXT",
      "RELAYOUTCENSUS",
      "RELAYOUTPARENTBOX",
      "RELAYOUTINTRINSIC",
      "RELAYOUTFIXED",
      "RELAYOUTWRAPPER",
      "RELAYOUTSOLE",
      "RELAYOUTCONTROL",
      "RELAYOUTMEASURE",
      "RELAYOUTLADDER",
      "RELAYOUTAPPLYROW",
      "RELAYOUTVIOLATIONCOUNT",
      "RELAYOUTPROPOSALS",
      "RELAYOUTAPPLYFIT",
      "FITAXES",
      "FITMODES",
      "FITREGISTER",
      "FITUNREGISTER",
      "FITCONTENT",
      "FITAUTOFIT",
      "FITSIBLINGS",
      "FITREFIT",
      "RELAYOUTCARDREFLOW",
      "RELAYOUTFITPASS",
      "FITMONITORTYPE",
      "RENDERHANDLER_FITMONITOR",
      "LAYOUTFITTYPE",
      "RENDERHANDLER_LAYOUTFIT",
      "FITLISTTYPE",
      "RENDERHANDLER_FITLIST",
      "RELAYOUTEMPTYREPORT",
      "RELAYOUTCONTEXTFROMPIN",
      "RELAYOUTRUN",
      "RELAYOUTPASS",
      "RELAYOUTSCHEDULE",
      "RENDERRELAYOUTAFTER",
      "RENDERRELAYOUTWATCH",
      "RELAYOUTTYPE",
      "RENDERHANDLER_RELAYOUT",
      "DOMRESULTTYPE",
      "SCRIPTLOADEDTYPE",
      "RENDERBEHAVIOR",
      "CREATEENQUEUER",
      "ENQUEUERENDER",
      "ENQUEUECLEAR",
      "ENQUEUEHTML",
      "ENQUEUEREMOVE",
      "ENQUEUESTYLES",
      "ENQUEUESETATTR",
      "ENQUEUETOGGLECLASS",
      "ENQUEUECREATEELEMENT",
      "ENQUEUECREATEDIV",
      "ENQUEUECREATEFROMHTML",
      "ENQUEUEGETHTML",
      "ENQUEUEGETVALUE",
      "ENQUEUEGETSTYLE",
      "ENQUEUEGETPOSITION",
      "ENQUEUEGETLAYOUT",
      "ENQUEUESETHTML",
      "ENQUEUESETPOSITION",
      "ENQUEUESETSTYLE",
      "ENQUEUESETVALUE",
      "ENQUEUEPROPERTY",
      "ENQUEUESETLAYOUT",
      "ENQUEUEGETVIEWPORT",
      "ENQUEUEGETSCREEN",
      "ENQUEUEMATCHMEDIA",
      "STARTRENDERACTOR",
      "EXPECTELEMENT"
    ]
  },
  "actors/renderactors.js": {
    "require": [
      {
        "name": "messagetype",
        "type": "load"
      },
      {
        "name": "stringtype",
        "type": "load"
      },
      {
        "name": "arraytype",
        "type": "load"
      },
      {
        "name": "optionaltype",
        "type": "load"
      },
      {
        "name": "anytype",
        "type": "load"
      },
      {
        "name": "objecttype",
        "type": "load"
      },
      {
        "name": "REGISTERMESSAGETYPE",
        "type": "load"
      },
      {
        "name": "REGISTERRESPONSETYPE",
        "type": "load"
      },
      {
        "name": "REGISTERDISPATCH",
        "type": "load"
      },
      {
        "name": "makebehaviour",
        "type": "load"
      },
      {
        "name": "REGISTERACTORMESSAGE",
        "type": "load"
      },
      {
        "name": "ENSUREENVSLICE",
        "type": "call"
      },
      {
        "name": "CREATETRIGGERREGISTRY",
        "type": "call"
      },
      {
        "name": "CREATEGARBAGECOLLECTOR",
        "type": "call"
      },
      {
        "name": "GETTRIGGERMAP",
        "type": "call"
      },
      {
        "name": "REGISTERTRIGGER",
        "type": "call"
      },
      {
        "name": "UNREGISTERTRIGGER",
        "type": "call"
      },
      {
        "name": "COLLECTENDED",
        "type": "call"
      },
      {
        "name": "LISTOBJECTS",
        "type": "call"
      },
      {
        "name": "INCREMENTSENT",
        "type": "call"
      },
      {
        "name": "loginfo",
        "type": "call"
      },
      {
        "name": "colorcoreof",
        "type": "call"
      },
      {
        "name": "wcagfacts",
        "type": "call"
      },
      {
        "name": "wcagcontrastfloor",
        "type": "call"
      },
      {
        "name": "colorcontrast",
        "type": "call"
      },
      {
        "name": "colorharmony",
        "type": "call"
      },
      {
        "name": "trampoline",
        "type": "call"
      },
      {
        "name": "stylizercore",
        "type": "call"
      },
      {
        "name": "SENDINSTRUCTION",
        "type": "call"
      },
      {
        "name": "GENERATETAG",
        "type": "call"
      },
      {
        "name": "exchange",
        "type": "call"
      },
      {
        "name": "TRIGGERLISTCONTAINS",
        "type": "call"
      },
      {
        "name": "stylercheckstylemap",
        "type": "call"
      },
      {
        "name": "stylerisappearanceprop",
        "type": "call"
      },
      {
        "name": "getstylizercore",
        "type": "call"
      },
      {
        "name": "getwritertransformerset",
        "type": "call"
      }
    ],
    "provide": [
      "domquerycmd",
      "DOMQUERYCOMMANDS",
      "DOMQUERYTABLEFROMCOMMANDS",
      "DOMQUERYMESSAGEFIELDS",
      "DOMQUERYBLOCKPROPERTIES",
      "DOMWALKELEMENTS",
      "DOMDESCENDANTS",
      "WITHELEMENT",
      "WITHELEMENTRETRY",
      "WAITFORDOMREADY",
      "REINJECTSCRIPTTAGS",
      "SUDETECTVIEWPORTWIDTH",
      "SUDETECTFONTSIZE",
      "SUDETECTVIEWPORTHEIGHT",
      "EVENTLISTENERREGISTEREDTYPE",
      "EVENTMONITORBLOCK",
      "EVENTMONITORMAX",
      "EVENTMONITOR",
      "EVENTMONITORRECORD",
      "ENSUREEVENTSLICE",
      "DOMEVENTVOCABULARY",
      "DOMEVENTALLOWED",
      "LCISINTENTIONALCLIP",
      "SCHEDULEGCCYCLE",
      "TRIGGERKINDOBSERVERS",
      "TRIGGERKEY",
      "TRIGGERMAPOF",
      "EVENTWORLDSNAPSHOT",
      "OBSERVEWORLDMAPONCE",
      "PIPELINEENVOF",
      "TRIGGERFIRE",
      "TRIGGERMATCHING",
      "ENSUREWINDOWTRIGGEROBSERVER",
      "TRIGGERWINDOWDISPATCH",
      "ENSUREWINDOWKINDS",
      "ENSUREEVENTOBSERVER",
      "REGISTEREVENTLISTENERTYPE",
      "UNREGISTERTRIGGERTYPE",
      "EVENTHANDLER_REGISTEREVENTLISTENER",
      "EVENTHANDLER_UNREGISTERTRIGGER",
      "WATCHVARIABLETYPE",
      "VARIABLEWATCHES",
      "WXWATCHKEY",
      "WXFIREWATCHERS",
      "WXSWEEP",
      "EVENTHANDLER_WATCHVARIABLE",
      "EVENTBEHAVIOR",
      "STYLETABLEBLOCK",
      "STYLETABLE",
      "STYLETABLEGET",
      "styledcontextofl",
      "STYLETABLERECORD",
      "STYLETABLECLEAR",
      "ENSURESTYLESLICE",
      "STYLEBEHAVIOR",
      "APPLYSTYLETYPE",
      "STYLESNAPSHOTOF",
      "STYLEHANDLER_APPLYSTYLE",
      "STYLERULEAXISOPS",
      "STYLERULETRANSFORMKINDS",
      "stylerulechecktransforms",
      "STYLERULESVALIDATE",
      "STYLERULESTATE",
      "STYLESETRULESTYPE",
      "STYLEDROPRULESTYPE",
      "STYLERULESQUERYTYPE",
      "STYLEHANDLER_SETRULES",
      "STYLEHANDLER_DROPRULES",
      "STYLEHANDLER_QUERYRULES",
      "STYLERULESREAPPLYTARGET",
      "STYLERULESREAPPLY",
      "LAYOUTTABLEBLOCK",
      "LAYOUTTABLE",
      "LAYOUTTABLEGET",
      "layoutcontextofl",
      "LAYOUTTABLERECORD",
      "LAYOUTTABLECLEAR",
      "ENSURELAYOUTSLICE",
      "LAYOUTBEHAVIOR",
      "APPLYLAYOUTTYPE",
      "LAYOUTSNAPSHOTOF",
      "LAYOUTRULEMATCH",
      "LAYOUTHANDLER_APPLYLAYOUT",
      "SUGETANCESTORS",
      "SUGETSIBLINGS",
      "SUGETDEPTH",
      "SUGETALLDESCENDANTS",
      "SUAPPLYSTEP",
      "isaxis",
      "axisstep",
      "select",
      "makeaxiselement",
      "applytransform",
      "applyaxes",
      "sukindof",
      "suismatch",
      "sucategoryerror",
      "sustructural",
      "sudescenapply",
      "axisfromrule",
      "SUBUILDLAYOUTPROPERTYMAP",
      "sasplitwhitespace",
      "SUGETPROPSFROMMAP",
      "SUCOMPUTEINTRINSICSIZE",
      "SUESTIMATERECURSIVEBOUNDS",
      "SUGETEFFECTIVEBACKGROUND",
      "SUGETRGBHEX",
      "SUHARMONYSCORE",
      "SRSAMARKERPREFIX",
      "hasstepfields",
      "buildstep",
      "buildplan",
      "matchentry",
      "applystyle",
      "applyentry",
      "applyplan",
      "walkchildren",
      "walknode",
      "cleanup",
      "SUREWRITESTYLEATTRS",
      "SUCONSOLIDATESTYLES",
      "SUOPTIMIZECONTRAST",
      "SUOPTIMIZEHARMONY",
      "SUOPTIMIZETEXTVISIBILITY",
      "SUOPTIMIZEBUTTONVISIBILITY",
      "SUVERIFYCONTRAST",
      "SUVERIFYTEXTVISIBILITY",
      "SUVERIFYBUTTONVISIBILITY",
      "SUVERIFYHARMONY",
      "SUCHECKFOCUSVISIBILITY",
      "LCCORRECTIONMAXITER",
      "convergeloop",
      "LCGETCANDIDATEELEMENTS",
      "LCZINDEXOF",
      "LCLAYERSAME",
      "LCGEOBOX",
      "LCGAPPIX",
      "LCCHECKSPACINGDOC",
      "LCCORRECTSPACINGDOC",
      "LCCHECKOVERLAPDOC",
      "LCCORRECTOVERLAPDOC",
      "LCCHECKSCROLLABILITYDOC",
      "LCCORRECTSCROLLABILITYDOC",
      "LCCHECKCONTROLLEDOVERLAYDOC",
      "LCCORRECTCONTROLLEDOVERLAYDOC",
      "LCCHECKOVERFLOWDOC",
      "LCCORRECTOVERFLOWDOC"
    ]
  },
  "actors/renderactorhandlers.js": {
    "require": [
      {
        "name": "messagetype",
        "type": "load"
      },
      {
        "name": "stringtype",
        "type": "load"
      },
      {
        "name": "optionaltype",
        "type": "load"
      },
      {
        "name": "numbertype",
        "type": "load"
      },
      {
        "name": "arraytype",
        "type": "load"
      },
      {
        "name": "booleantype",
        "type": "load"
      },
      {
        "name": "objecttype",
        "type": "load"
      },
      {
        "name": "anytype",
        "type": "load"
      },
      {
        "name": "functiontype",
        "type": "load"
      },
      {
        "name": "REGISTERACTORMESSAGE",
        "type": "load"
      },
      {
        "name": "PINGTYPE",
        "type": "load"
      },
      {
        "name": "RECOVERTYPE",
        "type": "load"
      },
      {
        "name": "OPTIMIZERHANDLERFOR",
        "type": "load"
      },
      {
        "name": "GETSCRIPTLOADTIMEOUT",
        "type": "call"
      },
      {
        "name": "createdomref",
        "type": "call"
      },
      {
        "name": "stylizercore",
        "type": "call"
      },
      {
        "name": "getwritertransformerset",
        "type": "call"
      },
      {
        "name": "applywritertransformers",
        "type": "call"
      },
      {
        "name": "wcagtargetfloor",
        "type": "call"
      },
      {
        "name": "wcagfacts",
        "type": "call"
      },
      {
        "name": "wcagcontrastfloor",
        "type": "call"
      },
      {
        "name": "wcpairtheory",
        "type": "call"
      },
      {
        "name": "colorcore",
        "type": "call"
      },
      {
        "name": "colorcontrast",
        "type": "call"
      },
      {
        "name": "SENDINSTRUCTION",
        "type": "call"
      },
      {
        "name": "GENERATETAG",
        "type": "call"
      },
      {
        "name": "DBRESTORE",
        "type": "call"
      },
      {
        "name": "WAITFORDOMREADY",
        "type": "call"
      },
      {
        "name": "WITHELEMENT",
        "type": "call"
      },
      {
        "name": "WITHELEMENTRETRY",
        "type": "call"
      },
      {
        "name": "REINJECTSCRIPTTAGS",
        "type": "call"
      },
      {
        "name": "SCHEDULEGCCYCLE",
        "type": "call"
      },
      {
        "name": "STYLETABLERECORD",
        "type": "call"
      },
      {
        "name": "LAYOUTTABLERECORD",
        "type": "call"
      },
      {
        "name": "LAYOUTTABLE",
        "type": "call"
      },
      {
        "name": "SUREWRITESTYLEATTRS",
        "type": "call"
      },
      {
        "name": "LCCHECKOVERLAPDOC",
        "type": "call"
      },
      {
        "name": "LCCHECKOVERFLOWDOC",
        "type": "call"
      },
      {
        "name": "LCCHECKSPACINGDOC",
        "type": "call"
      },
      {
        "name": "LCCHECKSCROLLABILITYDOC",
        "type": "call"
      },
      {
        "name": "LCCHECKCONTROLLEDOVERLAYDOC",
        "type": "call"
      },
      {
        "name": "LAYOUTSIGNALCLAIM",
        "type": "call"
      },
      {
        "name": "LAYOUTSIGNALPOST",
        "type": "call"
      },
      {
        "name": "RELAYOUTCARDREFLOW",
        "type": "call"
      },
      {
        "name": "stylerisappearanceprop",
        "type": "call"
      },
      {
        "name": "stylercheckstylemap",
        "type": "call"
      },
      {
        "name": "MOTIONCMDS",
        "type": "call"
      },
      {
        "name": "MOTIONKINDS",
        "type": "call"
      },
      {
        "name": "MOTIONDEFAULTS",
        "type": "call"
      },
      {
        "name": "MOTIONSTEP",
        "type": "call"
      },
      {
        "name": "MOTIONFRAMEINDEX",
        "type": "call"
      },
      {
        "name": "MOTIONCLOCKREAD",
        "type": "call"
      },
      {
        "name": "ANIMATIONPHASE",
        "type": "call"
      },
      {
        "name": "ANIMATIONEASE",
        "type": "call"
      },
      {
        "name": "ANIMATIONLERP",
        "type": "call"
      },
      {
        "name": "MOTIONMOD",
        "type": "call"
      },
      {
        "name": "MOTIONCLAMP",
        "type": "call"
      },
      {
        "name": "COMPMOTIONTARGETS",
        "type": "call"
      }
    ],
    "provide": [
      "GETHTMLTYPE",
      "GETVALUETYPE",
      "GETSTYLETYPE",
      "GETPOSITIONTYPE",
      "GETLAYOUTTYPE",
      "GETVIEWPORTTYPE",
      "GETSCREENTYPE",
      "MATCHMEDIATYPE",
      "GETBODYHTMLTYPE",
      "GETELEMENTSTYPE",
      "GETELEMENTTYPE",
      "RENDERHANDLER_GETHTML",
      "RENDERHANDLER_GETVALUE",
      "RENDERHANDLER_GETSTYLE",
      "RENDERHANDLER_GETPOSITION",
      "RENDERHANDLER_GETLAYOUT",
      "RENDERHANDLER_GETVIEWPORT",
      "RENDERHANDLER_GETSCREEN",
      "RENDERHANDLER_MATCHMEDIA",
      "RENDERHANDLER_GETBODYHTML",
      "RENDERHANDLER_GETELEMENTS",
      "BOARDRECORDS",
      "BOARDOFOBJECT",
      "BOARDOFTYPE",
      "RENDERHANDLER_BOARDOF",
      "RENDERHANDLER_GETELEMENT",
      "ELEMENTCENSUSTYPE",
      "SUCENSUSRECORD",
      "SUCENSUSOFFSETPARENT",
      "SUCENSUSANCESTORS",
      "SUCENSUSSIBLINGS",
      "SUCENSUSCHILDREN",
      "SUCENSUSRESOLVE",
      "RENDERHANDLER_ELEMENTCENSUS",
      "DRAWTYPE",
      "DRAWNUMBER",
      "DRAWENSURE",
      "DRAWWRITE",
      "DRAWWALK",
      "RENDERHANDLER_DRAW",
      "RENDERTYPE",
      "CLEARTYPE",
      "HTMLTYPE",
      "REMOVETYPE",
      "SETSTYLESTYPE",
      "SETATTRTYPE",
      "TOGGLECLASSTYPE",
      "SETHTMLTYPE",
      "SETPOSITIONTYPE",
      "SETSTYLETYPE",
      "SETVALUETYPE",
      "SETLAYOUTTYPE",
      "LAYOUTRESIZETYPE",
      "LAYOUTHIDETYPE",
      "LAYOUTSHOWTYPE",
      "ORGANIZATIONAUDITTYPE",
      "RESTOREBODYHTMLTYPE",
      "RENDERHANDLER_RENDER",
      "RENDERHANDLER_CLEAR",
      "RENDERHANDLER_REMOVE",
      "DESCRIBEDOMELEMENT",
      "BUILDWRITERDOMCONTEXT",
      "HYGIENEREMOVALS",
      "HYGIENEURLKEYS",
      "HYGIENEISJSURL",
      "HYGIENESTRIP",
      "HYGIENEWALK",
      "WRITEHYGIENE",
      "WRITEPROOF",
      "WRITERENDERSOURCE",
      "RENDERHANDLER_HTML",
      "WRITERDETACHTYPE",
      "RENDERHANDLER_WRITERDETACH",
      "applystylemap",
      "RENDERHANDLER_SETSTYLES",
      "RENDERHANDLER_SETATTR",
      "RENDERHANDLER_TOGGLECLASS",
      "RENDERHANDLER_SETHTML",
      "RENDERHANDLER_SETPOSITION",
      "RENDERHANDLER_SETSTYLE",
      "RENDERHANDLER_SETVALUE",
      "RENDERHANDLER_SETLAYOUT",
      "layoutdimvalue",
      "OVERLAPALLOWED",
      "LAYOUTHANDLER_RESIZE",
      "LAYOUTHANDLER_HIDE",
      "LAYOUTHANDLER_SHOW",
      "RENDERHANDLER_RESTOREBODYHTML",
      "auditelementrect",
      "RENDERHANDLER_ORGANIZATIONAUDIT",
      "PALETTEGENERATETYPE",
      "SETACCENTTYPE",
      "OPTIMIZECONTRASTTYPE",
      "OPTIMIZEHARMONYTYPE",
      "OPTIMIZETEXTVISIBILITYTYPE",
      "OPTIMIZEBUTTONVISIBILITYTYPE",
      "VERIFYCONTRASTTYPE",
      "VERIFYTEXTVISIBILITYTYPE",
      "VERIFYBUTTONVISIBILITYTYPE",
      "VERIFYHARMONYTYPE",
      "CHECKFOCUSVISIBILITYTYPE",
      "RENDERHANDLER_PALETTEGENERATE",
      "RENDERHANDLER_SETACCENT",
      "RENDERHANDLER_OPTIMIZECONTRAST",
      "RENDERHANDLER_OPTIMIZEHARMONY",
      "RENDERHANDLER_OPTIMIZETEXTVISIBILITY",
      "RENDERHANDLER_OPTIMIZEBUTTONVISIBILITY",
      "RENDERHANDLER_VERIFYCONTRAST",
      "RENDERHANDLER_VERIFYTEXTVISIBILITY",
      "RENDERHANDLER_VERIFYBUTTONVISIBILITY",
      "RENDERHANDLER_VERIFYHARMONY",
      "RENDERHANDLER_CHECKFOCUSVISIBILITY",
      "requireelement",
      "getstylizercore",
      "CRYPTOTYPE",
      "PERSISTENCETYPE",
      "CREATEELEMENTTYPE",
      "CREATEDIVTYPE",
      "CREATEFROMHTMLTYPE",
      "PROPERTYTYPE",
      "GEOLOCATIONTYPE",
      "LOADSCRIPTTYPE",
      "LOADINGINDICATORTYPE",
      "RENDERHANDLER_PING",
      "RENDERHANDLER_CRYPTO",
      "RENDERHANDLER_PERSISTENCE",
      "RENDERHANDLER_CREATEELEMENT",
      "RENDERHANDLER_CREATEDIV",
      "RENDERHANDLER_CREATEFROMHTML",
      "RENDERHANDLER_PROPERTY",
      "RENDERHANDLER_GEOLOCATION",
      "RENDERHANDLER_LOADSCRIPT",
      "RENDERHANDLER_RECOVER",
      "RENDERHANDLER_LOADINGINDICATOR",
      "FAILEDELEMENT",
      "ANIMATIONNODE",
      "ANIMATIONMOTIONIDS",
      "ANIMATIONASSIGNIDS",
      "ANIMATIONCMDVALUE",
      "ANIMATIONSTEPS",
      "ANIMATIONPOSEWRITE",
      "ANIMATIONFRAMESWRITE",
      "ANIMATIONFRAME",
      "GRAPHICRUNS",
      "GRAPHICNODE",
      "GRAPHICNUMBER",
      "GRAPHICRUNBUILD",
      "GRAPHICRESPONSE",
      "GRAPHICRETIRE",
      "GRAPHICFINISH",
      "GRAPHICNATIVE",
      "GRAPHICPOSE",
      "GRAPHICLOOP",
      "GRAPICHOLD",
      "GRAPHICDISPATCH",
      "RENDERHANDLER_GRAPHICANIMATE",
      "GRAPHICDETACHTYPE",
      "GRAPHICANIMATETYPE",
      "RENDERHANDLER_GRAPHICDETACH",
      "GRAPHICSTART",
      "GRAPHICUPDATE"
    ]
  },
  "actors/layoutengine.js": {
    "require": [
      {
        "name": "messagetype",
        "type": "load"
      },
      {
        "name": "stringtype",
        "type": "load"
      },
      {
        "name": "optionaltype",
        "type": "load"
      },
      {
        "name": "objecttype",
        "type": "load"
      },
      {
        "name": "arraytype",
        "type": "load"
      },
      {
        "name": "booleantype",
        "type": "load"
      },
      {
        "name": "anytype",
        "type": "load"
      },
      {
        "name": "numbertype",
        "type": "load"
      },
      {
        "name": "OPTIMIZERHANDLERFOR",
        "type": "load"
      },
      {
        "name": "REGISTERACTORMESSAGE",
        "type": "load"
      },
      {
        "name": "colorcoreof",
        "type": "call"
      },
      {
        "name": "colorcontrast",
        "type": "call"
      },
      {
        "name": "colorharmony",
        "type": "call"
      },
      {
        "name": "legibilityrowtype",
        "type": "call"
      },
      {
        "name": "legibilityprofile",
        "type": "call"
      },
      {
        "name": "parselegibilityprofile",
        "type": "call"
      },
      {
        "name": "legibilityrows",
        "type": "call"
      },
      {
        "name": "legibilityrow",
        "type": "call"
      },
      {
        "name": "legibilityfamilystate",
        "type": "call"
      },
      {
        "name": "optimizerapply",
        "type": "call"
      },
      {
        "name": "optimizercheck",
        "type": "call"
      },
      {
        "name": "sendandawait",
        "type": "call"
      },
      {
        "name": "SUDETECTVIEWPORTWIDTH",
        "type": "call"
      },
      {
        "name": "SUDETECTVIEWPORTHEIGHT",
        "type": "call"
      },
      {
        "name": "LAYOUTTABLERECORD",
        "type": "call"
      },
      {
        "name": "SUGETEFFECTIVEBACKGROUND",
        "type": "call"
      },
      {
        "name": "SUGETRGBHEX",
        "type": "call"
      },
      {
        "name": "LCCHECKSPACINGDOC",
        "type": "call"
      },
      {
        "name": "LCCHECKOVERLAPDOC",
        "type": "call"
      },
      {
        "name": "LCCHECKCONTROLLEDOVERLAYDOC",
        "type": "call"
      },
      {
        "name": "LCCHECKOVERFLOWDOC",
        "type": "call"
      },
      {
        "name": "LCLAYERSAME",
        "type": "call"
      },
      {
        "name": "LCGAPPIX",
        "type": "call"
      },
      {
        "name": "sukindof",
        "type": "call"
      },
      {
        "name": "LAYOUTSIGNALCLAIM",
        "type": "call"
      },
      {
        "name": "RELAYOUTCONTEXT",
        "type": "call"
      },
      {
        "name": "RELAYOUTINTRINSIC",
        "type": "call"
      },
      {
        "name": "RELAYOUTCENSUS",
        "type": "call"
      },
      {
        "name": "requireelement",
        "type": "call"
      },
      {
        "name": "getstylizercore",
        "type": "call"
      },
      {
        "name": "FAILEDELEMENT",
        "type": "call"
      }
    ],
    "provide": [
      "CHECKOVERFLOWTYPE",
      "CORRECTOVERFLOWTYPE",
      "CHECKSPACINGTYPE",
      "CORRECTSPACINGTYPE",
      "CHECKOVERLAPTYPE",
      "CORRECTOVERLAPTYPE",
      "CHECKSCROLLABILITYTYPE",
      "CORRECTSCROLLABILITYTYPE",
      "CHECKCONTROLLEDOVERLAYTYPE",
      "CORRECTCONTROLLEDOVERLAYTYPE",
      "REWRITESTYLEATTRSTYPE",
      "CONSOLIDATESTYLESTYPE",
      "BOARDLAYOUTTYPE",
      "RENDERHANDLER_CHECKOVERFLOW",
      "RENDERHANDLER_CORRECTOVERFLOW",
      "RENDERHANDLER_CHECKSPACING",
      "RENDERHANDLER_CORRECTSPACING",
      "RENDERHANDLER_CHECKOVERLAP",
      "RENDERHANDLER_CORRECTOVERLAP",
      "RENDERHANDLER_CHECKSCROLLABILITY",
      "RENDERHANDLER_CORRECTSCROLLABILITY",
      "RENDERHANDLER_CHECKCONTROLLEDOVERLAY",
      "RENDERHANDLER_CORRECTCONTROLLEDOVERLAY",
      "RENDERHANDLER_REWRITESTYLEATTRS",
      "RENDERHANDLER_CONSOLIDATESTYLES",
      "layoutmaxwidthpx",
      "layoutboardrect",
      "layoutdeclaredrect",
      "BOARDLAYOUTNUM",
      "BOARDLAYOUTPOSITIONOF",
      "BOARDLAYOUTCARDSOF",
      "BOARDLAYOUTGRID",
      "RENDERHANDLER_BOARDLAYOUTARRANGE",
      "RENDERHANDLER_BOARDLAYOUTARRACED",
      "RENDERHANDLER_BOARDLAYOUT",
      "REGISTERLAYOUTCHECK",
      "LAYOUTRECTIFYTYPE",
      "LAYOUTRULEDEFAULTS",
      "LAYOUTRELATIONS",
      "LAYOUTRECTKEYS",
      "layoutrectfail",
      "layoutisnumber",
      "layoutclamp",
      "layoutpick",
      "layoutderivedcheck",
      "layoutrectread",
      "layoutrectwrite",
      "layoutobligation",
      "layoutrules",
      "layoutintersects",
      "layoutrelationholds",
      "layoutviolationsof",
      "layoutmoves",
      "layoutbestmove",
      "layoutpassonce",
      "layoutrectsame",
      "LAYOUTRECORDSOFCENSUS",
      "LAYOUTRESOLVEIDS",
      "LAYOUTRESOLVERULES",
      "RENDERHANDLER_LAYOUTRECTIFY",
      "LEGIBILITYAUDITTYPE",
      "LEGIBILITYNUMBER",
      "LEGIBILITYPX",
      "LEGIBILITYELEMENTS",
      "LEGIBILITYHASTEXT",
      "LEGIBILITYSTYLEOF",
      "LEGIBILITYPATH",
      "LEGIBILITYAT",
      "LEGIBILITYELEMENTID",
      "LEGIBILITYTOKENHAS",
      "LEGIBILITYFONTSIZE",
      "LEGIBILITYFONTWEIGHT",
      "LEGIBILITYISLARGE",
      "LEGIBILITYBACKGROUND",
      "LEGIBILITYHEX",
      "LEGIBILITYRATIO",
      "LEGIBILITYEXEMPT",
      "LEGIBILITYFINDING",
      "LEGIBILITYBINDREPORT",
      "SUCHECKTEXTCONTRAST",
      "SUCHECKNONTEXTCONTRAST",
      "LCPARAGRAPHGAP",
      "SUCHECKTEXTSPACING",
      "LEGIBILITYEFFECTIVESIZE",
      "LEGIBILITYINLINE",
      "SUCHECKTARGETSIZE",
      "SUCHECKFOCUS",
      "SUCHECKSTRUCTURE",
      "LEGIBILITYACCESSIBLENAME",
      "SUCHECKSEMANTICS",
      "LEGIBILITYTEXTOF",
      "SUCHECKCONTENT",
      "LEGIBILITYCHECKDISPATCH",
      "SULEGIBILITYCHECK",
      "LEGIBILITYSOLVEFOREGROUND",
      "LEGIBILITYAPPLY",
      "SULEGIBILITYCORRECT",
      "LEGIBILITYDERIVEKIND",
      "LEGIBILITYPATHEQUAL",
      "SULEGIBILITYSEMANTICS",
      "LEGIBILITYFAMILYVERDICTS",
      "RENDERHANDLER_LEGIBILITYAUDIT",
      "LEGIBILITYOBJECTROOT",
      "LEGIBILITYOBJECTEXPORT"
    ]
  },
  "actors/composition.js": {
    "require": [
      {
        "name": "messagetype",
        "type": "load"
      },
      {
        "name": "stringtype",
        "type": "load"
      },
      {
        "name": "optionaltype",
        "type": "load"
      },
      {
        "name": "objecttype",
        "type": "load"
      },
      {
        "name": "anytype",
        "type": "load"
      },
      {
        "name": "arraytype",
        "type": "load"
      },
      {
        "name": "REGISTERACTORMESSAGE",
        "type": "load"
      },
      {
        "name": "objectblock",
        "type": "load"
      },
      {
        "name": "copykeys",
        "type": "call"
      },
      {
        "name": "createdomref",
        "type": "call"
      },
      {
        "name": "getrawelement",
        "type": "call"
      },
      {
        "name": "ACTORTYPEBOUND",
        "type": "call"
      },
      {
        "name": "ANIMATIONMOTION",
        "type": "call"
      },
      {
        "name": "ANIMATIONCONDITION",
        "type": "call"
      },
      {
        "name": "sendandawait",
        "type": "call"
      },
      {
        "name": "mailboxresolve",
        "type": "call"
      },
      {
        "name": "OPTIONVALUE",
        "type": "call"
      },
      {
        "name": "containspathaccessorchars",
        "type": "call"
      },
      {
        "name": "wrapblockresult",
        "type": "call"
      },
      {
        "name": "ANIMATIONMOTIONIDS",
        "type": "call"
      },
      {
        "name": "WRITEHYGIENE",
        "type": "call"
      },
      {
        "name": "GRAPHICSTART",
        "type": "call"
      },
      {
        "name": "WAITFORDOMREADY",
        "type": "call"
      }
    ],
    "provide": [
      "COMPSHAPES",
      "COMPCONTAINERS",
      "COMPINSERTABLE",
      "COMPGROUNDTYPES",
      "MODALSTATES",
      "COMPISTYPEABLE",
      "COMPMOTION",
      "COMPCOND",
      "COMPGATE",
      "COMPSIGNAL",
      "COMPNAMESVALUE",
      "COMPMOTIONTARGETS",
      "COMPCHECKTARGETS",
      "COMPGEOATTRS",
      "COMPREPORT",
      "COMPREQUIREDOUTPUTS",
      "COMPOSITIONERROR",
      "COMPPROPS",
      "COMPOSITIONOPTION",
      "COMPISDYNAMIC",
      "COMPSTATIC",
      "COMPNAME",
      "COMPID",
      "COMPREQUIREDTEXT",
      "COMPSPEC",
      "COMTESCAPE",
      "COMPATTRSTRING",
      "COMPSIZEATTR",
      "COMPCONTAINERATTRS",
      "COMPCONTAINERMARKUP",
      "MODALPARTS",
      "MODALWIRED",
      "MODALWIRE",
      "CARDWIRED",
      "CARDFITBUTTON",
      "CARDWIRE",
      "COMPMARKUP",
      "COMPELEMENTCOMPILER",
      "COMPILERMAKETEXT",
      "COMPILERMAKETITLE",
      "COMPILERMAKEBUTTON",
      "COMPILERMAKELABEL",
      "COMPILERMAKEINPUT",
      "COMPILERMAKESELECT",
      "COMPFITMODES",
      "COMPFITVALUE",
      "COMPCARDDIMS",
      "COMPCARDFITCHECK",
      "COMPILERMAKECARD",
      "COMPILERMAKEANIMATION",
      "ELEMENTBUILDTYPE",
      "ELEMENTINSERTTYPE",
      "COMPNODEFROM",
      "COMPRETRY",
      "RENDERHANDLER_ELEMENTBUILD",
      "COMPRETURN",
      "GRAPHICANNOUNCE",
      "COMPCONTEXT",
      "COMPOFFSET",
      "COMPRESPCT",
      "COMPPLACEONINSERT",
      "RENDERHANDLER_ELEMENTINSERT",
      "COMPBODYID",
      "COMPSHOWN",
      "COMPHIDE",
      "COMPILERBOARD",
      "COMPILERMODAL",
      "COMPISINSERTABLE",
      "COMPISANIMATION",
      "COMPMOTIONISCOHERENT",
      "COMPENTRYBROKEN",
      "COMPILERINSERTELEMENT"
    ]
  },
  "actors/drawing.js": {
    "require": [
      {
        "name": "messagetype",
        "type": "load"
      },
      {
        "name": "arraytype",
        "type": "load"
      },
      {
        "name": "optionaltype",
        "type": "load"
      },
      {
        "name": "booleantype",
        "type": "load"
      },
      {
        "name": "stringtype",
        "type": "load"
      },
      {
        "name": "numbertype",
        "type": "load"
      },
      {
        "name": "objecttype",
        "type": "load"
      },
      {
        "name": "REGISTERDISPATCH",
        "type": "load"
      },
      {
        "name": "REGISTERACTORMESSAGE",
        "type": "load"
      },
      {
        "name": "GETENVTYPE",
        "type": "load"
      },
      {
        "name": "REGISTERPIPELINETYPE",
        "type": "load"
      },
      {
        "name": "RECOVERTYPE",
        "type": "load"
      },
      {
        "name": "PINGTYPE",
        "type": "load"
      },
      {
        "name": "ENSUREENVSLICE",
        "type": "call"
      },
      {
        "name": "DISPATCHTOACTOR",
        "type": "call"
      },
      {
        "name": "GETACTORSTATE",
        "type": "call"
      },
      {
        "name": "verbositylevel",
        "type": "call"
      },
      {
        "name": "SETWORLDMAPVERBOSITY",
        "type": "call"
      },
      {
        "name": "INVOKEHANDLER",
        "type": "call"
      },
      {
        "name": "SENDINSTRUCTION",
        "type": "call"
      },
      {
        "name": "GENERATETAG",
        "type": "call"
      },
      {
        "name": "DBRESTORE",
        "type": "call"
      },
      {
        "name": "SENDWORLDMAPPATCH",
        "type": "call"
      },
      {
        "name": "orchestratestage",
        "type": "call"
      },
      {
        "name": "DRAWWALK",
        "type": "call"
      }
    ],
    "provide": [
      "CARDSSTATE",
      "CARDBUILDTYPE",
      "CARDASKTYPE",
      "CARDLISTTYPE",
      "CARDRELEASETYPE",
      "CARDACTORBUILD",
      "CARDACTORASK",
      "CARDACTORLIST",
      "CARDACTORRELEASE",
      "CARDDIMENSIONTYPE",
      "CARDACTORDIMENSION",
      "CARDBEHAVIOR",
      "STARTCARDACTOR",
      "DRAWOBJECTS",
      "LOADTYPE",
      "SAVETYPE",
      "SETENVTYPE",
      "GETLATESTENVTYPE",
      "GETRENDERHTMLTYPE",
      "SETRENDERHTMLTYPE",
      "GETEXECUTIONSTACKTYPE",
      "SETEXECUTIONSTACKTYPE",
      "GETROUTETYPE",
      "SETROUTETYPE",
      "GETACTIVEPIPELINESTYPE",
      "UNREGISTERPIPELINETYPE",
      "SETPROGRAMTYPE",
      "GETPROGRAMTYPE",
      "MARKBOOTTYPE",
      "EVENTTRIGGEREDTYPE",
      "ACTIVATEACTORSTYPE",
      "ENSUREHYPERVISORSLICE",
      "REGISTERHYPERVISORPIPELINE",
      "HYPERVISORBEHAVIORLOAD",
      "HYPERVISORBEHAVIORSAVE",
      "HYPERVISORBEHAVIORGETENV",
      "HYPERVISORBEHAVIORSETENV",
      "HYPERVISORBEHAVIORGETLATESTENV",
      "HYPERVISORBEHAVIORGETRENDERHTML",
      "HYPERVISORBEHAVIORSETRENDERHTML",
      "HYPERVISORBEHAVIORGETEXECUTIONSTACK",
      "HYPERVISORBEHAVIORSETEXECUTIONSTACK",
      "HYPERVISORBEHAVIORGETROUTE",
      "HYPERVISORBEHAVIORSETROUTE",
      "HYPERVISORBEHAVIORGETACTIVEPIPELINES",
      "HYPERVISORBEHAVIORREGISTERPIPELINE",
      "HYPERVISORBEHAVIORUNREGISTERPIPELINE",
      "HYPERVISORBEHAVIORSETPROGRAM",
      "HYPERVISORBEHAVIORGETPROGRAM",
      "HYPERVISORBEHAVIORMARKBOOT",
      "HYPERVISORBEHAVIOREVENTTRIGGERED",
      "HYPERVISORBEHAVIORPING",
      "HYPERVISORBEHAVIORRECOVER",
      "HYPERVISORBEHAVIORACTIVATEACTORS",
      "HYPERVISORBEHAVIOR",
      "ENQUEUEHYPERVISOR",
      "ENQUEUEHYPERVISORLOAD",
      "ENQUEUEHYPERVISORSAVE",
      "ENQUEUEHYPERVISORGETENV",
      "ENQUEUEHYPERVISORSETENV",
      "ENQUEUEHYPERVISORGETLATESTENV",
      "ENQUEUEHYPERVISORGETRENDERHTML",
      "ENQUEUEHYPERVISORSETRENDERHTML",
      "ENQUEUEHYPERVISORGETEXECUTIONSTACK",
      "ENQUEUEHYPERVISORSETEXECUTIONSTACK",
      "ENQUEUEHYPERVISORGETROUTE",
      "ENQUEUEHYPERVISORSETROUTE",
      "ENQUEUEHYPERVISORGETACTIVEPIPELINES",
      "ENQUEUEHYPERVISORREGISTERPIPELINE",
      "ENQUEUEHYPERVISORUNREGISTERPIPELINE",
      "ENQUEUEHYPERVISORSETPROGRAM",
      "ENQUEUEHYPERVISORGETPROGRAM",
      "ENQUEUEHYPERVISORMARKBOOT",
      "ENQUEUEHYPERVISORPING",
      "ENQUEUEHYPERVISORACTIVATEACTORS",
      "STARTHYPERVISORACTOR",
      "PUBLISHHYPERSLICE"
    ]
  }
};

function witnesslist(entry) {
  if (entry && Array.isArray(entry.witness)) return entry.witness;
  if (entry && Array.isArray(entry.provides)) return entry.provides;
  return [];
}

function loadwithwitness(files, witnesses, basepath, timeout) {
  var SRC = (files || []).slice();
  var WIT = (witnesses || []).slice();
  var root = getroot();
  if (SRC.length === 0) return Promise.resolve([]);
  var TIMEOUT = (typeof timeout === 'number' && timeout > 0) ? timeout : 5000;
  var POLL = (typeof mailboxresolve === 'function') ? mailboxresolve('pollinterval') : 10;
  if (typeof POLL !== 'number' || !(POLL > 0) || POLL > 500) POLL = 10;
  return new Promise(function (resolve, reject) {
    var failures = [];
    var loaded = {};
    var settled = false;
    var started = Date.now();
    var timer = null;
    function missingglobals() {
      return WIT.filter(function (name) { return typeof root[name] === 'undefined'; });
    }
    function allloaded() {
      return SRC.every(function (src) { return loaded[src] === true; });
    }
    function settle() {
      if (settled) return;
      settled = true;
      clearInterval(timer);
      if (failures.length > 0) { reject(failures); return; }
      if (WIT.length > 0) {
        var missing = missingglobals();
        if (missing.length > 0) { reject([{ files: SRC, missingglobals: missing }]); return; }
        resolve([]);
        return;
      }
      if (allloaded() === true) { resolve([]); return; }
      reject(SRC.filter(function (src) { return loaded[src] !== true; }).map(function (src) {
        return { src: src, error: 'no load event for ' + src };
      }));
    }
    function poll() {
      if (settled) return;
      if (WIT.length > 0 ? missingglobals().length === 0 : allloaded()) { settle(); return; }
      if (Date.now() - started > TIMEOUT) { settle(); return; }
    }
    if (WIT.length > 0 && missingglobals().length === 0) { settle(); return; }
    SRC.forEach(function (src) {
      var s = document.createElement('script');
      s.src = basepath + src;
      s.onload = function () { loaded[src] = true; };
      s.onerror = function () {
        if (settled) return;
        failures.push({ src: src, error: 'failed to load ' + src });
        settle();
      };
      document.head.appendChild(s);
    });
    timer = setInterval(poll, POLL);
    poll();
  });
}

function buildloadorder(map, sizes) {
  var FILES = Object.keys(map || {});
  var BASENAME = 'core.js';
  var PREFIX = ['core.js', 'actors/mailactor.js', 'parser.js', 'actors/runtimeactors.js'];
  var OWNER = {};
  var PROBLEMS = [];
  var HREQ = {};
  var CREQ = {};
  FILES.forEach(function (F) {
    var ENTRY = map[F] || {};
    var req = ENTRY.require;
    HREQ[F] = [];
    CREQ[F] = [];
    if (Array.isArray(req)) {
      req.forEach(function (ITEM) {
        if (typeof ITEM === 'string') { HREQ[F].push(ITEM); return; }
        if (ITEM && typeof ITEM === 'object' && typeof ITEM.name === 'string') {
          if (ITEM.type === 'call') CREQ[F].push(ITEM.name); else HREQ[F].push(ITEM.name);
        }
      });
    } else if (req && typeof req === 'object') {
      HREQ[F] = Array.isArray(req.load) ? req.load : [];
      CREQ[F] = Array.isArray(req.call) ? req.call : [];
    }
    if (!Array.isArray(ENTRY.provide)) { PROBLEMS.push({ src: F, map: 'provide must be an array' }); return; }
    ENTRY.provide.forEach(function (NAME) {
      if (OWNER[NAME] === undefined) OWNER[NAME] = F;
      else if (OWNER[NAME] !== F) PROBLEMS.push({ src: F, duplicated: NAME, firstowner: OWNER[NAME] });
    });
  });
  function fileEdges(F, names) {
    var N = [];
    names.forEach(function (NAME) {
      var O = OWNER[NAME];
      if (O === undefined || O === F) return;
      if (N.indexOf(O) === -1) N.push(O);
    });
    return N;
  }
  var HDEPS = {};
  var CDEPS = {};
  FILES.forEach(function (F) {
    HDEPS[F] = fileEdges(F, HREQ[F]);
    CDEPS[F] = fileEdges(F, CREQ[F]);
  });
  if (PROBLEMS.length > 0) return { slots: [], files: [], rows: [], violations: [], score: 0, problems: PROBLEMS };

  var SIZE = sizes || {};
  function sizeOf(F) { return (typeof SIZE[F] === 'number' && isFinite(SIZE[F]) && SIZE[F] > 0) ? SIZE[F] : 0; }
  var HFAN = {};
  FILES.forEach(function (F) { HFAN[F] = 0; });
  FILES.forEach(function (F) { HDEPS[F].forEach(function (D) { HFAN[D] = HFAN[D] + 1; }); });

  function orderCore(orderFn) {
    return function (A, B) {
      if (A === BASENAME && B !== BASENAME) return -1;
      if (B === BASENAME && A !== BASENAME) return 1;
      return orderFn(A, B);
    }
  }
  var ordSize = orderCore(function (A, B) { return sizeOf(B) - sizeOf(A); });
  var ordFan = orderCore(function (A, B) { var d = HFAN[B] - HFAN[A]; if (d !== 0) return d; return sizeOf(B) - sizeOf(A); });
  var ordName = orderCore(function (A, B) { if (A === B) return 0; return A < B ? -1 : 1; });

  function levels(orderFn) {
    var done = {};
    var remaining = FILES.slice();
    var out = [];
    PREFIX.forEach(function (F) {
      if (remaining.indexOf(F) !== -1) {
        out.push([F]);
        done[F] = true;
        remaining = remaining.filter(function (G) { return G !== F; });
      }
    });
    while (remaining.length > 0) {
      var ready = remaining.filter(function (F) {
        return HDEPS[F].every(function (D) { return done[D] === true; });
      });
      if (ready.length === 0) return null;
      ready.sort(orderFn);
      ready.forEach(function (F) { done[F] = true; });
      remaining = remaining.filter(function (F) { return ready.indexOf(F) === -1; });
      out.push(ready);
    }
    return out;
  }

  function attract(sl) {
    if (sl === null) return null;
    var s = sl.map(function (S) { return S.slice(); });
    for (var round = 0; round < 3; round += 1) {
      var moved = false;
      for (var i = 0; i < s.length - 1; i += 1) {
        var keep = [];
        s[i].forEach(function (F) {
          if (F === BASENAME || PREFIX.indexOf(F) !== -1) { keep.push(F); return; }
          var here = CDEPS[F].filter(function (D) { return s[i].indexOf(D) !== -1; }).length;
          var there = CDEPS[F].filter(function (D) { return s[i + 1].indexOf(D) !== -1; }).length;
          if (there > here) { s[i + 1].push(F); moved = true; } else { keep.push(F); }
        });
        s[i] = keep.sort(ordSize);
        s[i + 1] = s[i + 1].sort(ordSize);
      }
      if (moved !== true) break;
    }
    return s.filter(function (S) { return S.length > 0; });
  }

  function score(sl) {
    var place = {};
    sl.forEach(function (S, si) { S.forEach(function (F) { place[F] = si; }); });
    var hard = 0;
    var callBack = [];
    var callFwd = 0;
    FILES.forEach(function (F) {
      HDEPS[F].forEach(function (D) { if (place[D] >= place[F]) hard += 1; });
      CDEPS[F].forEach(function (D) {
        if (place[D] < place[F]) callFwd = callFwd + 1;
        else if (place[D] > place[F]) callBack.push({ file: F, needs: D, kind: 'call' });
      });
    });
    var width = 0;
    var sizeTerm = 0;
    sl.forEach(function (S) {
      width = width + (S.length > 1 ? S.length - 1 : 0);
      for (var i = 1; i < S.length; i += 1) { sizeTerm = sizeTerm + (sizeOf(S[i - 1]) >= sizeOf(S[i]) ? 1 : -1); }
    });
    return { total: width + sizeTerm + callFwd - callBack.length - hard * 1000, width: width, sizeTerm: sizeTerm, callFwd: callFwd, callBack: callBack.length, hard: hard };
  }

  var CANDIDATES = [
    levels(ordSize),
    attract(levels(ordSize)),
    levels(ordFan),
    attract(levels(ordFan)),
    levels(ordName),
    attract(levels(ordName))
  ];

  var BEST = null;
  var BESTSCORE = null;
  var failedHard = false;
  CANDIDATES.forEach(function (sl) {
    if (sl === null) { failedHard = true; return; }
    var s = score(sl);
    if (BEST === null || s.total > BESTSCORE.total) { BEST = sl; BESTSCORE = s; }
  });
  if (BEST === null) {
    PROBLEMS.push({ cycle: FILES.join(',') });
    return { slots: [], files: [], rows: [], violations: [], score: 0, problems: PROBLEMS };
  }
  if (failedHard === true && BESTSCORE.hard > 0) {
    PROBLEMS.push({ cycle: FILES.join(',') });
    return { slots: [], files: [], rows: [], violations: [], score: 0, problems: PROBLEMS };
  }

  var FLAT = [];
  var ROWS = [];
  BEST.forEach(function (S) {
    S.forEach(function (F) {
      FLAT.push(F);
      ROWS.push({ file: F, witness: ((map[F] || {}).provide || []).slice(), concurrentWith: S.filter(function (G) { return G !== F; }) });
    });
  });
  return { slots: BEST, files: FLAT, rows: ROWS, violations: BESTSCORE.callBack, score: BESTSCORE, problems: [] };
}

var attachedscripts = {};
var bootcapturederrors = [];
if (typeof window !== 'undefined' && window.addEventListener === 'function') {
  window.addEventListener('error', function (e) {
    var message = String((e && e.message) || '');
    var marker = ' is not defined';
    var at = message.indexOf(marker);
    if (at > 0) {
      var before = message.slice(0, at);
      var name = before.slice(before.lastIndexOf(' ') + 1);
      if (name) bootcapturederrors.push({ identifier: name, message: message, src: String((e && e.filename) || '') });
    }
  }, true);
}

function registernamefor(F) {
  var base = F.slice(F.lastIndexOf('/') + 1);
  if (base.slice(base.length - 3) === '.js') base = base.slice(0, base.length - 3);
  var clean = '';
  for (var i = 0; i < base.length; i += 1) {
    var c = base.charAt(i);
    if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9')) clean = clean + c;
  }
  return clean + 'register';
}

function runloadorder(slots, map, basepath, timeout, onentry, done) {
  var counted = {};
  var failures = [];
  function akey(F) { return basepath + '\n' + F; }
  function slotwitness(pending) {
    var W = [];
    pending.forEach(function (F) {
      ((map[F] || {}).provide || []).forEach(function (NAME) { if (W.indexOf(NAME) === -1) W.push(NAME); });
    });
    return W;
  }
  function ownerof(NAME) {
    var found = null;
    Object.keys(map || {}).forEach(function (F) {
      if (found === null && ((map[F] || {}).provide || []).indexOf(NAME) !== -1) found = F;
    });
    return found;
  }
  function markcounted(F) {
    if (counted[F] === true) return;
    counted[F] = true;
    if (typeof onentry === 'function') onentry({ src: F, witness: ((map[F] || {}).provide || []).slice() }, Object.keys(counted).length);
  }
  function runregisters(files) {
    var root = getroot();
    files.forEach(function (F) {
      var fn = root[registernamefor(F)];
      if (typeof fn === 'function') fn();
    });
  }
  function waitwitnesses(W) {
    var root = getroot();
    var TIMEOUT = (typeof timeout === 'number' && timeout > 0) ? timeout : 5000;
    var POLL = (typeof mailboxresolve === 'function') ? mailboxresolve('pollinterval') : 10;
    if (typeof POLL !== 'number' || !(POLL > 0) || POLL > 500) POLL = 10;
    return new Promise(function (resolve) {
      var started = Date.now();
      function check() {
        var missing = W.filter(function (name) { return typeof root[name] === 'undefined'; });
        if (missing.length === 0) { resolve({ ok: true, missing: [] }); return; }
        if (Date.now() - started > TIMEOUT) { resolve({ ok: false, missing: missing }); return; }
        setTimeout(check, POLL);
      }
      check();
    });
  }
  function attachone(F) {
    return loadwithwitness([F], [], basepath, timeout).then(function () {
      attachedscripts[akey(F)] = true;
      runregisters([F]);
      return waitwitnesses(slotwitness([F])).then(function (v) {
        if (v.ok !== true) throw { files: [F], missingglobals: v.missing };
        markcounted(F);
      });
    });
  }
  function attachowners() {
    var ids = [];
    bootcapturederrors.forEach(function (cap) { if (ids.indexOf(cap.identifier) === -1) ids.push(cap.identifier); });
    bootcapturederrors.length = 0;
    var owners = [];
    ids.forEach(function (NAME) {
      var O = ownerof(NAME);
      if (O !== null && attachedscripts[akey(O)] !== true && owners.indexOf(O) === -1) owners.push(O);
    });
    var chain = Promise.resolve();
    var any = false;
    owners.forEach(function (O) {
      chain = chain.then(function () {
        if (attachedscripts[akey(O)] === true) return;
        return attachone(O).then(function () { any = true; });
      });
    });
    return chain.then(function () { return any; }, function () { return false; });
  }
  function loadphase(pending) {
    return loadwithwitness(pending, [], basepath, timeout).then(function () {
      pending.forEach(function (F) { attachedscripts[akey(F)] = true; });
      return { ok: true, fails: null };
    }, function (f) { return { ok: false, fails: f }; });
  }
  function regphase(pending) {
    return Promise.resolve().then(function () {
      runregisters(pending);
      return waitwitnesses(slotwitness(pending)).then(function (v) {
        if (v.ok) return { ok: true, fails: null };
        return { ok: false, fails: [{ files: pending.slice(), missingglobals: v.missing }] };
      });
    }).catch(function (err) {
      return { ok: false, fails: [{ files: pending.slice(), error: String((err && err.message) || err) }] };
    });
  }
  function finishslot(pending, rres) {
    if (rres.ok) { pending.forEach(markcounted); return true; }
    failures = failures.concat(rres.fails);
    return false;
  }
  function processslot(S, tries) {
    var pending = S.filter(function (F) { return attachedscripts[akey(F)] !== true; });
    if (pending.length === 0) return Promise.resolve(true);
    return loadphase(pending).then(function (res) {
      if (res.ok) {
        return regphase(pending).then(function (rres) {
          if (rres.ok) { pending.forEach(markcounted); return true; }
          if (tries >= 2) return finishslot(pending, rres);
          return attachowners().then(function (any) {
            if (any !== true) return finishslot(pending, rres);
            return regphase(pending).then(function (r2) { return finishslot(pending, r2); });
          });
        });
      }
      if (tries >= 2) { failures = failures.concat(res.fails); return Promise.resolve(false); }
      return attachowners().then(function (any) {
        if (any !== true) { failures = failures.concat(res.fails); return false; }
        return processslot(S, tries + 1);
      });
    });
  }
  var chain = Promise.resolve();
  slots.forEach(function (S) {
    chain = chain.then(function () {
      if (failures.length > 0) return;
      return processslot(S, 0);
    });
  });
  chain.then(function () {
    done(failures.length > 0 ? failures : null, Object.keys(counted).length);
  });
}

function fetchfilesizes(files, basepath, ready) {
  var SIZES = {};
  if (typeof fetch !== 'function' || !Array.isArray(files) || files.length === 0) { ready(SIZES); return; }
  var pending = files.length;
  function step() { pending = pending - 1; if (pending === 0) ready(SIZES); }
  files.forEach(function (F) {
    fetch(basepath + F, { method: 'HEAD' }).then(function (res) {
      var len = (res && res.headers && typeof res.headers.get === 'function') ? parseInt(res.headers.get('content-length'), 10) : NaN;
      if (typeof len === 'number' && isFinite(len) && len > 0) SIZES[F] = len;
      step();
    }).catch(function () { step(); });
  });
}

function loadscripts(entries, basepath, timeout, label) {
  if (typeof timeout === 'undefined') {
    timeout = (typeof mailboxresolve === 'function') ? mailboxresolve('scriptwitnesstimeout') : 5000;
  }
  var LIST = (entries || []).map(function (entry) {
    if (typeof entry === 'string') return { src: entry, witness: [] };
    return { src: entry.src, witness: witnesslist(entry) };
  });
  loginfo(blockcompilerstate, '[BLOCKCOMPILER]', label, LIST.length);
  var chain = Promise.resolve();
  var fails = [];
  LIST.forEach(function (entry) {
    chain = chain.then(function () {
      if (fails.length > 0) return;
      return loadwithwitness([entry.src], entry.witness, basepath, timeout).catch(function (f) { fails = fails.concat(f); });
    });
  });
  return chain.then(function () {
    if (fails.length > 0) throw new Error('[' + (label || 'loadscripts') + '] ' + JSON.stringify(fails).slice(0, 400));
  });
}

function loadframeworklibs(libs, basepath, timeout) {
  return loadscripts(libs, basepath, timeout, 'loading framework libs:');
}

function loadfrontendprograms(programs, basepath, timeout) {
  return loadscripts(programs, basepath, timeout, 'loading frontend programs:');
}

function manifestentries(map) {
  var OUT = [];
  Object.keys(map || {}).forEach(function (F) {
    OUT.push({ src: F, provides: ((map[F] || {}).provide || []).slice() });
  });
  return OUT;
}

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
  var list = manifest || manifestentries(frameworkdependencies);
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
    var allfailures = loadfailures
      .concat(existencefailures)
      .concat(regfailures)
      .concat(reqfailures);
    if (allfailures.length) report({ ok: false, failures: allfailures, loaded: index, manifestdrift: [] });
    else report({ ok: true, failures: [], loaded: index, manifestdrift: [] });
  }
  function loadnext() {
    if (index >= entries.length) { aggregate(); return; }
    var entry = entries[index];
    loadprogram(entry, function (err) {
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

function runframeworkboot(onprogress, report) {
  var TIMEOUT = (typeof mailboxresolve === 'function') ? mailboxresolve('scriptwitnesstimeout') : 5000;
  var loadfailures = [];
  var aggregatedLoaded = 0;
  var orderdrift = [];
  var aggregated = false;
  function aggregate() {
    if (aggregated) return;
    aggregated = true;
    var regfailures = [];
    if (loadfailures.length === 0) {
      checkvocabulary().forEach(function (row) {
        regfailures.push({ src: 'vocabulary', actor: row.ACTOR, type: row.TYPE, kind: row.KIND });
      });
      var st = checkworldmapstate();
      if (!st.ok) regfailures.push({ src: 'worldmap', missingstate: st.missing });
    }
    var allfailures = loadfailures.concat(regfailures);
    if (allfailures.length) report({ ok: false, failures: allfailures, loaded: aggregatedLoaded, manifestdrift: orderdrift });
    else report({ ok: true, failures: [], loaded: aggregatedLoaded, manifestdrift: orderdrift });
  }
  fetchfilesizes(Object.keys(frameworkdependencies), getframeworkbase(), function (SIZES) {
    var plan = buildloadorder(frameworkdependencies, SIZES);
    if (plan.problems.length > 0) {
      report({ ok: false, failures: plan.problems, loaded: 0, manifestdrift: [] });
      return;
    }
    orderdrift = plan.violations;
    runloadorder(plan.slots, frameworkdependencies, getframeworkbase(), TIMEOUT, function (entry) {
      aggregatedLoaded = aggregatedLoaded + 1;
      if (typeof onprogress === 'function') onprogress(entry, aggregatedLoaded);
    }, function (fails, count) {
      loadfailures = fails || [];
      aggregatedLoaded = count;
      aggregate();
    });
  });
}

function getroot() {
  return (typeof window !== 'undefined') ? window : globalThis;
}

function checkexistence(entry) {
  var root = getroot();
  var missing = [];
  witnesslist(entry).forEach(function(name) {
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
  runframeworkboot(null, function(result) {
    if (result.ok && options && options.mailboxconfig && typeof bootloadermailboxconfig === 'function') {
      bootloadermailboxconfig(options.mailboxconfig);
    }
    if (result.ok) {
      console.log('[bootloader] all ' + result.loaded + ' framework files loaded, witnesses verified');
    } else {
      console.error('[bootloader] boot failed after ' + result.loaded + ' files:', JSON.stringify(result.failures));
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
  function isdepname(s) {
    if (typeof s !== 'string' || s.length === 0) return false;
    var i = 0;
    while (i < s.length) {
      var c = s.charCodeAt(i);
      var lower = c >= 97 && c <= 122;
      var digit = c >= 48 && c <= 57;
      if (lower !== true && digit !== true) return false;
      i = i + 1;
    }
    return true;
  }
  function checkdeprow(list, i, entries) {
    if (i >= list.length) return;
    var e = list[i];
    if (!e || typeof e !== 'object' || Array.isArray(e) || !isnonempty(e.src)) {
      throw new Error('[bootloader] boot config dependencies entry invalid: ' + i);
    }
    if (!Array.isArray(e.provides) || e.provides.length === 0) {
      throw new Error('[bootloader] boot config dependencies entry ' + i + ' must declare provides as a non-empty array');
    }
    if (e.requires !== undefined && !Array.isArray(e.requires)) {
      throw new Error('[bootloader] boot config dependencies entry ' + i + ' requires must be an array');
    }
    function checknames(names, kind, k) {
      if (k >= names.length) return;
      if (isdepname(names[k]) !== true) {
        throw new Error('[bootloader] boot config dependencies entry ' + i + ' ' + kind + ' name invalid: ' + String(names[k]));
      }
      checknames(names, kind, k + 1);
    }
    checknames(e.provides, 'provides', 0);
    if (e.requires !== undefined) checknames(e.requires, 'requires', 0);
    if (e.entry !== undefined) {
      if (isdepname(e.entry) !== true) {
        throw new Error('[bootloader] boot config dependencies entry ' + i + ' entry name invalid');
      }
      if (e.provides.indexOf(e.entry) === -1) {
        throw new Error('[bootloader] boot config dependencies entry ' + i + ' entry must be one of its provides');
      }
      entries.push(i);
    }
    checkdeprow(list, i + 1, entries);
  }
  function checkdependencies(list) {
    if (!Array.isArray(list) || list.length === 0) {
      throw new Error('[bootloader] boot config dependencies must be a non-empty array');
    }
    var entries = [];
    checkdeprow(list, 0, entries);
    if (entries.length !== 1) {
      throw new Error('[bootloader] boot config dependencies must declare exactly one entry row');
    }
  }
  var BOOTDEPHOSTGLOBALS = Object.freeze({
    localStorage: true, sessionStorage: true, fetch: true, XMLHttpRequest: true, location: true,
    history: true, crypto: true, btoa: true, atob: true, TextEncoder: true, TextDecoder: true,
    URLSearchParams: true, WebSocket: true, IntersectionObserver: true, ResizeObserver: true,
    matchMedia: true, Event: true, Node: true, Image: true, Audio: true, Worker: true
  });
  function dependencyrequirements(list) {
    var PROVIDED = {};
    var FAILURES = [];
    list.forEach(function (entry) {
      var HOSTDECLARED = (entry.requires || []).filter(function (name) {
        return BOOTLOADERHOSTGLOBALS[name] === true || BOOTDEPHOSTGLOBALS[name] === true;
      });
      if (HOSTDECLARED.length > 0) FAILURES.push({ src: entry.src, hostrequires: HOSTDECLARED });
      var MISSING = (entry.requires || []).filter(function (name) {
        return BOOTLOADERHOSTGLOBALS[name] !== true && BOOTDEPHOSTGLOBALS[name] !== true && PROVIDED[name] !== true;
      });
      if (MISSING.length > 0) FAILURES.push({ src: entry.src, missingrequires: MISSING });
      (entry.provides || []).forEach(function (name) { PROVIDED[name] = true; });
    });
    return FAILURES;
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
    var dependencies = config.dependencies === undefined ? null : config.dependencies;
    var frontmodules = config.frontmodules === undefined ? [] : config.frontmodules;
    if (dependencies !== null) {
      if (config.rootpipelinefile !== undefined || config.rootpipelineinitname !== undefined
        || config.rootpipelineprobename !== undefined || config.frontmodules !== undefined) {
        throw new Error('[bootloader] boot config dependencies replaces rootpipelinefile, rootpipelineinitname, rootpipelineprobename and frontmodules; never mix both shapes');
      }
      checkdependencies(dependencies);
    } else {
      if (!isnonempty(config.rootpipelinefile)) throw new Error('[bootloader] boot config missing rootpipelinefile');
      if (!isnonempty(config.rootpipelineinitname)) throw new Error('[bootloader] boot config missing rootpipelineinitname');
      if (!isnonempty(config.rootpipelineprobename)) throw new Error('[bootloader] boot config missing rootpipelineprobename');
      if (!Array.isArray(frontmodules)) throw new Error('[bootloader] boot config frontmodules must be an array');
      checkmodules(frontmodules, 0);
    }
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
      dependencies: dependencies,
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
  function loadfrontmodules(base, modules, done) {
    var errors = [];
    var previousonerror = window.onerror;
    window.onerror = function (msg, src, line, col) {
      errors = errors.concat([{ message: String(msg), src: String(src || ''), line: line, col: col }]);
      if (typeof previousonerror === 'function') previousonerror(msg, src, line, col);
    };
    function restore() { window.onerror = previousonerror; }
    var rows = modules.map(function (m) { return { src: m.src, provides: [m.testname] }; });
    loadscripts(rows, base, mailboxresolve('scriptwitnesstimeout'), 'loading front modules:')
      .then(function () {
        restore();
        var missingfn = null;
        var i = 0;
        while (i < modules.length && missingfn === null) {
          if (typeof window[modules[i].testname] !== 'function') missingfn = modules[i];
          i = i + 1;
        }
        if (missingfn) { done(new Error('FRONT module did not define: ' + missingfn.testname + ' (src: ' + missingfn.src + ')')); return; }
        if (errors.length > 0) { done(new Error('[loadfrontmodules] top-level exceptions in front modules: ' + JSON.stringify(errors))); return; }
        done(null);
      })
      .catch(function (err) { restore(); done(err); });
  }
  function loaddependencymap(base, rows, done) {
    var errors = [];
    var previousonerror = window.onerror;
    window.onerror = function (msg, src, line, col) {
      errors = errors.concat([{ message: String(msg), src: String(src || ''), line: line, col: col }]);
      if (typeof previousonerror === 'function') previousonerror(msg, src, line, col);
    };
    function restore() { window.onerror = previousonerror; }
    var map = {};
    var entryname = null;
    rows.forEach(function (row) {
      map[row.src] = { provide: row.provides.slice(), require: (row.requires || []).slice() };
      if (row.entry !== undefined) entryname = row.entry;
    });
    var plan = buildloadorder(map, {});
    if (plan.problems.length > 0) {
      restore();
      done(new Error('[loaddependencymap] dependency map invalid: ' + JSON.stringify(plan.problems)));
      return;
    }
    runloadorder(plan.slots, map, base, mailboxresolve('scriptwitnesstimeout'), null, function (fails) {
      restore();
      if (fails) {
        var msg = (fails instanceof Error) ? fails.message : '[loaddependencymap] ' + JSON.stringify(fails).slice(0, 500);
        done(new Error(msg));
        return;
      }
      if (errors.length > 0) { done(new Error('[loaddependencymap] top-level exceptions in dependency map: ' + JSON.stringify(errors))); return; }
      done(null, entryname);
    });
  }
  function loadrootprogram(cfg) {
    return new Promise(function (resolve, reject) {
      if (typeof window !== 'undefined' && typeof window[cfg.rootpipelineinitname] === 'function' && typeof window[cfg.rootpipelineprobename] === 'function') {
        resolve(window[cfg.rootpipelineinitname]);
        return;
      }
      loadwithwitness([cfg.rootpipelinefile], [cfg.rootpipelineinitname, cfg.rootpipelineprobename], cfg.frontendbase, mailboxresolve('scriptwitnesstimeout'))
        .then(function () {
          if (typeof window[cfg.rootpipelineinitname] !== 'function') { reject(new Error('Root pipeline program did not define: ' + cfg.rootpipelineinitname)); return; }
          if (typeof window[cfg.rootpipelineprobename] !== 'function') { reject(new Error('Root pipeline did not define: ' + cfg.rootpipelineprobename)); return; }
          resolve(window[cfg.rootpipelineinitname]);
        })
        .catch(function (fails) {
          reject(new Error('[loadrootprogram] ' + JSON.stringify(fails).slice(0, 500)));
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
            function invokeready(initfn) {
              invokerootprogram(cfg, initfn).then(function(appresult) {
                cleanup(cfg);
                console.log('[bootloader] application booted:', appresult);
                finish({ ok: true, phase: 'complete', failures: [], loaded: result.loaded, manifestdrift: result.manifestdrift, appresult: appresult, error: null });
              }).catch(function(errinvoke) {
                fail('invoke', [], result.loaded, result.manifestdrift, String(errinvoke && errinvoke.message ? errinvoke.message : errinvoke));
              });
            }
            function rootfailed(errroot) {
              fail('rootprogram', [], result.loaded, result.manifestdrift, String(errroot && errroot.message ? errroot.message : errroot));
            }
            if (cfg.dependencies !== null) {
              var depfails = dependencyrequirements(cfg.dependencies);
              if (depfails.length > 0) {
                fail('frontmodules', depfails, result.loaded, result.manifestdrift, 'dependency map requirements failed: ' + failuresummary(depfails));
                return;
              }
              loaddependencymap(cfg.frontendbase, cfg.dependencies, function (errmap, entryname) {
                if (errmap) { fail('frontmodules', [], result.loaded, result.manifestdrift, String(errmap.message || errmap)); return; }
                if (typeof window[entryname] !== 'function') { rootfailed(new Error('Dependency entry is not a function: ' + entryname)); return; }
                invokeready(window[entryname]);
              });
              return;
            }
            loadfrontmodules(cfg.frontendbase, cfg.frontmodules, function(errfront) {
              if (errfront) { fail('frontmodules', [], result.loaded, result.manifestdrift, String(errfront.message || errfront)); return; }
              loadrootprogram(cfg).then(invokeready).catch(rootfailed);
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
