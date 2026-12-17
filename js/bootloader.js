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
  var DEFERREDMAILBOXCONFIG = (options && options.mailboxconfig) || null;
  function loadscript(entry, done) {
    var s = document.createElement('script');
    s.src = pipelinesbase + entry.src;
    s.onload = function() {
      if (DEFERREDMAILBOXCONFIG !== null && typeof bootloadermailboxconfig === 'function') {
        bootloadermailboxconfig(DEFERREDMAILBOXCONFIG);
        DEFERREDMAILBOXCONFIG = null;
      }
      done(null);
    };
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
