var frameworkschedule = [
  {"src": "core.js", "wave": 1, "after": [], "provides": ["trampoline", "copykeys", "iswhitespace", "ishexdigit", "rangemap", "deepmerge", "resolvepath", "escapehtml", "MESSAGETYPESBLOCK", "MESSAGEENVELOPEKEYS", "messagetypevalidkinds", "GETMESSAGETYPE", "MESSAGETYPEEXISTS", "copiespec", "kindmatches", "stringtype", "numbertype", "booleantype", "functiontype", "anytype", "objecttype", "arraytype", "optionaltype", "replyonlytype", "defaultedtype", "memberdescriptor", "messagetype", "REGISTERMESSAGETYPE", "MAILPARSEFAIL", "MAILPARSEARRAY", "MAILPARSEMEMBERMAP", "MAILPARSE", "createverbosityconstants", "verbosityconstantsblock", "resolvelevel", "getverbosity", "emitlog", "makeloglevel", "logerror", "logwarn", "loginfo", "logdebug", "logblockdebug", "verbositylevel", "just", "nothing", "maybemap", "maybechain", "getorelse", "getorelselazy", "evalstackidentity", "initialevalstack", "pushframe", "popframe", "snapshotstack", "callstackblock", "safeshallowclone", "applyccc", "callwithstack", "WORLDMAPACTORNAME", "WORLDMAPREGISTRATIONS", "WORLDMAPBLOCK", "ACTORREGISTRYBLOCK", "DISPATCHBLOCK", "GETACTORCONSUMER", "REGISTERDISPATCH", "REGISTERACTORAFTERHOOK", "GETACTORAFTERHOOKS", "DISPATCHAFTERHOOKS", "GETENVFROMWORLDMAP", "UPDATEWORLDMAP", "READWORLDMAP", "MERGEWORLDMAP", "WITHWORLDMAP", "REGISTERSLOT", "GETSLOT", "REGISTERACTORSTATE", "GETACTORSTATE", "SETACTORSTATE", "SETDISPATCHVERBOSITY", "SETWORLDMAPVERBOSITY", "ENSUREENVSLICE", "DISPATCHPROJECT", "DISPATCHPUBLISH", "ERRORCAUSECHAIN", "DISPATCHRESPOND", "DISPATCHINSTALL", "DISPATCHTOACTOR", "DISPATCHIMMUTABLE", "CREATETRIGGERREGISTRY", "REGISTERTRIGGER", "UNREGISTERTRIGGER", "GETTRIGGERMAP", "CREATEGARBAGECOLLECTOR", "REGISTEROBJECT", "LISTOBJECTS", "GCFINDOBJECT", "INCREMENTSENT", "COLLECTENDED", "GETSCRIPTLOADTIMEOUT", "SETSCRIPTLOADTIMEOUT", "REGISTERINSET", "GETPOLLERRECIPIENTS", "REGISTERPOLLERRECIPIENT", "GETBROADCASTRECIPIENTS", "REGISTERBROADCASTRECIPIENT", "GETSUPPRESSIBLETYPES", "REGISTERSUPPRESSIBLETYPE", "GETBATCHABLETYPES", "REGISTERBATCHABLETYPE", "GETRESPONSETYPES", "REGISTERRESPONSETYPE", "GETBATCHWINDOWS", "GETVERBOSITYTHRESHOLD", "SETBATCHWINDOW", "SETVERBOSITYTHRESHOLD", "INFERDISPATCHSTRATEGY", "REGISTERCCCHANDLER", "UNREGISTERCCCHANDLER", "CCCNOTIFY", "BATCHKEY", "ENQUEUEBATCH", "FLUSHBATCH", "makebehaviour", "colorcore", "colorharmony", "colorcontrast", "colorpalettes", "colorcoreof", "scannumberend", "stylizercore", "formatdebugtrace", "apiconfigblock", "setapiconfig", "setapidebug", "apidebugenabled", "createapiconstants", "legibilityrowsfrom", "legibilityfixnames", "legibilityscopes", "legibilityprofile", "legibilityrowtype", "legibilityparsefail", "legibilityparserow", "parselegibilityprofile", "legibilityrow", "legibilitylevels", "legibilityrows", "legibilityfamilystate", "frameworkblockblock", "registerframeworkblock", "frameworkblockfn", "frameworkblockids", "wtvoidtags", "wtrawtexttags", "wtnonvisualtags", "wtcloneattrs", "wtsplitclasses", "wtaddclasstoken", "wtmakenode", "wttrim", "wtfindtagend", "wtfindspace", "wtskipws", "wtreadattrkey", "wtreadunquotedval", "wtparseattrs", "wtfindrawtextclose", "wtparsetag", "wtparsehtml", "wtserializeattr", "wtserializesingle", "wtserializenode", "wtvalidaterule", "wtbuildset", "iswritertransformerset", "makewritertransformerset", "replacewritertransformer", "wrapwritertransformer", "addwritertransformer", "removewritertransformer", "mergewritertransformers", "wtcomputechildstats", "wtcountlisttags", "wtdomlistancestors", "wthasdirectchildlist", "wtislistcontext", "wtruleenclosingdiv", "wtrulenestedlist", "wtruleinnerdivs", "writertransformerblock", "getwritertransformerset", "setwritertransformerset", "updatewritertransformerset", "wtflattenresults", "wtrunruleonnodes", "wtstepnodes", "applywritertransformers", "SETRENDERACTOR", "GETRENDERACTOR", "rawmap", "domrefidcounter", "generatedomrefid", "setrawelement", "getrawelement", "removerawelementref", "createdomref", "removeref", "isvaliddomref", "typeschema", "validatefields", "validate", "theoryfnregistry", "copymap", "theoryfn", "theoryfns", "theorycall", "lpproblem", "lpvariable", "lprule", "lpgoal", "lptableau", "lpcolumns", "lpmatrix", "lpsystem", "lpsimplexsolve", "ltableau", "ltobject", "ltcandidate", "ltclause", "ltall", "ltprefer", "ltdegree", "ltnumber", "ltsolve", "lpterms", "lpsystemrows", "lpfromvector", "lpprojection", "lpbounds", "lpsolvekaczmarz", "lpsignature", "lpmemocache", "lpmemorize", "lpmemofetch", "lpmemoclear", "WCINTERACTIVES", "WCAGFACTS", "wcagfacts", "wcagcontrastfloor", "wcagtargetfloor", "wcshiftlight", "wcpairtheory", "wcagpairs", "lpsolve"]}, 
  {"src": "factory/design.js", "wave": 1, "after": [], "provides": ["BOARDREVISION", "BOARDSPACINGDEFAULT", "BOARDORDER", "BOARDCOLUMNS", "BOARDBASES", "BOARDLABELS", "BOARDALIASES", "BOARDCANONICAL", "BOARDRANKSORT", "BOARDRANKS", "BOARDBOUNDARYWIDTH", "BOARDBOUNDARYHEIGHT", "BOARDSPACING", "BOARDINBAND", "BOARDBANDEDWIDTH", "BOARDBANDEDHEIGHT", "BOARDSTEPCLASS", "BOARDPOSWEIGHT", "BOARDPOSOF", "BOARDPOS", "BOARDCLASSIFY", "BOARDAREA", "BOARDKINDOF", "BOARDDOMINANTID", "BOARDEDGE", "BOARDCONTENT", "BOARDGEOM", "BOARDHARD", "BOARDPRE", "BOARDPOST", "BOARDRAGGED", "BOARDRANK", "BOARDPROJECTION", "BOARDSIGNATURE", "BOARDDECIDE", "MOTIONKINDS", "MOTIONCMDS", "MOTIONCLOCKS", "MOTIONEASINGS", "MOTIONDEFAULTS", "MOTIONNATIVE", "MOTIONCOMMANDSPEC", "MOTIONDAYMILLIS", "MOTIONKINDVALUES", "MOTIONEASERFUNCTIONS", "MOTIONPARSEFAIL", "PARSEMOTIONNUMBER", "MOTIONKIND", "MOTIONCOMMAND", "MOTIONROUTABLE", "MOTIONACCUMULABLE", "MOTIONMOD", "MOTIONCLAMP", "MOTIONNUMBER", "MOTIONFORMAT", "ANIMATIONEASE", "ANIMATIONLERP", "ANIMATIONPHASE", "MOTIONSTEP", "MOTIONFRAMEINDEX", "MOTIONCLOCKREAD", "ASTROUTE", "ASTCMD", "ASTSTATE", "ASTSTART", "ASTTIMELINE", "MOTIONDESUGAR", "MOTIONFAIL", "MOTIONPASS", "MOTIONISDIGIT", "MOTIONSCAN", "MOTIONREADHMSAT", "MOTIONREADHMS", "MOTIONREADOFFSET", "MOTIONREADISO", "MOTIONREADSTAMP", "MOTIONREADORIGIN", "MOTIONREADNUMERIC", "MOTIONREADCMD", "MOTIONREADROUTE", "MOTIONREADSTATE", "MOTIONREADSTART", "MOTIONABSOLUTETIMES", "MOTIONEXPANDROUTES", "MOTIONCHECKROUTES", "MOTIONCHECKTARGETS", "MOTIONFREEZEMOTION", "ASTNATIVEMOTION", "ANIMATIONCOMPILEMOTION"]}, 
  {"src": "parser.js", "wave": 2, "after": ["core.js"], "provides": ["MAILBOXCONFIG", "MAILBOXCONFIGFIELDORDER", "MAILBOXCONFIGBLOCK", "mailboxconfigvalid", "mailboxconfigapply", "mailboxresolve", "bootloadermailboxconfig", "fnmaxsourcechars", "makecontract", "isvalidtheoryfunction", "isvalidwitness", "isvalidtheory", "isvalidtheoryblock", "failtheorycontract", "maketheoryfunction", "makewitness", "maketheory", "maketheoryblock", "addtheoryfunction", "addtheory", "runtheories", "setaccent", "emitinitializationroster", "hasown", "cloneobj", "has", "contains", "islineterminator", "isdigit", "isidentifierstart", "isidentifierpart", "reserved", "builtins", "isreserved", "isbuiltin", "punctuators", "startswithat", "matchpunctuator", "skiplinecomment", "skipblockcomment", "scanregexp", "scanstring", "scantemplate", "scannumber", "maketoken", "tokenize", "createstate", "peek", "assertparserstate", "nextis", "iteratestates", "advance", "clonefreevars", "addfreevar", "pushscope", "popscope", "declare", "isdeclared", "declareifidentifier", "pushcontext", "popcontext", "isarrowfunctionstart", "isasyncarrowstart", "parseprogram", "parsestatement", "parseblock", "parsevariabledeclaration", "parsebindingpattern", "parsefunctiondeclaration", "parsefunctionbody", "parseifstatement", "parseforstatement", "parsewhilestatement", "parsedostatement", "parsetrystatement", "parseswitchstatement", "parseclassdeclaration", "parseexpression", "parseassignmentexpression", "parseconditionalexpression", "parsebinaryexpression", "parseunaryexpression", "parsepostfixexpression", "parseprimaryandmemberandcall", "parsetemplatetoken", "parseobjectliteral", "parsearrayliteral", "parsearguments", "parsearrowfunctionfromtokens", "consumesemicolon", "expect", "expectpunctuator", "expectkeyword", "detectfreeidentifiers", "parsesource", "BLOCKINTERFACESBLOCK", "blockparams", "blockparamallowed", "makeblockinterface", "blockinterface", "getblockinterface", "getblockinterfaces", "objectblock", "bothblock", "validateblockparams", "creatednaserializerconstants", "containsidentifier", "stripcomments", "checkfnvalue", "validaterevivablefunctionblock", "containsstyleaccess", "MATCHESTYPES", "DESCRIBEOBSERVED", "mapoutputs", "assertdefinedinputs", "analyzecontainerusage", "analyzeinputusage", "analyzedepusage", "analyzefnblock", "createblockanalyzers", "compilefnblock", "makelib", "makeprogram", "makestage", "REFREGISTRYBLOCK", "registerref", "getref", "hasref", "makeblockref", "makestageref", "blockdeferror", "blockdefchain", "blockinterfacetyped", "definecheckblock", "makeblock", "makegenerator", "makepipelineelement", "pipeline", "shallowclone", "appendelement", "pipelinewith", "appendat", "nodeat", "nodeatat", "appendstage", "execappend", "insertchildbytoken", "appendblock", "appendpipelineelement", "appendlib", "appendprogram", "cloneobject", "stripquotes", "splitpathsegments", "containspathaccessorchars", "compilepathaccessor", "setblockcompilertools", "createpersistentelementwrapper", "COREBLOCKPARAMS", "makecompilerconstants", "resolveblockref", "compileblock", "exchange", "sendandawait", "wrapcompiledfn", "tagfn", "resolvenextelement", "processelement", "loadpipelinedependencies", "processpipelineelement", "resolvestageelement", "stageruntype", "MONITOREDREGISTRY", "registermonitoredvariable", "registereventstage", "processnestedstage", "buildrecoveryerrorstate", "dispatchcccrecovery", "runrecovery", "runstage", "runloop", "orchestratestage", "orchestratepipeline", "loadpipelineresources", "run", "compile", "buildproperties", "buildblockproperties", "RESOLVEDEPSLIST", "buildpayload", "buildresponse", "createerrorcontext", "unwrap", "wrapblockresult", "makecaptureerror", "submitwrapped", "compilehttpblock", "loaderexpressionsignature", "compileloaderblock", "buildtheoriesdebug_full", "DOMQUERYMSGTYPEFOR", "DOMQUERYACTORFOR", "WRITEROBJECTNAME", "createblockcompilers", "blockcompilerstate", "frontendbase", "blockcompilertools", "createblockcompilerconstants", "buildtheoriesdebug", "removenodefromast", "countnodes", "runregionfixpoint", "runnamefixpoint", "TRIGGERELEMENTEVENTS", "TRIGGERWINDOWEVENTS", "TRIGGEREVENTALIASES", "TRIGGERLISTCONTAINS", "TRIGGERFAIL", "TRIGGERELEMENTCOMPILER", "TRIGGERWINDOWCOMPILER", "TRIGGERLOCATIONCOMPILER", "TRIGGERVIEWPORTCOMPILER", "TRIGGERTIMECOMPILER", "TRIGGERVALUECOMPILER", "PATHLIKE", "OPTIONVALUE", "ANIMATIONERROR", "ANIMATIONCONDITION", "ANIMATIONMOTION", "LEGIBILITYMAXPASSES", "DOMAINRESOLVESUBJECT", "LEGIBILITYRESOLVESUBJECT", "LEGIBILITYAUDITBIND", "LEGIBILITYSEND", "LEGIBILITYCENSUSOF", "LEGIBILITYSTEP", "compilelegibilityauditblock", "LAYOUTMAXPASSES", "LAYOUTRESOLVESUBJECT", "LAYOUTRULEIDS", "DOMAINSEND", "LAYOUTSEND", "LAYOUTCENSUSOF", "LAYOUTBIND", "LAYOUTSTEP", "compilelayoutrectifyblock", "BLOCKPARAMORDER", "PARAMSTONAMED", "BLOCKPARAMS", "PARAMRESOLVE", "DOMIDOF", "PARAMSMODE", "GOALCOMMANDOF", "GOALPAYLOAD", "GOALPAYLOADSEND", "RUNGOALS", "STYLERAPPEARANCEPROPS", "stylernormalizeprop", "stylerisappearanceprop", "stylercheckstylemap", "stylercheckrule", "validatestylervocabulary", "analyzestylerblock", "APPLYBLOCKCOMPILER", "STYLERBLOCKCOMPILER", "LAYOUTBLOCKCOMPILER", "OPTIMIZERGOALTYPES", "OPTIMIZERSINGLETYPES", "optimizerblock", "STYLEOPTIMIZEGOALS", "LAYOUTOPTIMIZEGOALS", "OPTIMIZEBLOCKCOMPILER", "compileStyleOptimizeBlock", "compileLayoutOptimizeBlock", "compileOptimizeContrastBlock", "compileOptimizeHarmonyBlock", "compileOptimizeLayoutBlock", "WRITERAPPLYCOMPILER", "RESIZEDIMKEYS", "analyzeresizeblock", "compileresizeblock", "analyzehideblock", "compilehideblock", "analyzeshowblock", "compileshowblock", "compileorganizationauditblock", "POLICYKINDS", "POLICYMODES", "POLICYVERBS", "POLICYREJECT", "POLICYRAISED", "analyzepolicyblock", "compilepolicyblock", "ASCIIRESOLVESUBJECT", "ASCIISEND", "ASCIICENSUSOF", "ASCIIOBJECTS", "ASCIILAYERS", "ASCIILAID", "ASCIIBIND", "compileasciilayoutblock", "asciistoreload", "asciistreeroot", "relayoutplan", "relayoutchoice", "relayoutreconcile", "relayoutstream", "compilerelayoutblock", "asciistoreclear", "OPTIMIZERBLOCK", "relayoutmeasure", "relayoutentry", "relayoutframeof", "relayoutentryat", "relayouttranslate", "relayoutfit", "optimizertype", "getoptimizer", "optimizerlist", "optimizercheck", "optimizerapply", "optimizerforcommand", "OPTIMIZERARGS", "OPTIMIZERCOMMANDHANDLER", "OPTIMIZERHANDLERCACHE", "OPTIMIZERHANDLERFOR", "LAYOUTOPTIONSVIEWPORT", "LAYOUTOPTIONSMINGAP", "LAYOUTCORRECTIONRESULT", "LAYOUTCORRECTSNAPS"]}, 
  {"src": "actors/mailactor.js", "wave": 3, "after": ["parser.js"], "provides": ["STORETYPE", "RESTORETYPE", "LISTTYPE", "DELETETYPE", "DBRESULTTYPE", "DBTAGCOUNTER", "GENERATEDBTAG", "SENDDBINSTRUCTION", "DBVERBOSITYCONSTANTS", "DBSTATE", "ROOTKEY", "MAXKEYS", "MAXENTRYBYTES", "GETSTORAGE", "ENSUREDBSLICE", "SERIALIZEFORPERSISTENCE", "PERSISTATTEMPT", "PERSIST", "PAIRSTORE", "PAIRCOUNTER", "PAIRIDENTITY", "STOREPAIR", "CONSOLIDATEGRAPH", "RESTOREGRAPH", "DBBEHAVIORSTORE", "DBBEHAVIORRESTORE", "DBBEHAVIORLIST", "DBBEHAVIORDELETE", "DBBEHAVIORDEFAULT", "DBBEHAVIORDISPATCH", "DBBEHAVIOR", "makedbverb", "DBSTORESEND", "DBRESTORESEND", "DBLISTSEND", "DBLISTPREFIXSEND", "DBDELETESEND", "DBSTORE", "DBRESTORE", "DBLIST", "DBLISTPREFIX", "DBDELETE", "STARTDBACTOR", "MAILVERBOSITYCONSTANTS", "MAILSTATE", "PINGTYPE", "RESPONSETYPE", "SENDTYPE", "ACKTYPE", "MAILACTORVOCABULARY", "MAILACTORENVELOPEKEYS", "ACTORTYPEBOUND", "ACTORFORTYPE", "MAILACTORINTERFACES", "MAILACTORRESOLVETYPE", "MAILACTORVALIDATE", "MAILACTORBUILD", "REGISTERACTORMESSAGE", "RESOLVEHANDLER", "EXTRACTPAYLOAD", "INVOKEHANDLER", "EXPECTATIONS", "BROADCASTTYPESREF", "GETBROADCASTTYPES", "REGISTERBROADCASTTYPE", "MAILBOXEXEMPTREF", "REGISTERMAILBOXEXEMPT", "CREATEEXPECTATION", "ARMEXPECTATIONRESOLVER", "RESOLVEEXPECTATION", "REJECTEXPECTATION", "BLOCKEXECUTEDTYPE", "BLOCKFAILEDTYPE", "WAITFORMAILBOX", "BROADCASTSUBSCRIPTIONS", "BROADCASTSUBCOUNTER", "SUBSCRIBEBROADCAST", "UNSUBSCRIBEBROADCAST", "PATTERNMATCHES", "DISPATCHBROADCAST", "GENERATETAG", "SENDINSTRUCTION", "SENDRESPONSE", "MAILUNOPENEDCOUNT", "MAILOPENEDCOUNT", "MAILCONSUMERBOOTED", "MAILCONSUMERSTEP", "MAILGCSTEP", "MAILREADSTEP", "MAILCONSUMEONE", "MAILDELIVER", "MAILCONSUMERINTERVALID", "MAILCONSUMERSCHEDULE"]}, 
  {"src": "factory/ascii.js", "wave": 3, "after": ["parser.js"], "provides": ["ASCIIWALLFAMILIES", "ASCIIWALLS", "ASCIIDEFAULTS", "asciicharat", "asciigrid", "asciiiswall", "asciiisword", "asciihasalnum", "asciiallidword", "asciistriphash", "asciitokens", "asciikindsof", "asciikindof", "asciiwallisblocked", "asciiframe", "asciiregion", "asciipartition", "asciicontainsbox", "asciidepths", "asciiringof", "asciichainof", "asciirectof", "asciidiags", "asciiswallrow", "asciiframecheck", "asciifactsof", "asciionframewall", "asciihangowners", "asciiproposals", "asciitheory", "asciicommitreadings", "ASCIIREADINGS", "ASCIIINTERFACES", "asciitype", "asciivalidate", "asciivaluelist", "asciirules", "asciifail", "asciibounds", "asciinamematch", "asciiplan", "asciibyid", "asciiplace", "asciiorders", "asciisdigits", "asciimeasureat", "asciimeasures", "asciihealwalls", "asciimeasuresfor", "asciiapplymeasure", "asciiname", "ascikey", "asciidrawcells", "ASCIISTOREPREFIX", "asciistorekey", "asciistoresend", "asciistore", "asciicropreport", "asciiids", "RELDEFAULTS", "relrules", "relparentbox", "relisframebox", "relnode", "relboxindex", "relparent", "relordered", "relbands", "relgap", "relwidth", "relsamewidth", "relcontainerof", "relcentre", "relfraction", "relheight", "relbottom", "relsharesrows", "relsharescols", "relsiblings", "relneighbours", "relbandfacts", "relcontainers", "relrelate", "ASCIIWIREGLYPHS", "ASCIIWIREELEMENTS", "ASCIIWIRETRIGGERS", "ASCIIWIREMETHODS", "ASCIIWIREBLOCKS", "ASCIIWIRESTAMPATTRS", "ASCIIWIRETEXTKINDS", "ASCIIWIREORDERS", "ASCIIWIREAXES", "asciiwirelower", "asciiwiretrim", "asciiwirevalidname", "asciiwiretoken", "asciiwirewords", "asciiwiregroup", "asciiwireparseargs", "asciiwireretired", "asciiwiresplit", "asciiwirehulls", "asciiwirefit", "asciiwireisboardwall", "ASCIIWIREFLOATWORD", "asciiwirefloat", "asciiwireorigin", "asciiwirebind", "asciiwireenvelope", "asciiwireonly", "asciiwirerefobjname", "asciiwirematchref", "asciiwiretypecheck", "asciiwireroutefields", "asciiwiregenerate", "asciiwireplan", "compileasciigatherblock", "compilewireblock"]}, 
  {"src": "actors/layoutrules.js", "wave": 4, "after": ["actors/mailactor.js"], "provides": ["LAYOUTRULESKINDS", "LAYOUTHARDRULES", "LAYOUTPLACEMENTFIELDS", "LAYOUTHARDINTERACTIVE", "LAYOUTRULESWEIGHTKEYS", "LAYOUTRULESLADDER", "LAYOUTRULESSHAPES", "LAYOUTRULESREADINGS", "LAYOUTRULESPEC", "LAYOUTBASETABLE", "layoutruleisnumber", "layoutrulecheckparam", "LAYOUTPLACEMENTFOR", "LAYOUTRULESvalidate", "LAYOUTRULESTATE", "LAYOUTRULESdefaults", "LAYOUTRULESelement", "LAYOUTRULESmerge", "LAYOUTRULESfor", "LAYOUTSIGNALSTATE", "LAYOUTSIGNALTARGET", "LAYOUTSIGNALRESOLVE", "LAYOUTSIGNALCLAIM", "LAYOUTSIGNALPOST", "LAYOUTSIGNALFORGET", "LAYOUTSIGNALVIEW", "LAYOUTSIGNALIDS", "LAYOUTSIGNALREPORT", "LAYOUTSIGNALRESET", "LAYOUTSIGNALTYPE", "LAYOUTSIGNALSTYPE", "LAYOUTFORGETTYPE", "LAYOUTSIGNALHANDLERPOST", "LAYOUTSIGNALHANDLERVIEW", "LAYOUTSIGNALHANDLERFORGET", "LAYOUTRULESasciiview", "LAYOUTSETRULESTYPE", "LAYOUTDROPRULESTYPE", "LAYOUTRULESQUERYTYPE", "LAYOUTrulesHANDLERSET", "LAYOUTrulesHANDLERDROP", "LAYOUTrulesHANDLERQUERY"]}, 
  {"src": "actors/runtimeactors.js", "wave": 4, "after": ["actors/mailactor.js"], "provides": ["UPDATETYPE", "UPDATEFNTYPE", "OBSERVETYPE", "UNOBSERVETYPE", "GETWORLDMAPTYPE", "GETENVTYPE", "WORLDMAPSTATE", "EXECUTIONSTATE", "APISTATE", "DEBUGACTORSTATE", "PERSISTENTSLICES", "PERSISTDEBOUNCE", "PERSISTMAXDEFER", "PERSISTTIMER", "PERSISTMAXTIMER", "PERSISTPENDING", "ISSETTLEDTASK", "SELECTPERSISTENTSLICES", "SETINPATH", "APPLYVALUESET", "PERSISTENV", "DOPERSIST", "RECOVERENV", "WORLDMAPBEHAVIORUPDATE", "WORLDMAPBEHAVIORUPDATEFN", "WORLDMAPBEHAVIOROBSERVE", "WORLDMAPBEHAVIORUNOBSERVE", "WORLDMAPBEHAVIORGETENV", "WORLDMAPBEHAVIOR", "STARTWORLDMAPACTOR", "SENDWORLDMAPPATCH", "UPDATEWORLDMAPFN", "GETWORLDMAP", "createinitialworldmap", "updateworldmap", "select", "APITYPE", "FETCHTYPE", "APIRESULTTYPE", "FETCHRESULTTYPE", "APIDEBUGSITEREF", "REGISTERAPIDEBUGSITE", "EMITAPIDEBUG", "APIREQUESTCORE", "APIHANDLER_API", "APIHANDLER_FETCH", "APIBEHAVIOR", "makeenqueue", "ENQUEUEAPI", "ENQUEUEFETCH", "INITOVERLAYTYPE", "SHOWTYPE", "HIDETYPE", "LOGLINETYPE", "RECOVERTYPE", "GETLOGSTYPE", "DEBUGACTORSHOWTYPENAME", "DEBUGLOGSMAX", "DEBUGLOGSMIRROR", "DEBUGLOGDATAMAX", "DEBUGSLICEUPDATEDEBOUNCE", "DEBUGSLICEUPDATETIMER", "DEBUGSLICEUPDATEENV", "TRUNCATELOGDATA", "SCHEDULEDEBUGSLICEUPDATE", "GETCTX", "BTN", "ENSUREOVERLAY", "ENSUREDEBUGSLICE", "BUILDLOGVIEWERHTML", "POSITIONLOGVIEWER", "DEBUGBEHAVIORPING", "DEBUGBEHAVIORINITOVERLAY", "DEBUGBEHAVIORHIDE", "DEBUGBEHAVIORSHOW", "DEBUGBEHAVIORLOGLINE", "DEBUGBEHAVIORRECOVER", "DEBUGBEHAVIORGETLOGS", "DEBUGBEHAVIOR", "ENQUEUEDEBUGPING", "ENQUEUEDEBUGRECOVER", "PUBLISHDEBUGSLICE", "PIPELINELOADEDTYPE", "ENVUPDATEDTYPE", "GETSTATUSTYPE", "EXECUTEELEMENTTYPE", "AWAITTASKTYPE", "GETTASKSTYPE", "GETTASKSTATUSTYPE", "CANCELTASKTYPE", "STOPTASKTYPE", "CCCABORTTYPE", "CCCCONTINUETYPE", "CCCRETRYTYPE", "TASKSETTLEDTYPE", "REGISTERPIPELINETYPE", "TASKRESULTTYPE", "EXECUTIONACTORSUBMISSIONTYPES", "TASKHISTORYMAX", "SANITIZEFORSTATE", "ENSUREEXECUTIONSLICE", "NEXTTASKID", "ISSETTLED", "SWEEPSETTLEDTASKS", "REMOVETASKFROMHISTORY", "TRIMTASKORDER", "MAKETASK", "CANCELTASK", "STOPTASK", "ENSUREPIPELINE", "SENDEXECUTIONUPDATE", "EXECUTIONBEHAVIORPIPELINELOADED", "EXECUTIONBEHAVIORENVUPDATED", "EXECUTIONBEHAVIORGETSTATUS", "EXECUTIONBEHAVIOREXECUTEELEMENT", "EXECUTIONBEHAVIORAWAITTASK", "EXECUTIONBEHAVIORGETTASKS", "EXECUTIONBEHAVIORGETTASKSTATUS", "EXECUTIONBEHAVIORCANCELTASK", "EXECUTIONBEHAVIORSTOPTASK", "EXECUTIONBEHAVIORCCCCONTINUE", "EXECUTIONBEHAVIORCCCRETRY", "EXECUTIONBEHAVIORCCCABORT", "EXECUTIONBEHAVIORTASKSETTLED", "EXECUTIONBEHAVIORRECOVER", "EXECUTIONBEHAVIORREGISTERPIPELINE", "EXECUTIONBEHAVIORPING", "EXECUTIONBEHAVIOR", "SETTLETASK", "RUNELEMENTTASK", "ENQUEUEEXECUTIONPIPELINELOADED", "ENQUEUEEXECUTIONSUBMIT", "ENQUEUEEXECUTIONAWAITTASK", "ENQUEUEEXECUTIONGETTASKS", "ENQUEUEEXECUTIONGETTASKSTATUS", "ENQUEUEEXECUTIONCANCELTASK", "ENQUEUEEXECUTIONSTOPTASK", "ENQUEUEEXECUTIONGETSTATUS", "ENQUEUEEXECUTIONENVUPDATED", "ENQUEUEEXECUTIONCCCABORT", "ENQUEUEEXECUTIONCCCCONTINUE", "ENQUEUEEXECUTIONCCCRETRY", "ENQUEUEEXECUTIONREGISTERPIPELINE", "ENQUEUEEXECUTIONRECOVER", "ENQUEUEEXECUTIONPING", "STARTEXECUTIONACTOR"]}, 
  {"src": "actors/renderactors.js", "wave": 4, "after": ["actors/mailactor.js"], "provides": ["domquerycmd", "DOMQUERYCOMMANDS", "DOMQUERYTABLEFROMCOMMANDS", "DOMQUERYMESSAGEFIELDS", "DOMQUERYBLOCKPROPERTIES", "DOMWALKELEMENTS", "DOMDESCENDANTS", "WITHELEMENT", "WITHELEMENTRETRY", "WAITFORDOMREADY", "REINJECTSCRIPTTAGS", "SUDETECTVIEWPORTWIDTH", "SUDETECTFONTSIZE", "SUDETECTVIEWPORTHEIGHT", "EVENTLISTENERREGISTEREDTYPE", "EVENTMONITORBLOCK", "EVENTMONITORMAX", "EVENTMONITOR", "EVENTMONITORRECORD", "ENSUREEVENTSLICE", "DOMEVENTVOCABULARY", "DOMEVENTALLOWED", "LCISINTENTIONALCLIP", "SCHEDULEGCCYCLE", "TRIGGERKINDOBSERVERS", "TRIGGERKEY", "TRIGGERMAPOF", "EVENTWORLDSNAPSHOT", "OBSERVEWORLDMAPONCE", "PIPELINEENVOF", "TRIGGERFIRE", "TRIGGERMATCHING", "ENSUREWINDOWTRIGGEROBSERVER", "TRIGGERWINDOWDISPATCH", "ENSUREWINDOWKINDS", "ENSUREEVENTOBSERVER", "REGISTEREVENTLISTENERTYPE", "UNREGISTERTRIGGERTYPE", "EVENTHANDLER_REGISTEREVENTLISTENER", "EVENTHANDLER_UNREGISTERTRIGGER", "WATCHVARIABLETYPE", "VARIABLEWATCHES", "WXWATCHKEY", "WXFIREWATCHERS", "WXSWEEP", "EVENTHANDLER_WATCHVARIABLE", "EVENTBEHAVIOR", "STYLETABLEBLOCK", "STYLETABLE", "STYLETABLEGET", "styledcontextofl", "STYLETABLERECORD", "STYLETABLECLEAR", "ENSURESTYLESLICE", "STYLEBEHAVIOR", "APPLYSTYLETYPE", "STYLESNAPSHOTOF", "STYLEHANDLER_APPLYSTYLE", "STYLERULEAXISOPS", "STYLERULETRANSFORMKINDS", "stylerulechecktransforms", "STYLERULESVALIDATE", "STYLERULESTATE", "STYLESETRULESTYPE", "STYLEDROPRULESTYPE", "STYLERULESQUERYTYPE", "STYLEHANDLER_SETRULES", "STYLEHANDLER_DROPRULES", "STYLEHANDLER_QUERYRULES", "STYLERULESREAPPLYTARGET", "STYLERULESREAPPLY", "LAYOUTTABLEBLOCK", "LAYOUTTABLE", "LAYOUTTABLEGET", "layoutcontextofl", "LAYOUTTABLERECORD", "LAYOUTTABLECLEAR", "ENSURELAYOUTSLICE", "LAYOUTBEHAVIOR", "APPLYLAYOUTTYPE", "LAYOUTSNAPSHOTOF", "LAYOUTRULEMATCH", "LAYOUTHANDLER_APPLYLAYOUT", "SUGETANCESTORS", "SUGETSIBLINGS", "SUGETDEPTH", "SUGETALLDESCENDANTS", "SUAPPLYSTEP", "isaxis", "axisstep", "select", "makeaxiselement", "applytransform", "applyaxes", "sukindof", "suismatch", "sucategoryerror", "sustructural", "sudescenapply", "axisfromrule", "SUBUILDLAYOUTPROPERTYMAP", "sasplitwhitespace", "SUGETPROPSFROMMAP", "SUCOMPUTEINTRINSICSIZE", "SUESTIMATERECURSIVEBOUNDS", "SUGETEFFECTIVEBACKGROUND", "SUGETRGBHEX", "SUHARMONYSCORE", "SRSAMARKERPREFIX", "hasstepfields", "buildstep", "buildplan", "matchentry", "applystyle", "applyentry", "applyplan", "walkchildren", "walknode", "cleanup", "SUREWRITESTYLEATTRS", "SUCONSOLIDATESTYLES", "SUOPTIMIZECONTRAST", "SUOPTIMIZEHARMONY", "SUOPTIMIZETEXTVISIBILITY", "SUOPTIMIZEBUTTONVISIBILITY", "SUVERIFYCONTRAST", "SUVERIFYTEXTVISIBILITY", "SUVERIFYBUTTONVISIBILITY", "SUVERIFYHARMONY", "SUCHECKFOCUSVISIBILITY", "LCCORRECTIONMAXITER", "convergeloop", "LCGETCANDIDATEELEMENTS", "LCZINDEXOF", "LCLAYERSAME", "LCGEOBOX", "LCGAPPIX", "LCCHECKSPACINGDOC", "LCCORRECTSPACINGDOC", "LCCHECKOVERLAPDOC", "LCCORRECTOVERLAPDOC", "LCCHECKSCROLLABILITYDOC", "LCCORRECTSCROLLABILITYDOC", "LCCHECKCONTROLLEDOVERLAYDOC", "LCCORRECTCONTROLLEDOVERLAYDOC", "LCCHECKOVERFLOWDOC", "LCCORRECTOVERFLOWDOC"]}, 
  {"src": "actors/layoutengine.js", "wave": 4, "after": ["parser.js"], "provides": ["CHECKOVERFLOWTYPE", "CORRECTOVERFLOWTYPE", "CHECKSPACINGTYPE", "CORRECTSPACINGTYPE", "CHECKOVERLAPTYPE", "CORRECTOVERLAPTYPE", "CHECKSCROLLABILITYTYPE", "CORRECTSCROLLABILITYTYPE", "CHECKCONTROLLEDOVERLAYTYPE", "CORRECTCONTROLLEDOVERLAYTYPE", "REWRITESTYLEATTRSTYPE", "CONSOLIDATESTYLESTYPE", "BOARDLAYOUTTYPE", "RENDERHANDLER_CHECKOVERFLOW", "RENDERHANDLER_CORRECTOVERFLOW", "RENDERHANDLER_CHECKSPACING", "RENDERHANDLER_CORRECTSPACING", "RENDERHANDLER_CHECKOVERLAP", "RENDERHANDLER_CORRECTOVERLAP", "RENDERHANDLER_CHECKSCROLLABILITY", "RENDERHANDLER_CORRECTSCROLLABILITY", "RENDERHANDLER_CHECKCONTROLLEDOVERLAY", "RENDERHANDLER_CORRECTCONTROLLEDOVERLAY", "RENDERHANDLER_REWRITESTYLEATTRS", "RENDERHANDLER_CONSOLIDATESTYLES", "layoutmaxwidthpx", "layoutboardrect", "layoutdeclaredrect", "BOARDLAYOUTNUM", "BOARDLAYOUTPOSITIONOF", "BOARDLAYOUTCARDSOF", "BOARDLAYOUTGRID", "RENDERHANDLER_BOARDLAYOUTARRANGE", "RENDERHANDLER_BOARDLAYOUTARRACED", "RENDERHANDLER_BOARDLAYOUT", "REGISTERLAYOUTCHECK", "LAYOUTRECTIFYTYPE", "LAYOUTRULEDEFAULTS", "LAYOUTRELATIONS", "LAYOUTRECTKEYS", "layoutrectfail", "layoutisnumber", "layoutclamp", "layoutpick", "layoutderivedcheck", "layoutrectread", "layoutrectwrite", "layoutobligation", "layoutrules", "layoutintersects", "layoutrelationholds", "layoutviolationsof", "layoutmoves", "layoutbestmove", "layoutpassonce", "layoutrectsame", "LAYOUTRECORDSOFCENSUS", "LAYOUTRESOLVEIDS", "LAYOUTRESOLVERULES", "RENDERHANDLER_LAYOUTRECTIFY", "LEGIBILITYAUDITTYPE", "LEGIBILITYNUMBER", "LEGIBILITYPX", "LEGIBILITYELEMENTS", "LEGIBILITYHASTEXT", "LEGIBILITYSTYLEOF", "LEGIBILITYPATH", "LEGIBILITYAT", "LEGIBILITYELEMENTID", "LEGIBILITYTOKENHAS", "LEGIBILITYFONTSIZE", "LEGIBILITYFONTWEIGHT", "LEGIBILITYISLARGE", "LEGIBILITYBACKGROUND", "LEGIBILITYHEX", "LEGIBILITYRATIO", "LEGIBILITYEXEMPT", "LEGIBILITYFINDING", "LEGIBILITYBINDREPORT", "SUCHECKTEXTCONTRAST", "SUCHECKNONTEXTCONTRAST", "LCPARAGRAPHGAP", "SUCHECKTEXTSPACING", "LEGIBILITYEFFECTIVESIZE", "LEGIBILITYINLINE", "SUCHECKTARGETSIZE", "SUCHECKFOCUS", "SUCHECKSTRUCTURE", "LEGIBILITYACCESSIBLENAME", "SUCHECKSEMANTICS", "LEGIBILITYTEXTOF", "SUCHECKCONTENT", "LEGIBILITYCHECKDISPATCH", "SULEGIBILITYCHECK", "LEGIBILITYSOLVEFOREGROUND", "LEGIBILITYAPPLY", "SULEGIBILITYCORRECT", "LEGIBILITYDERIVEKIND", "LEGIBILITYPATHEQUAL", "SULEGIBILITYSEMANTICS", "LEGIBILITYFAMILYVERDICTS", "RENDERHANDLER_LEGIBILITYAUDIT", "LEGIBILITYOBJECTROOT", "LEGIBILITYOBJECTEXPORT"]}, 
  {"src": "actors/renderactor.js", "wave": 4, "after": ["actors/mailactor.js"], "provides": ["LAYOUTSTATE", "RELAYOUTRECORDENTRIES", "RELAYOUTRECORDPUSH", "RELAYOUTRECORDCLEAR", "RELAYOUTSIBLINGS", "RELAYOUTCROSS", "RELAYOUTAPPLY", "RELAYOUTTRIGGERTYPES", "RELAYOUTNOW", "RELAYOUTROOT", "RELAYOUTTAGID", "RELAYOUTKIDS", "RELAYOUTNUM", "RELAYOUTINLINE", "RELAYOUTSNAPSHOT", "RELAYOUTRESTORE", "RELAYOUTRECORDED", "RELAYOUTRECORDWRITE", "RELAYOUTVIEWPORT", "RELAYOUTCONTEXT", "RELAYOUTCENSUS", "RELAYOUTPARENTBOX", "RELAYOUTINTRINSIC", "RELAYOUTFIXED", "RELAYOUTWRAPPER", "RELAYOUTSOLE", "RELAYOUTCONTROL", "RELAYOUTMEASURE", "RELAYOUTLADDER", "RELAYOUTAPPLYROW", "RELAYOUTVIOLATIONCOUNT", "RELAYOUTPROPOSALS", "RELAYOUTAPPLYFIT", "FITAXES", "FITMODES", "FITREGISTER", "FITUNREGISTER", "FITCONTENT", "FITAUTOFIT", "FITSIBLINGS", "FITREFIT", "RELAYOUTCARDREFLOW", "RELAYOUTFITPASS", "FITMONITORTYPE", "RENDERHANDLER_FITMONITOR", "LAYOUTFITTYPE", "RENDERHANDLER_LAYOUTFIT", "FITLISTTYPE", "RENDERHANDLER_FITLIST", "RELAYOUTEMPTYREPORT", "RELAYOUTCONTEXTFROMPIN", "RELAYOUTRUN", "RELAYOUTPASS", "RELAYOUTSCHEDULE", "RENDERRELAYOUTAFTER", "RENDERRELAYOUTWATCH", "RELAYOUTTYPE", "RENDERHANDLER_RELAYOUT", "DOMRESULTTYPE", "SCRIPTLOADEDTYPE", "RENDERBEHAVIOR", "CREATEENQUEUER", "ENQUEUERENDER", "ENQUEUECLEAR", "ENQUEUEHTML", "ENQUEUEREMOVE", "ENQUEUESTYLES", "ENQUEUESETATTR", "ENQUEUETOGGLECLASS", "ENQUEUECREATEELEMENT", "ENQUEUECREATEDIV", "ENQUEUECREATEFROMHTML", "ENQUEUEGETHTML", "ENQUEUEGETVALUE", "ENQUEUEGETSTYLE", "ENQUEUEGETPOSITION", "ENQUEUEGETLAYOUT", "ENQUEUESETHTML", "ENQUEUESETPOSITION", "ENQUEUESETSTYLE", "ENQUEUESETVALUE", "ENQUEUEPROPERTY", "ENQUEUESETLAYOUT", "ENQUEUEGETVIEWPORT", "ENQUEUEGETSCREEN", "ENQUEUEMATCHMEDIA", "STARTRENDERACTOR", "EXPECTELEMENT"]}, 
  {"src": "actors/composition.js", "wave": 4, "after": ["parser.js"], "provides": ["COMPSHAPES", "COMPCONTAINERS", "COMPINSERTABLE", "COMPGROUNDTYPES", "MODALSTATES", "COMPISTYPEABLE", "COMPMOTION", "COMPCOND", "COMPGATE", "COMPSIGNAL", "COMPNAMESVALUE", "COMPMOTIONTARGETS", "COMPCHECKTARGETS", "COMPGEOATTRS", "COMPREPORT", "COMPREQUIREDOUTPUTS", "COMPOSITIONERROR", "COMPPROPS", "COMPOSITIONOPTION", "COMPISDYNAMIC", "COMPSTATIC", "COMPNAME", "COMPID", "COMPREQUIREDTEXT", "COMPSPEC", "COMTESCAPE", "COMPATTRSTRING", "COMPSIZEATTR", "COMPCONTAINERATTRS", "COMPCONTAINERMARKUP", "MODALPARTS", "MODALWIRED", "MODALWIRE", "CARDWIRED", "CARDFITBUTTON", "CARDWIRE", "COMPMARKUP", "COMPELEMENTCOMPILER", "COMPILERMAKETEXT", "COMPILERMAKETITLE", "COMPILERMAKEBUTTON", "COMPILERMAKELABEL", "COMPILERMAKEINPUT", "COMPILERMAKESELECT", "COMPFITMODES", "COMPFITVALUE", "COMPCARDDIMS", "COMPCARDFITCHECK", "COMPILERMAKECARD", "COMPILERMAKEANIMATION", "ELEMENTBUILDTYPE", "ELEMENTINSERTTYPE", "COMPNODEFROM", "COMPRETRY", "RENDERHANDLER_ELEMENTBUILD", "COMPRETURN", "GRAPHICANNOUNCE", "COMPCONTEXT", "COMPOFFSET", "COMPRESPCT", "COMPPLACEONINSERT", "RENDERHANDLER_ELEMENTINSERT", "COMPBODYID", "COMPSHOWN", "COMPHIDE", "COMPILERBOARD", "COMPILERMODAL", "COMPISINSERTABLE", "COMPISANIMATION", "COMPMOTIONISCOHERENT", "COMPENTRYBROKEN", "COMPILERINSERTELEMENT"]}, 
  {"src": "actors/renderactorhandlers.js", "wave": 5, "after": ["actors/runtimeactors.js"], "provides": ["GETHTMLTYPE", "GETVALUETYPE", "GETSTYLETYPE", "GETPOSITIONTYPE", "GETLAYOUTTYPE", "GETVIEWPORTTYPE", "GETSCREENTYPE", "MATCHMEDIATYPE", "GETBODYHTMLTYPE", "GETELEMENTSTYPE", "GETELEMENTTYPE", "RENDERHANDLER_GETHTML", "RENDERHANDLER_GETVALUE", "RENDERHANDLER_GETSTYLE", "RENDERHANDLER_GETPOSITION", "RENDERHANDLER_GETLAYOUT", "RENDERHANDLER_GETVIEWPORT", "RENDERHANDLER_GETSCREEN", "RENDERHANDLER_MATCHMEDIA", "RENDERHANDLER_GETBODYHTML", "RENDERHANDLER_GETELEMENTS", "BOARDRECORDS", "BOARDOFOBJECT", "BOARDOFTYPE", "RENDERHANDLER_BOARDOF", "RENDERHANDLER_GETELEMENT", "ELEMENTCENSUSTYPE", "SUCENSUSRECORD", "SUCENSUSOFFSETPARENT", "SUCENSUSANCESTORS", "SUCENSUSSIBLINGS", "SUCENSUSCHILDREN", "SUCENSUSRESOLVE", "RENDERHANDLER_ELEMENTCENSUS", "DRAWTYPE", "DRAWNUMBER", "DRAWENSURE", "DRAWWRITE", "DRAWWALK", "RENDERHANDLER_DRAW", "RENDERTYPE", "CLEARTYPE", "HTMLTYPE", "REMOVETYPE", "SETSTYLESTYPE", "SETATTRTYPE", "TOGGLECLASSTYPE", "SETHTMLTYPE", "SETPOSITIONTYPE", "SETSTYLETYPE", "SETVALUETYPE", "SETLAYOUTTYPE", "LAYOUTRESIZETYPE", "LAYOUTHIDETYPE", "LAYOUTSHOWTYPE", "ORGANIZATIONAUDITTYPE", "RESTOREBODYHTMLTYPE", "RENDERHANDLER_RENDER", "RENDERHANDLER_CLEAR", "RENDERHANDLER_REMOVE", "DESCRIBEDOMELEMENT", "BUILDWRITERDOMCONTEXT", "HYGIENEREMOVALS", "HYGIENEURLKEYS", "HYGIENEISJSURL", "HYGIENESTRIP", "HYGIENEWALK", "WRITEHYGIENE", "WRITEPROOF", "WRITERENDERSOURCE", "RENDERHANDLER_HTML", "WRITERDETACHTYPE", "RENDERHANDLER_WRITERDETACH", "applystylemap", "RENDERHANDLER_SETSTYLES", "RENDERHANDLER_SETATTR", "RENDERHANDLER_TOGGLECLASS", "RENDERHANDLER_SETHTML", "RENDERHANDLER_SETPOSITION", "RENDERHANDLER_SETSTYLE", "RENDERHANDLER_SETVALUE", "RENDERHANDLER_SETLAYOUT", "layoutdimvalue", "OVERLAPALLOWED", "LAYOUTHANDLER_RESIZE", "LAYOUTHANDLER_HIDE", "LAYOUTHANDLER_SHOW", "RENDERHANDLER_RESTOREBODYHTML", "auditelementrect", "RENDERHANDLER_ORGANIZATIONAUDIT", "PALETTEGENERATETYPE", "SETACCENTTYPE", "OPTIMIZECONTRASTTYPE", "OPTIMIZEHARMONYTYPE", "OPTIMIZETEXTVISIBILITYTYPE", "OPTIMIZEBUTTONVISIBILITYTYPE", "VERIFYCONTRASTTYPE", "VERIFYTEXTVISIBILITYTYPE", "VERIFYBUTTONVISIBILITYTYPE", "VERIFYHARMONYTYPE", "CHECKFOCUSVISIBILITYTYPE", "RENDERHANDLER_PALETTEGENERATE", "RENDERHANDLER_SETACCENT", "RENDERHANDLER_OPTIMIZECONTRAST", "RENDERHANDLER_OPTIMIZEHARMONY", "RENDERHANDLER_OPTIMIZETEXTVISIBILITY", "RENDERHANDLER_OPTIMIZEBUTTONVISIBILITY", "RENDERHANDLER_VERIFYCONTRAST", "RENDERHANDLER_VERIFYTEXTVISIBILITY", "RENDERHANDLER_VERIFYBUTTONVISIBILITY", "RENDERHANDLER_VERIFYHARMONY", "RENDERHANDLER_CHECKFOCUSVISIBILITY", "requireelement", "getstylizercore", "CRYPTOTYPE", "PERSISTENCETYPE", "CREATEELEMENTTYPE", "CREATEDIVTYPE", "CREATEFROMHTMLTYPE", "PROPERTYTYPE", "GEOLOCATIONTYPE", "LOADSCRIPTTYPE", "LOADINGINDICATORTYPE", "RENDERHANDLER_PING", "RENDERHANDLER_CRYPTO", "RENDERHANDLER_PERSISTENCE", "RENDERHANDLER_CREATEELEMENT", "RENDERHANDLER_CREATEDIV", "RENDERHANDLER_CREATEFROMHTML", "RENDERHANDLER_PROPERTY", "RENDERHANDLER_GEOLOCATION", "RENDERHANDLER_LOADSCRIPT", "RENDERHANDLER_RECOVER", "RENDERHANDLER_LOADINGINDICATOR", "FAILEDELEMENT", "ANIMATIONNODE", "ANIMATIONMOTIONIDS", "ANIMATIONASSIGNIDS", "ANIMATIONCMDVALUE", "ANIMATIONSTEPS", "ANIMATIONPOSEWRITE", "ANIMATIONFRAMESWRITE", "ANIMATIONFRAME", "GRAPHICRUNS", "GRAPHICNODE", "GRAPHICNUMBER", "GRAPHICRUNBUILD", "GRAPHICRESPONSE", "GRAPHICRETIRE", "GRAPHICFINISH", "GRAPHICNATIVE", "GRAPHICPOSE", "GRAPHICLOOP", "GRAPICHOLD", "GRAPHICDISPATCH", "RENDERHANDLER_GRAPHICANIMATE", "GRAPHICDETACHTYPE", "GRAPHICANIMATETYPE", "RENDERHANDLER_GRAPHICDETACH", "GRAPHICSTART", "GRAPHICUPDATE"]}, 
  {"src": "actors/drawing.js", "wave": 5, "after": ["actors/runtimeactors.js"], "provides": ["CARDSSTATE", "CARDBUILDTYPE", "CARDASKTYPE", "CARDLISTTYPE", "CARDRELEASETYPE", "CARDACTORBUILD", "CARDACTORASK", "CARDACTORLIST", "CARDACTORRELEASE", "CARDDIMENSIONTYPE", "CARDACTORDIMENSION", "CARDBEHAVIOR", "STARTCARDACTOR", "DRAWOBJECTS", "LOADTYPE", "SAVETYPE", "SETENVTYPE", "GETLATESTENVTYPE", "GETRENDERHTMLTYPE", "SETRENDERHTMLTYPE", "GETEXECUTIONSTACKTYPE", "SETEXECUTIONSTACKTYPE", "GETROUTETYPE", "SETROUTETYPE", "GETACTIVEPIPELINESTYPE", "UNREGISTERPIPELINETYPE", "SETPROGRAMTYPE", "GETPROGRAMTYPE", "MARKBOOTTYPE", "EVENTTRIGGEREDTYPE", "ACTIVATEACTORSTYPE", "ENSUREHYPERVISORSLICE", "REGISTERHYPERVISORPIPELINE", "HYPERVISORBEHAVIORLOAD", "HYPERVISORBEHAVIORSAVE", "HYPERVISORBEHAVIORGETENV", "HYPERVISORBEHAVIORSETENV", "HYPERVISORBEHAVIORGETLATESTENV", "HYPERVISORBEHAVIORGETRENDERHTML", "HYPERVISORBEHAVIORSETRENDERHTML", "HYPERVISORBEHAVIORGETEXECUTIONSTACK", "HYPERVISORBEHAVIORSETEXECUTIONSTACK", "HYPERVISORBEHAVIORGETROUTE", "HYPERVISORBEHAVIORSETROUTE", "HYPERVISORBEHAVIORGETACTIVEPIPELINES", "HYPERVISORBEHAVIORREGISTERPIPELINE", "HYPERVISORBEHAVIORUNREGISTERPIPELINE", "HYPERVISORBEHAVIORSETPROGRAM", "HYPERVISORBEHAVIORGETPROGRAM", "HYPERVISORBEHAVIORMARKBOOT", "HYPERVISORBEHAVIOREVENTTRIGGERED", "HYPERVISORBEHAVIORPING", "HYPERVISORBEHAVIORRECOVER", "HYPERVISORBEHAVIORACTIVATEACTORS", "HYPERVISORBEHAVIOR", "ENQUEUEHYPERVISOR", "ENQUEUEHYPERVISORLOAD", "ENQUEUEHYPERVISORSAVE", "ENQUEUEHYPERVISORGETENV", "ENQUEUEHYPERVISORSETENV", "ENQUEUEHYPERVISORGETLATESTENV", "ENQUEUEHYPERVISORGETRENDERHTML", "ENQUEUEHYPERVISORSETRENDERHTML", "ENQUEUEHYPERVISORGETEXECUTIONSTACK", "ENQUEUEHYPERVISORSETEXECUTIONSTACK", "ENQUEUEHYPERVISORGETROUTE", "ENQUEUEHYPERVISORSETROUTE", "ENQUEUEHYPERVISORGETACTIVEPIPELINES", "ENQUEUEHYPERVISORREGISTERPIPELINE", "ENQUEUEHYPERVISORUNREGISTERPIPELINE", "ENQUEUEHYPERVISORSETPROGRAM", "ENQUEUEHYPERVISORGETPROGRAM", "ENQUEUEHYPERVISORMARKBOOT", "ENQUEUEHYPERVISORPING", "ENQUEUEHYPERVISORACTIVATEACTORS", "STARTHYPERVISORACTOR", "PUBLISHHYPERSLICE"]}];

function waitforwitness(entry, timeout) {
  return new Promise(function(resolve, reject) {
    var start = Date.now();
    function check() {
      if (!entry.provides || entry.provides.length === 0) return resolve();
      var alldefined = entry.provides.every(function(name) {
        return typeof window[name] !== 'undefined' || typeof globalThis[name] !== 'undefined';
      });
      if (alldefined) return resolve();
      if (Date.now() - start > timeout) return reject(new Error('timeout waiting for witness from ' + entry.src));
      setTimeout(check, 10);
    }
    check();
  });
}
function loadscriptwithwitness(entry, basepath, timeout) {
  var ENTRIES = Array.isArray(entry) ? entry : [entry];
  return Promise.all(ENTRIES.map(function (ONE) {
    var ROOT = (ONE && typeof ONE.base === 'string' && ONE.base.length > 0) ? ONE.base : basepath;
    return sendandawait('RENDERACTOR', 'LOADSCRIPT',
                        { SRC: ROOT + ONE.src },
                        mailboxresolve('mailboxwaittimeout'),
                        'SCRIPTLOADED')
      .then(function(response) {
        if (response && response.ERROR) throw new Error(response.ERROR);
        if (ONE.provides && ONE.provides.length > 0) {
          return waitforwitness(ONE, timeout);
        }
      });
  }));
}
function dependencybatches(map) {
  var FILES = Object.keys(map || {});
  var OWNER = {};
  var PROBLEMS = [];
  FILES.forEach(function (F) {
    var ENTRY = map[F] || {};
    if (!Array.isArray(ENTRY.provide)) { PROBLEMS.push({ src: F, map: 'provide must be an array' }); return; }
    ENTRY.provide.forEach(function (NAME) {
      if (OWNER[NAME] !== undefined && OWNER[NAME] !== F) PROBLEMS.push({ src: F, duplicated: NAME, firstowner: OWNER[NAME] });
      else OWNER[NAME] = F;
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
      if (NAME === F) return;
      var O = OWNER[NAME];
      if (O === undefined) { PROBLEMS.push({ src: F, missingprovide: NAME }); return; }
      if (NEED.indexOf(O) === -1) NEED.push(O);
    });
    DEPS[F] = NEED;
  });
  var BATCHES = [];
  var DONE = {};
  var remaining = FILES.slice();
  while (remaining.length > 0) {
    var BATCH = remaining.filter(function (F) {
      return DEPS[F].every(function (O) { return DONE[O] === true; });
    });
    if (BATCH.length === 0) { PROBLEMS.push({ cycle: remaining.join(',') }); break; }
    BATCH.forEach(function (F) { DONE[F] = true; });
    remaining = remaining.filter(function (F) { return BATCH.indexOf(F) === -1; });
    BATCHES.push(BATCH);
  }
  return { batches: BATCHES, problems: PROBLEMS };
}
function loadscriptsbymap(map, basepath, timeout, label) {
  if (typeof timeout === 'undefined') timeout = mailboxresolve('scriptwitnesstimeout');
  var PLAN = dependencybatches(map);
  if (PLAN.problems.length > 0) {
    return Promise.reject(new Error('[' + (label || 'loadscriptsbymap') + '] dependency map invalid: '
      + JSON.stringify(PLAN.problems)));
  }
  loginfo(blockcompilerstate, '[BLOCKCOMPILER]', (label || 'dependency map') + ': batches', PLAN.batches.length);
  var chain = Promise.resolve();
  PLAN.batches.forEach(function (BATCH) {
    chain = chain.then(function () {
      return loadscriptwithwitness(BATCH.map(function (F) {
        var ENTRY = map[F] || {};
        return { src: F, provides: ENTRY.provide || [], base: ENTRY.base };
      }), basepath, timeout);
    });
  });
  return chain;
}
function normalizeentries(entries) {
  return (entries || []).map(function(entry) {
    if (typeof entry === 'string') return { src: entry, provides: null };
    return entry;
  });
}
function loadscriptssequentially(entries, basepath, timeout) {
  if (!entries || entries.length === 0) return Promise.resolve();
  var index = 0;
  function loadnext() {
    if (index >= entries.length) return Promise.resolve();
    var entry = entries[index];
    logdebug(blockcompilerstate, '[BLOCKCOMPILER]', 'loading script:', entry.src);
    return loadscriptwithwitness(entry, basepath, timeout).then(function() {
      logdebug(blockcompilerstate, '[BLOCKCOMPILER]', 'script loaded:', entry.src);
      index++;
      return loadnext();
    });
  }
  return loadnext();
}
function loadscripts(entries, basepath, timeout, label) {
  if (typeof timeout === 'undefined') timeout = mailboxresolve('scriptwitnesstimeout');
  var normalized = normalizeentries(entries);
  loginfo(blockcompilerstate, '[BLOCKCOMPILER]', label, normalized.length);
  return loadscriptssequentially(normalized, basepath, timeout);
}
function loadframeworklibs(libs, basepath, timeout) {
  return loadscripts(libs, basepath, timeout, 'loading framework libs:');
}
function loadfrontendprograms(programs, basepath, timeout) {
  return loadscripts(programs, basepath, timeout, 'loading frontend programs:');
}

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
  var list = manifest || frameworkschedule;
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

var FRAMEWORKKNOWNEXCEPTIONS = Object.freeze({
  'select': Object.freeze(['actors/runtimeactors.js', 'actors/renderactors.js'])
});

function checkschedule(list) {
  var FAILURES = [];
  var SEEN = {};
  var OWNS = {};
  list.forEach(function (entry) {
    if (typeof entry.src !== 'string' || entry.src.length === 0) FAILURES.push({ schedule: 'src missing' });
    if (!Array.isArray(entry.provides) || entry.provides.length === 0) FAILURES.push({ src: entry.src, schedule: 'provides empty' });
    (entry.after || []).forEach(function (a) {
      if (SEEN[a] !== true) FAILURES.push({ src: entry.src, scheduleedge: 'after not earlier in schedule: ' + a });
    });
    (entry.provides || []).forEach(function (name) {
      if (OWNS[name] !== undefined) {
        var EXC = FRAMEWORKKNOWNEXCEPTIONS[name];
        var allowed = EXC !== undefined && EXC.indexOf(OWNS[name]) !== -1 && EXC.indexOf(entry.src) !== -1;
        if (allowed !== true) FAILURES.push({ src: entry.src, scheduleduplicate: name, firstowner: OWNS[name] });
      } else OWNS[name] = entry.src;
    });
    SEEN[entry.src] = true;
  });
  return FAILURES;
}

function runframeworkboot(onprogress, report) {
  var entries = frameworkschedule.slice();
  var problems = checkschedule(entries);
  if (problems.length > 0) {
    report({ ok: false, failures: problems, loaded: 0, manifestdrift: [] });
    return;
  }
  var previousonerror = (typeof window !== 'undefined') ? window.onerror : null;
  var errorcount = 0;
  var lasterrorcount = 0;
  function onerror(msg, src, line, col) {
    errorcount = errorcount + 1;
    if (typeof previousonerror === 'function') previousonerror(msg, src, line, col);
  }
  if (typeof window !== 'undefined') window.onerror = onerror;
  var pending = entries.length;
  var loadedcount = 0;
  var loadfailures = [];
  var existencefailures = [];
  var executionfailures = [];
  var aggregated = false;
  function aggregate() {
    if (aggregated) return;
    aggregated = true;
    if (typeof window !== 'undefined') window.onerror = previousonerror;
    var regfailures = [];
    checkvocabulary().forEach(function (row) {
      regfailures.push({ src: 'vocabulary', actor: row.ACTOR, type: row.TYPE, kind: row.KIND });
    });
    var st = checkworldmapstate();
    if (!st.ok) regfailures.push({ src: 'worldmap', missingstate: st.missing });
    var allfailures = loadfailures.concat(existencefailures).concat(executionfailures).concat(regfailures);
    if (allfailures.length) report({ ok: false, failures: allfailures, loaded: loadedcount, manifestdrift: [] });
    else report({ ok: true, failures: [], loaded: loadedcount, manifestdrift: [] });
  }
  function finishone(entry, err) {
    pending = pending - 1;
    loadedcount = loadedcount + 1;
    if (err) {
      loadfailures.push({ src: entry.src, error: err });
    } else {
      if (errorcount !== lasterrorcount) {
        executionfailures.push({ src: entry.src, toplevelerrors: errorcount - lasterrorcount });
      }
      lasterrorcount = errorcount;
      var exists = checkexistence(entry);
      if (!exists.ok) existencefailures.push({ src: entry.src, missingglobals: exists.missing });
    }
    if (typeof onprogress === 'function') onprogress(entry, pending);
    if (pending === 0) aggregate();
  }
  entries.forEach(function (entry) {
    var s = document.createElement('script');
    s.src = getframeworkbase() + entry.src;
    s.defer = true;
    s.onload = function () { finishone(entry, null); };
    s.onerror = function () { finishone(entry, new Error('failed to load ' + entry.src)); };
    document.head.appendChild(s);
  });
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
  runframeworkboot(null, function(result) {
    if (result.ok && options && options.mailboxconfig && typeof bootloadermailboxconfig === 'function') {
      bootloadermailboxconfig(options.mailboxconfig);
    }
    if (result.ok) {
      console.log('[bootloader] all ' + result.loaded + ' framework files loaded, schedule verified');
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
  function loaddependencymap(base, rows, done) {
    var errors = [];
    var previousonerror = window.onerror;
    window.onerror = function (msg, src, line, col) {
      errors = errors.concat([{ message: String(msg), src: String(src || ''), line: line, col: col }]);
      if (typeof previousonerror === 'function') previousonerror(msg, src, line, col);
    };
    var map = {};
    var entryname = null;
    rows.forEach(function (row) {
      map[row.src] = { provide: row.provides.slice(), require: (row.requires || []).slice(), base: base };
      if (row.entry !== undefined) entryname = row.entry;
    });
    loadscriptsbymap(map, base, mailboxresolve('scriptwitnesstimeout'), 'loaddependencymap')
      .then(function () {
        window.onerror = previousonerror;
        if (errors.length > 0) { done(new Error('[loaddependencymap] top-level exceptions in dependency map: ' + JSON.stringify(errors))); return; }
        done(null, entryname);
      })
      .catch(function (err) {
        window.onerror = previousonerror;
        done(err);
      });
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
