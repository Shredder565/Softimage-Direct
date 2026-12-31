// engine15
// Measured starting values of a new Softimage scene (data only: page -> type, title, [setting, value] in the measured order).
const DEF15={
 "Passes.RenderOptions":{"type":"SceneRenderProperty","title":"Scene Render Options","p":[["Renderer","Mental Ray"],["OutputDir","[Project Path]/Render_Pictures"],["ResolvedOutputDir",null],["FramePadding",1],["ImageFormatPreset",-16],["ImageAspectRatio",1.7778],["ImageWidth",1920],["ImageHeight",1080],["ImagePixelRatio",1],["ImageLockAspectRatio",true],["FrameRangeSource",0],["FrameStart",1],["FrameEnd",100],["FrameStep",1],["FrameSet","1-100"],["FieldEnable",false],["FieldOrder",0],["FieldInterleave",false],["MotionBlurShutterSpeed",0.5],["MotionBlurShutterOffset",0],["MotionBlurShutterType",0],["MotionBlurDeformation",true]]},
 "Passes.RenderOptions.Channels":{"type":"Channels","title":"Render Channels","p":[["0.Type",1],["0.User",false],["1.Type",3],["1.User",false],["2.Type",5],["2.User",false],["3.Type",4],["3.User",false],["4.Type",6],["4.User",false],["5.Type",2],["5.User",false],["6.Type",2],["6.User",false],["7.Type",5],["7.User",false],["8.Type",1],["8.User",true],["9.Type",1],["9.User",true],["10.Type",1],["10.User",true],["11.Type",1],["11.User",true],["12.Type",1],["12.User",true],["13.Type",1],["13.User",true],["14.Type",1],["14.User",true]]},
 "Passes.Default_Pass":{"type":"Pass","title":"Default_Pass","p":[["OverrideCameraLensShaders",0],["Name","Default_Pass"],["Camera","Camera"],["Renderer",""],["RendererOptions",""],["ImageFormatOverride",false],["ImageFormatPreset",-16],["ImageAspectRatio",1.7778],["ImageWidth",1920],["ImageHeight",1080],["ImagePixelRatio",1],["ImageLockAspectRatio",true],["FrameRangeSource",3],["FrameStart",1],["FrameEnd",100],["FrameStep",1],["FrameSet","1-100"],["FrameSkipRendered",false],["FieldOverride",false],["FieldEnable",false],["FieldOrder",0],["FieldInterleave",false],["CropWindowEnabled",false],["CropWindowOffsetX",0],["CropWindowOffsetY",0],["CropWindowWidth",1920],["CropWindowHeight",1080],["SelectionTracking",false],["SelectionOnly",false],["MotionBlur",false],["MotionBlurOverride",false],["MotionBlurShutterSpeed",0.5],["MotionBlurShutterOffset",0],["MotionBlurShutterType",0],["MotionBlurDeformation",true],["MovieCreate",false],["MovieFormat","avi"],["MovieFileName","[Pass]_[Framebuffer]"],["MovieResolvedFileName",null],["MovieDeleteOriginalSequence",false],["MovieWriteAlpha",true],["MovieCodec",""],["ArchiveFileName","[Project Path]/Render_Archives/[Pass]_Archive"],["ArchiveResolvedFileName",null],["ArchiveMultiFrame",false],["UseDisplayGammaCorrection",false],["SlateType",""],["SlateFormattedString","[Frame #4]  [DATE dd_mmm] [User]  [Pass]  [Camera]  [Project]  [Scene]"],["SlatePosition",0],["SlateSize",0.05],["SlateResolvedText",""],["SlateOffsetX",0.01],["SlateOffsetY",0.01],["SlateTextColor_R",1],["SlateTextColor_G",1],["SlateTextColor_B",1],["SlateTextColor_A",1],["SlateBackColor_R",0],["SlateBackColor_G",0],["SlateBackColor_B",0],["SlateBackColor_A",0],["SlateEnable",false]]},
 "Passes.Default_Pass.Main":{"type":"Framebuffer","title":"Main","p":[["Name","Main"],["RenderChannel","Main"],["Enabled",true],["Filename","[Pass]_[Framebuffer]"],["ResolvedFilename",null],["Format","pic"],["DataType","RGBA"],["BitDepth",3]]},
 "Passes.mentalray":{"type":"mentalray","title":"mental ray","p":[["RenderType",0],["IndirectIllumAlgorithm",0],["Scanline",1],["SamplesContrastRed",0.2],["SamplesContrastGreen",0.2],["SamplesContrastBlue",0.2],["SamplesContrastAlpha",0.2],["SamplesMin",-1],["SamplesMax",1],["RasterizerShadingSamples",4],["RasterizerPixelSamples",4],["RasterizerMotionSamples",1],["RasterizerMotionFactor",0],["RasterizerMaxDepth",0],["UnifiedSampling",false],["UnifiedSamplesMin",0.5],["UnifiedSamplesMax",5],["UnifiedSamplesQuality",0.5],["UnifiedSamplesErrorCutoff",0],["Trace",true],["TraceDepthCombined",10],["TraceDepthReflection",5],["TraceDepthRefraction",5],["MotionSamples",5],["MotionStepsTransform",1],["MotionStepsDeform",1],["MotionShutter",1],["MotionDelay",0],["MotionMaxLength",150],["MotionCompensate",true],["SamplesFilterType",2],["SamplesFilterSize",3],["SamplesJitter",true],["SampleLock",false],["TileOrder",0],["TileSize",0],["Dither",true],["Desaturate",false],["ColorClipping",0],["Premultiply",true],["VirtualFramebuffers",true],["ContrastCheckAllColorBuffers",true],["ShadowType",3],["ShadowmapEnable",true],["ShadowmapMotionBlur",true],["ShadowmapRebuild",true],["FGEnable",false],["FGAdvanced",false],["FGVisualize",true],["FGRefinementPasses",false],["FGMode",0],["FGRays",100],["FGViewDependent",false],["FGPoints",15],["FGMinRadius",0],["FGMaxRadius",0],["FGNormalTolerance",25.842],["FGPresampleDensity",1],["FGSamplesContrastRed",0.2],["FGSamplesContrastGreen",0.2],["FGSamplesContrastBlue",0.2],["FGSamplesContrastAlpha",0.2],["FGFalloffEnable",false],["FGFalloffStart",0],["FGFalloffStop",0],["FGFastLookup",false],["FGFilterSize",1],["FGTraceDepthCombined",20],["FGTraceDepthDiffuse",0],["FGTraceDepthReflection",10],["FGTraceDepthRefraction",10],["FGPrimaryColorScaleRed",1],["FGPrimaryColorScaleGreen",1],["FGPrimaryColorScaleBlue",1],["FGPrimaryColorScaleAlpha",1],["FGSecondaryColorScaleRed",1],["FGSecondaryColorScaleGreen",1],["FGSecondaryColorScaleBlue",1],["FGSecondaryColorScaleAlpha",1],["FGMapFile","[Pass].[Frame].fgmap"],["FGRebuild",1],["AmbientOcclusionEnable",true],["AmbientOcclusionRays",250],["AmbientOcclusionCache",false],["AmbientOcclusionCacheDensity",1],["AmbientOcclusionCachePoints",50],["GPUAmbientOcclusionEnable",false],["GPUAmbientOcclusionPasses",3],["GPUAmbientOcclusionFalloff",1],["GPUAmbientOcclusionMinDistance",0.001],["GPUAmbientOcclusionMaxDistance",32],["GPUAmbientOcclusionOutput",""],["ImportonEnable",false],["ImportonDensity",1],["ImportonMergeFactor",0.2],["ImportonDepthDiffuse",0],["ImportonTraceThrough",true],["GIEnable",false],["GIAccuracy",500],["GIAccuracyRadius",2.5],["GIPhotonMergeFactor",1],["GIColorScaleRed",1],["GIColorScaleGreen",1],["GIColorScaleBlue",1],["GIColorScaleAlpha",1],["CausticEnable",false],["CausticAccuracy",100],["CausticAccuracyRadius",0],["CausticPhotonMergeFactor",1],["CausticFilterType",1],["CausticFilterSize",1.1],["CausticScaleRed",1],["CausticScaleGreen",1],["CausticScaleBlue",1],["CausticScaleAlpha",1],["PhotonTraceDepthCombined",20],["PhotonTraceDepthReflection",10],["PhotonTraceDepthRefraction",10],["PhotonVolumeAccuracy",30],["PhotonVolumeAccuracyRadius",0],["PhotonVolumePhotonMergeFactor",1],["PhotonVolumeScaleRed",1],["PhotonVolumeScaleGreen",1],["PhotonVolumeScaleBlue",1],["PhotonVolumeScaleAlpha",1],["PhotonMapFile","[Pass].[Frame].phmap"],["PhotonMapRebuild",true],["IPEnable",false],["IPIndirectPasses",0],["IPRays",250],["IPRays1",32],["IPRays2",32],["IPRays3",32],["IPIntensity",1],["IPInterpolate",1],["IPInterpolatePoints",50],["IPEnvironmentEnable",true],["IPEnvironmentIntensity",1],["IPEnvironmentRays",0],["IPMapFile","[Pass].[Frame].ipmap"],["IPMapRebuild",true],["DiagnosticSampling",false],["DiagnosticPhoton",0],["DiagnosticPhotonDensityValue",0],["DiagnosticGrid",0],["DiagnosticGridSpacing",1],["DiagnosticFinalGather",false],["DiagnosticMaxPixelTime",150],["VerbosityLevel",12],["MemoryLimitEnable",false],["MemoryLimitSize",1024],["MeshSplittingFactor",1],["VisibleGeometryFace",2],["DisplacementPreSample",true],["DisplacementMotionQuality",1],["MapAutoConvert",0],["EnableOutputShaders",true],["EnableDisplacementShaders",true],["EnableGeometryShaders",true],["EnableVolumeShaders",true],["EnableLensShaders",true],["EnableHairGeometry",true],["EnableLightmaps",true],["ArchiveAllCameras",false],["ArchiveApproximatePolygons",false],["ArchiveApproximateNURBS",false],["ArchiveAsciiOutput",false],["ArchiveEmbedTextures",false],["ArchiveUseSubdivisionGeometryShaders",true],["StringOptionsEnable",false],["StringOptions",""],["ProgRenderSubSamplingSize",4],["ProgRenderSubSamplingMode",1],["ProgRenderSubSamplingPattern",1],["ProgRenderMinSamples",4],["ProgRenderMaxSamples",100],["ProgRenderErrorThreshold",0.05],["FGMapFileResolved",null],["PhotonMapFileResolved",null],["IPMapFileResolved",null]]},
 "Passes.HardwareRenderer":{"type":"HardwareRenderer","title":"Hardware Renderer","p":[["RenderType","OpenGL"],["BackgroundColorRed",0],["BackgroundColorGreen",0],["BackgroundColorBlue",0],["BackgroundColorAlpha",0],["Oversampling",7],["ShadowmapEnable",true],["ShadowmapSize",512]]},
 "PlayControl":{"type":"PlayControl","title":"Play Control","p":[["In",1],["Out",100],["Loop",false],["Current",1],["Key",1],["Format",19],["Rate",30],["Step",1],["KeepFrameTiming",false],["Selection",7],["UnselNear",7],["UnselFar",7],["NearDist",100],["LoopIn",1],["LoopOut",100],["OnFrameChangeCommand",""],["GlobalIn",1],["GlobalOut",100],["UpdateGroupVisibilities",false],["LiveMode",false],["LiveModeIncrement",0],["LiveModeCounter",0],["CurrentSequencer",1],["SequencerIn",1],["SequencerOut",100]]},
 "Camera":{"type":"camera","title":"Camera","p":[["Name","Camera"]]},
 "Camera.kine.local":{"type":"kine","title":"Local Transform","p":[["blendweight",1],["active",true],["posx",0],["posy",0],["posz",0],["rotx",-5.7106],["roty",0],["rotz",0],["quatw",0.9988],["quatx",-0.0498],["quaty",0],["quatz",0],["sclx",1],["scly",1],["sclz",1],["sclorix",0],["scloriy",0],["scloriz",0],["cnsscl",true],["cnsori",true],["cnspos",true],["affbyscl",true],["affbyori",true],["posxmaxactive",false],["posxminactive",false],["posymaxactive",false],["posyminactive",false],["poszmaxactive",false],["poszminactive",false],["rotxmaxactive",false],["rotxminactive",false],["rotymaxactive",false],["rotyminactive",false],["rotzmaxactive",false],["rotzminactive",false],["siscaling",true],["rotorder",0],["pivotactive",true],["pposx",0],["pposy",0],["pposz",0],["protx",0],["proty",0],["protz",0],["psclx",1],["pscly",1],["psclz",1],["pivotcompactive",true],["pcposx",0],["pcposy",0],["pcposz",0],["pcrotx",0],["pcroty",0],["pcrotz",0],["pcsclx",1],["pcscly",1],["pcsclz",1],["nposx",0],["nposy",0],["nposz",0],["nrotx",0],["nroty",0],["nrotz",0],["nsclx",1],["nscly",1],["nsclz",1],["nsclorix",0],["nscloriy",0],["nscloriz",0]]},
 "Camera.camera":{"type":"camera","title":"Camera","p":[["std",18],["aspect",1.7778],["near",0.1],["far",32768],["orthoheight",0.1],["fov",53.638],["proj",1],["fovtype",1],["focal",35],["planewidth",35.3887],["dist",5.6],["dof",false],["lookatdist",1],["nearfarover",false],["nearover",0],["farover",0],["subfrustumleft",0],["subfrustumright",1],["subfrustumbottom",0],["subfrustumtop",1],["subpixelzoom",false],["pixelratio",1],["clipselectedbutton",0],["clipscenebutton",0],["clipdefaultbutton",0],["projplanereset",0],["projplane",false],["projplanedist",8.7033],["projplanewidth",0.3465],["projplaneheight",0.1949],["projplaneoffx",0],["projplaneoffy",0],["projplanelockaspect",true],["interestconstr",true],["interestdist",20.0998],["autokey",false],["viewvolume",false],["zeroparallaxplane",false],["sequencercam",false],["autoupdatecoidist",true],["motionblurenable",false],["motionblurspeed",0.5],["motionbluroffset",0],["lensshader",""]]},
 "light":{"type":"light","title":"light","p":[["Name","light"]]},
 "light.kine.local":{"type":"kine","title":"Local Transform","p":[["blendweight",1],["active",true],["posx",1],["posy",1],["posz",1],["rotx",-45],["roty",35.2644],["rotz",-15],["quatw",0.8881],["quatx",-0.3251],["quaty",0.3251],["quatz",0],["sclx",1],["scly",1],["sclz",1],["sclorix",0],["scloriy",0],["scloriz",0],["cnsscl",true],["cnsori",true],["cnspos",true],["affbyscl",true],["affbyori",true],["posxmaxactive",false],["posxminactive",false],["posymaxactive",false],["posyminactive",false],["poszmaxactive",false],["poszminactive",false],["rotxmaxactive",false],["rotxminactive",false],["rotymaxactive",false],["rotyminactive",false],["rotzmaxactive",false],["rotzminactive",false],["siscaling",true],["rotorder",0],["pivotactive",true],["pposx",0],["pposy",0],["pposz",0],["protx",0],["proty",0],["protz",0],["psclx",1],["pscly",1],["psclz",1],["pivotcompactive",true],["pcposx",0],["pcposy",0],["pcposz",0],["pcrotx",0],["pcroty",0],["pcrotz",0],["pcsclx",1],["pcscly",1],["pcsclz",1],["nposx",0],["nposy",0],["nposz",0],["nrotx",0],["nroty",0],["nrotz",0],["nsclx",1],["nscly",1],["nsclz",1],["nsclorix",0],["nscloriy",0],["nscloriz",0]]},
 "light.light":{"type":"light","title":"Light","p":[["Type",1],["LightCone",60],["SpecularContribution",true],["DiffuseContribution",true],["LightExponent",2],["LightArea",false],["LightAreaVisible",false],["LightAreaGeom",1],["LightAreaObject",""],["LightAreaRadius",1],["LightAreaXformSX",1],["LightAreaXformSY",1],["LightAreaXformSZ",1],["LightAreaXformRX",0],["LightAreaXformRY",0],["LightAreaXformRZ",0],["LightAreaXformTX",0],["LightAreaXformTY",0],["LightAreaXformTZ",0],["LightAreaSampU",3],["LightAreaSampV",3],["LightEnergyIntens",10000],["LightEnergyR",0.75],["LightEnergyG",0.75],["LightEnergyB",0.75],["LightAreaLowSampLevel",0],["LightAreaLowSampU",2],["LightAreaLowSampV",2],["ShadowMap",false],["ShadowMapFile",""],["ShadowMapRes",1024],["ShadowMapSoft",0.002],["ShadowMapSamp",20],["ShadowMapBias",0],["ShadowMapDetail",false],["ShadowMapDetailSamples",2],["ShadowMapDetailAccuracy",0],["ShadowMapDetailType",0],["ViewportShadowMapSamp",1],["ViewportShadowMapBias",0],["GlobalPhotonsNum",10000],["GlobalIllum",false],["CausticPhotonNum",10000],["Caustics",false],["LightAreaDiscNormX",0],["LightAreaDiscNormY",0],["LightAreaDiscNormZ",0],["LightAreaDiscRadius",1],["LightAreaSphereRadius",1],["lookatdist",25],["SelectiveInclusive",0],["autokey",false],["AmbientContribution",false],["AmbientColorRed",0.1],["AmbientColorGreen",0.1],["AmbientColorBlue",0.1],["Near",0.1],["Far",10000],["ClipSelectedButton",0],["ClipSceneButton",0],["ClipDefaultButton",0],["LightShader",""],["PhotonShader",""]]},
 "Views.ViewA":{"type":"View","title":"ViewA","p":[]},
 "Scene_Root":{"type":"#model","title":"Scene_Root","p":[["Name","Scene_Root"],["dirty_count",0],["storage_type",true],["referenced_model",false],["event_OnRefModelModSave",""],["event_OnBeginRefModelModLoad",""],["event_OnEndRefModelModLoad",""],["load_order_index",0],["active_resolution",0]]},
 "preferences.scripting":{"type":"scripting","title":"Scripting","p":[["language","VBScript"],["cmdlog",true],["msglog",true],["msglogrealtime",true],["cmdlogsize",500],["cmdlogall",false],["cmdlogfile",false],["cmdlogfilename",""],["cmdlinks",false],["static",""],["externaleditor",""],["msglogverbose",false],["sipython",true]]},
 "preferences.General":{"type":"General","title":"General","p":[["language","en"],["helplang","en"],["sdkhelplang","en"],["undo",50],["helplocationtype",0],["helpcustompath",""],["classicscaling",false],["modelwildcards",true],["refmodelprefix",true],["netviewautolaunch",true],["checkupdateserver",false],["updateserveraddr","http://softimage.wiki.softimage.com/motd/"],["lastupdateitem",""],["webbasedhelpaddr","http://www.autodesk.com/softimage-<DocType>-2015-<DocLangPref>/"]]},
 "preferences.units":{"type":"units","title":"Units","p":[["colorspace",1],["length",2],["angle",2],["time",2],["mass",2]]},
 "Sources.Materials.DefaultLib.Scene_Material":{"type":"material","title":"Scene_Material","p":[["surface",""],["volume",""],["environment",""],["contour",""],["displacement",""],["shadow",""],["photon",""],["photonvolume",""],["normal",""],["lightmap",""],["realtime",""],["material",""],["Name","Scene_Material"],["envmode",8448],["wrapu",10497],["wrapv",10497],["CAV",""],["UV",""],["TextureSel",1],["TrackedShader",""],["ImageClipName",""],["TextureOverriden",false],["alphamask",false]]},
};
// ---------------------------------------------------------------- engine15: the starting state of a new scene and its settings pages
// Every setting of the measured pages is kept under its Softimage name. Each one is of one of three kinds:
//   used     AfterImage's drawing, rendering, playback or saving reads it (listed in USED15 / bound below)
//   derived  worked out from other settings by a rule (resolved file names, camera rotation from position and interest, ...); read-only
//   stored   recorded only: kept, shown in italics, read back by GetValue, changes nothing AfterImage draws
const S15={v:{},interest:[0,0,0],project:null,root:[0,2,20]},R15=Math.PI/180,B15={};
const sub15=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot15=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit15=a=>{const n=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/n,a[1]/n,a[2]/n]};
// pages that exist only on the AfterImage side of the accessor (global transforms; the measured line defaults.camera.prim reads them)
DEF15['Camera.kine.global']={type:'kine',title:'Global Transform',p:['posx','posy','posz','rotx','roty','rotz','sclx','scly','sclz'].map(n=>[n,0])};
DEF15['Camera_Interest.kine.global']={type:'kine',title:'Global Transform',p:['posx','posy','posz','rotx','roty','rotz','sclx','scly','sclz'].map(n=>[n,/scl/.test(n)?1:0])};
DEF15['light.kine.global']={type:'kine',title:'Global Transform',p:['posx','posy','posz','rotx','roty','rotz','sclx','scly','sclz'].map(n=>[n,0])};
const IDX15={};for(const k in DEF15){IDX15[k]={};DEF15[k].p.forEach(([n])=>IDX15[k][n.toLowerCase()]=n)}
const bind15=(page,names,kind,get,set,note)=>[].concat(names).forEach(n=>(B15[page]=B15[page]||{})[n.toLowerCase()]={kind,get,set,note});

// ---- camera: yaw/pitch/dist orbit the interest; the eye is interest + dist*(sin yaw cos pitch, sin pitch, cos yaw cos pitch), so yaw 0 looks down -Z with +X to the right
function camFrame15(){const cy=C(yaw),sy=S(yaw),cp=C(pitch),sp=S(pitch);return{e:[sy*cp,sp,cy*cp],right:[cy,0,-sy],up:[-sy*sp,cp,-cy*sp],I:S15.interest}}
function eye15(){const{e,I}=camFrame15();return[I[0]+e[0]*dist,I[1]+e[1]*dist,I[2]+e[2]*dist]}
function setEye15(p){const d=sub15(p,S15.interest),L=Math.hypot(d[0],d[1],d[2]);if(L<1e-6)return;dist=L;pitch=Math.asin(Math.max(-1,Math.min(1,d[1]/L)));if(Math.hypot(d[0],d[2])>1e-9)yaw=Math.atan2(d[0],d[2])}
// rotation of a camera that looks down its own -Z (X, then Y, then Z turns): X = -pitch, Y = yaw, no roll
const camRot15=()=>[-pitch/R15,yaw/R15,0];
function quat15(r){const[x,y,z]=r.map(a=>a*R15/2),cx=C(x),sx=S(x),cy=C(y),sy=S(y),cz=C(z),sz=S(z);return[cx*cy*cz+sx*sy*sz,sx*cy*cz-cx*sy*sz,cx*sy*cz+sx*cy*sz,cx*cy*sz-sx*sy*cz]}
// focal lengths in pixels. In a viewport the camera's picture frame (its aspect) is fitted inside the pane and the field of view spans that frame;
// in a rendered picture it spans the picture, and a pixel ratio other than 1 stretches one axis.
function camF15(w,h,pr){const c=S15.v['Camera.camera'],t=Math.tan(Math.max(.01,Math.min(179.9,+c.fov))*R15/2),a=Math.max(.01,+c.aspect),vert=+c.fovtype===0;
 if(pr)return vert?{fx:h/2/t/pr,fy:h/2/t}:{fx:w/2/t,fy:w/2/t*pr};const fw=Math.min(w,h*a),f=(vert?fw/a:fw)/2/t;return{fx:f,fy:f}}
function camProj15(w,h,pr){const{e,right,up,I}=camFrame15(),{fx,fy}=camF15(w,h,pr),c=S15.v['Camera.camera'],nr=+c.near,fr=+c.far,dep=p=>dist-((p[0]-I[0])*e[0]+(p[1]-I[1])*e[1]+(p[2]-I[2])*e[2]);
 return{P:p=>{const q=sub15(p,I),zz=dep(p);if(!(zz>=nr&&zz<=fr))return null;return[w/2+dot15(q,right)*fx/zz,h/2-dot15(q,up)*fy/zz]},right,up,k:dist/fx,axis:1,D:dep,fx,fy,e}}
const _proj15=proj;proj=function(v,w,h){return v&&v.n==='Camera'?camProj15(w,h):_proj15.apply(this,arguments)};
const _ray15=ray;ray=function(v,x,y){if(v.n!=='Camera')return _ray15.apply(this,arguments);const w=v.c.clientWidth,h=v.c.clientHeight,pr=camProj15(w,h);
 return{o:eye15(),d:[0,1,2].map(k=>pr.right[k]*(x-w/2)/pr.fx-pr.up[k]*(y-h/2)/pr.fy-pr.e[k])}};
const _unproject15=unproject;unproject=function(v,x,y){if(v.n!=='Camera')return _unproject15.apply(this,arguments);const r=ray(v,x,y),t=Math.abs(r.d[1])<1e-6?dist:-r.o[1]/r.d[1];return r.o.map((q,k)=>q+r.d[k]*(t>0?t:dist))};

// ---- light: the direction toward the default light from a point. Infinite: its own +Z turned by its rotation (it shines down -Z); point and spot: from its position
function lightAt15(c){const k=S15.v['light.kine.local'],L=S15.v['light.light'],t=+L.Type;if(!L.DiffuseContribution)return null;
 const back=rotM({rot:[+k.rotx,+k.roty,+k.rotz]})([0,0,1]);if(t===1)return{d:back,w:1};
 const d=unit15(sub15([+k.posx,+k.posy,+k.posz],c));if(t===2){const ang=Math.acos(Math.max(-1,Math.min(1,dot15(d,back))))/R15;return{d,w:ang<=+L.LightCone/2?1:0}}return{d,w:1}}

// ---- values
function reset15(){for(const k in DEF15)S15.v[k]=Object.fromEntries(DEF15[k].p);S15.interest=[0,0,0];S15.project=null;
 setEye15([0,2,20]);SC.rw=1920;SC.rh=1080;loop=false;const r=document.querySelectorAll('#range input');if(r.length>1){r[0].value=1;r[1].value=100}
 if(typeof SC!=='undefined')SC.passes.forEach(p=>{delete p.opt;delete p.fb})}
const projPath15=()=>S15.project!=null?S15.project:SC.project,win15=s=>/\\/.test(projPath15())?String(s).replace(/\//g,'\\'):String(s),sep15=()=>/\\/.test(projPath15())?'\\':'/';
const padF15=()=>String(frame).padStart(Math.max(1,Math.round(+S15.v['Passes.RenderOptions'].FramePadding)||1),'0');
function passOpt15(p){if(!p.opt){p.opt=Object.fromEntries(DEF15['Passes.Default_Pass'].p);p.fb=Object.fromEntries(DEF15['Passes.Default_Pass.Main'].p)}return p.opt}
// the name tokens the measurements show being replaced: [Project Path], [Pass], [Framebuffer], [Frame]
const tok15=(s,p)=>String(s).replace(/\[Project Path\]/gi,projPath15()).replace(/\[Pass\]/gi,p?p.name:'').replace(/\[Framebuffer\]/gi,p?(passOpt15(p),p.fb.Name):'').replace(/\[Frame\]/gi,padF15());
const outDir15=()=>win15(tok15(S15.v['Passes.RenderOptions'].OutputDir));
const picName15=p=>(passOpt15(p),tok15(p.fb.Filename,p)+'.'+padF15()+'.'+p.fb.Format);
// picture size in force for a pass: the pass's own when its ImageFormatOverride is on, otherwise the scene's
function imgSize15(p){const o=p&&passOpt15(p),ro=S15.v['Passes.RenderOptions'];return o&&o.ImageFormatOverride?[+o.ImageWidth,+o.ImageHeight,+o.ImagePixelRatio||1]:[SC.rw,SC.rh,+ro.ImagePixelRatio||1]}
const redo15=()=>{V.forEach(v=>v.regionImg=null);draw()};

// ---- which settings do something. Anything not bound here is 'stored'.
{const U='used',D='derived',RO='Passes.RenderOptions',PS='Passes.Default_Pass',FB='Passes.Default_Pass.Main',MR='Passes.mentalray',PC='PlayControl',CC='Camera.camera',CK='Camera.kine.local',LK='light.kine.local',LL='light.light';
 const dim=v=>Math.max(16,Math.min(8192,Math.round(v)));
 // scene picture format: width and height size the rendered picture; the aspect is width x pixel ratio / height; with the lock on, a new width or aspect resizes the height
 bind15(RO,'ImageWidth',U,()=>SC.rw,v=>{const a=SC.rw*(+S15.v[RO].ImagePixelRatio||1)/SC.rh;SC.rw=dim(v);if(S15.v[RO].ImageLockAspectRatio)SC.rh=dim(SC.rw*(+S15.v[RO].ImagePixelRatio||1)/a)},'width of the rendered picture');
 bind15(RO,'ImageHeight',U,()=>SC.rh,v=>{const a=SC.rw*(+S15.v[RO].ImagePixelRatio||1)/SC.rh;SC.rh=dim(v);if(S15.v[RO].ImageLockAspectRatio)SC.rw=dim(SC.rh*a/(+S15.v[RO].ImagePixelRatio||1))},'height of the rendered picture');
 bind15(RO,'ImagePixelRatio',U,null,v=>{S15.v[RO].ImagePixelRatio=Math.max(.01,Math.min(100,v))},'stretches the rendered picture: one pixel is this many times wider than tall');
 bind15(RO,'ImageAspectRatio',U,()=>SC.rw*(+S15.v[RO].ImagePixelRatio||1)/SC.rh,v=>{if(v>0)SC.rh=dim(SC.rw*(+S15.v[RO].ImagePixelRatio||1)/v)},'width x pixel ratio / height; setting it resizes the height');
 bind15(RO,'ImageLockAspectRatio',U,null,null,'keeps the aspect when width or height is typed');
 bind15(RO,'FramePadding',U,null,v=>{S15.v[RO].FramePadding=Math.max(1,Math.min(10,Math.round(v)))},'digits of the frame number in saved file names');
 bind15(RO,'ResolvedOutputDir',D,()=>outDir15());
 // pass
 bind15(PS,'Name',U,p=>p.name,(v,p)=>{if(String(v).trim()){p.name=String(v).trim();syncPass()}},'the pass name');
 bind15(PS,'ImageFormatOverride',U,null,null,'when on, this pass renders at its own size below instead of the scene size');
 bind15(PS,'ImageWidth',U,null,(v,p)=>{const o=p.opt,a=o.ImageWidth*o.ImagePixelRatio/o.ImageHeight;o.ImageWidth=dim(v);if(o.ImageLockAspectRatio)o.ImageHeight=dim(o.ImageWidth*o.ImagePixelRatio/a)},'used when ImageFormatOverride is on');
 bind15(PS,'ImageHeight',U,null,(v,p)=>{const o=p.opt,a=o.ImageWidth*o.ImagePixelRatio/o.ImageHeight;o.ImageHeight=dim(v);if(o.ImageLockAspectRatio)o.ImageWidth=dim(o.ImageHeight*a/o.ImagePixelRatio)},'used when ImageFormatOverride is on');
 bind15(PS,'ImagePixelRatio',U,null,(v,p)=>{p.opt.ImagePixelRatio=Math.max(.01,Math.min(100,v))},'used when ImageFormatOverride is on');
 bind15(PS,'ImageAspectRatio',U,p=>p.opt.ImageWidth*p.opt.ImagePixelRatio/p.opt.ImageHeight,(v,p)=>{if(v>0)p.opt.ImageHeight=dim(p.opt.ImageWidth*p.opt.ImagePixelRatio/v)},'width x pixel ratio / height');
 bind15(PS,'ImageLockAspectRatio',U,null,null,'keeps the aspect when width or height is typed');
 bind15(PS,'MovieResolvedFileName',D,p=>outDir15()+sep15()+tok15(p.opt.MovieFileName,p)+'.'+p.opt.MovieFormat);
 bind15(PS,'ArchiveResolvedFileName',D,p=>win15(tok15(p.opt.ArchiveFileName,p))+'.'+padF15()+'.mi2');
 // framebuffer
 bind15(FB,'Filename',U,null,null,'name of the saved picture, before the frame number and the format');
 bind15(FB,'Format',U,null,(v,p)=>{p.fb.Format=String(v).toLowerCase().replace(/^\./,'')},'file type written by Save in the render window: pic, png or jpg');
 bind15(FB,'DataType',U,null,null,'RGBA keeps the alpha channel in a saved .pic; RGB leaves it out');
 bind15(FB,'ResolvedFilename',D,p=>outDir15()+sep15()+picName15(p));
 // mental ray: nothing is used. Only the three resolved map names are worked out.
 [['FGMapFileResolved','FGMapFile'],['PhotonMapFileResolved','PhotonMapFile'],['IPMapFileResolved','IPMapFile']].forEach(([a,b])=>bind15(MR,a,D,()=>outDir15()+sep15()+tok15(S15.v[MR][b],pass())));
 // play control
 const rin=()=>document.querySelectorAll('#range input');
 bind15(PC,'In',U,()=>range()[0],v=>{rin()[0].value=Math.round(v)},'first frame of playback (between 1 and 100)');
 bind15(PC,'Out',U,()=>range()[1],v=>{rin()[1].value=Math.round(v)},'last frame of playback (between 1 and 100)');
 bind15(PC,'Loop',U,()=>loop,v=>{loop=!!v},'playback starts over at the end');
 bind15(PC,'Current',U,()=>frame,v=>setFrame(v),'the current frame');
 bind15(PC,'Rate',U,null,v=>{S15.v[PC].Rate=Math.max(1,Math.min(240,v));if(playing){play(false);play(true)}},'frames per second of playback');
 bind15(PC,'Step',U,null,v=>{S15.v[PC].Step=Math.max(1,Math.round(v))},'frames advanced per playback tick');
 // camera lens: field of view, its direction, focal length and film width are one linked set: fov = 2 atan(planewidth / (2 focal))
 const cam=()=>S15.v[CC];
 bind15(CC,'fov',U,null,v=>{const c=cam();c.fov=Math.max(.01,Math.min(179.9,v));c.focal=c.planewidth/2/Math.tan(c.fov*R15/2)},'angle of view of the camera view and of renders');
 bind15(CC,'fovtype',U,null,v=>{cam().fovtype=v?1:0},'1: the angle spans the width of the picture frame, 0: its height');
 bind15(CC,'focal',U,null,v=>{const c=cam();if(v>0){c.focal=v;c.fov=2*Math.atan(c.planewidth/2/v)/R15}},'linked to fov: fov = 2 atan(planewidth / (2 focal))');
 bind15(CC,'planewidth',U,null,v=>{const c=cam();if(v>0){c.planewidth=v;c.fov=2*Math.atan(v/2/c.focal)/R15}},'linked to fov: fov = 2 atan(planewidth / (2 focal))');
 bind15(CC,'aspect',U,null,v=>{if(v>0)cam().aspect=v},'shape of the picture frame fitted inside a camera view');
 bind15(CC,'near',U,null,v=>{if(v>0)cam().near=v},'points nearer than this are not drawn in the camera view or renders');
 bind15(CC,'far',U,null,v=>{if(v>0)cam().far=v},'points farther than this are not drawn in the camera view or renders');
 bind15(CC,'interestdist',U,()=>dist,v=>{if(v>0){dist=v}},'distance from the camera to its interest');
 // camera transform: global position = where the view looks from. Local position is counted from Camera_Root, which stays where the camera started (0, 2, 20).
 'xyz'.split('').forEach((a,i)=>{
  bind15('Camera.kine.global','pos'+a,U,()=>eye15()[i],v=>{const e=eye15();e[i]=v;setEye15(e)},'where the camera view looks from');
  bind15(CK,'pos'+a,D,()=>eye15()[i]-S15.root[i]);
  bind15('Camera.kine.global','rot'+a,D,()=>camRot15()[i]);bind15(CK,'rot'+a,D,()=>camRot15()[i]);
  bind15('Camera.kine.global','scl'+a,D,()=>1);
  bind15('Camera_Interest.kine.global','pos'+a,U,()=>S15.interest[i],v=>{const e=eye15();S15.interest[i]=v;setEye15(e)},'the point the camera view looks at');
  bind15(LK,['pos'+a],U,null,null,'position of the default light (matters for a point or spot light)');
  bind15(LK,['rot'+a],U,null,null,'turns the default light: an infinite light shines down its own -Z');
 });
 ['pos','rot','scl'].forEach(t=>'xyz'.split('').forEach(a=>bind15('light.kine.global',t+a,t==='scl'?D:U,()=>S15.v[LK][t+a],t==='scl'?null:v=>{S15.v[LK][t+a]=v})));
 'wxyz'.split('').forEach((a,i)=>{bind15(CK,'quat'+a,D,()=>quat15(camRot15())[i]);bind15(LK,'quat'+a,D,()=>{const k=S15.v[LK];return quat15([+k.rotx,+k.roty,+k.rotz])[i]})});
 // light
 bind15(LL,'Type',U,null,v=>{S15.v[LL].Type=Math.max(0,Math.min(2,Math.round(v)))},'0 point, 1 infinite, 2 spot');
 bind15(LL,'LightCone',U,null,null,'full cone angle of a spot light');
 bind15(LL,'DiffuseContribution',U,null,null,'off: the light adds nothing, only the ambient level remains');
 // preferences
 bind15('preferences.General','undo',U,null,v=>{S15.v['preferences.General'].undo=Math.max(1,Math.min(80,Math.round(v)))},'number of undo levels kept (at most 80 here)');
}
reset15();
const _snap15=snap;snap=function(){const r=_snap15.apply(this,arguments),n=+S15.v['preferences.General'].undo||50;while(undoS.length>n)undoS.shift();return r};

// ---- accessor: resolve a Softimage-style path to a setting
function resolve15(path){const parts=String(path).trim().split('.'),low=parts.map(s=>s.toLowerCase());let page=null,name=null,ctx=null,store=null;
 if(low[0]==='project'&&low[1]==='path'&&parts.length===2)return{own:true,page:'Project',name:'Path',kind:'used',get:()=>projPath15(),set:v=>{S15.project=String(v)},def:'',note:'the project folder that [Project Path] stands for'};
 if(low[0]==='passes'&&parts.length>2){const k=low[1];
  if(k==='renderoptions'){if(low[2]==='channels'){page='Passes.RenderOptions.Channels';name=parts.slice(3).join('.')}else{page='Passes.RenderOptions';name=parts.slice(2).join('.')}}
  else if(k==='mentalray'){page='Passes.mentalray';name=parts.slice(2).join('.')}
  else if(k==='hardwarerenderer'){page='Passes.HardwareRenderer';name=parts.slice(2).join('.')}
  else{ctx=SC.passes.find(p=>p.name.toLowerCase()===k);if(!ctx)return null;passOpt15(ctx);
   if(low[2]==='main'&&parts.length>3){page='Passes.Default_Pass.Main';name=parts.slice(3).join('.');store=ctx.fb}else{page='Passes.Default_Pass';name=parts.slice(2).join('.');store=ctx.opt}}}
 else{const keys=Object.keys(DEF15).filter(k=>!/^Passes\./.test(k)).sort((a,b)=>b.length-a.length),full=low.join('.');
  for(const k of keys){const kl=k.toLowerCase();if(full.startsWith(kl+'.')){const nm=full.slice(kl.length+1);
    if(IDX15[k][nm]){page=k;name=nm;break}
    // short form: Camera.fov, light.Type, Camera.posx
    const alt=[k+'.kine.local',k+'.camera',k+'.light'].find(q=>IDX15[q]&&IDX15[q][nm]);if(alt){page=alt;name=nm;break}}}}
 if(!page||!IDX15[page])return null;const canon=IDX15[page][String(name).toLowerCase()];if(!canon)return null;store=store||S15.v[page];
 const b=(B15[page]||{})[canon.toLowerCase()]||{kind:'stored'},def=DEF15[page].p.find(q=>q[0]===canon)[1];
 return{page,name:canon,kind:b.kind,note:b.note,def,get:()=>b.get?b.get(ctx):store[canon],set:b.kind==='derived'?null:v=>{if(b.set)b.set(v,ctx);else store[canon]=v}}}
function getv15(path){const r=resolve15(path);return r?r.get():undefined}
const kind15=path=>{const r=resolve15(path);return r?r.kind:null};
function coerce15(v,like){if(typeof like==='boolean'){if(typeof v==='boolean')return v;const s=String(v).trim().toLowerCase();if(['true','1','yes','on','-1'].includes(s))return true;if(['false','0','no','off',''].includes(s))return false;return undefined}
 if(typeof like==='number'){if(typeof v==='boolean')return v?1:0;const n=Number(String(v).trim());return String(v).trim()!==''&&isFinite(n)?n:undefined}return String(v)}
const show15=v=>typeof v==='boolean'?(v?'True':'False'):typeof v==='number'?String(+v.toFixed(4)):String(v==null?'':v);
function setv15(path,v){const r=resolve15(path);if(!r){say('SetValue: no setting named '+path);return false}
 if(!r.set){say(path+' is worked out from other settings and cannot be set');return false}
 const like=r.def==null?r.get():r.def,c=coerce15(v,like);if(c===undefined){say('SetValue: '+path+' needs a '+(typeof like==='boolean'?'True or False':'number')+', not "'+v+'"');return false}
 r.set(c);if(r.kind==='used')redo15();const now=resolve15(path)||r;
 say(path+' = '+show15(now.get())+(r.kind==='stored'?' (recorded only, nothing in AfterImage uses it yet)':''));return true}

// ---- commands: GetValue "path" / SetValue "path", value / InspectObj "page" / SaveKey "obj.kine.local.posx", frame, value
const _run15=run;run=function(text){const t=String(text).trim();let m=t.match(/^GetValue\s*\(?\s*"([^"]+)"\s*\)?\s*$/i);
 if(m){const r=resolve15(m[1]);if(r&&!sceneObj15(m[1])){const v=r.get();say(m[1]+' = '+show15(v)+(r.kind==='stored'?' (recorded only)':''));return v}
  const k=m[1].toLowerCase().match(/^([^.]+)\..*(pos|rot|scl)([xyz])$/),o=k&&objs.find(q=>q.name.toLowerCase()===k[1]);if(o){const v=o[k[2]]['xyz'.indexOf(k[3])];say(m[1]+' = '+show15(v));return v}
  return say('GetValue: no setting named '+m[1])}
 m=t.match(/^SetValue\s*\(?\s*"([^"]+)"\s*,\s*(.*?)\s*\)?\s*$/i);
 if(m&&resolve15(m[1])&&!sceneObj15(m[1]))return setv15(m[1],m[2].replace(/^"(.*)"$/,'$1'));
 m=t.match(/^InspectObj\s*\(?\s*"?([^"]*?)"?\s*\)?\s*$/i);if(m)return inspect15(m[1])?true:say('InspectObj: no settings page named '+m[1]+'. Try PlayControl, Camera, light, Passes.RenderOptions, Passes.mentalray, preferences');
 m=t.match(/^SaveKey\s*\(?\s*"([^".]+)\.(?:kine\.(?:local|global)\.)?(pos|rot|scl)([xyz])"\s*,\s*(-?\d+\.?\d*)\s*(?:,\s*(-?\d+\.?\d*(?:e-?\d+)?))?/i);
 if(m){const o=objs.find(q=>q.name.toLowerCase()===m[1].toLowerCase());if(!o)return say('SaveKey: no object named '+m[1]);return saveKey15(o,m[2].toLowerCase(),'xyz'.indexOf(m[3].toLowerCase()),Math.round(+m[4]),m[5]==null?null:+m[5])}
 return _run15.apply(this,arguments)};
// a scene object of the same name (a camera or light the user made) keeps its own transform commands
const sceneObj15=path=>{const k=String(path).toLowerCase().match(/^([^.]+)\.(?:kine\.\w+\.)?(pos|rot|scl)[xyz]$/);return!!(k&&objs.some(q=>q.name.toLowerCase()===k[1]))};
// a key on one channel at a given frame. AfterImage keys all nine transform values together, so the other eight are keyed at what they are at that frame.
function saveKey15(o,grp,ax,f,val){snap();o.keys=o.keys||{};if(!o.keys[f]){const fs=Object.keys(o.keys).map(Number).sort((a,b)=>a-b),at=k=>fs.length?[0,1,2].map(i=>fcEval(fs,fs.map(q=>o.keys[q][k][i]),f,o.interp,o.extrap)):o[k].slice();o.keys[f]={pos:at('pos'),rot:at('rot'),scl:at('scl')}}
 if(val!=null)o.keys[f][grp][ax]=val;applyAnim();changed();return say('Key set at frame '+f+' on '+o.name+'.'+grp+'xyz'[ax])}
// the keys of one channel as the original lists them: frame, value, left and right handle (a third of the way to the neighbouring key, along the key's slope)
function fcurveKeys15(o,grp,ax){const T=Object.keys(o.keys||{}).map(Number).sort((a,b)=>a-b),Y=T.map(f=>o.keys[f][grp][ax]),n=T.length,Sl=fcSlopes(T,Y),r=x=>String(+x.toFixed(4)).replace(/^-0$/,'0');
 const interp={constant:1,linear:2}[o.interp]||3,extrap={gradient:2,cycle:3,relcycle:4}[o.extrap]||1;
 return'type=20 interp='+interp+' extrap='+extrap+' '+T.map((t,i)=>{const dR=n<2?0:(i<n-1?T[i+1]-t:t-T[i-1])/3,dL=n<2?0:-(i>0?t-T[i-1]:T[i+1]-t)/3;
  // no key here can be locked or have split values, and both handles always share one slope
  return'['+t+','+r(Y[i])+' L'+r(dL)+','+r(dL*Sl[i])+' R'+r(dR)+','+r(dR*Sl[i])+' cFalseFalseTrue]'}).join('')}

// ---- playback: rate and step come from the play control
play=function(on){clearInterval(playing);playing=null;const b=document.querySelector('[data-t=play]');if(b)b.classList.toggle('on',!!on);if(!on)return;
 const pc=S15.v.PlayControl,st=Math.max(1,Math.round(+pc.Step)||1);S15.tick=1000/Math.max(1,+pc.Rate||30);
 playing=setInterval(()=>{const[a,z]=range();if(frame>=z){if(loop)setFrame(a);else play(false)}else setFrame(Math.min(z,frame+st))},S15.tick)};

// ---- render: same flat-shaded renderer; the camera, picture size and light now come from the settings
renderTo=function(g,w,h,ps,opt){opt=opt||{};const{P,D}=camProj15(w,h,opt.pr),F=[],hid=new Set((ps.parts||[]).filter(p=>p.hidden).flatMap(p=>p.objs));g.fillStyle=opt.bg||'#000';g.fillRect(0,0,w,h);
 objs.forEach(o=>{if(o.hidden||hid.has(o.name)||!isMesh(o))return;const W=world(o),wv=ev(o).map(W),pv=wv.map(P);o.f.forEach(l=>{if(l.some(i=>!pv[i]))return;const n=faceN(wv,l),c=[0,1,2].map(k=>l.reduce((s,i)=>s+wv[i][k],0)/l.length),L=lightAt15(c);
  F.push({d:l.reduce((s,i)=>s+D(wv[i]),0)/l.length,p:l.map(i=>pv[i]),c:o.color||[154,163,173],lit:SC.amb+(1-SC.amb)*(L?L.w*Math.abs(dot15(n,L.d)):0),sel:sels.includes(o)})})});
 const ds=F.map(f=>f.d),d0=Math.min(...ds),d1=Math.max(...ds),ty=ps.type||'beauty',ch=opt.ch||'RGB';
 F.sort((a,b)=>b.d-a.d).forEach(f=>{let c=f.c.map(x=>x*f.lit);if(/matte/.test(ty))c=/isolate/.test(ty)&&!f.sel?[0,0,0]:[255,255,255];else if(ty==='depth'){const t=255*(1-(f.d-d0)/((d1-d0)||1));c=[t,t,t]}else if(ty==='ambient')c=f.c;
  if(ch==='Alpha')c=[255,255,255];else if(ch==='Red')c=[c[0],c[0],c[0]];else if(ch==='Green')c=[c[1],c[1],c[1]];else if(ch==='Blue')c=[c[2],c[2],c[2]];
  g.beginPath();f.p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fillStyle=g.strokeStyle='rgb('+c.map(Math.round).join(',')+')';g.fill();g.stroke()});return F.length};
// Softimage .pic file, written from its published layout: header (magic, version, 80-byte comment, 'PICT', width, height, pixel ratio, fields), channel packets, then rows top to bottom, uncompressed.
function picBytes15(img,ratio,alpha){const w=img.width,h=img.height,np=alpha?2:1,head=104+np*4,out=new Uint8Array(head+w*h*(alpha?4:3)),dv=new DataView(out.buffer);
 dv.setUint32(0,0x5380F634);dv.setFloat32(4,3.71);const cm='AfterImage render';for(let i=0;i<cm.length;i++)out[8+i]=cm.charCodeAt(i);
 'PICT'.split('').forEach((c,i)=>out[88+i]=c.charCodeAt(0));dv.setUint16(92,w);dv.setUint16(94,h);dv.setFloat32(96,ratio);dv.setUint16(100,3);dv.setUint16(102,0);
 out.set(alpha?[1,8,0,0xE0,0,8,0,0x10]:[0,8,0,0xE0],104);let q=head;const d=img.data;
 for(let y=0;y<h;y++){const r=y*w*4;for(let x=0;x<w;x++){out[q++]=d[r+x*4];out[q++]=d[r+x*4+1];out[q++]=d[r+x*4+2]}if(alpha)for(let x=0;x<w;x++)out[q++]=d[r+x*4+3]}return out}
function savePic15(c,p){passOpt15(p);const fmt=String(p.fb.Format).toLowerCase(),base=tok15(p.fb.Filename,p)+'.'+padF15()+'.';
 if(fmt==='pic'){const[, ,pr]=imgSize15(p);return dl(base+'pic',new Blob([picBytes15(c.getContext('2d').getImageData(0,0,c.width,c.height),pr,String(p.fb.DataType).toUpperCase()!=='RGB')],{type:'application/octet-stream'}))}
 if(fmt==='png'||fmt==='jpg'||fmt==='jpeg')return c.toBlob(q=>dl(base+fmt,q),fmt==='png'?'image/png':'image/jpeg');
 c.toBlob(q=>{dl(base+'png',q);say('AfterImage cannot write .'+fmt+' files: saved as '+base+'png instead (it writes pic, png and jpg)')})}
renderView=function(which){let b=$('#rv');if(!b){b=el('div');b.id='rv';b.style.cssText='position:absolute;left:100px;top:50px;z-index:8;background:var(--base);border:1px solid var(--accent);border-radius:3px;box-shadow:0 4px 14px #0009';document.body.append(b)}b.innerHTML='';b.style.display='block';
 const h=el('div');h.style.cssText='background:var(--header);color:var(--onh);padding:3px 6px;display:flex;gap:6px;font-weight:bold';const t=el('span','','');t.style.flex='1';const sv=el('button','','Save'),x=el('button','','\u00d7');h.append(t,sv,x);b.append(h);
 const list=which==='all'?SC.passes:[pass()],last=list[list.length-1],[W,H,pr]=imgSize15(last),c=el('canvas');c.width=W;c.height=H;
 // shown scaled to fit the window; the canvas itself keeps the full picture size, and a pixel ratio other than 1 is shown stretched as it would be displayed
 const k=Math.min(1,(innerWidth-140)/(W*pr),(innerHeight-120)/H);c.style.cssText='display:block;width:'+Math.max(32,Math.round(W*pr*k))+'px;height:'+Math.max(32,Math.round(H*k))+'px';b.append(c);x.onclick=()=>b.style.display='none';
 let n=0;list.forEach(p=>{n=renderTo(c.getContext('2d'),W,H,p,{pr})});t.textContent='Render: '+last.name+' ('+last.type+'), frame '+frame+', '+W+' x '+H;sv.onclick=()=>savePic15(c,last);
 say('Rendered '+list.length+' pass(es) at frame '+frame+' from the Camera view, '+W+' x '+H+': '+n+' polygons (flat-shaded software render; Save writes '+picName15(last)+')')};

// ---- settings pages
const GRP15={
 'Passes.RenderOptions':[[/^Image/,'Format'],[/^Frame(Start|End|Step|Set|RangeSource)/,'Frames'],[/^Field/,'Fields'],[/^MotionBlur/,'Motion Blur'],[/./,'Output']],
 'Passes.RenderOptions.Channels':[[/./,'Render channels (type and user flag of each of the 15)']],
 'Passes.Default_Pass':[[/^Image/,'Format'],[/^Frame/,'Frames'],[/^Field/,'Fields'],[/^CropWindow/,'Crop Window'],[/^Selection/,'Selection'],[/^MotionBlur/,'Motion Blur'],[/^Movie/,'Movie'],[/^Archive/,'Archive'],[/^Slate/,'Slate'],[/./,'Pass']],
 'Passes.mentalray':[[/^(Samples|SampleLock)/,'Sampling'],[/^Rasterizer/,'Rasterizer'],[/^Unified/,'Unified Sampling'],[/^Trace/,'Ray Tracing'],[/^Motion/,'Motion Blur'],[/^Shadow/,'Shadows'],[/^FG/,'Final Gathering'],[/^GPUAmbientOcclusion/,'GPU Ambient Occlusion'],[/^AmbientOcclusion/,'Ambient Occlusion'],
  [/^Importon/,'Importons'],[/^GI/,'Global Illumination'],[/^Caustic/,'Caustics'],[/^Photon/,'Photons'],[/^IP/,'Irradiance Particles'],[/^Diagnostic/,'Diagnostics'],[/^(MemoryLimit|MeshSplitting|VisibleGeometry|Displacement|MapAutoConvert|Verbosity)/,'Optimization'],
  [/^Enable/,'Enabled Features'],[/^Archive/,'Archive'],[/^StringOptions/,'String Options'],[/^ProgRender/,'Progressive Rendering'],[/^(Tile|Dither|Desaturate|ColorClipping|Premultiply|VirtualFramebuffers|ContrastCheck)/,'Framebuffer'],[/./,'Rendering']],
 'PlayControl':[[/^(In|Out|GlobalIn|GlobalOut)$/,'Range'],[/^(Loop|LoopIn|LoopOut)$/,'Loop'],[/^(Rate|Step|Format|KeepFrameTiming|Current|Key)$/,'Time'],[/^LiveMode/,'Live Mode'],[/Sequencer/,'Sequencer'],[/./,'Other']],
 'Camera.camera':[[/^(fov|fovtype|focal|planewidth|aspect|std|pixelratio|proj|orthoheight)$/,'Lens and format'],[/^(near|far|nearfarover|nearover|farover|clip.*)$/,'Clipping'],[/^sub/,'Sub-frustum'],[/^projplane/,'Projection plane'],[/^motionblur/,'Motion Blur'],[/^interest/,'Interest'],[/./,'Other']],
 'light.light':[[/^LightArea/,'Area'],[/ShadowMap/,'Shadow map'],[/^(GlobalPhotonsNum|GlobalIllum|CausticPhotonNum|Caustics|LightEnergy)/,'Photons'],[/^Ambient/,'Ambient'],[/./,'Light']],
 kine:[[/^(pos|rot|quat|scl)[wxyz]$/,'Transform'],[/(max|min)active$/,'Limits'],[/^(p(pos|rot|scl)[xyz]|pivotactive)$/,'Pivot'],[/^(pc(pos|rot|scl)[xyz]|pivotcompactive)$/,'Pivot compensation'],[/^n(pos|rot|scl)/,'Neutral pose'],[/./,'Other']]};
// one page: sections = [{base:'Passes.RenderOptions', key:'Passes.RenderOptions', title, note, own:[{label,get,set,note}]}]; base is the accessor path, key the page of DEF15
function page15(title,sections,keep){let b=$('#opt15');if(!b){b=el('div');b.id='opt15';b.style.cssText='position:absolute;left:50%;top:7%;transform:translateX(-50%);z-index:26;background:var(--base);border:1px solid var(--accent);border-radius:3px;width:470px;max-height:82vh;display:none;flex-direction:column;box-shadow:0 4px 14px #0009';document.body.append(b);
  b.addEventListener('keydown',e=>e.stopPropagation());b.addEventListener('mousedown',e=>e.stopPropagation())}
 const top=keep&&b.firstChild?b.querySelector('.b15').scrollTop:0;b.innerHTML='';b.style.display='flex';b._spec=[title,sections];
 const h=el('div');h.style.cssText='background:var(--header);color:var(--onh);padding:4px 8px;font-weight:bold;display:flex';const ht=el('span','',title);ht.style.flex='1';const x=el('button','','\u00d7');x.onclick=()=>b.style.display='none';h.append(ht,x);b.append(h);
 const lg=el('div');lg.style.cssText='padding:4px 8px;font-size:11px;border-bottom:1px solid var(--edge)';lg.innerHTML='<span style="display:inline-block;width:6px;height:6px;border-radius:3px;background:var(--accent);margin-right:4px"></span>works in AfterImage &nbsp; <i style="opacity:.65">italic: recorded only (kept and read back by scripts, changes nothing here)</i> &nbsp; grey: worked out from other settings';b.append(lg);
 const body=el('div','b15');body.style.cssText='overflow-y:auto;padding:2px 0 6px';b.append(body);
 const row=(label,kind,val,note,onset)=>{const r=el('div','r15 '+kind);r.style.cssText='display:flex;gap:6px;padding:1px 8px;align-items:center';r.dataset.kind=kind;r.dataset.name=label;
  const dotc=el('span');dotc.style.cssText='flex:none;width:6px;height:6px;border-radius:3px;background:'+(kind==='used'?'var(--accent)':'transparent');const l=el('label','',label);l.style.cssText='flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'+(kind==='stored'?';font-style:italic;opacity:.65':kind==='derived'?';opacity:.6':'');
  r.title=kind==='stored'?label+': recorded only, nothing in AfterImage uses it yet':kind==='derived'?label+': worked out from other settings':label+': '+(note||'works in AfterImage');
  let i;if(typeof val==='boolean'){i=el('input');i.type='checkbox';i.checked=val;i.onchange=()=>onset(i.checked)}else{i=el('input');i.value=show15(val);i.style.width='190px';i.onchange=()=>onset(i.value)}
  if(kind==='derived'){i.readOnly=true;i.disabled=typeof val==='boolean';i.style.opacity='.6'}if(kind==='stored')i.style.fontStyle='italic';
  const tag=el('span','',kind==='stored'?'recorded only':kind==='derived'?'computed':'');tag.style.cssText='flex:none;width:76px;font-size:10px;opacity:.6;font-style:italic';r.append(dotc,l,i,tag);return r};
 sections.forEach(s=>{const def=DEF15[s.key],rows=def.p.map(([n])=>({n,r:resolve15(s.base+'.'+n)})).filter(q=>q.r),cnt={used:0,derived:0,stored:0};rows.forEach(q=>cnt[q.r.kind]++);
  const sh=el('div','s15');sh.style.cssText='background:var(--sunk);padding:3px 8px;font-weight:bold;margin-top:4px';sh.textContent=(s.title||def.title)+'  \u2014  '+cnt.used+' work, '+cnt.derived+' computed, '+cnt.stored+' recorded only';body.append(sh);
  if(s.note){const nt=el('div','',s.note);nt.style.cssText='padding:2px 8px;font-size:11px;font-style:italic;opacity:.75';body.append(nt)}
  const G=GRP15[s.key]||(def.type==='kine'?GRP15.kine:[[/./,'Settings']]),groups=new Map();rows.forEach(q=>{const g=G.find(x=>x[0].test(q.n))[1];if(!groups.has(g))groups.set(g,[]);groups.get(g).push(q)});
  const addGroup=(name,els,open)=>{const gh=el('div','g15',(open?'\u25be ':'\u25b8 ')+name);gh.style.cssText='padding:2px 8px;cursor:pointer;font-weight:bold;opacity:.85';const box=el('div');box.style.display=open?'block':'none';els.forEach(e=>box.append(e));
   gh.onclick=()=>{const o=box.style.display==='none';box.style.display=o?'block':'none';gh.textContent=(o?'\u25be ':'\u25b8 ')+name};body.append(gh,box)};
  if(s.own&&s.own.length)addGroup('AfterImage only (not Softimage settings)',s.own.map(o=>row(o.label,'used',o.get(),o.note,v=>{o.set(v);redo15();page15(title,sections,1)})),true);
  groups.forEach((qs,name)=>addGroup(name,qs.map(q=>row(q.n,q.r.kind,q.r.get(),q.r.note,v=>{setv15(s.base+'.'+q.n,v);page15(title,sections,1)})),qs.some(q=>q.r.kind==='used')||groups.size<4))});
 body.scrollTop=top;return b}
if(typeof FLOATS!=='undefined'&&!FLOATS.includes('#opt15'))FLOATS.push('#opt15');
const MRNOTE15='AfterImage renders with its own flat-shaded software renderer, not mental ray: every setting on this page is recorded only.';
function sceneOptions15(){page15('Scene Render Options',[{base:'Passes.RenderOptions',key:'Passes.RenderOptions',note:'Renderer is recorded only: pictures are made by AfterImage\'s own flat-shaded renderer. Frame range settings are recorded only: Render makes the current frame.'},{base:'Passes.RenderOptions.Channels',key:'Passes.RenderOptions.Channels'}])}
function passOptions15(){const p=pass();passOpt15(p);page15('Pass Options: '+p.name,[{base:'Passes.'+p.name,key:'Passes.Default_Pass',title:'Pass '+p.name,
  own:[{label:'Pass type',get:()=>p.type,set:v=>{p.type=String(v).toLowerCase()||p.type;syncPass()},note:'beauty, depth, ambient, diffuse, rgba matte, white matte or isolate matte'}]},{base:'Passes.'+p.name+'.Main',key:'Passes.Default_Pass.Main',title:'Framebuffer Main'}])}
function rendererOptions15(){page15('Renderer Options',[{base:'Passes.mentalray',key:'Passes.mentalray',note:MRNOTE15,own:[{label:'Ambient level (0-1)',get:()=>SC.amb,set:v=>{const n=+v;if(isFinite(n))SC.amb=Math.max(0,Math.min(1,n))},note:'faces turned from the light are no darker than this (the AfterImage renderer\'s own setting)'}]},
  {base:'Passes.HardwareRenderer',key:'Passes.HardwareRenderer',note:'AfterImage has no hardware renderer: recorded only.'}])}
function inspect15(name){const k=String(name).trim().toLowerCase();if(!k)return false;const ps=SC.passes.find(p=>'passes.'+p.name.toLowerCase()===k);
 if(k==='passes.renderoptions'){sceneOptions15();return true}if(k==='passes.mentalray'||k==='passes.hardwarerenderer'){rendererOptions15();return true}if(ps){SC.cur=SC.passes.indexOf(ps);syncPass();passOptions15();return true}
 const keys=Object.keys(DEF15).filter(q=>!/^Passes\./.test(q)&&(q.toLowerCase()===k||q.toLowerCase().startsWith(k+'.')));if(!keys.length)return false;
 page15(keys[0].split('.')[0]==='preferences'?'Preferences':DEF15[keys[0]].title,keys.filter(q=>DEF15[q].p.length).map(q=>({base:q,key:q,title:q})));return true}
const _cmd15=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').replace(/[. ]+$/,'').trim();
 if(/Render > Render$/.test(P)){if(n==='scene options')return sceneOptions15;if(n==='pass options')return passOptions15;if(n==='renderer options')return rendererOptions15}
 if(/Pass > Edit$/.test(P)&&n==='edit current pass')return passOptions15;
 return _cmd15.apply(this,arguments)};
// the playback menu gains the play control page
const _wire15=wire;wire=function(){const r=_wire15.apply(this,arguments);const pb=$('#pbm');if(pb)pb.onclick=e=>{e.stopPropagation();menuAt(e.target,[(loop?'\u2713 ':'')+'Loop','First Frame','Last Frame','Play / Stop','Play Control...'],k=>{if(/Loop$/.test(k)){loop=!loop;say('Loop '+(loop?'on':'off'))}else if(k==='First Frame')setFrame(range()[0]);else if(k==='Last Frame')setFrame(range()[1]);else if(k==='Play Control...')inspect15('PlayControl');else play(!playing)})};return r};
