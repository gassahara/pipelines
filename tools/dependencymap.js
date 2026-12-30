// framework dependency map — file -> { require, provide }
// require rows: { name, type } — type 'load' = identifier evaluated while the file itself executes;
//   type 'call' = identifier used only inside bodies the file does not run at load
// provide: names the file declares (witness set)
// read-derived from js/ sources; the optimizer consolidates names into file edges and uses
// type as the weight: load edges are hard slot constraints, call edges break ties / avoid cycles
var frameworkDependencyMap = {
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
if (typeof module !== "undefined" && module.exports) { module.exports = frameworkDependencyMap; }
