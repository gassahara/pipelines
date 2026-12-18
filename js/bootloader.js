var pipelinesmanifest = [
  { src: 'factory/mailboxconfig.js', provides: [
    'MAILBOXCONFIG', 'mailboxresolve', 'bootloadermailboxconfig', 'appinitmailboxconfig'
  ] },
  { src: 'factory/contract.js', provides: ['makecontract'] },
  { src: 'factory/tokenscanner.js', provides: [
    'isidentifierstart', 'isidentifierpart'
  ] },
  { src: 'factory/parser.js', provides: [
    'parsesource', 'detectfreeidentifiers'
  ] },
  { src: 'factory/fnblock.js', provides: [
    'containsidentifier', 'creatednaserializerconstants',
    'validaterevivablefunctionblock', 'containsstyleaccess', 'mapoutputs',
    'analyzefnblock', 'createblockanalyzer', 'createblockanalyzers',
    'compilefnblock'
  ] },
  { src: 'factory/domqueryconstants.js', provides: [
    'domquerygetters', 'domquerysetters', 'domquerymessages'
  ] },
  { src: 'factory/theory.js', provides: [
    'maketheoryfunction', 'makewitness', 'maketheory',
    'maketheoryblock', 'addtheoryfunction', 'addtheory', 'runtheories'
  ] },
  { src: 'messagetypes.js', provides: [
    'DYNAMICMESSAGETYPESREF', 'GETDYNAMICMESSAGETYPES',
    'REGISTERMESSAGETYPE', 'UNREGISTERMESSAGETYPE', 'MESSAGETYPEEXISTS',
    'messagetype', 'stringtype', 'numbertype', 'booleantype', 'objecttype', 'arraytype',
    'functiontype', 'anytype', 'optionaltype', 'replyonlytype', 'defaultedtype',
    'MAILPARSE', 'MESSAGEENVELOPEKEYS'
  ] },
  { src: 'verbosity.js', provides: [
    'createverbosityconstants', 'getverbosity', 'setverbosity',
    'logcritical', 'logerror', 'logwarn', 'loginfo', 'logdebug', 'getverbosityname'
  ] },
  { src: 'functorial/maybe.js', provides: ['just', 'nothing', 'fromnullable', 'getorelselazy', 'maybealgebra'] },
  { src: 'evalstack.js', provides: [
    'evalstackidentity', 'initialevalstack', 'evalstackstate',
    'pushframe', 'popframe', 'peekframe', 'snapshotstack', 'restorestack',
    'currentcontinuation', 'chaincontinuations', 'getcurrentcallerid'
  ] },

  { src: 'factory/colorutils.js', provides: ['colorcore', 'colorharmony', 'colorcontrast', 'colorpalettes'] },
  { src: 'factory/legibilityprofile.js', provides: [
    'LEGIBILITYPROFILE', 'legibilityfixnames', 'legibilityscopes', 'legibilityfamilies', 'legibilityrow',
    'legibilitythreshold', 'legibilitylevels', 'legibilityrows', 'legibilityisrow',
    'legibilityisclaimed', 'legibilityfamilystate'
  ] },

  { src: 'factory/closureconsolidator.js', provides: ['consolidateclosures'] },
  { src: 'actors/actorcore.js', provides: [
    'ACTORSURFACEREGISTRY', 'AGGREGATEBEHAVIOR',
    'REGISTERACTORSURFACE',
    'GETACTORSURFACE', 'GETAGGREGATEBEHAVIOR', 'REGISTERACTORHANDLER',
    'ACTORCONSUMERS',
    'CREATEGARBAGECOLLECTOR', 'REGISTEROBJECT', 'UPDATESTATUS', 'INCREMENTSENT',
    'INCREMENTRECEIVED', 'COLLECTENDED', 'LISTOBJECTS',
    'REGISTERACTORSTATE', 'GETACTORSTATE', 'SETACTORSTATE',
    'DISPATCHIMMUTABLE', 'DISPATCHTOACTOR', 'ENSUREENVSLICE',
    'CREATEMESSAGEVALIDATOR', 'PINGACTOR',
    'GETACTORREGISTRY', 'CREATEACTORREGISTRY', 'SETRENDERACTOR', 'GETRENDERACTOR',
    'CREATETRIGGERREGISTRY', 'REGISTERTRIGGER', 'UNREGISTERTRIGGER',
    'REVALIDATEALL', 'GETTRIGGERMAP', 'CREATEACTORHANDLE',
    'DISPATCHPROJECT', 'DISPATCHPUBLISH', 'DISPATCHRESPOND', 'DISPATCHINSTALL',
    'INFERDISPATCHSTRATEGY',
    'POLLERRECIPIENTSREF', 'GETPOLLERRECIPIENTS',
    'REGISTERPOLLERRECIPIENT', 'UNREGISTERPOLLERRECIPIENT',
    'BROADCASTRECIPIENTSREF', 'GETBROADCASTRECIPIENTS',
    'REGISTERBROADCASTRECIPIENT', 'UNREGISTERBROADCASTRECIPIENT',
    'SUPPRESSIBLETYPESREF', 'GETSUPPRESSIBLETYPES',
    'REGISTERSUPPRESSIBLETYPE', 'UNREGISTERSUPPRESSIBLETYPE',
    'BATCHABLETYPESREF', 'GETBATCHABLETYPES',
    'REGISTERBATCHABLETYPE', 'UNREGISTERBATCHABLETYPE',
    'BATCHWINDOWSREF', 'GETBATCHWINDOWS', 'SETBATCHWINDOW',
    'VERBOSITYTHRESHOLDREF', 'GETVERBOSITYTHRESHOLD', 'SETVERBOSITYTHRESHOLD',
    'BATCHBUFFERS', 'BATCHKEY', 'ENQUEUEBATCH', 'FLUSHBATCH', 'FLUSHALLBATCHES',
    'SCRIPTLOADTIMEOUTREF', 'GETSCRIPTLOADTIMEOUT', 'SETSCRIPTLOADTIMEOUT',
    'RESPONSETYPESREF', 'GETRESPONSETYPES',
    'REGISTERRESPONSETYPE', 'UNREGISTERRESPONSETYPE',
    'CCCREGISTRYREF', 'GETCCCREGISTRY',
    'REGISTERCCCHANDLER', 'UNREGISTERCCCHANDLER', 'CCCNOTIFY',
    'makeactorfacade', 'makebehaviour'
  ] },
  { src: 'messageregistry.js', provides: [
    'MESSAGETYPES', 'MAILBOXFILTERTYPES', 'MESSAGEREGISTRY'
  ] },
  { src: 'factory/layoutdirectives.js', provides: ['createlayoutdirectives'] },
  { src: 'fundamental/domref.js', provides: ['getrawelement', 'createdomref', 'removeref', 'isvaliddomref'] },
  { src: 'typesystem.js', provides: [
    'typeschema', 'validatefields', 'validate', 'validatecall', 'validateschema',
    'validateformalblock', 'validatestageflow', 'validatemonadalgebra',
    'validateblockio', 'validateblockfnio', 'validatecontainerrefs', 'validatespawncontracts',
    'validateblocktype', 'validatedomqueryblock', 'validateexecutionqueryblock',
    'validatestorequeryblock', 'validateblockproperties', 'validateeventstage'
  ] },
  { src: 'factory/stylizerutilities.js', provides: ['stylizercore'] },
  { src: 'debugformatter.js', provides: ['formatdebugtrace'] },
  { src: 'utils.js', provides: [
    'createapiconstants', 'escapehtml', 'markdowntohtml', 'formataitext',
    'resolvepath', 'getprop', 'getproperty', 'getfunction', 'setproperty',
    'createnodefromtemplate', 'deepmerge'
  ] },
  { src: 'factory/writertransformers.js', provides: [
    'WRITERTRANSFORMERSETREF', 'makewritertransformerset',
    'replacewritertransformer', 'wrapwritertransformer',
    'addwritertransformer', 'removewritertransformer',
    'mergewritertransformers', 'getwritertransformerset',
    'setwritertransformerset', 'updatewritertransformerset',
    'resetwritertransformerset', 'applywritertransformers',
    'wtparsehtml', 'wtserializenode'
  ] },
  { src: 'actors/dbactor.js', provides: [
    'DBBEHAVIOR', 'DBSTORE', 'DBRESTORE', 'DBLIST', 'DBDELETE',
    'STARTDBACTOR', 'SUBMIT', 'EXPECT', 'GETACTIONRESULT',
    'GENERATEDBTAG', 'SENDDBINSTRUCTION', 'DBLISTPREFIX', 'DBFACADE'
  ], exemptFromL1L2: true },
  { src: 'actors/mailactor.js', provides: [
    'GENERATETAG', 'SENDINSTRUCTION', 'SENDRESPONSE',
    'WAITFORMAILBOX', 'MAILGETACTIONSTATUS',
    'REGISTERACTORMESSAGE', 'RESOLVEHANDLER', 'EXTRACTPAYLOAD', 'INVOKEHANDLER',
    'BROADCASTNAMES', 'MAILACTORVALIDATE', 'MAILACTORINTERFACES', 'MAILACTORENVELOPEKEYS',
    'MAILACTORBUILD', 'MAILACTORINTERFACE'
  ] },
  { src: 'actors/worldmapactor.js', provides: [
    'WORLDMAPBEHAVIOR', 'STARTWORLDMAPACTOR', 'SENDWORLDMAPPATCH',
    'UPDATEWORLDMAPFN', 'OBSERVEWORLDMAP', 'UNOBSERVEWORLDMAP', 'GETWORLDMAP',
    'SUBMIT', 'EXPECT', 'GETACTIONRESULT', 'WORLDMAPFACADE'
  ], owner: 'WORLDMAPACTOR', types: ['UPDATE', 'UPDATEFN', 'OBSERVE', 'UNOBSERVE', 'GETWORLDMAP'] },
  { src: 'actors/apiactor.js', provides: [
    'APIBEHAVIOR', 'ENQUEUEAPI', 'ENQUEUEFETCH',
    'SUBMIT', 'EXPECT', 'GETACTIONRESULT',
    'APIACTORNAMES', 'APIFACADE'
  ], owner: 'APIACTOR', types: ['API', 'FETCH'] },
  { src: 'actors/debugactor.js', provides: [
    'DEBUGBEHAVIOR', 'ENQUEUEDEBUGPING', 'ENQUEUEDEBUGRECOVER',
    'DEBUGACTORSHOWTYPENAME', 'DEBUGACTORNAMES',
    'SUBMIT', 'EXPECT', 'GETACTIONRESULT', 'DEBUGFACADE'
  ], owner: 'DEBUGACTOR', types: ['INITOVERLAY', 'SHOW', 'HIDE', 'RECOVER', 'PING', 'LOGLINE'] },
  { src: 'actors/executionactor.js', provides: [
    'EXECUTIONBEHAVIOR',
    'ENQUEUEEXECUTIONPIPELINELOADED', 'ENQUEUEEXECUTIONSUBMIT', 'ENQUEUEEXECUTIONAWAITTASK',
    'ENQUEUEEXECUTIONGETTASKS', 'ENQUEUEEXECUTIONGETTASKSTATUS', 'ENQUEUEEXECUTIONCANCELTASK',
    'ENQUEUEEXECUTIONSTOPTASK', 'ENQUEUEEXECUTIONGETSTATUS', 'ENQUEUEEXECUTIONENVUPDATED',
    'ENQUEUEEXECUTIONCCCABORT', 'ENQUEUEEXECUTIONCCCCONTINUE', 'ENQUEUEEXECUTIONCCCRETRY',
    'ENQUEUEEXECUTIONREGISTERPIPELINE', 'ENQUEUEEXECUTIONRECOVER', 'ENQUEUEEXECUTIONPING',
    'STARTEXECUTIONACTOR', 'ENSUREEXECUTIONACTORREADY',
    'EXECUTIONACTORSUBMISSIONTYPES', 'EXECUTIONACTORNAMES',
    'SUBMIT', 'EXPECT', 'GETACTIONRESULT', 'EXECUTIONFACADE'
  ], owner: 'EXECUTIONACTOR', types: ['PIPELINELOADED', 'ENVUPDATED', 'GETSTATUS', 'EXECUTEELEMENT',
    'AWAITTASK', 'GETTASKS', 'GETTASKSTATUS', 'CANCELTASK', 'STOPTASK', 'CCCABORT',
    'CCCCONTINUE', 'CCCRETRY', 'TASKSETTLED', 'RECOVER', 'REGISTERPIPELINE', 'PING'] },

  { src: 'actors/renderactorprimitives.js',
    source: 'actors/renderactor.js',
    provides: [
      'VALIDATEDOMQUERYCOMMAND', 'DOMQUERYCOMMANDREGISTRY', 'DOMQUERYCOMMANDS'
    ] },
  { src: 'actors/renderactorevents.js',
    source: 'actors/renderactor.js',
    provides: [] },
  { src: 'actors/renderactorstyle.js',
    source: 'actors/renderactor.js',
    provides: ['sasplitwhitespace'] },
  { src: 'actors/renderactorcorrections.js',
    source: 'actors/renderactor.js',
    provides: [
      'LCCORRECTIONMAXITER', 'LCGETCANDIDATEELEMENTS',
      'LCCHECKSPACINGDOC', 'LCCORRECTSPACINGDOC',
      'LCCHECKOVERLAPDOC', 'LCCORRECTOVERLAPDOC',
      'LCCHECKSCROLLABILITYDOC', 'LCCORRECTSCROLLABILITYDOC',
      'LCCHECKCONTROLLEDOVERLAYDOC', 'LCCORRECTCONTROLLEDOVERLAYDOC',
      'LCCHECKOVERFLOWDOC', 'LCCORRECTOVERFLOWDOC'
    ] },
  { src: 'actors/renderactorhandlerqueries.js',
    source: 'actors/renderactor.js',
    requires: ['messagetype', 'stringtype', 'numbertype', 'booleantype', 'objecttype', 'arraytype', 'anytype', 'optionaltype', 'REGISTERMESSAGETYPE', 'REGISTERACTORMESSAGE'],
    provides: [
      'ELEMENTCENSUSTYPE', 'SUCENSUSRECORD', 'SUCENSUSOFFSETPARENT', 'SUCENSUSANCESTORS',
      'SUCENSUSSIBLINGS', 'SUCENSUSCHILDREN', 'SUCENSUSRESOLVE', 'RENDERHANDLER_ELEMENTCENSUS'
    ] },
  { src: 'actors/renderactorhandleranimation.js',
    source: 'actors/renderactor.js',
    requires: ['messagetype', 'stringtype', 'numbertype', 'objecttype', 'anytype', 'optionaltype', 'REGISTERMESSAGETYPE', 'REGISTERACTORMESSAGE'],
    provides: [
      'MODALANIMATETYPE', 'PANEANIMATETYPE', 'ANIMATIONREGISTRY', 'ANIMATIONSURFACE',
      'ANIMATIONNODE', 'ANIMATIONMAKENODE', 'ANIMATIONPARENT', 'ANIMATIONASSIGNIDS',
      'ANIMATIONLINEINTO', 'ANIMATIONSURFACEBUILD', 'ANIMATIONCMDVALUE', 'ANIMATIONSTEPS',
      'ANIMATIONPOSEWRITE', 'ANIMATIONFRAMESWRITE', 'ANIMATIONFRAME', 'ANIMATIONLOOP',
      'ANIMATIONSTARTLOOP', 'ANIMATIONSTOPSURFACE', 'ANIMATIONCOMPLETE', 'ANIMATIONRESPONSE',
      'ANIMATIONDISPATCH', 'RENDERHANDLER_MODALANIMATE', 'RENDERHANDLER_PANEANIMATE'
    ] },
  { src: 'actors/renderactorhandlersetters.js',
    source: 'actors/renderactor.js',
    provides: ['RENDERHANDLER_HTML'] },
  { src: 'actors/renderactorhandlerlayout.js',
    source: 'actors/renderactor.js',
    requires: ['messagetype', 'stringtype', 'numbertype', 'booleantype', 'objecttype', 'arraytype', 'anytype', 'optionaltype', 'REGISTERMESSAGETYPE', 'REGISTERACTORMESSAGE'],
    provides: [
      'LAYOUTRECTIFYTYPE', 'LAYOUTRECORDSOFCENSUS', 'LAYOUTRESOLVEIDS', 'LAYOUTRESOLVERULES',
      'LAYOUTRULEDEFAULTS', 'LAYOUTRELATIONS', 'LAYOUTRECTKEYS', 'layoutrules', 'layoutrectread',
      'layoutrectwrite', 'layoutviolationsof', 'layoutpassonce', 'layoutrectsame',
      'RENDERHANDLER_LAYOUTRECTIFY'
    ] },
  { src: 'actors/renderactorhandlertheme.js',
    source: 'actors/renderactor.js',
    provides: [] },
  { src: 'actors/renderactorlegibility.js',
    source: 'actors/renderactor.js',
    requires: ['messagetype', 'stringtype', 'numbertype', 'booleantype', 'objecttype', 'anytype', 'optionaltype', 'REGISTERMESSAGETYPE', 'REGISTERACTORMESSAGE'],
    provides: [
      'LEGIBILITYAUDITTYPE', 'LEGIBILITYNUMBER', 'LEGIBILITYPX', 'LEGIBILITYELEMENTS',
      'LEGIBILITYHASTEXT', 'LEGIBILITYSTYLEOF', 'LEGIBILITYELEMENTID', 'LEGIBILITYTOKENHAS',
      'LEGIBILITYFONTSIZE', 'LEGIBILITYFONTWEIGHT', 'LEGIBILITYISLARGE', 'LEGIBILITYBACKGROUND',
      'LEGIBILITYHEX', 'LEGIBILITYRATIO', 'LEGIBILITYEXEMPT', 'LEGIBILITYFINDING',
      'SUCHECKTEXTCONTRAST', 'SUCHECKNONTEXTCONTRAST', 'SUCHECKTEXTSPACING',
      'LEGIBILITYEFFECTIVESIZE', 'LEGIBILITYINLINE', 'SUCHECKTARGETSIZE', 'SUCHECKFOCUS',
      'SUCHECKSTRUCTURE', 'LEGIBILITYACCESSIBLENAME', 'SUCHECKSEMANTICS', 'SUCHECKCONTENT',
      'LEGIBILITYCHECKDISPATCH', 'SULEGIBILITYCHECK', 'SULEGIBILITYSCORE',
      'LEGIBILITYSOLVEFOREGROUND', 'LEGIBILITYAPPLY', 'SULEGIBILITYCORRECT',
      'LEGIBILITYPATH', 'LEGIBILITYAT', 'LEGIBILITYPATHEQUAL', 'LEGIBILITYBINDREPORT',
      'LEGIBILITYTEXTOF', 'LEGIBILITYELEMENTBYID', 'LEGIBILITYDERIVEKIND', 'SULEGIBILITYSEMANTICS',
      'LEGIBILITYFAMILYVERDICTS', 'LEGIBILITYOBJECTROOT', 'LEGIBILITYOBJECTEXPORT',
      'RENDERHANDLER_LEGIBILITYAUDIT'
    ] },
  { src: 'actors/renderactorhandlerio.js',
    source: 'actors/renderactor.js',
    provides: [] },
  { src: 'actors/renderactorhandlercanonical.js',
    source: 'actors/renderactor.js',
    provides: ['RENDERHANDLER_CANONICAL', 'yjcanonicalmember', 'yjcanonicalfrommd', 'yjcanonicaljsonnode'] },
  { src: 'actors/renderactorrelayout.js',
    source: 'actors/renderactor.js',
    provides: [
      'RELAYOUTSTATE', 'RELAYOUTRECORD', 'RELAYOUTTRIGGERTYPES',
      'RELAYOUTCONTEXT', 'RELAYOUTCENSUS', 'RELAYOUTMEASURE',
      'RELAYOUTPASS', 'RELAYOUTSCHEDULE', 'RELAYOUTLAST',
      'RELAYOUTTYPE', 'RENDERHANDLER_RELAYOUT',
      'RENDERRELAYOUTAFTER', 'RENDERRELAYOUTWATCH'
    ] },
  { src: 'actors/renderactor.js', provides: [
    'RENDERBEHAVIOR',
    'ENQUEUERENDER', 'ENQUEUECLEAR', 'ENQUEUEHTML', 'ENQUEUEREMOVE',
    'ENQUEUESTYLES', 'ENQUEUESETATTR', 'ENQUEUETOGGLECLASS',
    'ENQUEUECREATEELEMENT', 'ENQUEUECREATECONTAINER', 'ENQUEUECREATEFROMHTML',
    'ENQUEUEGETHTML', 'ENQUEUEGETVALUE', 'ENQUEUEGETSTYLE',
    'ENQUEUEGETPOSITION', 'ENQUEUEGETLAYOUT',
    'ENQUEUESETHTML', 'ENQUEUESETPOSITION', 'ENQUEUESETSTYLE', 'ENQUEUESETVALUE',
    'ENQUEUEPROPERTY', 'ENQUEUESETLAYOUT',
    'ENQUEUEGETVIEWPORT', 'ENQUEUEGETSCREEN', 'ENQUEUEMATCHMEDIA',
    'STARTRENDERACTOR', 'EXPECTELEMENT',
    'SUBMIT', 'EXPECT', 'GETACTIONRESULT',
    'RENDERACTORNAMES', 'RENDERFACADE'
  ], owner: 'RENDERACTOR', types: [
    'RENDER', 'CLEAR', 'HTML', 'REMOVE', 'SETSTYLES', 'SETATTR', 'TOGGLECLASS',
    'CRYPTO', 'GEOLOCATION', 'PERSISTENCE', 'CREATEELEMENT', 'CREATECONTAINER',
    'CREATEFROMHTML', 'PROPERTY', 'GETHTML', 'GETVALUE', 'GETSTYLE', 'GETPOSITION',
    'GETLAYOUT', 'SETHTML', 'SETPOSITION', 'SETSTYLE', 'SETVALUE', 'SETLAYOUT',
    'GETVIEWPORT', 'GETSCREEN', 'MATCHMEDIA', 'GETBODYHTML', 'RESTOREBODYHTML',
    'RECOVER', 'PING', 'REGISTEREVENTLISTENER', 'UNREGISTERTRIGGER',
    'GETELEMENTS',
    'CHECKOVERFLOW', 'CHECKSPACING', 'CHECKOVERLAP', 'CHECKSCROLLABILITY',
    'CHECKCONTROLLEDOVERLAY', 'CORRECTOVERFLOW', 'CORRECTSPACING', 'CORRECTOVERLAP',
    'CORRECTSCROLLABILITY', 'CORRECTCONTROLLEDOVERLAY',
    'REWRITESTYLEATTRS', 'CONSOLIDATESTYLES', 'CANONICAL', 'PANELAYOUT', 'PALETTEGENERATE', 'SETACCENT', 'OPTIMIZECONTRAST', 'OPTIMIZEHARMONY',
    'OPTIMIZETEXTVISIBILITY', 'OPTIMIZEBUTTONVISIBILITY',
    'VERIFYCONTRAST', 'VERIFYTEXTVISIBILITY', 'VERIFYBUTTONVISIBILITY',
    'VERIFYHARMONY', 'CHECKFOCUSVISIBILITY',
    'LEGIBILITYAUDIT',
    'LOADSCRIPT', 'LOADINGINDICATOR', 'RELAYOUT',
    'PANELBUILD', 'PANEBUILD', 'MODALFORM', 'ELEMENTCENSUS', 'LAYOUTRECTIFY',
    'MODALANIMATE', 'PANEANIMATE', 'PANELEDIT', 'PANELMEASURE', 'GETLAYOUT', 'MODALPANEL'
  ] },

  { src: 'frameworkblocks.js', provides: ['registerframeworkblock', 'frameworkblock', 'frameworkblockids', 'frameworkblockfn', 'yjnodekind', 'yjtagof', 'yjattrsof', 'yjtextof', 'yjsubnodes'] },
  { src: 'nodes/txnode.js', provides: ['TXSHAPEDESC', 'TXBLOCKS', 'txregister', 'txnodekind', 'txtext', 'txelem', 'txkids', 'txattrs', 'txtag', 'txtextof', 'txcopy', 'txfreeze', 'txmarked', 'txmark', 'txshapedescok'] },
  { src: 'nodes/txcanonical.js', provides: ['TXCANONICALVERSION', 'TXCANONICAL', 'getcanonicaldefinition', 'getmemberdef', 'txjsonplainwhy', 'isplaincanonical', 'iscanonical', 'iscanonicalmember', 'txelement', 'txistree', 'txcanonicalwhy', 'txisfragment', 'txispairs', 'txisnames', 'txisrecord', 'txcanonicalisefragment'] },
  { src: 'nodes/txdetect.js', provides: ['TXFORMATS', 'txdetect', 'txcanonicalmemberof', 'txismembertext', 'txismembernode', 'txlooksjson', 'txlookshtml', 'txlooksmd'] },
  { src: 'nodes/txentry.js', provides: ['TXINPUTKINDS', 'TXSTRUCT', 'TXENTITIES', 'txdecodetext', 'txinputkind', 'txisnumbertext', 'txquotedend', 'txsplitparts', 'txbare', 'txkeyof', 'txnodeof', 'txlistparts', 'txentryparts', 'txentrypartat', 'txdocumentnode', 'txdocat', 'txplainrun', 'txlabelof', 'txvalueof', 'txwf', 'txdoc', 'txclassifyvalue', 'txcanonicalmap', 'txentry'] },
  { src: 'nodes/txtransformset.js', provides: ['TXDEFAULTRULES', 'gettxtransformset', 'txtrulekey', 'txtmergerules', 'txtcommandsfromrules'] },
  { src: 'blocks/txblocks.js', provides: ['TXVERBS', 'TXNORMAL', 'txapplydeep', 'txclassify', 'txclassifychildren', 'txenvfor', 'txenvwalk', 'txenvmap', 'txkindof', 'txislist', 'txstartsmarkerx', 'txmdheading', 'txmdlines', 'txstructuredkey', 'txruncommand', 'txruncommands', 'txplanfor', 'txispairtag', 'txallpairchildren', 'txassertnormal', 'txassertnormalnode', 'txstartsheading', 'txisheadingtag', 'txnpath', 'txwalk', 'txwalkchildren'] },
  { src: 'nodes/txconvert.js', provides: ['TXCONVERTMAXPASSES', 'txshapecanon', 'txsamecanonical', 'txconvertdeep', 'txconvert'] },
  { src: 'nodes/txprojection.js', provides: ['TXFIELDVOCAB', 'gettxfieldvocab', 'txinlist', 'txfieldwhy', 'txlabelnormal', 'txsignificant', 'txfirstwhere', 'txisheading', 'txpairvalue', 'txlistitems', 'txlistfromtree', 'txheadingvalue', 'txlisttexts', 'txclonefield', 'mergeyjrules', 'txpicktext', 'recordfromtree'] },
{ src: 'blocks/ruleblocks.js', provides: ['YJRULEEFFECTS', 'YJRULEStages', 'yjrulestage', 'yjtruletagalias', 'yjtrulecheck', 'yjtruletable', 'yjrulestagetable'] },
  { src: 'factory/pipelinecompilers.js',
    source: 'factory/blockcompiler.js',
    provides: [
      'pipeline',
      'makelib', 'makeprogram', 'makestage', 'makeblock', 'makepipelineelement',
      'appendlib', 'appendprogram', 'appendstage', 'appendblock', 'appendpipelineelement',
      'nodeat',
      'createpersistentelementwrapper'
    ] },
  { src: 'factory/blockcompilers.js',
    source: 'factory/blockcompiler.js',
    provides: [
      'buildblockproperties', 'wrapblockresult'
    ] },
  { src: 'factory/blockcompilersblocks.js',
    source: 'factory/blockcompiler.js',
    provides: [
      'buildtheoriesdebug_full', 'createblockcompilers'
    ] },
  { src: 'factory/blockcompilerstheory.js',
    source: 'factory/blockcompiler.js',
    provides: [
      'buildtheoriesdebug', 'removenodefromast', 'countnodes',
      'runregionfixpoint', 'runnamefixpoint'
    ] },
  { src: 'factory/pipelineorchestration.js',
    source: 'factory/blockcompiler.js',
    provides: [
      'run', 'compile', 'sendandawait', 'wrapcompiledfn',
      'orchestratepipeline', 'loadpipelineresources',
      'resolvenextelement', 'orchestratestage',
      'processelement', 'processpipelineelement', 'registereventstage',
      'processnestedstage'
    ] },
  { src: 'factory/pipelinediagnostics.js',
    source: 'factory/blockcompiler.js',
    provides: [
      'setaccent',
      'showbootloader', 'hidebootloader'
    ] },
  { src: 'factory/blockcompiler.js', provides: [
    'createblockcompilerconstants',
    'blockcompilerstate',
    'blockcompilerextensionsref',
    'getblockcompilerextensions',
    'registerblockcompilerextension',
    'unregisterblockcompilerextension',
    'makecompilerconstants',
    'compileblock',
    'blockcompilertools',
    'frontendbase'
  ] },
  { src: 'factory/blockcompilerstriggers.js',
    requires: ['registerblockcompilerextension'],
    provides: [
      'TRIGGERBLOCKKINDS', 'TRIGGERELEMENTEVENTS', 'TRIGGERWINDOWEVENTS',
      'TRIGGEREVENTALIASES', 'TRIGGERLISTCONTAINS', 'TRIGGERFAIL',
      'TRIGGERELEMENTCOMPILER', 'TRIGGERWINDOWCOMPILER', 'TRIGGERLOCATIONCOMPILER',
      'TRIGGERVIEWPORTCOMPILER', 'TRIGGERTIMECOMPILER'
    ] },
  { src: 'factory/panelheuristics.js',
    provides: [
      'PANELREVISION', 'PANELSPACINGDEFAULT', 'PANELORDER', 'PANELCOLUMNS', 'PANELBASES',
      'PANELLABELS', 'PANELALIASES', 'PANELCANONICAL', 'PANELRANKSORT', 'PANELRANKS',
      'PANELBOUNDARYWIDTH', 'PANELBOUNDARYHEIGHT', 'PANELSPACING', 'PANELINBAND',
      'PANELBANDEDWIDTH', 'PANELBANDEDHEIGHT', 'PANELSTEPCLASS', 'PANELCLASSIFY',
      'PANELAREA', 'PANELKINDOF', 'PANELDOMINANTID', 'PANELEDGE', 'PANELCONTENT',
      'PANELGEOM', 'PANELHARD', 'PANELPRE', 'PANELPOST', 'PANELRAGGED', 'PANELRANK',
      'PANELPROJECTION', 'PANELSIGNATURE', 'PANELDECIDE'
    ] },
  { src: 'actors/renderactorhandlerpanelmeasure.js',
    source: 'actors/renderactor.js',
    provides: [
      'PANELPANEENTRY', 'PANELPANESOF', 'PANELMEASUREOF', 'PANELLAYOUTNAMED',
      'PANELLAYOUTOF', 'PANELDECISIONOF', 'PANELAPPLYNAMED', 'PANELAPPLY'
    ] },
  { src: 'factory/reflectiveobject.js',
    requires: [],
    provides: [
      'REFLECTIVEREVISION', 'REFLECTIVEBUDGET', 'REFLECTIVEGENERATIONS', 'REFLECTIVEDEADLINEMS',
      'REFLECTIVEHISTORYCAP', 'REFLECTIVECAPS', 'REFLECTIVEHAS', 'REFLECTIVENOW',
      'REFLECTIVELAST', 'REFLECTIVEFINISH', 'REFLECTIVEAPPLY', 'REFLECTIVESEND',
      'REFLECTIVEHISTORY', 'REFLECTIVEKEY', 'REFLECTIVESEEN', 'REFLECTIVELATCH',
      'REFLECTIVESTATE', 'REFLECTIVECONVERGE', 'REFLECTIVEDESCRIBE', 'REFLECTIVEOBJECT'
    ] },
  { src: 'factory/blockcompilerscontainers.js',
    requires: ['registerblockcompilerextension', 'REFLECTIVEOBJECT', 'PANELDECIDE', 'PANELCANONICAL', 'PANELORDER'],
    provides: [
      'CONTAINERRESOLVEPROPERTY', 'CONTAINEROUTBOUND', 'CONTAINEROPTION', 'CONTAINERPAYLOAD',
      'CONTAINERSEND', 'CONTAINERLAYOUTOF', 'CONTAINEROBJECTNAME', 'CONTAINERSENDER',
      'CONTAINERSEED', 'CONTAINEROBJECT', 'CONTAINEROUT', 'CONTAINERBIND', 'CONTAINERCOMPILER',
      'compilepanelcontainerblock', 'compilepanecontainerblock', 'compilemodalpanelblock',
      'compilemodalformblock'
    ] },
  { src: 'factory/motionvocabulary.js',
    provides: [
      'MOTIONKINDS', 'MOTIONCMDS', 'MOTIONCLOCKS', 'MOTIONEASINGS', 'MOTIONDEFAULTS',
      'MOTIONDESUGARED', 'MOTIONNATIVE', 'MOTIONCOMMANDSPEC', 'MOTIONDAYMILLIS',
      'MOTIONKIND', 'MOTIONCOMMAND', 'MOTIONROUTABLE', 'MOTIONACCUMULABLE',
      'MOTIONMOD', 'MOTIONCLAMP', 'MOTIONNUMBER', 'MOTIONFORMAT',
      'ANIMATIONEASE', 'ANIMATIONLERP', 'ANIMATIONINTERPOLATE', 'ANIMATIONPHASE',
      'MOTIONSTEP', 'MOTIONFRAMEINDEX', 'MOTIONCLOCKREAD',
      'ASTROUTE', 'ASTCMD', 'ASTSTATE', 'ASTSTART', 'ASTTIMELINE', 'MOTIONDESUGAR'
    ] },
  { src: 'factory/blockvocabulary.js',
    requires: ['DOMQUERYCOMMANDS', 'LAYOUTRULEDEFAULTS', 'LAYOUTRELATIONS', 'LAYOUTRECTKEYS',
      'TRIGGERBLOCKKINDS', 'TRIGGERELEMENTEVENTS', 'TRIGGERWINDOWEVENTS', 'TRIGGEREVENTALIASES',
      'MOTIONKINDS', 'MOTIONCMDS', 'MOTIONCLOCKS', 'MOTIONEASINGS', 'MOTIONDEFAULTS',
      'MOTIONCOMMANDSPEC'],
    provides: ['BLOCKVOCABULARY', 'blockvocabulary', 'blockvocabularynames'] },
  { src: 'factory/motionlanguage.js',
    requires: ['MOTIONCLOCKS', 'MOTIONEASINGS', 'MOTIONCMDS', 'MOTIONKINDS', 'MOTIONDEFAULTS',
      'MOTIONDESUGAR', 'MOTIONNATIVE', 'MOTIONROUTABLE', 'MOTIONACCUMULABLE',
      'MOTIONKIND', 'MOTIONCOMMAND', 'ASTTIMELINE', 'ASTSTATE', 'ASTCMD', 'ASTROUTE', 'ASTSTART'],
    provides: [
      'MOTIONFAIL', 'MOTIONPASS', 'MOTIONISDIGIT', 'MOTIONSCAN', 'MOTIONREADHMSAT',
      'MOTIONREADHMS', 'MOTIONREADOFFSET', 'MOTIONREADISO', 'MOTIONREADSTAMP',
      'MOTIONREADORIGIN', 'MOTIONREADNUMERIC', 'MOTIONREADCMD', 'MOTIONREADROUTE',
      'MOTIONREADSTATE', 'MOTIONREADSTART', 'MOTIONABSOLUTETIMES', 'MOTIONEXPANDROUTES',
      'MOTIONCHECKROUTES', 'MOTIONCHECKTARGETS', 'MOTIONFREEZEMOTION', 'ASTNATIVEMOTION',
      'ANIMATIONCOMPILEMOTION'
    ] },
  { src: 'factory/blockcompilersanimation.js',
    requires: ['registerblockcompilerextension', 'CONTAINERRESOLVEPROPERTY', 'wrapblockresult',
      'wrapcompiledfn', 'RENDERACTORNAMES', 'mailboxresolve', 'sendandawait',
      'ANIMATIONCOMPILEMOTION', 'MOTIONDEFAULTS'],
    provides: [
      'ANIMATIONERROR', 'ANIMATIONRESOLVE', 'ANIMATIONLINE', 'ANIMATIONCONDITION',
      'ANIMATIONMOTION', 'ANIMATIONPROPERTIES', 'ANIMATIONSEND', 'ANIMATIONWRITERECORD',
      'ANIMATIONAPPLY', 'ANIMATIONSTARTER', 'ANIMATIONTICK', 'ANIMATIONSTOP', 'ANIMATIONSTART',
      'compileanimationblock', 'compilemodalanimationblock', 'compilepaneanimationblock',
      'compileanimationupdateblock'
    ] },
  { src: 'factory/blockcompilerslegibility.js',
    requires: ['registerblockcompilerextension'],
    provides: [
      'LEGIBILITYMAXPASSES', 'LEGIBILITYRESOLVESUBJECT', 'LEGIBILITYAUDITBIND',
      'LEGIBILITYCENSUSOF', 'LEGIBILITYSEND', 'LEGIBILITYSTEP', 'compilelegibilityauditblock'
    ] },
  { src: 'factory/blockcompilerslayout.js',
    requires: ['registerblockcompilerextension', 'CONTAINERRESOLVEPROPERTY'],
    provides: [
      'LAYOUTMAXPASSES', 'LAYOUTRESOLVESUBJECT', 'LAYOUTRULEIDS', 'LAYOUTSEND', 'LAYOUTCENSUSOF',
      'LAYOUTBIND', 'LAYOUTSTEP', 'compilelayoutrectifyblock'
    ] },
  { src: 'factory/asciidesign.js',
    provides: [
      'ASCIIWALLFAMILIES', 'ASCIIWALLS', 'ASCIIDEFAULTS', 'asciicharat', 'asciigrid', 'asciiiswall',
      'asciiisword', 'asciihasalnum', 'asciiallidword', 'asciistriphash', 'asciitokens',
      'asciikindsof', 'asciikindof', 'asciiwallisblocked', 'asciiframe', 'asciiregion',
      'asciipartition', 'asciicontainsbox', 'asciidepths', 'asciiringof', 'asciichainof',
      'asciirectof', 'asciirules', 'asciifail',
      'asciibounds', 'asciinamematch', 'asciiplan', 'asciibyid', 'asciiplace', 'asciiids'
    ] },
  { src: 'factory/asciirelate.js',
    requires: ['asciitokens'],
    provides: [
      'RELDEFAULTS', 'relrules', 'relnode', 'relboxindex', 'relparent', 'relordered', 'relbands',
      'relgap', 'relwidth', 'relsamewidth', 'relcontainerof', 'relcentre', 'relfraction',
      'relneighbours', 'relbandfacts', 'relcontainers', 'relrelate'
    ] },
  { src: 'factory/blockcompilersascii.js',
    requires: ['registerblockcompilerextension', 'CONTAINERRESOLVEPROPERTY', 'wrapblockresult',
      'RENDERACTORNAMES', 'mailboxresolve', 'asciiplan',
      'asciiplace', 'asciiids', 'relrelate'],
    provides: [
      'ASCIIRESOLVESUBJECT', 'ASCIISEND', 'ASCIICENSUSOF', 'ASCIIOBJECTS',
      'ASCIILAYERS', 'ASCIILAID', 'ASCIIBIND', 'compileasciilayoutblock'
    ] },
  { src: 'actors/renderactorhandlercontainers.js',
    requires: ['messagetype', 'stringtype', 'objecttype', 'arraytype', 'booleantype', 'anytype', 'optionaltype', 'replyonlytype', 'REGISTERMESSAGETYPE', 'REGISTERACTORMESSAGE'],
    provides: [
      'PANELBUILDTYPE', 'PANEBUILDTYPE', 'MODALFORMTYPE',
      'RENDERHANDLER_PANELBUILD', 'RENDERHANDLER_PANEBUILD', 'RENDERHANDLER_MODALFORM'
    ] },

  { src: 'actors/hypervisoractor.js', provides: [
    'HYPERVISORBEHAVIOR',
    'ENQUEUEHYPERVISORLOAD', 'ENQUEUEHYPERVISORSAVE',
    'ENQUEUEHYPERVISORGETENV', 'ENQUEUEHYPERVISORSETENV', 'ENQUEUEHYPERVISORGETLATESTENV',
    'ENQUEUEHYPERVISORGETRENDERHTML', 'ENQUEUEHYPERVISORSETRENDERHTML',
    'ENQUEUEHYPERVISORGETEXECUTIONSTACK', 'ENQUEUEHYPERVISORSETEXECUTIONSTACK',
    'ENQUEUEHYPERVISORGETROUTE', 'ENQUEUEHYPERVISORSETROUTE',
    'ENQUEUEHYPERVISORGETACTIVEPIPELINES',
    'ENQUEUEHYPERVISORREGISTERPIPELINE', 'ENQUEUEHYPERVISORUNREGISTERPIPELINE',
    'ENQUEUEHYPERVISORSETPROGRAM', 'ENQUEUEHYPERVISORGETPROGRAM',
    'ENQUEUEHYPERVISORMARKBOOT', 'ENQUEUEHYPERVISORPING',
    'ENQUEUEHYPERVISORACTIVATEACTORS',
    'STARTHYPERVISORACTOR',
    'SUBMIT', 'EXPECT', 'GETACTIONRESULT', 'HYPERVISORFACADE'
  ], owner: 'HYPERVISORACTOR', types: [
    'LOAD', 'SAVE', 'GETENV', 'SETENV', 'GETLATESTENV',
    'GETRENDERHTML', 'SETRENDERHTML',
    'GETEXECUTIONSTACK', 'SETEXECUTIONSTACK',
    'GETROUTE', 'SETROUTE', 'GETACTIVEPIPELINES',
    'REGISTERPIPELINE', 'UNREGISTERPIPELINE',
    'SETPROGRAM', 'GETPROGRAM', 'MARKBOOT',
    'EVENTTRIGGERED', 'PING', 'RECOVER', 'ACTIVATEACTORS'
  ] }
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

function checkregistration(entry) {
  if (!entry.owner) return { ok: true, missing: [] };
  var missing = [];
  entry.types.forEach(function(type) {
    var TYPEVALUE = (typeof MAILACTORRESOLVETYPE === 'function') ? MAILACTORRESOLVETYPE(entry.owner, type) : null;
    var hasIface = !!(TYPEVALUE && TYPEVALUE.iface && typeof TYPEVALUE.iface === 'object');
    var HANDLER = (typeof RESOLVEHANDLER === 'function') ? RESOLVEHANDLER(entry.owner, type) : null;
    if (!hasIface || typeof HANDLER !== 'function') missing.push(type);
  });
  return { ok: missing.length === 0, missing: missing };
}

function checkmanifesttypes(list) {
  var entries = list || pipelinesmanifest;
  var MAN = {};
  var REG = {};
  var ROWS = [];
  entries.forEach(function(entry) {
    if (!entry.owner) return;
    (entry.types || []).forEach(function(type) {
      MAN[entry.owner + ':' + type] = { OWNER: entry.owner, TYPE: type };
    });
  });
  if (typeof MAILACTORVOCABULARY !== 'undefined' && MAILACTORVOCABULARY) {
    Object.keys(MAILACTORVOCABULARY).forEach(function(owner) {
      var ENTRY = MAILACTORVOCABULARY[owner] || {};
      Object.keys(ENTRY).forEach(function(type) {
        REG[owner + ':' + type] = { OWNER: owner, TYPE: type };
      });
    });
  }
  Object.keys(MAN).forEach(function(KEY) {
    if (!REG[KEY]) ROWS.push({ OWNER: MAN[KEY].OWNER, TYPE: MAN[KEY].TYPE, KIND: 'manifest-only' });
  });
  Object.keys(REG).forEach(function(KEY) {
    if (!MAN[KEY]) ROWS.push({ OWNER: REG[KEY].OWNER, TYPE: REG[KEY].TYPE, KIND: 'registry-only' });
  });
  return ROWS;
}

function checkstateregistration(entry) {
  if (!entry.owner) return { ok: true };
  if (entry.owner !== 'WORLDMAPACTOR') return { ok: true };
  var state = GETACTORSTATE('WORLDMAPACTOR');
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

  function aggregate() {
    var regfailures = [];
    entries.forEach(function(entry) {
      if (entry.owner) {
        var reg = checkregistration(entry);
        if (!reg.ok) regfailures.push({ src: entry.src, missingtypes: reg.missing });
        var st = checkstateregistration(entry);
        if (!st.ok) regfailures.push({ src: entry.src, missingstate: st.missing });
      }
    });
    var reqfailures = checkrequirements(entries);
    var manifestdrift = checkmanifesttypes(entries);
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

var pipelinesbase = "js/";
function bootpipeline(ondone, options) {
  var mailboxdefaults = Object.freeze({
    expectationtimeout: 20000,
    pollinterval: 100,
    mailboxwaittimeout: 25000,
    scriptwitnesstimeout: 5000,
    storewaittimeout: 20000
  });
  var mailboxapplied = false;
  function applymailboxconfig(cfg) {
    if (cfg && typeof cfg === 'object' && typeof bootloadermailboxconfig === 'function') {
      bootloadermailboxconfig(cfg);
    }
  }
  function applymailbox() {
    if (mailboxapplied) return;
    mailboxapplied = true;
    applymailboxconfig(mailboxdefaults);
    if (typeof window !== 'undefined' && window.APPINITBOOTLOADERMAILBOXCONFIG && typeof window.APPINITBOOTLOADERMAILBOXCONFIG === 'object') {
      applymailboxconfig(window.APPINITBOOTLOADERMAILBOXCONFIG);
    }
    if (options && options.mailboxconfig && typeof options.mailboxconfig === 'object') {
      applymailboxconfig(options.mailboxconfig);
    }
  }
  function loadscript(entry, done) {
    var s = document.createElement('script');
    s.src = pipelinesbase + entry.src;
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
var bootapplication = (function () {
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
    var roster = false;
    if (typeof config.roster === 'boolean') roster = config.roster;
    else if (typeof window !== 'undefined' && window.APPINITINITLOADER && typeof window.APPINITINITLOADER === 'object') roster = window.APPINITINITLOADER.debug === true;
    var defaultframework = (typeof pipelinesbase === 'string' && pipelinesbase !== 'js/') ? pipelinesbase : selfbase;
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
  return function bootapplication(config, ondone) {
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
      pipelinesbase = cfg.frameworkbase;
      bootpipeline(function(result) {
        if (!result.ok) {
          fail('framework', result.failures, result.loaded, result.manifestdrift, 'shared boot failed: ' + failuresummary(result.failures));
          return;
        }
        console.log('[bootloader] framework boot succeeded:', result.loaded, 'programs');
        showprogress();
        waitfordomready(function() {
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
