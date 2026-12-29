// framework bootloader — loads the framework VOCAB through the dependency map
// map: file -> { require, provide } exactly as read from js/ sources (tools/dependencymap.js)
// mechanism: buildloadorder(map, sizes) scores candidate slot orders with equal-weight terms
// (files-per-slot +1, bigger-first pair +1/-1, unsatisfied dependency edge -1), core.js pinned first,
// then runloadorder awaits one loadwithwitness(files, witnesses) per slot.
var frameworkdependencies = {
  "core.js": {
    "require": [
      "mailboxresolve"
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
      "createverbosityconstants",
      "trampoline",
      "MESSAGEENVELOPEKEYS",
      "GETMESSAGETYPE",
      "GETRESPONSETYPES",
      "callwithstack",
      "logdebug",
      "loginfo",
      "logwarn",
      "logerror",
      "logblockdebug",
      "legibilityprofile",
      "legibilityrows",
      "frameworkblockids",
      "getwritertransformerset",
      "mergewritertransformers",
      "SENDINSTRUCTION",
      "GENERATETAG",
      "WAITFORMAILBOX",
      "ACTORFORTYPE",
      "ACTORTYPEBOUND",
      "SETINPATH",
      "REGISTERAPIDEBUGSITE",
      "EXECUTIONACTORSUBMISSIONTYPES",
      "DOMQUERYCOMMANDS",
      "DOMQUERYMESSAGEFIELDS",
      "DOMQUERYBLOCKPROPERTIES",
      "DOMEVENTALLOWED",
      "STYLERULESVALIDATE",
      "SUOPTIMIZECONTRAST",
      "SUVERIFYCONTRAST",
      "SUOPTIMIZEHARMONY",
      "SUVERIFYHARMONY",
      "SUOPTIMIZETEXTVISIBILITY",
      "SUVERIFYTEXTVISIBILITY",
      "SUOPTIMIZEBUTTONVISIBILITY",
      "SUVERIFYBUTTONVISIBILITY",
      "SUCHECKFOCUSVISIBILITY",
      "SUREWRITESTYLEATTRS",
      "SUCONSOLIDATESTYLES",
      "LCCHECKOVERFLOWDOC",
      "LCCORRECTOVERFLOWDOC",
      "LCCHECKSPACINGDOC",
      "LCCORRECTSPACINGDOC",
      "LCCHECKOVERLAPDOC",
      "LCCORRECTOVERLAPDOC",
      "LCCHECKSCROLLABILITYDOC",
      "LCCORRECTSCROLLABILITYDOC",
      "LCCHECKCONTROLLEDOVERLAYDOC",
      "LCCORRECTCONTROLLEDOVERLAYDOC",
      "SUDETECTVIEWPORTWIDTH",
      "RELAYOUTSCHEDULE",
      "requireelement",
      "FAILEDELEMENT",
      "getstylizercore",
      "LAYOUTRULESvalidate",
      "LAYOUTRULESasciiview",
      "layoutviolationsof",
      "layoutpassonce",
      "SULEGIBILITYCHECK",
      "SULEGIBILITYCORRECT",
      "LEGIBILITYBINDREPORT",
      "ANIMATIONCOMPILEMOTION",
      "BOARDDECIDE",
      "asciiplan",
      "asciiplace",
      "asciiorders",
      "asciiname",
      "asciistoresend",
      "ASCIISTOREPREFIX",
      "relrelate",
      "asciicropreport",
      "asciiids",
      "asciidrawcells"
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
      "lpproblem",
      "lpvariable",
      "lprule",
      "lpgoal",
      "lpsolve",
      "sendandawait",
      "mailboxresolve",
      "getref",
      "makeblock",
      "makeblockref",
      "makestage",
      "appendblock",
      "registerref",
      "compilepathaccessor",
      "objectblock"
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
      "messagetype",
      "stringtype",
      "anytype",
      "objecttype",
      "arraytype",
      "optionaltype",
      "REGISTERMESSAGETYPE",
      "REGISTERRESPONSETYPE",
      "REGISTERDISPATCH",
      "createverbosityconstants",
      "MESSAGEENVELOPEKEYS",
      "MAILPARSE",
      "GETMESSAGETYPE",
      "MESSAGETYPEEXISTS",
      "copykeys",
      "logwarn",
      "logdebug",
      "verbositylevel",
      "SETWORLDMAPVERBOSITY",
      "GETACTORSTATE",
      "SETACTORSTATE",
      "ENSUREENVSLICE",
      "DISPATCHTOACTOR",
      "GETACTORCONSUMER",
      "INFERDISPATCHSTRATEGY",
      "ENQUEUEBATCH",
      "DISPATCHAFTERHOOKS",
      "mailboxresolve"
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
      "messagetype",
      "stringtype",
      "numbertype",
      "anytype",
      "arraytype",
      "optionaltype",
      "REGISTERACTORMESSAGE"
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
      "messagetype",
      "stringtype",
      "arraytype",
      "functiontype",
      "objecttype",
      "optionaltype",
      "numbertype",
      "anytype",
      "booleantype",
      "createverbosityconstants",
      "REGISTERMESSAGETYPE",
      "REGISTERRESPONSETYPE",
      "REGISTERDISPATCH",
      "REGISTERACTORSTATE",
      "makebehaviour",
      "SETBATCHWINDOW",
      "trampoline",
      "logwarn",
      "logdebug",
      "loginfo",
      "logerror",
      "MERGEWORLDMAP",
      "GETACTORSTATE",
      "SETACTORSTATE",
      "verbositylevel",
      "SETWORLDMAPVERBOSITY",
      "ENSUREENVSLICE",
      "apidebugenabled",
      "createapiconstants",
      "formatdebugtrace",
      "DISPATCHTOACTOR",
      "REGISTERACTORMESSAGE",
      "GENERATETAG",
      "SENDINSTRUCTION",
      "SENDRESPONSE",
      "INVOKEHANDLER",
      "DBSTORE",
      "DBRESTORE",
      "ACTORTYPEBOUND",
      "PINGTYPE"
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
      "messagetype",
      "stringtype",
      "optionaltype",
      "objecttype",
      "REGISTERACTORMESSAGE",
      "REGISTERMESSAGETYPE",
      "REGISTERRESPONSETYPE",
      "REGISTERDISPATCH",
      "REGISTERACTORAFTERHOOK",
      "makebehaviour",
      "LAYOUTSIGNALFORGET",
      "LAYOUTSIGNALIDS",
      "LAYOUTSIGNALVIEW",
      "LAYOUTSIGNALRESOLVE",
      "LAYOUTSIGNALRESET",
      "LAYOUTSIGNALREPORT",
      "LAYOUTSIGNALCLAIM",
      "LAYOUTSIGNALPOST",
      "LAYOUTRULESfor",
      "LAYOUTRULESmerge",
      "LAYOUTPLACEMENTFOR",
      "LAYOUTHARDRULES",
      "LAYOUTHARDINTERACTIVE",
      "LAYOUTRULESLADDER",
      "LCCORRECTOVERFLOWDOC",
      "LCCORRECTCONTROLLEDOVERLAYDOC",
      "LCCORRECTOVERLAPDOC",
      "LCCORRECTSPACINGDOC",
      "LCCORRECTSCROLLABILITYDOC",
      "LCCHECKOVERFLOWDOC",
      "LCCHECKOVERLAPDOC",
      "LCCHECKSPACINGDOC",
      "SUOPTIMIZECONTRAST",
      "SUCHECKFOCUSVISIBILITY",
      "STYLERULESREAPPLY",
      "requireelement",
      "getstylizercore",
      "sendandawait",
      "GENERATETAG",
      "SENDINSTRUCTION",
      "SETWORLDMAPVERBOSITY",
      "GETACTORSTATE",
      "DISPATCHTOACTOR",
      "createdomref"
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
      "messagetype",
      "stringtype",
      "arraytype",
      "optionaltype",
      "anytype",
      "objecttype",
      "REGISTERMESSAGETYPE",
      "REGISTERRESPONSETYPE",
      "REGISTERDISPATCH",
      "makebehaviour",
      "ENSUREENVSLICE",
      "CREATETRIGGERREGISTRY",
      "CREATEGARBAGECOLLECTOR",
      "GETTRIGGERMAP",
      "REGISTERTRIGGER",
      "UNREGISTERTRIGGER",
      "COLLECTENDED",
      "LISTOBJECTS",
      "INCREMENTSENT",
      "loginfo",
      "colorcoreof",
      "wcagfacts",
      "wcagcontrastfloor",
      "colorcontrast",
      "colorharmony",
      "trampoline",
      "stylizercore",
      "REGISTERACTORMESSAGE",
      "SENDINSTRUCTION",
      "GENERATETAG",
      "exchange",
      "TRIGGERLISTCONTAINS",
      "stylercheckstylemap",
      "stylerisappearanceprop",
      "getstylizercore",
      "getwritertransformerset"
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
      "messagetype",
      "stringtype",
      "optionaltype",
      "numbertype",
      "arraytype",
      "booleantype",
      "objecttype",
      "anytype",
      "functiontype",
      "REGISTERACTORMESSAGE",
      "PINGTYPE",
      "RECOVERTYPE",
      "OPTIMIZERHANDLERFOR",
      "GETSCRIPTLOADTIMEOUT",
      "createdomref",
      "stylizercore",
      "getwritertransformerset",
      "applywritertransformers",
      "wcagtargetfloor",
      "wcagfacts",
      "wcagcontrastfloor",
      "wcpairtheory",
      "colorcore",
      "colorcontrast",
      "SENDINSTRUCTION",
      "GENERATETAG",
      "DBRESTORE",
      "WAITFORDOMREADY",
      "WITHELEMENT",
      "WITHELEMENTRETRY",
      "REINJECTSCRIPTTAGS",
      "SCHEDULEGCCYCLE",
      "STYLETABLERECORD",
      "LAYOUTTABLERECORD",
      "LAYOUTTABLE",
      "SUREWRITESTYLEATTRS",
      "LCCHECKOVERLAPDOC",
      "LCCHECKOVERFLOWDOC",
      "LCCHECKSPACINGDOC",
      "LCCHECKSCROLLABILITYDOC",
      "LCCHECKCONTROLLEDOVERLAYDOC",
      "LAYOUTSIGNALCLAIM",
      "LAYOUTSIGNALPOST",
      "RELAYOUTCARDREFLOW",
      "stylerisappearanceprop",
      "stylercheckstylemap",
      "MOTIONCMDS",
      "MOTIONKINDS",
      "MOTIONDEFAULTS",
      "MOTIONSTEP",
      "MOTIONFRAMEINDEX",
      "MOTIONCLOCKREAD",
      "ANIMATIONPHASE",
      "ANIMATIONEASE",
      "ANIMATIONLERP",
      "MOTIONMOD",
      "MOTIONCLAMP",
      "COMPMOTIONTARGETS"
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
      "messagetype",
      "stringtype",
      "optionaltype",
      "objecttype",
      "arraytype",
      "booleantype",
      "anytype",
      "numbertype",
      "OPTIMIZERHANDLERFOR",
      "REGISTERACTORMESSAGE",
      "colorcoreof",
      "colorcontrast",
      "colorharmony",
      "legibilityrowtype",
      "legibilityprofile",
      "parselegibilityprofile",
      "legibilityrows",
      "legibilityrow",
      "legibilityfamilystate",
      "optimizerapply",
      "optimizercheck",
      "sendandawait",
      "SUDETECTVIEWPORTWIDTH",
      "SUDETECTVIEWPORTHEIGHT",
      "LAYOUTTABLERECORD",
      "SUGETEFFECTIVEBACKGROUND",
      "SUGETRGBHEX",
      "LCCHECKSPACINGDOC",
      "LCCHECKOVERLAPDOC",
      "LCCHECKCONTROLLEDOVERLAYDOC",
      "LCCHECKOVERFLOWDOC",
      "LCLAYERSAME",
      "LCGAPPIX",
      "sukindof",
      "LAYOUTSIGNALCLAIM",
      "RELAYOUTCONTEXT",
      "RELAYOUTINTRINSIC",
      "RELAYOUTCENSUS",
      "requireelement",
      "getstylizercore",
      "FAILEDELEMENT"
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
      "copykeys",
      "createdomref",
      "getrawelement",
      "messagetype",
      "stringtype",
      "optionaltype",
      "objecttype",
      "anytype",
      "arraytype",
      "ACTORTYPEBOUND",
      "REGISTERACTORMESSAGE",
      "ANIMATIONMOTION",
      "ANIMATIONCONDITION",
      "sendandawait",
      "mailboxresolve",
      "OPTIONVALUE",
      "containspathaccessorchars",
      "wrapblockresult",
      "objectblock",
      "ANIMATIONMOTIONIDS",
      "WRITEHYGIENE",
      "GRAPHICSTART",
      "WAITFORDOMREADY"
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
      "messagetype",
      "arraytype",
      "optionaltype",
      "booleantype",
      "stringtype",
      "numbertype",
      "objecttype",
      "REGISTERDISPATCH",
      "ENSUREENVSLICE",
      "DISPATCHTOACTOR",
      "GETACTORSTATE",
      "verbositylevel",
      "SETWORLDMAPVERBOSITY",
      "REGISTERACTORMESSAGE",
      "INVOKEHANDLER",
      "SENDINSTRUCTION",
      "GENERATETAG",
      "DBRESTORE",
      "GETENVTYPE",
      "REGISTERPIPELINETYPE",
      "RECOVERTYPE",
      "PINGTYPE",
      "SENDWORLDMAPPATCH",
      "orchestratestage",
      "DRAWWALK"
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
  var OWNER = {};
  var PROBLEMS = [];
  FILES.forEach(function (F) {
    var ENTRY = map[F] || {};
    if (!Array.isArray(ENTRY.provide)) { PROBLEMS.push({ src: F, map: 'provide must be an array' }); return; }
    ENTRY.provide.forEach(function (NAME) {
      if (OWNER[NAME] === undefined) OWNER[NAME] = F;
      else if (OWNER[NAME] !== F) PROBLEMS.push({ src: F, duplicated: NAME, firstowner: OWNER[NAME] });
    });
  });
  var DEPS = {};
  FILES.forEach(function (F) {
    var ENTRY = map[F] || {};
    var NEED = [];
    if (ENTRY.require !== undefined && !Array.isArray(ENTRY.require)) {
      PROBLEMS.push({ src: F, map: 'require must be an array' });
      DEPS[F] = NEED;
      return;
    }
    (ENTRY.require || []).forEach(function (NAME) {
      var O = OWNER[NAME];
      if (O === undefined) { PROBLEMS.push({ src: F, missingprovide: NAME }); return; }
      if (O === F) return;
      if (NEED.indexOf(O) === -1) NEED.push(O);
    });
    DEPS[F] = NEED;
  });
  if (PROBLEMS.length > 0) return { slots: [], files: [], rows: [], violations: [], score: 0, problems: PROBLEMS };

  var SIZE = sizes || {};
  function sizeOf(F) { return (typeof SIZE[F] === 'number' && isFinite(SIZE[F]) && SIZE[F] > 0) ? SIZE[F] : 0; }
  var FANOUT = {};
  FILES.forEach(function (F) { FANOUT[F] = 0; });
  FILES.forEach(function (F) { DEPS[F].forEach(function (O) { FANOUT[O] = FANOUT[O] + 1; }); });

  function build(orderFn, seqPack, victimBy, wideVictim) {
    var done = {};
    var slots = [];
    var remaining = FILES.slice();
    if (remaining.indexOf(BASENAME) !== -1) {
      slots.push([BASENAME]);
      done[BASENAME] = true;
      remaining = remaining.filter(function (F) { return F !== BASENAME; });
    }
    while (remaining.length > 0) {
      var slot = [];
      var progress = true;
      while (progress) {
        progress = false;
        var ready = remaining.filter(function (F) {
          return DEPS[F].every(function (D) { return done[D] === true || (seqPack === true && slot.indexOf(D) !== -1); });
        });
        if (ready.length > 0) {
          ready.sort(orderFn);
          var F = ready[0];
          slot.push(F);
          remaining = remaining.filter(function (G) { return G !== F; });
          if (seqPack === true) done[F] = true;
          progress = true;
        }
      }
      if (slot.length === 0) {
        var unmet = {};
        var minunmet = remaining.length;
        remaining.forEach(function (F) {
          unmet[F] = DEPS[F].filter(function (D) { return done[D] !== true; }).length;
          if (unmet[F] < minunmet) minunmet = unmet[F];
        });
        var victims = remaining.filter(function (F) { return wideVictim === true ? unmet[F] === minunmet : true; });
        victims.sort(victimBy === 'size' ? function (A, B) { return sizeOf(B) - sizeOf(A); }
          : victimBy === 'fanout' ? function (A, B) { return FANOUT[B] - FANOUT[A]; }
          : function (A, B) { if (unmet[A] !== unmet[B]) return unmet[A] - unmet[B]; return sizeOf(B) - sizeOf(A); });
        var V = victims[0];
        slot.push(V);
        remaining = remaining.filter(function (G) { return G !== V; });
        done[V] = true;
        if (wideVictim === true) {
          victims.forEach(function (W) {
            if (W === V) return;
            slot.push(W);
            remaining = remaining.filter(function (G) { return G !== W; });
            done[W] = true;
          });
        }
      }
      slot.forEach(function (F) { done[F] = true; });
      slots.push(slot);
    }
    return slots;
  }

  function bysize(A, B) { return sizeOf(B) - sizeOf(A); }
  function byfanout(A, B) { var d = FANOUT[B] - FANOUT[A]; if (d !== 0) return d; return sizeOf(B) - sizeOf(A); }
  function byname(A, B) { if (A === B) return 0; return A < B ? -1 : 1; }

  var CANDIDATES = [
    build(bysize, false, 'unmet', false),
    build(bysize, false, 'size', false),
    build(byfanout, false, 'unmet', false),
    build(bysize, true, 'unmet', false),
    build(byfanout, true, 'unmet', false),
    build(bysize, false, 'unmet', true),
    build(byname, true, 'unmet', false)
  ];

  function positionOf(slots) {
    var place = {};
    slots.forEach(function (S, si) { S.forEach(function (F, pi) { place[F] = { slot: si, pos: pi }; }); });
    return place;
  }
  function score(slots) {
    var place = positionOf(slots);
    var violations = [];
    FILES.forEach(function (F) {
      DEPS[F].forEach(function (D) {
        var a = place[F]; var b = place[D];
        if (b.slot < a.slot) return;
        if (b.slot === a.slot && b.pos < a.pos) return;
        violations.push({ file: F, needs: D });
      });
    });
    var width = 0;
    var sizeTerm = 0;
    slots.forEach(function (S) {
      width = width + (S.length > 0 ? S.length - 1 : 0);
      for (var i = 1; i < S.length; i += 1) { sizeTerm = sizeTerm + (sizeOf(S[i - 1]) >= sizeOf(S[i]) ? 1 : -1); }
    });
    return { total: width + sizeTerm - violations.length, width: width, sizeTerm: sizeTerm, violations: violations };
  }

  var BEST = null;
  var BESTSCORE = null;
  CANDIDATES.forEach(function (slots) {
    if (slots === null) return;
    var s = score(slots);
    if (BEST === null || s.total > BESTSCORE.total) { BEST = slots; BESTSCORE = s; }
  });

  var FLAT = [];
  var ROWS = [];
  BEST.forEach(function (S) {
    S.forEach(function (F) {
      FLAT.push(F);
      ROWS.push({ file: F, witness: ((map[F] || {}).provide || []).slice(), concurrentWith: S.filter(function (G) { return G !== F; }) });
    });
  });
  return { slots: BEST, files: FLAT, rows: ROWS, violations: BESTSCORE.violations, score: BESTSCORE, problems: [] };
}

function runloadorder(slots, map, basepath, timeout, onentry, done) {
  var counted = {};
  var failures = [];
  function slotwitness(S) {
    var W = [];
    S.forEach(function (F) {
      ((map[F] || {}).provide || []).forEach(function (NAME) { if (W.indexOf(NAME) === -1) W.push(NAME); });
    });
    return W;
  }
  var chain = Promise.resolve();
  slots.forEach(function (S) {
    chain = chain.then(function () {
      if (failures.length > 0) return;
      return loadwithwitness(S, slotwitness(S), basepath, timeout).then(function () {
        S.forEach(function (F) {
          if (counted[F] === true) return;
          counted[F] = true;
          if (typeof onentry === 'function') onentry({ src: F, witness: ((map[F] || {}).provide || []).slice() }, Object.keys(counted).length);
        });
      }).catch(function (f) { failures = failures.concat(f); });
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
