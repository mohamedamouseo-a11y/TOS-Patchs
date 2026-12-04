// MCP Center native TOS adapter: original action handlers, scoped DOM, same authenticated API.
export function mountMcp(host,initialTab,onTab){
 if(!host)throw Error('MCP host missing');
 const shadow=host.shadowRoot||host.attachShadow({mode:'open'});shadow.replaceChildren();
 const realDocument=window.document;
 const style=realDocument.createElement('link');style.rel='stylesheet';style.href='/assets/tos-mcp-ui-native-premium-v10-salla-shopify.css';shadow.append(style);
 const shell=realDocument.createElement('div');shell.className='native-shell';shell.dir='rtl';shell.lang='ar';shell.innerHTML='<div id="app"><p class="mcp-loading" role="status">جاري تحميل MCP Center…</p></div><div id="toast" role="status" aria-live="polite"></div>';shadow.append(shell);
 const document={body:shell,querySelector:s=>shadow.querySelector(s),querySelectorAll:s=>shadow.querySelectorAll(s),getElementById:s=>shadow.getElementById(s),createElement:s=>realDocument.createElement(s)};
 let disposed=false,activeTab=initialTab;
 const nativeWebAuthn={};
/* [@simplewebauthn/browser@14.0.0] */
!function(e,t){"object"==typeof exports&&"undefined"!=typeof module?t(exports):"function"==typeof define&&define.amd?define(["exports"],t):t(nativeWebAuthn)}(this,(function(e){"use strict";function t(e){const t=new Uint8Array(e);let n="";for(const e of t)n+=String.fromCharCode(e);return btoa(n).replace(/\+/g,"-").replace(/\//g,"_").replace(/=/g,"")}function n(e){const t=e.replace(/-/g,"+").replace(/_/g,"/"),n=(4-t.length%4)%4,r=t.padEnd(t.length+n,"="),i=atob(r),o=new ArrayBuffer(i.length),a=new Uint8Array(o);for(let e=0;e<i.length;e++)a[e]=i.charCodeAt(e);return o}function r(){return i.stubThis(void 0!==globalThis?.PublicKeyCredential&&"function"==typeof globalThis.PublicKeyCredential)}const i={stubThis:e=>e};function o(e){const{id:t}=e;return{...e,id:n(t),transports:e.transports,type:e.type}}function a(e){return"localhost"===e||/^((xn--[a-z0-9-]+|[a-z0-9]+(-[a-z0-9]+)*)\.)+([a-z]{2,}|xn--[a-z0-9-]+)$/i.test(e)}class s extends Error{constructor({message:e,code:t,cause:n,name:r}){super(e,{cause:n}),Object.defineProperty(this,"code",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),this.name=r??n.name,this.code=t}}const l=new class{constructor(){Object.defineProperty(this,"controller",{enumerable:!0,configurable:!0,writable:!0,value:void 0})}createNewAbortSignal(){if(this.controller){const e=new Error("Cancelling existing WebAuthn API call for new one");e.name="AbortError",this.controller.abort(e)}const e=new AbortController;return this.controller=e,e.signal}cancelCeremony(){if(this.controller){const e=new Error("Manually cancelling existing WebAuthn API call");e.name="AbortError",this.controller.abort(e),this.controller=void 0}}},c=["cross-platform","platform"];function u(e){if(e&&!(c.indexOf(e)<0))return e}function d(e,t){console.warn(`The browser extension that intercepted this WebAuthn API call incorrectly implemented ${e}. You should report this error to them.\n`,t)}function p(){if(!r())return h.stubThis(new Promise((e=>e(!1))));const e=globalThis.PublicKeyCredential;return void 0===e?.isConditionalMediationAvailable?h.stubThis(new Promise((e=>e(!1)))):h.stubThis(e.isConditionalMediationAvailable())}const h={stubThis:e=>e};function f({error:e,options:t}){if("SecurityError"===e.name){return a(globalThis.location.hostname)?new s({message:`The browser does not support Related Origins to enable signals for RP ID "${t.rpID}" on domain "${globalThis.location.hostname}"`,code:"ERROR_INVALID_RP_ID",cause:e}):new s({message:`"${globalThis.location.hostname}" is an invalid domain`,code:"ERROR_INVALID_DOMAIN",cause:e})}if("unknownCredential"===t.signalName){if("TypeError"===e.name)return new s({message:"credentialID is an invalid base64url string",code:"ERROR_SIGNAL_INVALID_ARGUMENT",cause:e})}else if("allAcceptedCredentials"===t.signalName){if("TypeError"===e.name)return new s({message:"userID, or an entry in allAcceptedCredentialIDs, is an invalid base64url string",code:"ERROR_SIGNAL_INVALID_ARGUMENT",cause:e})}else if("currentUserDetails"===t.signalName&&"TypeError"===e.name)return new s({message:"userID is an invalid base64url string",code:"ERROR_SIGNAL_INVALID_ARGUMENT",cause:e});return new s({message:e.message,code:"ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",cause:e})}async function g(){if("function"==typeof PublicKeyCredential.getClientCapabilities){const e=await PublicKeyCredential.getClientCapabilities();let t=w(e.userVerifyingPlatformAuthenticator);if("unknown"===t&&"function"==typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable){t=await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()?"supported":"unsupported"}let n=w(e.conditionalGet);if("unknown"===n&&"function"==typeof PublicKeyCredential.isConditionalMediationAvailable){n=await PublicKeyCredential.isConditionalMediationAvailable()?"supported":"unsupported"}return b.stubThis({conditionalCreate:w(e.conditionalCreate),conditionalGet:n,hybridTransport:w(e.hybridTransport),passkeyPlatformAuthenticator:w(e.passkeyPlatformAuthenticator),userVerifyingPlatformAuthenticator:t,relatedOrigins:w(e.relatedOrigins),signalAllAcceptedCredentials:w(e.signalAllAcceptedCredentials),signalCurrentUserDetails:w(e.signalCurrentUserDetails),signalUnknownCredential:w(e.signalUnknownCredential)})}return b.stubThis({conditionalCreate:"unknown",conditionalGet:"unknown",hybridTransport:"unknown",passkeyPlatformAuthenticator:"unknown",userVerifyingPlatformAuthenticator:"unknown",relatedOrigins:"unknown",signalAllAcceptedCredentials:"unknown",signalCurrentUserDetails:"unknown",signalUnknownCredential:"unknown"})}function w(e){if(!0===e)return"supported";if(!1===e)return"unsupported";if(void 0===e)return"unknown";throw new Error("Unexpected capability value:",e)}const b={stubThis:e=>e};e.WebAuthnAbortService=l,e.WebAuthnError=s,e._browserSupportsWebAuthnAutofillInternals=h,e._browserSupportsWebAuthnInternals=i,e._getBrowserCapabilitiesInternals=b,e.base64URLStringToBuffer=n,e.browserSupportsPasskeys=async function(){if(!r())return new Promise((e=>e(!1)));const e=await g(),{passkeyPlatformAuthenticator:t,userVerifyingPlatformAuthenticator:n,hybridTransport:i}=e;return"supported"===t||"supported"===i||"supported"===n},e.browserSupportsWebAuthn=r,e.browserSupportsWebAuthnAutofill=p,e.bufferToBase64URLString=t,e.getBrowserCapabilities=g,e.platformAuthenticatorIsAvailable=function(){return r()?PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable():new Promise((e=>e(!1)))},e.sendSignal=async function(e){const{signalName:t}=e;if("unknownCredential"===t)return async function(e){const t=globalThis.PublicKeyCredential;if("function"!=typeof t.signalUnknownCredential)throw new Error("This browser does not support PublicKeyCredential.signalUnknownCredential()");try{await t.signalUnknownCredential({rpId:e.rpID,credentialId:e.credentialID})}catch(t){throw f({error:t,options:e})}return}(e);if("allAcceptedCredentials"===t)return async function(e){const t=globalThis.PublicKeyCredential;if("function"!=typeof t.signalAllAcceptedCredentials)throw new Error("This browser does not support PublicKeyCredential.signalAllAcceptedCredentials()");try{await t.signalAllAcceptedCredentials({rpId:e.rpID,userId:e.userID,allAcceptedCredentialIds:e.allAcceptedCredentialIDs})}catch(t){throw f({error:t,options:e})}return}(e);if("currentUserDetails"===t)return async function(e){const t=globalThis.PublicKeyCredential;if("function"!=typeof t.signalCurrentUserDetails)throw new Error("This browser does not support PublicKeyCredential.signalCurrentUserDetails()");try{await t.signalCurrentUserDetails({rpId:e.rpID,userId:e.userID,name:e.userName,displayName:e.userDisplayName??""})}catch(t){throw f({error:t,options:e})}return}(e);throw new Error(`Received unrecognized signalName "${e.signalName}"`)},e.startAuthentication=async function(e){!e.optionsJSON&&e.challenge&&(console.warn("startAuthentication() was not called correctly. It will try to continue with the provided options, but this call should be refactored to use the expected call structure instead. See https://simplewebauthn.dev/docs/packages/browser#typeerror-cannot-read-properties-of-undefined-reading-challenge for more information."),e={optionsJSON:e});const{optionsJSON:i,useBrowserAutofill:c=!1,verifyBrowserAutofillInput:d=!0}=e;if(!r())throw new Error("WebAuthn is not supported in this browser");let h;0!==i.allowCredentials?.length&&(h=i.allowCredentials?.map(o));const f={...i,challenge:n(i.challenge),allowCredentials:h},g={};if(c){if(!await p())throw Error("Browser does not support WebAuthn autofill");if(document.querySelectorAll("input[autocomplete$='webauthn']").length<1&&d)throw Error('No <input> with "webauthn" as the only or last value in its `autocomplete` attribute was detected');g.mediation="conditional",f.allowCredentials=[]}let w;g.publicKey=f,g.signal=l.createNewAbortSignal();try{w=await navigator.credentials.get(g)}catch(e){throw function({error:e,options:t}){const{publicKey:n}=t;if(!n)throw Error("options was missing required publicKey property");if("AbortError"===e.name){if(t.signal instanceof AbortSignal)return new s({message:"Authentication ceremony was sent an abort signal",code:"ERROR_CEREMONY_ABORTED",cause:e})}else{if("NotAllowedError"===e.name)return new s({message:e.message,code:"ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",cause:e});if("SecurityError"===e.name){const t=globalThis.location.hostname;if(!a(t))return new s({message:`${globalThis.location.hostname} is an invalid domain`,code:"ERROR_INVALID_DOMAIN",cause:e});if(n.rpId!==t)return new s({message:`The RP ID "${n.rpId}" is invalid for this domain`,code:"ERROR_INVALID_RP_ID",cause:e})}else if("UnknownError"===e.name)return new s({message:"The authenticator was unable to process the specified options, or could not create a new assertion signature",code:"ERROR_AUTHENTICATOR_GENERAL_ERROR",cause:e})}return e}({error:e,options:g})}if(!w)throw new Error("Authentication was not completed");const{id:b,rawId:A,response:R,type:m}=w;let y;return R.userHandle&&(y=t(R.userHandle)),{id:b,rawId:t(A),response:{authenticatorData:t(R.authenticatorData),clientDataJSON:t(R.clientDataJSON),signature:t(R.signature),userHandle:y},type:m,clientExtensionResults:w.getClientExtensionResults(),authenticatorAttachment:u(w.authenticatorAttachment)}},e.startRegistration=async function(e){!e.optionsJSON&&e.challenge&&(console.warn("startRegistration() was not called correctly. It will try to continue with the provided options, but this call should be refactored to use the expected call structure instead. See https://simplewebauthn.dev/docs/packages/browser#typeerror-cannot-read-properties-of-undefined-reading-challenge for more information."),e={optionsJSON:e});const{optionsJSON:i,useAutoRegister:c=!1}=e;if(!r())throw new Error("WebAuthn is not supported in this browser");const p={...i,challenge:n(i.challenge),user:{...i.user,id:n(i.user.id)},excludeCredentials:i.excludeCredentials?.map(o)},h={};let f;c&&(h.mediation="conditional"),h.publicKey=p,h.signal=l.createNewAbortSignal();try{f=await navigator.credentials.create(h)}catch(e){throw function({error:e,options:t}){const{publicKey:n}=t;if(!n)throw Error("options was missing required publicKey property");if("AbortError"===e.name){if(t.signal instanceof AbortSignal)return new s({message:"Registration ceremony was sent an abort signal",code:"ERROR_CEREMONY_ABORTED",cause:e})}else if("ConstraintError"===e.name){if(!0===n.authenticatorSelection?.requireResidentKey)return new s({message:"Discoverable credentials were required but no available authenticator supported it",code:"ERROR_AUTHENTICATOR_MISSING_DISCOVERABLE_CREDENTIAL_SUPPORT",cause:e});if("conditional"===t.mediation&&"required"===n.authenticatorSelection?.userVerification)return new s({message:"User verification was required during automatic registration but it could not be performed",code:"ERROR_AUTO_REGISTER_USER_VERIFICATION_FAILURE",cause:e});if("required"===n.authenticatorSelection?.userVerification)return new s({message:"User verification was required but no available authenticator supported it",code:"ERROR_AUTHENTICATOR_MISSING_USER_VERIFICATION_SUPPORT",cause:e})}else{if("InvalidStateError"===e.name)return new s({message:"The authenticator was previously registered",code:"ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED",cause:e});if("NotAllowedError"===e.name)return new s({message:e.message,code:"ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",cause:e});if("NotSupportedError"===e.name)return 0===n.pubKeyCredParams.filter((e=>"public-key"===e.type)).length?new s({message:'No entry in pubKeyCredParams was of type "public-key"',code:"ERROR_MALFORMED_PUBKEYCREDPARAMS",cause:e}):new s({message:"No available authenticator supported any of the specified pubKeyCredParams algorithms",code:"ERROR_AUTHENTICATOR_NO_SUPPORTED_PUBKEYCREDPARAMS_ALG",cause:e});if("SecurityError"===e.name){const t=globalThis.location.hostname;if(!a(t))return new s({message:`${globalThis.location.hostname} is an invalid domain`,code:"ERROR_INVALID_DOMAIN",cause:e});if(n.rp.id!==t)return new s({message:`The RP ID "${n.rp.id}" is invalid for this domain`,code:"ERROR_INVALID_RP_ID",cause:e})}else if("TypeError"===e.name){if(n.user.id.byteLength<1||n.user.id.byteLength>64)return new s({message:"User ID was not between 1 and 64 characters",code:"ERROR_INVALID_USER_ID_LENGTH",cause:e})}else if("UnknownError"===e.name)return new s({message:"The authenticator was unable to process the specified options, or could not create a new credential",code:"ERROR_AUTHENTICATOR_GENERAL_ERROR",cause:e})}return e}({error:e,options:h})}if(!f)throw new Error("Registration was not completed");const{id:g,rawId:w,response:b,type:A}=f;let R,m,y,E;if("function"==typeof b.getTransports&&(R=b.getTransports()),"function"==typeof b.getPublicKeyAlgorithm)try{m=b.getPublicKeyAlgorithm()}catch(e){d("getPublicKeyAlgorithm()",e)}if("function"==typeof b.getPublicKey)try{const e=b.getPublicKey();null!==e&&(y=t(e))}catch(e){d("getPublicKey()",e)}if("function"==typeof b.getAuthenticatorData)try{E=t(b.getAuthenticatorData())}catch(e){d("getAuthenticatorData()",e)}return{id:g,rawId:t(w),response:{attestationObject:t(b.attestationObject),clientDataJSON:t(b.clientDataJSON),transports:R,publicKeyAlgorithm:m,publicKey:y,authenticatorData:E},type:A,clientExtensionResults:f.getClientExtensionResults(),authenticatorAttachment:u(f.authenticatorAttachment)}}}));

'use strict';
/* GTM tab in existing admin panel. No credentials are returned by API. */
function gtmPanel(){
 const s=current.gtm||{}, connected=!!s.connected, configured=!!s.configured;
 const redirect=esc(s.redirectUri||'https://tos.tamiyouz.com/mcp-center/api/gtm/callback');
 return [
 '<section class="gtm-hero panel"><div><span class="eyebrow">GOOGLE TAG MANAGER · MCP</span><h2>إدارة Google Tag Manager من ChatGPT</h2><p>اربط حساب GTM من المتصفح، وفعّل إدارة كاملة للتعديل والإصدارات والنشر والحذف عبر موافقة Google الجديدة.</p>',
 '<div class="gtm-badges"><span class="tag '+(connected?'green':'')+'">'+(connected?'● حساب Google متصل':configured?'◔ بيانات OAuth محفوظة':s.clientId?'◔ Client ID محفوظ — أضف Client Secret':'○ لم يتم الإعداد')+'</span><span class="tag">'+(s.fullAccess?'FULL ACCESS':'READ ONLY — يتطلب تفويضًا جديدًا')+'</span><span class="tag">'+(s.fullAccess?'104 MCP TOOLS · FULL ACCESS':'104 TOOLS بعد التفويض الكامل · 16 قراءة فقط')+'</span></div></div><div class="gtm-orb">GTM</div></section>',
 '<div class="gtm-grid">',
 '<section class="panel"><div class="panel-head"><div><h2>1 · Google Cloud</h2><p>فعّل API وأنشئ OAuth Client نوع Web application.</p></div></div><div class="panel-body gtm-body">',
 '<a class="btn" href="https://console.cloud.google.com/apis/library/tagmanager.googleapis.com" target="_blank" rel="noopener noreferrer">Tag Manager API ↗</a>',
 '<a class="btn" href="https://console.cloud.google.com/auth/clients" target="_blank" rel="noopener noreferrer">OAuth Clients ↗</a>',
 '<label class="gtm-label">Authorized redirect URI</label><div class="gtm-copy"><code dir="ltr" id="gtm-redirect">'+redirect+'</code><button class="btn tiny" id="gtm-copy-redirect">نسخ</button></div>',
 '<p class="muted small">أضف الرابط بنفس الكتابة في Google OAuth Client. لو التطبيق في Testing، ضيف إيميلك في Test Users.</p></div></section>',
 '<section class="panel"><div class="panel-head"><div><h2>2 · بيانات OAuth</h2><p>ارفع ملف JSON أو أدخل Client ID وClient Secret.</p></div></div>',
 '<form id="gtm-credentials" class="panel-body gtm-body"><label class="gtm-label" for="gtm-json">OAuth JSON — Web application</label>',
 '<input class="control" type="file" accept=".json,application/json" id="gtm-json"><span class="muted small">أو أدخل البيانات يدويًا:</span>',
 '<label class="gtm-label" for="gtm-client-id">Client ID</label><input class="control" id="gtm-client-id" dir="ltr" autocomplete="off" value="'+esc(s.clientId||'')+'" placeholder="...apps.googleusercontent.com">',
 '<label class="gtm-label" for="gtm-client-secret">Client Secret</label><input class="control" id="gtm-client-secret" type="password" autocomplete="new-password" dir="ltr" placeholder="السر لا يُعرض بعد الحفظ">',
 '<button class="btn btn-gold" type="submit" id="gtm-save">حفظ البيانات بأمان</button><p class="muted small">تُحفظ البيانات في ملفات بصلاحيات مقيدة، ولا تظهر في الواجهة بعد الحفظ.</p></form></section>',
 '<section class="panel"><div class="panel-head"><div><h2>3 · ربط حساب Google</h2><p>تفويض Google الرسمي بصلاحية قراءة GTM.</p></div></div><div class="panel-body gtm-body">',
 '<div class="gtm-connect-state">'+(s.fullAccess?'✓ صلاحيات GTM الكاملة مفعّلة':connected?'التفويض الحالي قراءة فقط — اضغط إعادة الربط لمنح صلاحيات Google السبع':configured?'جاهز للتفويض':'احفظ البيانات أولًا')+'</div>',
 '<button class="btn btn-gold" id="gtm-authorize" '+(!configured?'disabled':'')+'>'+(s.fullAccess?'تجديد تفويض Google الكامل':connected?'ترقية تفويض Google إلى Full Access':'ربط حساب Google')+'</button>',
 (connected?'<button class="btn" id="gtm-test">اختبر قراءة الحسابات</button><button class="btn" id="gtm-disconnect">فصل حساب Google</button>':''),
 '<p class="muted small">سيطلب Google نطاقات القراءة والتعديل والإصدارات والنشر والحذف وإدارة الحسابات والمستخدمين (7 Scopes). لا يتم إجراء أي تعديل خلال عملية التفويض.</p></div></section>',
 '<section class="panel"><div class="panel-head"><div><h2>4 · ربط ChatGPT</h2><p>رابط MCP مستقل مخصص للحساب.</p></div></div><div class="panel-body gtm-body">',
 '<button class="btn btn-gold" id="gtm-existing-mcp" '+(!connected?'disabled':'')+'>إدارة صلاحيات Tamiyouz Test الحالية</button>',
 '<p class="muted small">من اتصالات ChatGPT OAuth، افتح تفويض Tamiyouz Test، واختر الصلاحيات: قراءة، تعديل، نشر، حذف، إدارة. لا تحتاج Plugin جديدة. لن تعمل صلاحيات الكتابة حتى موافقة Google الجديدة.</p>',
 (connected?'<p class="muted small">آخر تفويض: '+esc(s.connectedAt?new Date(s.connectedAt).toLocaleString('ar-EG'):'—')+'</p>':''),
 '</div></section></div>'
 ].join('');
}
function wireGtmPanel(){
 if($('#gtm-copy-redirect'))$('#gtm-copy-redirect').onclick=async()=>{
  try{await navigator.clipboard.writeText(current.gtm?.redirectUri||'https://tos.tamiyouz.com/mcp-center/api/gtm/callback');toast('تم نسخ الرابط')}catch{toast('انسخ الرابط يدويًا',true)}
 };
 if($('#gtm-credentials'))$('#gtm-credentials').onsubmit=async e=>{
  e.preventDefault();const button=$('#gtm-save');button.disabled=true;
  let data={clientId:$('#gtm-client-id').value.trim(),clientSecret:$('#gtm-client-secret').value};
  try{
   const file=$('#gtm-json').files[0];
   if(file){if(file.size>18000)throw Error('ملف OAuth أكبر من 18KB');data={credentialsJson:await file.text()};}
   await api('/api/gtm/credentials',data);
   $('#gtm-client-secret').value='';$('#gtm-json').value='';data={};
   toast('تم حفظ بيانات Google OAuth');await refresh();tab='gtm';render();
  }catch(error){toast(error.message,true)}finally{data={};button.disabled=false}
 };
 if($('#gtm-authorize'))$('#gtm-authorize').onclick=async()=>{
  const button=$('#gtm-authorize');button.disabled=true;
  try{const r=await api('/api/gtm/authorize',{});window.top.location.assign(r.url)}
  catch(error){toast(error.message,true);button.disabled=false}
 };
 if($('#gtm-test'))$('#gtm-test').onclick=async()=>{
  const button=$('#gtm-test');button.disabled=true;
  try{const r=await api('/api/gtm/test',{});toast('اختبار ناجح: '+r.accountCount+' حساب GTM متاح')}
  catch(error){toast(error.message,true)}finally{button.disabled=false}
 };
 if($('#gtm-disconnect'))$('#gtm-disconnect').onclick=async()=>{
  if(!confirm('فصل Google سيوقف وصول روابط GTM MCP. هل تريد المتابعة؟'))return;
  try{await api('/api/gtm/disconnect',{});toast('تم فصل حساب Google');await refresh();tab='gtm';render()}catch(error){toast(error.message,true)}
 };
 if($('#gtm-existing-mcp'))$('#gtm-existing-mcp').onclick=()=>{
     tab='oauth';render();toast('اختار اتصال Tamiyouz Test من التفويضات واضغط تعديل الصلاحيات، ثم فعّل GTM — قراءة فقط');
   };
   /*
 if($('#gtm-create-mcp'))$('#gtm-create-mcp').onclick=async()=>{
  const button=$('#gtm-create-mcp');button.disabled=true;
  try{const r=await api('/api/gtm/profile',{});await refresh();tab='gtm';render();showLink(r.newUrl)}
  catch(error){toast(error.message,true)}finally{button.disabled=false}
 };
 */
}

'use strict';
function youtubePanel(){
 const s=current.youtube||{},connected=!!s.connected,configured=!!s.configured;
 const redirect=esc(s.redirectUri||'https://tos.tamiyouz.com/mcp-center/api/youtube/callback');
 const targetId='UCBJcwqoWrX9c7tjvUHqNQLA';
 const channels=Array.isArray(s.channels)?s.channels:[];
 const targetConnected=channels.some(c=>c.channelId===targetId);
 const connectedOptions=channels.map(c=>'<label class="check" style="display:flex;align-items:center;gap:10px;padding:12px;border:1px solid var(--border,#334459);border-radius:10px;margin:8px 0"><input class="youtube-enabled-check" type="checkbox" value="'+esc(c.channelId)+'" '+(c.enabled?'checked':'')+'><span><strong>'+esc(c.channelName||'YouTube Channel')+'</strong><small style="display:block" dir="ltr">'+esc(c.channelId)+'</small></span><span class="tag '+(c.enabled?'green':'')+'">'+(c.enabled?'مفعلة':'غير مفعلة')+'</span></label>').join('');
 return [
 '<section class="gtm-hero panel"><div><span class="eyebrow">TAMIYOUZ YOUTUBE · EXISTING MCP</span><h2>إدارة YouTube من Tamiyouz Integrations</h2>',
 '<p>بحث وتحليلات، وتعديل الفيديوهات، والجدولة والنشر بنفس اتصال ChatGPT. النشر والحذف بصلاحيات مستقلة.</p>',
 '<div class="gtm-badges"><span class="tag '+(connected?'green':'')+'">'+(connected?'● قناة متصلة':configured?'◔ بيانات OAuth محفوظة':'○ ربط Google مطلوب')+'</span>',
 '<span class="tag">15 YOUTUBE TOOLS</span><span class="tag">'+(connected?esc(s.channelName||'YouTube Channel'):'Not Connected')+'</span></div></div>',
 '<div class="gtm-orb" style="font-size:22px">▶</div></section>',
 '<div class="gtm-grid">',
 '<section class="panel"><div class="panel-head"><div><h2>1 · Google APIs</h2><p>فعّل APIs وأنشئ OAuth Web client في Google Cloud.</p></div></div>',
 '<div class="panel-body gtm-body">',
 '<a class="btn" href="https://console.cloud.google.com/apis/library/youtube.googleapis.com" target="_blank" rel="noopener noreferrer">YouTube Data API v3 ↗</a>',
 '<a class="btn" href="https://console.cloud.google.com/apis/library/youtubeanalytics.googleapis.com" target="_blank" rel="noopener noreferrer">YouTube Analytics API ↗</a>',
 '<a class="btn" href="https://console.cloud.google.com/auth/clients" target="_blank" rel="noopener noreferrer">OAuth Clients ↗</a>',
 '<label class="gtm-label">Authorized Redirect URI</label>',
 '<div class="gtm-copy"><code dir="ltr" id="youtube-redirect" style="overflow-wrap:anywhere">'+redirect+'</code><button type="button" class="btn tiny" id="youtube-copy-uri">نسخ</button></div>',
 '<p class="muted small">أضف Redirect URI كما هو في Google OAuth Web Client. لو التطبيق Testing، أضف بريدك ضمن Test Users.</p></div></section>',
 '<section class="panel"><div class="panel-head"><div><h2>2 · بيانات Google OAuth</h2><p>أدخل Client ID وClient Secret أو JSON من Google Cloud.</p></div></div>',
 '<div class="panel-body gtm-body"><form id="youtube-credentials-form" autocomplete="off">',
 '<label class="gtm-label" for="youtube-client-id">Client ID</label>',
 '<input id="youtube-client-id" class="control" dir="ltr" autocomplete="off" placeholder="'+esc(s.clientHint||'xxxx.apps.googleusercontent.com')+'">',
 '<label class="gtm-label" for="youtube-client-secret">Client Secret</label>',
 '<input id="youtube-client-secret" class="control" type="password" dir="ltr" autocomplete="new-password" placeholder="Secret — محفوظ على السيرفر فقط">',
 '<label class="gtm-label" for="youtube-json">أو JSON من Google Cloud</label>',
 '<textarea id="youtube-json" class="control" dir="ltr" rows="3" placeholder="Google OAuth Web client JSON" spellcheck="false"></textarea>',
 '<p class="muted small">لن تظهر الأسرار مرة ثانية في ChatGPT أو لوحة التحكم.</p>',
 '<button type="submit" class="btn btn-gold">حفظ بيانات OAuth</button></form></div></section></div>',
 '<section class="panel" style="margin-top:18px" id="youtube-channels-card"><div class="panel-head"><div><h2>3 · تفعيل أكثر من قناة YouTube</h2><p>اختَر أي عدد من القنوات المتصلة بعلامة صح. القنوات المحددة كلها متاحة في نفس الوقت، ولكل قناة تفويض OAuth مستقل.</p></div></div>',
 '<div class="panel-body"><label class="gtm-label">اختار القنوات المفعلة معًا (يمكن اختيار أكثر من قناة)</label>',
 channels.length
  ?'<div id="youtube-enabled-list">'+connectedOptions+'<div class="actions" style="gap:8px;flex-wrap:wrap"><button class="btn tiny" type="button" id="youtube-select-all">تحديد الكل</button><button class="btn tiny" type="button" id="youtube-clear-all">إلغاء التحديد</button><button class="btn btn-gold" type="button" id="youtube-save-channels">حفظ القنوات المفعّلة</button></div></div>'
  :'<div class="empty">لسه مفيش قنوات تم ربطها؛ اربط واحدة من قسم Google أدناه.</div>',
 '<p class="muted small">داخل أدوات ChatGPT يظهر معرّف channel_id لكل قناة. عند التعديل أو النشر أو الحذف لازم تحدد القناة المستهدفة صراحةً؛ تعدد القنوات لا يعني النشر عليها كلها. لا يمكنك تفعيل قناة لم تمنحها Google OAuth.</p>',
 '<div style="border-top:1px solid var(--border,#334459);margin-top:16px;padding-top:16px">',
 '<h3 style="font-size:16px;margin-bottom:8px">القناة المطلوبة لمقالات تميز</h3>',
 '<p class="muted small"><a href="https://www.youtube.com/@AhmedMoustafatamiyouz" target="_blank" rel="noopener noreferrer">youtube.com/@AhmedMoustafatamiyouz</a> · <code dir="ltr">UCBJcwqoWrX9c7tjvUHqNQLA</code></p>',
 '<span class="tag '+(targetConnected?'green':'red')+'">'+(targetConnected?'القناة مضافة ضمن التفويضات':'القناة لسه مش مربوطة بالـMCP')+'</span>',
 '<p class="muted small" style="margin-top:12px">لو مش ظاهرة في القائمة، اضغط إضافة قناة عبر Google بالأسفل. Google لازم يوافق على القناة الصحيحة؛ مجرد إدخال Channel ID لا يمنح حق النشر عليها.</p>',
 '</div></div></section>',
 '<section class="panel" style="margin-top:18px"><div class="panel-head"><div><h2>4 · إضافة قناة أو إعادة تفويض Google</h2><p>أضف حسابًا أو قناة إضافية من Google من غير ما تفصل أي قناة متصلة سابقًا.</p></div></div>',
 '<div class="panel-body">',
 '<label class="gtm-label" for="youtube-target-channel">معرّف القناة المراد ربطها (للتأكد من اختيار القناة الصحيحة)</label>',
 '<input class="control" id="youtube-target-channel" dir="ltr" value="'+targetId+'" placeholder="UCxxxxxxxxxxxxxxxxxxxxxx">',
 '<p class="muted small">لو بتحاول تربط قناة أخرى، اكتب Channel ID الخاص بها. سيُرفض ربط قناة مختلفة بالخطأ، مع الاحتفاظ بالقناة القديمة. يمكنك إفراغ الحقل إذا لم تكن تعرف المعرّف.</p>',
 '<div class="actions" style="gap:12px;flex-wrap:wrap">',
 '<button type="button" class="btn btn-gold" id="youtube-authorize" '+(!configured?'disabled':'')+'>'+(connected?'إضافة / إعادة تفويض قناة عبر Google':'ربط حساب YouTube مع Google')+'</button>',
 '<button type="button" class="btn" id="youtube-test" '+(!connected?'disabled':'')+'>اختبار القناة</button>',
 '<button type="button" class="btn tiny" id="youtube-disconnect" '+(!connected?'disabled':'')+'>فصل القناة النشطة</button>',
 '</div><p class="muted small" style="margin-top:18px">الحالة: '+(connected?'متصل — '+esc(s.channelName||'YouTube')+' / '+esc(s.channelId||''):'لا توجد قناة متصلة')+'.</p>',
 '<p class="muted small">بعد الربط: اعمل Reconnect لاتصال Tamiyouz Integrations داخل ChatGPT واختر YouTube: read / write / publish / delete بحسب الحاجة. التفويضات القديمة لن تحصل على صلاحيات جديدة تلقائيًا.</p>',
 '</div></section>'
 ].join('');
}
function wireYoutubePanel(){
 const f=document.querySelector('#youtube-credentials-form');if(!f)return;
 document.querySelector('#youtube-copy-uri').onclick=async()=>{
  try{await navigator.clipboard.writeText(document.querySelector('#youtube-redirect').textContent);toast('تم نسخ Redirect URI')}
  catch{toast('اختر النص وانسخه',true)}
 };
 f.onsubmit=async e=>{
  e.preventDefault();
  const id=f.querySelector('#youtube-client-id').value.trim(),secret=f.querySelector('#youtube-client-secret').value.trim(),json=f.querySelector('#youtube-json').value.trim();
  const btn=f.querySelector('button[type=submit]');btn.disabled=true;
  try{
   await api('/api/youtube/credentials',{clientId:id,clientSecret:secret,credentialsJson:json});
   f.querySelector('#youtube-client-secret').value='';f.querySelector('#youtube-json').value='';
   toast('تم حفظ بيانات YouTube OAuth على السيرفر');await refresh();
  }catch(err){toast(err.message,true)}finally{btn.disabled=false}
 };
 document.querySelector('#youtube-authorize').onclick=async()=>{
  try{
   const expectedChannelId=document.querySelector('#youtube-target-channel')?.value.trim()||'';
   const r=await api('/api/youtube/authorize',{expectedChannelId});
   if(!r.url||!r.url.startsWith('https://accounts.google.com/'))throw Error('Invalid Google OAuth URL');
   window.top.location.assign(r.url);
  }catch(e){toast(e.message,true)}
 };
 const multiButton=document.querySelector('#youtube-save-channels');
 if(multiButton){
  const boxes=()=>[...document.querySelectorAll('.youtube-enabled-check')];
  document.querySelector('#youtube-select-all').onclick=()=>boxes().forEach(c=>c.checked=true);
  document.querySelector('#youtube-clear-all').onclick=()=>boxes().forEach(c=>c.checked=false);
  multiButton.onclick=async()=>{
   const channelIds=boxes().filter(x=>x.checked).map(x=>x.value);
   if(!channelIds.length){toast('حدد قناة واحدة على الأقل',true);return}
   multiButton.disabled=true;
   try{
    await api('/api/youtube/enabled',{channelIds});
    toast('تم تفعيل '+channelIds.length+' قناة YouTube معًا');await refresh();
   }catch(e){toast(e.message,true)}
   finally{multiButton.disabled=false}
  };
 }
 document.querySelector('#youtube-test').onclick=async()=>{
  try{const r=await api('/api/youtube/test',{});toast('تم الاتصال بقناة '+(r.youtube?.channelName||'YouTube'))}
  catch(e){toast(e.message,true)}
 };
 document.querySelector('#youtube-disconnect').onclick=async()=>{
  if(!confirm('تأكيد فصل القناة النشطة؟ القنوات الأخرى وتوصيلات SSH وFTP وGTM لن تتأثر.'))return;
  try{await api('/api/youtube/disconnect',{});toast('تم فصل YouTube');await refresh()}
  catch(e){toast(e.message,true)}
 };
}

'use strict';
function contraPanel(){
 const c=current.contra||{service:'offline',connected:false,mode:'read-only',toolCount:0};
 const status=c.connected?'متصل بحساب Contra':c.service==='online'?'الخدمة جاهزة — لم يتم تفويض حساب Contra':'الخدمة غير متاحة';
 const profiles=(current.profiles||[]).filter(x=>x.type==='contra');
 return '<section class="panel"><div class="panel-head"><div><span class="eyebrow">CONTRA · ISOLATED MCP CONNECTOR</span><h2>Contra MCP</h2><p>اتصال OAuth مستقل على سيرفر الشامل. أدوات القراءة فقط متاحة للـAI، وأوامر التعديل والإرسال مقفولة.</p></div><span class="tag '+(c.connected?'green':'')+'">'+esc(status)+'</span></div>'+
 '<div class="panel-body"><div class="select-grid"><div class="profile-card"><h3>حالة الخدمة</h3><p class="muted">'+esc(c.service||'unknown')+'</p><span class="tag">Bridge / Unix Socket</span></div>'+
 '<div class="profile-card"><h3>Contra OAuth</h3><p class="muted">'+(c.connected?'تم ربط الحساب':'لم يتم ربط الحساب بعد')+'</p><span class="tag">'+esc(c.mode||'read-only')+'</span></div>'+
 '<div class="profile-card"><h3>الأدوات المتاحة</h3><p style="font-size:30px;font-weight:bold">'+Number(c.toolCount||39)+'</p><span class="tag">قراءة فقط</span></div></div>'+
 '<div class="modal-actions" style="flex-wrap:wrap;margin-top:18px">'+
 '<button class="btn btn-gold" id="contra-connect">'+(c.connected?'إعادة تفويض Contra':'ربط حساب Contra')+'</button>'+
 '<button class="btn" id="contra-test" '+(!c.connected?'disabled':'')+'>اختبار واكتشاف الأدوات</button>'+
 '<button class="btn" id="contra-create" '+(!c.connected||!c.toolCount?'disabled':'')+'>إنشاء رابط ChatGPT</button>'+
 '<button class="btn btn-ghost" id="contra-refresh">تحديث الحالة</button>'+
 (c.connected?'<button class="btn btn-danger" id="contra-disconnect">فصل Contra وإلغاء روابطها</button>':'')+
 '</div>'+
 (c.lastError?'<div class="form-note">آخر خطأ: '+esc(c.lastError)+'</div>':'')+
 (c.lastTest?'<p class="muted small" style="margin-top:12px">آخر فحص: '+esc(c.lastTest.at)+' — أدوات Contra: '+Number(c.lastTest.total)+'، المسموح للقراءة: '+Number(c.lastTest.readOnly)+'</p>':'')+
 '</div></section>'+
 '<section class="panel"><div class="panel-head"><div><h2>ChatGPT Access Profiles</h2><p>كل رابط يُعرض مرة واحدة عند الإنشاء، ويمكن إلغاؤه من قسم AI Access. جميعها للقراءة فقط.</p></div></div><div class="panel-body">'+
 (profiles.length?profiles.map(p=>'<div class="profile-card"><h3>'+esc(p.name)+'</h3><p class="muted">'+Number(p.allowedTools.length)+' أداة — '+esc(p.createdAt.slice(0,10))+'</p><button class="btn tiny" data-contra-rotate="'+esc(p.id)+'">إعادة إصدار الرابط</button> <button class="btn tiny btn-danger" data-contra-delete="'+esc(p.id)+'">إلغاء الرابط</button></div>').join(''):'<div class="empty">لسه مفيش رابط MCP خاص بـ Contra. ابدأ بالربط والاختبار.</div>')+
 '</div></section>';
}
function contraDisplayUrl(url,title){
 showModal(title,'<div class="field"><label>ChatGPT MCP URL — احفظه الآن، هيظهر مرة واحدة فقط</label><input id="contra-url" class="control" dir="ltr" readonly></div><p class="form-note">الرابط ده بمثابة كلمة مرور للوصول إلى أدوات Contra للقراءة فقط، متشاركوش مع أي حد.</p><div class="modal-actions"><button class="btn btn-gold" id="contra-copy-url">نسخ الرابط</button><button class="btn btn-ghost" id="contra-done">إغلاق</button></div>');
 $('#contra-url').value=url;
 $('#contra-copy-url').onclick=async()=>{try{await navigator.clipboard.writeText(url);toast('تم نسخ رابط Contra MCP')}catch{$('#contra-url').select();toast('انسخ الرابط من الحقل')}};
 $('#contra-done').onclick=closeModal;
}
function wireContraPanel(){
 const on=(id,fn)=>{const el=$('#'+id);if(el)el.onclick=fn;};
 on('contra-connect',async()=>{
  const b=$('#contra-connect');b.disabled=true;
  try{const r=await api('/api/contra/start',{});if(!r.authorizeUrl||!r.authorizeUrl.startsWith('https://contra.com/'))throw Error('OAuth URL غير صالح');window.top.location.assign(r.authorizeUrl)}
  catch(e){toast(e.message,true);b.disabled=false}
 });
 on('contra-test',async()=>{
  const b=$('#contra-test');b.disabled=true;
  try{const r=await api('/api/contra/test',{});toast('تم فحص '+(r.lastTest?.total||0)+' أداة، المسموح بالقراءة '+(r.toolCount||0));await refresh()}
  catch(e){toast(e.message,true);b.disabled=false}
 });
 on('contra-create',async()=>{
  const b=$('#contra-create');b.disabled=true;
  try{const r=await api('/api/contra/profile',{});await refresh();contraDisplayUrl(r.newUrl,'Contra · ChatGPT MCP')}
  catch(e){toast(e.message,true);b.disabled=false}
 });
 on('contra-refresh',()=>refresh());
 on('contra-disconnect',async()=>{
  if(!confirm('سيتم فصل حساب Contra وإلغاء جميع روابط ChatGPT الخاصة به. هل أنت متأكد؟'))return;
  try{await api('/api/contra/disconnect',{});await refresh();toast('تم فصل Contra وإلغاء الروابط')}
  catch(e){toast(e.message,true)}
 });
 document.querySelectorAll('[data-contra-rotate]').forEach(el=>el.onclick=async()=>{
  if(!confirm('إعادة إصدار الرابط ستلغي الرابط القديم. متابعة؟'))return;
  try{const r=await api('/api/profile/rotate',{id:el.dataset.contraRotate});await refresh();contraDisplayUrl(r.newUrl,'Contra · رابط جديد')}
  catch(e){toast(e.message,true)}
 });
 document.querySelectorAll('[data-contra-delete]').forEach(el=>el.onclick=async()=>{
  if(!confirm('إلغاء هذا الرابط نهائيًا؟'))return;
  try{await api('/api/profile/delete',{id:el.dataset.contraDelete});await refresh();toast('تم إلغاء الرابط')}
  catch(e){toast(e.message,true)}
 });
}

'use strict';
// Passkey UI for Tamiyouz MCP Control Center.
async function passkeyRequest(endpoint,data,needsSession=false){
 const headers={'content-type':'application/json'};
 if(needsSession)headers['x-csrf-token']=current.csrf||'';
 const response=await fetch('/mcp-center/api/passkey/'+endpoint,{
  method:data===undefined?'GET':'POST',credentials:'same-origin',headers,
  ...(data===undefined?{}:{body:JSON.stringify(data)})
 });
 let result;
 try{result=await response.json()}catch{throw Error('تعذر الاتصال بخدمة Passkey')}
 if(!response.ok||!result.ok)throw Error(result.error||'تعذر إكمال التحقق');
 return result;
}
function passkeySupported(){
 return !!(window.PublicKeyCredential&&nativeWebAuthn
   &&nativeWebAuthn.browserSupportsWebAuthn());
}
async function signInWithPasskey(){
 if(!passkeySupported())throw Error('المتصفح أو الجهاز لا يدعم Passkey');
 const {options}=await passkeyRequest('login/options',{});
 const response=await nativeWebAuthn.startAuthentication({optionsJSON:options});
 await passkeyRequest('login/verify',{response});
 return true;
}
function passkeySecurityPanel(){
 return '<section class="panel" id="passkey-settings"><div class="panel-head"><div><span class="eyebrow">WEBAUTHN / FIDO2</span><h2>🔑 تسجيل الدخول باستخدام Passkey</h2><p>ادخل ببصمتك أو Windows Hello أو مفتاح الأمان. الـPasskey بيخص رابط MCP Center، وبيتم تسجيله مرة واحدة على جهازك.</p></div></div><div class="panel-body"><div class="profile-card"><h3>إضافة Passkey لجهازك</h3><p class="muted small" style="margin:12px 0;line-height:1.9">للتأمين، أكّد كلمة مرور مدير اللوحة مرة واحدة عند تسجيل مفتاح جديد. كلمة المرور هتفضل متاحة كطريقة دخول احتياطية.</p><form id="passkey-enroll-form" class="passkey-form"><div class="field"><label for="passkey-enroll-password">كلمة مرور مدير MCP Center</label><input class="control" id="passkey-enroll-password" type="password" autocomplete="current-password" maxlength="500" required></div><button type="submit" id="passkey-enroll-button" class="btn btn-gold">＋ إضافة Passkey</button></form><p class="form-note" style="margin-top:10px">المفاتيح الخاصة محفوظة على جهازك أو مدير كلمات المرور، وليس على السيرفر.</p></div><div class="profile-card"><h3>مفاتيح الدخول المسجلة</h3><div id="passkey-list" class="passkey-list muted small" style="margin-top:14px">جاري تحميل المفاتيح...</div></div></div></section>';
}
async function loadPasskeyList(){
 const holder=document.querySelector('#passkey-list');
 if(!holder)return;
 try{
  const result=await passkeyRequest('list');
  if(!document.querySelector('#passkey-list'))return;
  const list=result.passkeys||[];
  if(!list.length){holder.textContent='مفيش Passkeys مسجلة لحد دلوقتي. أضف أول Passkey من فوق.';return}
  holder.innerHTML=list.map(k=>'<div class="passkey-entry"><div><strong>'+esc(k.label)+'</strong><div class="muted small" style="margin-top:5px">تاريخ الإضافة: '+esc(new Date(k.createdAt).toLocaleDateString('ar-EG'))+(k.lastUsedAt?' · آخر دخول: '+esc(new Date(k.lastUsedAt).toLocaleDateString('ar-EG')):'')+'</div></div><button class="btn btn-danger tiny" type="button" data-passkey-remove="'+esc(k.id)+'">إزالة</button></div>').join('');
  holder.querySelectorAll('[data-passkey-remove]').forEach(button=>{
   button.onclick=()=>removePasskey(button.dataset.passkeyRemove);
  });
 }catch(err){holder.textContent=err.message}
}
function removePasskey(id){
 showModal('إزالة Passkey','<form id="passkey-remove-form"><p class="muted small" style="margin-bottom:15px;line-height:1.8">إزالة المفتاح هتمنع استخدامه للدخول مجددًا. مفاتيحك الأخرى وطريقة الدخول بكلمة المرور مش هتتأثر.</p><div class="field"><label for="passkey-remove-password">تأكيد كلمة مرور المدير</label><input class="control" type="password" id="passkey-remove-password" required autocomplete="current-password"></div><div class="modal-actions"><button class="btn btn-danger" id="passkey-remove-confirm" type="submit">إزالة المفتاح</button><button class="btn btn-ghost" type="button" id="passkey-remove-cancel">إلغاء</button></div></form>');
 document.querySelector('#passkey-remove-cancel').onclick=closeModal;
 document.querySelector('#passkey-remove-form').onsubmit=async e=>{
  e.preventDefault();
  const btn=document.querySelector('#passkey-remove-confirm');
  const password=document.querySelector('#passkey-remove-password');
  btn.disabled=true;
  try{
   await passkeyRequest('remove',{id,password:password.value},true);
   password.value='';
   closeModal();toast('تمت إزالة Passkey');await loadPasskeyList();
  }catch(err){toast(err.message,true)}finally{if(password)password.value='';btn.disabled=false}
 };
}
function wirePasskeyPanel(){
 const form=document.querySelector('#passkey-enroll-form');
 if(!form)return;
 if(!passkeySupported()){
  const btn=document.querySelector('#passkey-enroll-button');
  btn.disabled=true;btn.title='المتصفح الحالي لا يدعم Passkey';
 }
 loadPasskeyList();
 form.onsubmit=async e=>{
  e.preventDefault();
  const btn=document.querySelector('#passkey-enroll-button');
  const password=document.querySelector('#passkey-enroll-password');
  btn.disabled=true;
  try{
   if(!passkeySupported())throw Error('المتصفح لا يدعم Passkey');
   const {options}=await passkeyRequest('register/options',{password:password.value},true);
   password.value='';
   const response=await nativeWebAuthn.startRegistration({optionsJSON:options});
   await passkeyRequest('register/verify',{response},true);
   toast('تم تسجيل Passkey بنجاح. تقدر تستخدمها عند الدخول.');
   await loadPasskeyList();
  }catch(err){toast(err.message,true)}
  finally{password.value='';btn.disabled=false}
 };
}

'use strict';
function metaConnectionCard(c){
  var profiles=(current.profiles||[]).filter(p=>p.type==='meta'&&(p.allowedServers||[]).includes(c.id));
  var accounts=(c.accounts||[]).map(a=>'<div class="meta-account"><span>◉</span><span><strong>'+esc(a.name)+'</strong><small dir="ltr">act_'+esc(a.id)+'</small></span></div>').join('');
  return '<article class="meta-connection">'+
    '<div class="row-between"><div><h3>'+esc(c.name)+'</h3><span class="muted small">Meta '+(c.authMethod==='oauth'?'OAuth':'Access Token')+' · '+esc((c.connectedAt||'').slice(0,10))+'</span></div><span class="tag green">محفوظ مشفر</span></div>'+
    '<div class="meta-accounts">'+(accounts||'<p class="muted small">لم يتم العثور على حسابات إعلانية ضمن التفويض الحالي.</p>')+'</div>'+
    '<div class="meta-meta"><span>'+(c.accounts||[]).length+' حسابات</span><span>'+(c.readToolCount||0)+' أدوات قراءة</span><span>'+(c.actionToolCount||0)+' أدوات إجراءات</span><span>'+profiles.length+' روابط AI</span></div>'+
    '<div class="actions meta-actions"><button class="btn tiny" data-meta-test="'+esc(c.id)+'">اختبار الحسابات</button><button class="btn tiny btn-gold" data-meta-profile="'+esc(c.id)+'">إنشاء رابط ChatGPT</button><button class="btn tiny btn-danger" data-meta-remove="'+esc(c.id)+'">فصل الحساب</button></div></article>';
}
function metaPanel(){
  var m=current.meta||{configured:false,connections:[],endpoint:'https://mcp.facebook.com/ads',redirectUri:'https://tos.tamiyouz.com/mcp-center/api/meta/callback'};
  var conns=m.connections||[];
  var requests=m.requestedAccounts||[];
  var awaiting=requests.filter(t=>t.state!=='connected');
  var activeTarget=awaiting[0]||null;
  var targetLabels=Object.fromEntries(requests.map(t=>[t.adAccountId,t.label]));
  var requestedBlock=requests.length?'<section class="panel meta-requested-section"><div class="panel-head"><div><h2>الحسابات المطلوب ربطها</h2><p>الحسابات المسجلة هنا لا تحصل على أي صلاحيات إلا بعد تفويض Meta.</p></div></div><div class="panel-body meta-body">'+requests.map(t=>
    '<div class="meta-requested-account"><div><strong>'+esc(t.label)+'</strong><small dir="ltr">act_'+esc(t.adAccountId)+'</small></div><span class="tag '+(t.state==='connected'?'green':'')+'">'+(t.state==='connected'?'تم ربطه':'بانتظار تفويض Meta')+'</span></div>'
    ).join('')+'</div></section>':'';
  var n=conns.reduce((total,c)=>total+(c.accounts||[]).length,0);
  var notice=new URLSearchParams(location.search).get('meta');
  return '<section class="panel meta-hero"><div class="meta-hero-content"><div class="eyebrow">META ADS · OFFICIAL MCP</div><h2>إدارة حسابات إعلانات Meta</h2>'+
  '<p>اربط حسابات Facebook وInstagram الإعلانية بـ MCP Center الحالي، وأنشئ روابط مستقلة للذكاء الاصطناعي. القراءة وتنفيذ الإجراءات متاحان بعد التفويض، وفق صلاحيات Meta وأوامر المستخدم.</p>'+
  '<div class="meta-chips"><span class="tag green">Meta Official</span><span class="tag green">53 READ TOOLS</span><span class="tag">22 ACTION TOOLS</span><span class="tag">108 TOTAL TOOLS</span><span class="tag">'+conns.length+' اتصالات</span><span class="tag">'+n+' حسابات إعلانية</span></div></div><div class="meta-hero-symbol" aria-hidden="true">∞</div></section>'+
  (notice?'<div class="meta-alert '+(notice==='connected'?'meta-success':'meta-warning')+'">'+(notice==='connected'?'تم تفويض حساب Meta وحفظه. راجع الحسابات أدناه.':'تعذر إكمال تفويض Meta. تأكد من صلاحيات التطبيق ورابط العودة.')+'</div>':'')+
  requestedBlock+'<div class="meta-grid"><section class="panel"><div class="panel-head"><div><h2>ربط حساب Meta</h2><p>ابدأ بتفويض Facebook أو استخدم Access Token رسمي.</p></div></div>'+
  '<div class="panel-body meta-body">'+(activeTarget?'<div class="field"><label>الحساب الإعلاني المستهدف</label><select id="meta-target-account" class="control" dir="ltr">'+awaiting.map(t=>'<option value="'+esc(t.adAccountId)+'">act_'+esc(t.adAccountId)+'</option>').join('')+'</select><p class="form-note">لن يُحفظ الاتصال إلا إذا أكدت Meta أن لديك صلاحية للوصول إلى الحساب المحدد.</p></div>':'')+
  '<div class="field"><label for="meta-name">اسم الحساب داخل المركز</label><input class="control" id="meta-name" maxlength="90" placeholder="مثلاً: Modern Kitchen" value="'+esc(activeTarget?.label||'')+'" autocomplete="off"><p class="form-note">اسم تعريفي يظهر داخل المركز، ويمكن حفظه قبل تفويض Meta.</p></div>'+
  (activeTarget?'<button type="button" id="meta-save-name" class="btn btn-gold">حفظ اسم الحساب</button>':'')+
  '<button class="btn btn-gold" id="meta-oauth-connect">ربط حساب Meta عبر Facebook</button>'+
  '<p class="form-note">'+(m.configured?'تطبيق Meta Developer جاهز للتفويض.':'يلزم إعداد Meta App ID وApp Secret أول مرة لاستخدام زر Facebook.')+'</p>'+
  '<details class="meta-details" '+(m.configured?'':'open')+'><summary>إعداد تطبيق Meta Developer (OAuth)</summary><form id="meta-app-form">'+
  '<div class="field"><label>Meta App ID</label><input class="control" dir="ltr" id="meta-app-id" required pattern="[0-9]{8,30}" maxlength="30" value="'+esc(m.appId||'')+'"></div>'+
  '<div class="field"><label>App Secret (يُحفظ مشفرًا)</label><input class="control" dir="ltr" type="password" id="meta-app-secret" required minlength="12" maxlength="255" autocomplete="new-password"></div>'+
  '<div class="field"><label>OAuth Redirect URI — يُضاف في Facebook Login for Business</label><div class="meta-code" dir="ltr">'+esc(m.redirectUri)+'</div></div>'+
  '<button class="btn" type="submit" id="meta-app-save">حفظ إعدادات Meta OAuth</button></form></details>'+
  '<details class="meta-details"><summary>ربط باستخدام Access Token (بديل رسمي)</summary><form id="meta-token-form">'+
  '<p class="form-note">للإجراءات: ads_mcp_management + ads_management. ألصق الـToken هنا عبر HTTPS فقط؛ بدون إرساله في المحادثة.</p>'+
  '<div class="field"><label>Meta Access Token</label><textarea id="meta-token" class="control" rows="3" required minlength="20" maxlength="4096" spellcheck="false" autocomplete="off" dir="ltr"></textarea></div>'+
  '<button class="btn btn-gold" type="submit" id="meta-token-save">اختبار الصلاحيات وربط الحساب</button></form></details></div></section>'+
  '<section class="panel"><div class="panel-head"><div><h2>اتصالات Meta <span class="tag">'+conns.length+'</span></h2><p>يمكن ربط حسابات وملفات أعمال متعددة بتفويضات مستقلة.</p></div><button class="btn" id="meta-refresh">↻ تحديث</button></div>'+
  '<div class="panel-body meta-body">'+(conns.length?conns.map(metaConnectionCard).join(''):'<div class="empty"><strong>لم يتم ربط Meta بعد</strong><p class="muted small">أكمل التفويض من اليسار لعرض الحسابات الحقيقية. لن يحدث أي تغيير بالإعلانات بمجرد ربط الحساب.</p></div>')+'</div></section></div>'+
  '<section class="panel meta-footer-panel"><div class="panel-body"><div class="row-between"><div><strong>السيرفر الرسمي لـ Meta Ads MCP</strong><p class="muted small">https://mcp.facebook.com/ads · أدوات القراءة والإجراءات</p></div>'+
  '<a class="btn tiny" href="https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-get-started" target="_blank" rel="noopener noreferrer">التوثيق الرسمي ↗</a></div>'+
  '<p class="form-note">كل رابط AI يُنشأ لاتصال Meta واحد. الرابط حساس ويُعرض مرة واحدة؛ ويمكن إلغاؤه أو تدويره من AI Access.</p></div></section>';
}
function metaProfileModal(data){
  var html='<p class="form-note">تم إصدار رابط MCP بأدوات القراءة والإجراءات التي يتيحها تفويض Meta. احتفظ به آمنًا؛ لن يظهر مرة ثانية.</p>'+
  '<div class="field"><label>رابط MCP لـ ChatGPT / AI</label><textarea class="control" id="meta-profile-link" dir="ltr" rows="4" readonly></textarea></div>'+
  '<div class="modal-actions"><button class="btn btn-gold" id="meta-copy-profile">نسخ الرابط</button><button class="btn btn-ghost" id="meta-close-profile">إغلاق</button></div>';
  showModal('Meta Ads · MCP Profile',html);
  $('#meta-profile-link').value=data.newUrl;
  $('#meta-copy-profile').onclick=()=>navigator.clipboard.writeText(data.newUrl).then(()=>toast('تم نسخ رابط MCP')).catch(()=>{$('#meta-profile-link').select();toast('انسخ الرابط المحدد يدويًا',true)});
  $('#meta-close-profile').onclick=closeModal;
}
function wireMetaPanel(){
  const el=id=>document.getElementById(id);
  if(!el('meta-name'))return;
  const name=()=>el('meta-name').value.trim()||'Meta Business';
  const adAccountId=()=>el('meta-target-account')?.value||null;
  const targetLabels=Object.fromEntries((current.meta?.requestedAccounts||[]).map(t=>[t.adAccountId,t.label]));
  el('meta-target-account')?.addEventListener('change',()=>{el('meta-name').value=targetLabels[adAccountId()]||'';});
  if(el('meta-save-name'))el('meta-save-name').onclick=async()=>{
    const btn=el('meta-save-name'),id=adAccountId(),label=el('meta-name').value.trim();
    if(!id||label.length<2||label.length>90){toast('اكتب اسمًا واضحًا للحساب من حرفين إلى 90 حرفًا',true);return;}
    btn.disabled=true;
    try{
      await api('/api/meta/target/rename',{adAccountId:id,label});
      toast('تم حفظ اسم الحساب بنجاح');
      await refresh();
      const selected=el('meta-target-account');
      if(selected&&Array.from(selected.options).some(o=>o.value===id)){
        selected.value=id;el('meta-name').value=label;
      }
    }catch(err){toast(err.message,true)}finally{btn.disabled=false;}
  };
  el('meta-refresh').onclick=refresh;
  el('meta-app-form').onsubmit=async e=>{
    e.preventDefault();const btn=el('meta-app-save');btn.disabled=true;
    try{await api('/api/meta/app',{appId:el('meta-app-id').value.trim(),appSecret:el('meta-app-secret').value.trim()});el('meta-app-secret').value='';toast('تم حفظ إعدادات Meta OAuth');await refresh()}
    catch(err){toast(err.message,true)}finally{btn.disabled=false}
  };
  el('meta-oauth-connect').onclick=async()=>{
    const btn=el('meta-oauth-connect');btn.disabled=true;
    try{const result=await api('/api/meta/authorize',{name:name(),adAccountId:adAccountId()});window.top.location.assign(result.url)}
    catch(err){toast(err.message,true);btn.disabled=false}
  };
  el('meta-token-form').onsubmit=async e=>{
    e.preventDefault();const btn=el('meta-token-save');btn.disabled=true;
    try{const result=await api('/api/meta/connect',{name:name(),token:el('meta-token').value.trim(),adAccountId:adAccountId()});
      el('meta-token').value='';toast('تم ربط Meta: '+(result.connection?.accounts?.length||0)+' حسابات');await refresh()}
    catch(err){toast(err.message,true)}finally{btn.disabled=false}
  };
  document.querySelectorAll('[data-meta-test]').forEach(btn=>btn.onclick=async()=>{
    btn.disabled=true;try{const r=await api('/api/meta/test',{id:btn.dataset.metaTest});toast('اتصال Meta ناجح · '+r.accountCount+' حسابات');await refresh()}
    catch(e){toast(e.message,true)}finally{btn.disabled=false}
  });
  document.querySelectorAll('[data-meta-profile]').forEach(btn=>btn.onclick=async()=>{
    btn.disabled=true;try{const r=await api('/api/meta/profile',{id:btn.dataset.metaProfile});await refresh();metaProfileModal(r)}
    catch(e){toast(e.message,true)}finally{btn.disabled=false}
  });
  document.querySelectorAll('[data-meta-remove]').forEach(btn=>btn.onclick=async()=>{
    if(!confirm('سيتم فصل اتصال Meta. احذف روابط AI التابعة له أولًا. متأكد؟'))return;
    btn.disabled=true;try{await api('/api/meta/remove',{id:btn.dataset.metaRemove});toast('تم فصل اتصال Meta');await refresh()}
    catch(e){toast(e.message,true)}finally{btn.disabled=false}
  });
}

'use strict';
const $=s=>document.querySelector(s),app=$('#app');
let current={csrf:'',connections:[],profiles:[],adminUser:'admin'},tab=(new URLSearchParams(location.search).has('youtube')?'youtube':new URLSearchParams(location.search).has('gtm')?'gtm':new URLSearchParams(location.search).has('contra')?'contra':new URLSearchParams(location.search).has('meta')?'meta':'overview'),modal=null,selectedType='ftp';
const ftpTools=['ftp_list_servers','ftp_test','ftp_list','ftp_read','ftp_write','ftp_patch','ftp_upload','ftp_deploy','ftp_download','ftp_mkdir','ftp_rename','ftp_delete'];
const sshTools=['ssh_list_servers','ssh_disconnect','ssh_execute','ssh_upload','ssh_download','ssh_file_exists','ssh_list_dir','ssh_read_file','ssh_write_file','ssh_tail_log','ssh_process_list'];
const dangerous=['ftp_write','ftp_patch','ftp_upload','ftp_deploy','ftp_mkdir','ftp_rename','ftp_delete','ssh_execute','ssh_upload','ssh_write_file','ssh_disconnect'];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function cleanConnectionName(name){return String(name||'').normalize('NFKC').replace(/[\u200B-\u200F\uFEFF]/g,'').trim()}
function isConnectionNameValid(name){return /^[A-Za-z0-9_-]{1,64}$/.test(name)}
function toast(s,error=false){if(disposed)return;const t=$('#toast');t.textContent=s;t.classList.toggle('error',error);t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),4500)}
let reauthenticationPending=null;
function reauthenticate(){
 if(reauthenticationPending)return reauthenticationPending;
 reauthenticationPending=new Promise((resolve,reject)=>{
  const div=document.createElement('div');
  div.className='modal-back mcp-reauth-back';
  div.id='mcp-reauth-back';
  div.innerHTML='<div class="modal mcp-reauth-dialog" role="dialog" aria-modal="true" aria-labelledby="mcp-reauth-title"><header class="modal-head"><div><div class="eyebrow">SESSION EXPIRED</div><h2 id="mcp-reauth-title">انتهت جلسة لوحة التحكم</h2></div></header><section class="modal-content"><p class="muted" style="line-height:1.9;margin-bottom:18px">سجّل الدخول مجددًا لإكمال الحفظ. بيانات الاتصال الموجودة في النموذج هتفضل محفوظة في الصفحة، ومش هتحتاج تكتبها من الأول.</p><form id="mcp-reauth-form"><div class="field"><label for="mcp-reauth-username">اسم المستخدم</label><input class="control" type="text" id="mcp-reauth-username" autocomplete="username" required maxlength="80"></div><div class="field"><label for="mcp-reauth-password">كلمة مرور لوحة التحكم</label><input class="control" type="password" id="mcp-reauth-password" autocomplete="current-password" required maxlength="500"></div><p id="mcp-reauth-error" class="login-error" role="alert"></p><div class="modal-actions"><button type="submit" class="btn btn-gold" id="mcp-reauth-submit">تسجيل الدخول والمتابعة</button><button type="button" class="btn btn-ghost" id="mcp-reauth-passkey">🔑 Passkey</button><button type="button" class="btn btn-ghost" id="mcp-reauth-cancel">إلغاء والاحتفاظ بالنموذج</button></div></form></section></div>';
  document.body.append(div);
  const field=id=>div.querySelector('#'+id);
  field('mcp-reauth-username').value=current.adminUser||'admin';
  function done(){field('mcp-reauth-password').value='';div.remove();}
  field('mcp-reauth-cancel').onclick=()=>{done();reject(Error('تم إلغاء تسجيل الدخول. النموذج مفتوح وبياناته لم تتغير.'));};
  field('mcp-reauth-form').onsubmit=async event=>{
   event.preventDefault();
   const submit=field('mcp-reauth-submit'),password=field('mcp-reauth-password');
   submit.disabled=true;
   field('mcp-reauth-error').textContent='';
   try{
    await api('/api/login',{username:field('mcp-reauth-username').value,password:password.value},true);
    password.value='';
    const state=await api('/api/state',undefined,true);
    current=state;
    done();
    resolve(true);
   }catch(error){
    field('mcp-reauth-error').textContent=error.message==='Invalid username or password'?'اسم المستخدم أو كلمة المرور غير صحيحة':error.message;
   }finally{submit.disabled=false;}
  };
  const pk=field('mcp-reauth-passkey');pk.disabled=!passkeySupported();pk.onclick=async()=>{pk.disabled=true;field('mcp-reauth-error').textContent='';try{await signInWithPasskey();current=await api('/api/state',undefined,true);done();resolve(true)}catch(err){field('mcp-reauth-error').textContent=err.message;pk.disabled=!passkeySupported()}};
  field('mcp-reauth-password').focus();
 }).finally(()=>{reauthenticationPending=null;});
 return reauthenticationPending;
}
async function api(url,data,retryAfterAuth=false){
 const options={credentials:'same-origin',headers:{'content-type':'application/json'}};
 if(data!==undefined){
  options.method='POST';
  options.body=JSON.stringify(data);
  if(url!='/api/login')options.headers['x-csrf-token']=current.csrf;
 }
 const response=await fetch('/mcp-center'+url,options);
 let result;
 try{result=await response.json()}catch{throw Error('الخادم لا يستجيب بشكل صحيح')}
 if(!response.ok||result.ok===false){
  const authExpired=response.status===401||response.status===403&&result.error==='Security token invalid';
  if(!retryAfterAuth&&url!='/api/login'&&url!='/api/state'&&authExpired){
   if(response.status===401){current=await api('/api/state',undefined,true);}
   else{
    // A stale CSRF token may happen after a concurrent login from another tab.
    // If the current session is also expired, present the preserved-form login.
    try{current=await api('/api/state',undefined,true)}
    catch(e){throw Error('جلسة TOS غير متاحة. افتح الإعدادات بعد تسجيل الدخول مجددًا.');}
   }
   return api(url,data,true);
  }
  if(response.status===401&&url!='/api/login')throw Error('Please sign in');
  throw Error(result.error||'تعذر إكمال العملية');
 }
 return result;
}
function login(){app.innerHTML=`<div class="login-view"><div class="login-shell"><section class="login-brand"><div class="brand-sign"><div><div class="eyebrow">TAMIYOUZ</div><strong style="font-size:16px">MCP CONTROL CENTER</strong></div><div class="brand-icon">T</div></div><div><div class="eyebrow" style="margin-bottom:15px">SECURE INFRASTRUCTURE</div><h1>كل اتصالاتك.<br>في مكان واحد.</h1><p style="margin-top:19px">إدارة احترافية لاتصالات FTP وSSH وصلاحيات وكلاء الذكاء الاصطناعي، بحماية مستقلة.</p></div><div class="login-points"><span>🔐 دخول محمي</span><span>◈ صلاحيات مستقلة</span><span>↗ اختبار الاتصال</span></div></section><form id="login-form" class="login-form"><div class="eyebrow">ADMIN ACCESS</div><h2>تسجيل الدخول</h2><p class="desc muted">استخدم حساب مدير لوحة MCP للتحكم في الاتصالات والصلاحيات.</p><div class="field"><label for="username">اسم المستخدم</label><input autofocus class="control" id="username" autocomplete="username" value="admin" required></div><div class="field"><label for="password">كلمة المرور</label><input class="control" id="password" type="password" autocomplete="current-password" placeholder="••••••••••••" required></div><p id="login-error" class="login-error"></p><button class="btn btn-gold" id="sign-in" type="submit" style="width:100%;padding:14px">دخول لوحة التحكم ←</button><div class="passkey-divider">أو</div><button class="btn btn-ghost passkey-button" id="passkey-sign-in" type="button" style="width:100%;padding:13px">🔑 الدخول باستخدام Passkey</button><p class="small muted" style="line-height:2;text-align:center">جلسة مشفرة عبر HTTPS · لا يتم عرض كلمات مرور السيرفرات</p></form></div></div>`;
$('#login-form').addEventListener('submit',async e=>{e.preventDefault();const b=$('#sign-in');b.disabled=true;b.innerHTML='<i class="spinner"></i> جاري تسجيل الدخول';try{await api('/api/login',{username:$('#username').value,password:$('#password').value});$('#password').value='';await refresh();}catch(error){$('#login-error').textContent=error.message;}finally{b.disabled=false;b.textContent='دخول لوحة التحكم ←';}});const pk=$('#passkey-sign-in');pk.disabled=!passkeySupported();pk.title=pk.disabled?'المتصفح أو الجهاز لا يدعم Passkey':'';pk.onclick=async()=>{pk.disabled=true;$('#login-error').textContent='';try{await signInWithPasskey();await refresh()}catch(err){$('#login-error').textContent=err.message}finally{pk.disabled=!passkeySupported()}};}
async function refresh(){try{const d=await api('/api/state',undefined,true);if(disposed)return;current=d;render();if(new URLSearchParams(location.search).get('youtube')){const state=new URLSearchParams(location.search).get('youtube');history.replaceState(window.history.state,'',location.pathname+location.hash);if(state==='connected')toast('تم توصيل حساب YouTube بنجاح');else if(state==='api-disabled')toast('Google رفض قراءة القناة: فعّل YouTube Data API v3 في نفس مشروع OAuth ثم أعد الربط',true);else if(state==='channel-mismatch')toast('تم تفويض قناة YouTube مختلفة عن المطلوبة؛ اختر القناة الصحيحة عند موافقة Google وأعد المحاولة',true);else toast('فشل توصيل YouTube — راجع إعدادات Google OAuth',true);}if(new URLSearchParams(location.search).get('contra')){const code=new URLSearchParams(location.search).get('contra');history.replaceState(window.history.state,'',location.pathname+location.hash);if(code==='connected')toast('تم تفويض حساب Contra؛ اختبر الأدوات الآن');else toast('تعذر تفويض Contra؛ حاول مرة أخرى',true);}if(new URLSearchParams(location.search).get('gtm')){const state=new URLSearchParams(location.search).get('gtm');history.replaceState(window.history.state,'',location.pathname+location.hash);if(state==='connected')toast('تم تفويض Google بنجاح — اختبر قراءة حسابات GTM الآن');else if(state==='error')toast('تعذر إكمال تفويض Google — راجع بيانات OAuth وحاول مرة أخرى',true);}}catch(e){if(disposed)return;app.innerHTML='<section class="panel"><div class="panel-head"><h2>تعذر فتح MCP Center</h2></div><p class="muted">'+esc(e.message==='Please sign in'?'سجّل الدخول إلى TOS بحساب Super Admin.':e.message)+'</p><button id="tos-retry" class="btn btn-gold">إعادة المحاولة</button></section>';$('#tos-retry').onclick=refresh;}}
const embeddedMode=true;
const embeddedTabs=new Set(['overview','ssh','ftp','connections','database','oauth','profiles','gtm','youtube','contra','meta','security']);
tab=embeddedTabs.has(initialTab)?initialTab:'overview';
function nav(){return `<aside class="sidebar"><div class="brand-box"><div class="brand-icon">T</div><div><strong>MCP Control</strong><small>by TAMIYOUZ</small></div></div><nav class="side-nav">${[['overview','◫','الرئيسية'],['ssh','⌘','سيرفرات SSH'],['ftp','◈','مواقع FTP'],['connections','▤','كل الاتصالات'],['database','▤','إدارة قواعد البيانات'],['oauth','🔐','اتصالات ChatGPT'],['profiles','♧','AI Access'],['gtm','▣','Google Tag Manager'],['youtube','▶','YouTube'],['contra','✧','Contra'],['meta','◎','Meta Ads'],['security','♙','الأمان']].map(([id,ico,label])=>`<button class="nav-btn ${tab===id?'active':''}" data-nav="${id}"><span class="nav-icon">${ico}</span><span>${label}</span></button>`).join('')}</nav><div class="side-footer"><p class="muted small">Secure Administration</p><p class="muted small">TOS Session</p></div></aside>`}
function heading(title,desc,button){return `<header class="top"><div><div class="eyebrow" style="margin-bottom:9px">TAMIYOUZ / MCP INFRASTRUCTURE</div><h1>${title}</h1><p>${desc}</p></div><div class="top-actions"><span class="pill"><span class="dot"></span>الخدمات متاحة</span>${button||''}</div></header>`}
function stats(){return `<section class="stat-grid"><div class="stat"><span class="sym">◈</span><span class="num">${current.connections.length}</span><span class="cap">إجمالي الاتصالات</span></div><div class="stat"><span class="sym">↗</span><span class="num">${current.connections.filter(c=>c.type==='ftp').length}</span><span class="cap">FTP / FTPS / SFTP</span></div><div class="stat"><span class="sym">⌘</span><span class="num">${current.connections.filter(c=>c.type==='ssh').length}</span><span class="cap">SSH Servers</span></div><div class="stat"><span class="sym">♧</span><span class="num">${current.profiles.length}</span><span class="cap">AI Access Profiles</span></div></section>`}
function rowConnection(c){const normalized=String(c.name||'').toUpperCase().replace(/-/g,'_');const webLoginName=c.type==='ssh'?({'VAST_GPU':'VAST-GPU','VAST_BLENDER':'VAST-BLENDER'}[normalized]||null):null;const webButton=c.type==='ssh'?(webLoginName?'<button class="btn tiny btn-gold" data-web-login="'+webLoginName+'">بيانات دخول الويب</button>':'<button class="btn tiny" type="button" disabled aria-disabled="true" title="غير مدعوم لهذا السيرفر؛ متاح فقط لخوادم VAST المعتمدة">بيانات دخول الويب · غير مدعوم</button>'):'';return `<tr><td><span class="name-cell">${esc(c.name)}</span><span class="sub">${esc(c.host)}</span></td><td><span class="tag ${c.type==='ssh'?'':'green'}">${esc(c.protocol||c.type).toUpperCase()}</span></td><td dir="ltr" style="text-align:right">${esc(c.username)}</td><td dir="ltr" style="text-align:right">${esc(c.port)}</td><td><span class="tag">${c.authKind==='key'?'SSH Key':'Password'}</span></td><td><span class="tag ${c.readOnly?'':'green'}">${c.readOnly?'READ ONLY':'READ / WRITE'}</span></td><td><div class="actions">${webButton}<button class="btn tiny" data-test="${esc(c.type)}:${esc(c.name)}">اختبار</button><button class="btn tiny" data-edit="${esc(c.type)}:${esc(c.name)}">تعديل</button><button class="btn tiny btn-danger" data-delete="${esc(c.type)}:${esc(c.name)}">حذف</button></div></td></tr>`}
function connectionsPanelBase(onlyFirst=false,filter='all'){let conns=current.connections.filter(c=>filter==='all'||c.type===filter);if(onlyFirst)conns=conns.slice(0,6);return `<section class="panel"><div class="panel-head"><div><h2>${filter==='ssh'?'سيرفرات SSH المسجلة مسبقاً':filter==='ftp'?'مواقع FTP المسجلة مسبقاً':'جميع اتصالات FTP وSSH'}</h2><p>تُقرأ الاتصالات الحالية من إعدادات MCP مباشرة. البيانات السرية والمفاتيح لا تُعرض.</p></div>${filter==='ssh'?'<button class="btn btn-gold" id="add-ssh">＋ إضافة SSH</button>':filter==='ftp'?'<button class="btn btn-gold" id="add-connection">＋ إضافة FTP</button>':'<button class="btn" id="add-connection">＋ إضافة FTP</button><button class="btn btn-gold" id="add-ssh">＋ إضافة SSH</button>'}</div>${conns.length?`<div class="table-wrap"><table><thead><tr><th>الاسم / المضيف</th><th>النوع</th><th>اسم المستخدم</th><th>المنفذ</th><th>الدخول</th><th>الصلاحيات</th><th>إجراءات</th></tr></thead><tbody>${conns.map(rowConnection).join('')}</tbody></table></div>`:`<div class="empty">مفيش اتصالات مضافة حاليًا.</div>`}</section>`}
function connectionsPanel(onlyFirst=false,filter='all'){return connectionsPanelBase(onlyFirst,filter)+(filter==='all'?storeMcpPanel():'')}


function sshKeyPanel(){
 const keys=current.sshKeys||[];
 return '<section class="panel"><div class="panel-head"><div><span class="eyebrow">SSH KEY MANAGEMENT</span><h2 style="margin-top:7px">إدارة مفاتيح SSH</h2><p>ولّد مفتاح Ed25519 على الشامل، انسخ الـPublic Key واربطه بسيرفر جديد. المفتاح الخاص لا يظهر في المتصفح.</p></div><button class="btn btn-gold" id="generate-ssh-key" type="button">＋ Generate SSH Key</button></div><div class="panel-body">'+
 (keys.length?'<div class="ssh-keys-grid">'+keys.map(k=>
 '<article class="ssh-key-card"><div class="row-between"><strong>'+esc(k.name)+'</strong><span class="tag green">Ed25519</span></div><p class="small muted" style="margin:12px 0 8px">SHA256 fingerprint</p><div class="ssh-key-fingerprint" dir="ltr">'+esc(k.fingerprint)+'</div><p class="small muted" style="margin:12px 0 8px">Public Key</p><div class="ssh-key-code" dir="ltr">'+esc(k.publicKey)+'</div><p class="small muted" style="margin:12px 0">مرتبط بـ: '+(k.usedBy.length?k.usedBy.map(esc).join(' · '):'لا يوجد سيرفر حتى الآن')+'</p><div class="profile-actions"><button type="button" class="btn tiny" data-copy-ssh-key="'+esc(k.name)+'">نسخ Public Key</button><button type="button" class="btn tiny btn-gold" data-use-ssh-key="'+esc(k.name)+'">ربط بسيرفر</button></div></article>').join('')+'</div>'
 :'<div class="empty" style="padding:22px 10px">مفيش مفاتيح مولّدة من اللوحة حتى الآن. اضغط Generate SSH Key لبدء الربط.</div>')+
 '<div class="form-note" style="margin-top:12px">استخدم المفتاح العام على السيرفر المستهدف فقط. للاتصال الجديد، تأكد من بصمة Host Key بشكل مستقل قبل الحفظ.</div></div></section>';
}
function copySshPublicKey(name){
 const key=(current.sshKeys||[]).find(k=>k.name===name);
 if(!key){toast('المفتاح غير موجود؛ حدّث الصفحة',true);return}
 navigator.clipboard.writeText(key.publicKey).then(()=>toast('تم نسخ الـPublic Key')).catch(()=>toast('تعذر النسخ تلقائيًا. افتح المفتاح وانسخه يدويًا.',true));
}
function generatedSshKeyModal(data){
 showModal('SSH Key Created — '+data.name,
 '<div class="field"><label>Public Key — انسخه وأضفه إلى السيرفر المستهدف</label><textarea id="ssh-generated-public" class="control" dir="ltr" rows="4" readonly></textarea></div>'+
 '<div class="field"><label>Fingerprint</label><input class="control" id="ssh-generated-fingerprint" dir="ltr" readonly></div>'+
 '<p class="form-note">المفتاح الخاص محفوظ على الشامل فقط ولم يتم إرساله للمتصفح. بصمة المفتاح دي مختلفة عن بصمة Host Key المطلوبة لتسجيل السيرفر.</p>'+
 '<div class="modal-actions"><button type="button" class="btn btn-gold" id="ssh-copy-generated">نسخ Public Key</button><button type="button" class="btn" id="ssh-attach-generated">إضافة سيرفر بالمفتاح</button><button type="button" class="btn btn-ghost" id="ssh-generated-close">إغلاق</button></div>');
 $('#ssh-generated-public').value=data.publicKey;
 $('#ssh-generated-fingerprint').value=data.fingerprint;
 $('#ssh-copy-generated').onclick=()=>navigator.clipboard.writeText(data.publicKey).then(()=>toast('تم نسخ المفتاح العام')).catch(()=>{$('#ssh-generated-public').focus();$('#ssh-generated-public').select();toast('انسخ النص المحدد يدويًا',true)});
 $('#ssh-attach-generated').onclick=()=>{closeModal();connectionModal(null,'ssh',data.name)};
 $('#ssh-generated-close').onclick=closeModal;
}
function generateSshKeyModal(){
 const html='<form id="ssh-generate-form"><div class="field"><label>اسم المفتاح</label><input id="ssh-generate-name" class="control" dir="ltr" value="vast_gpu" required maxlength="42" pattern="[A-Za-z0-9][A-Za-z0-9_-]{0,41}" placeholder="vast_gpu"><p class="form-note">اسم إنجليزي فريد. المفتاح الخاص سيُنشأ ويُحفظ على الشامل فقط.</p></div><div class="modal-actions"><button class="btn btn-gold" type="submit" id="ssh-generate-submit">Generate Ed25519 Key</button><button type="button" class="btn btn-ghost" id="ssh-generate-cancel">إلغاء</button></div></form>';
 showModal('Generate SSH Key Pair',html);$('#ssh-generate-cancel').onclick=closeModal;
 $('#ssh-generate-form').onsubmit=async e=>{
  e.preventDefault();const btn=$('#ssh-generate-submit');btn.disabled=true;
  try{
   const data=await api('/api/ssh/keys/generate',{name:$('#ssh-generate-name').value.trim()});
   if(!data.ok)throw Error(data.error||'فشل توليد المفتاح');
   closeModal();await refresh();generatedSshKeyModal(data);
  }catch(error){toast(error.message,true);btn.disabled=false;}
 };
}

function profileCard(p){return `<div class="profile-card"><div class="row-between"><div><h3>${esc(p.name)}</h3> <span class="tag">${esc(p.type).toUpperCase()}</span></div><span class="muted small">${esc(p.createdAt.slice(0,10))}</span></div><div class="details"><span class="tag">${p.allowedServers.length} servers</span><span class="tag">${p.allowedTools.length} tools</span>${p.allowedTools.some(t=>dangerous.includes(t))?'<span class="tag red">الكتابة مفعلة</span>':'<span class="tag green">Read focused</span>'}</div><p class="small muted" style="margin-bottom:15px">${p.allowedServers.map(esc).join(' · ')}</p><div class="profile-actions"><button class="btn tiny" data-profile-edit="${p.id}">إدارة الصلاحيات</button><button class="btn tiny" data-profile-rotate="${p.id}">تجديد رابط MCP</button><button class="btn tiny btn-danger" data-profile-delete="${p.id}">إلغاء الربط</button></div></div>`}
function profilePanel(){return `<section class="panel"><div class="panel-head"><div><h2>AI Access Profiles</h2><p>صلاحيات مستقلة لكل نسخة ChatGPT أو Agent، تُفرض فعليًا قبل تنفيذ الأوامر.</p></div><button class="btn btn-gold" id="add-profile">＋ Profile جديد</button></div><div class="panel-body">${current.profiles.length?current.profiles.map(profileCard).join(''):`<div class="empty">لسه مفيش Profiles. أضف واحدًا علشان تنشئ رابط MCP بصلاحيات محددة.</div>`}<div class="hint">⚠️ روابط MCP القديمة خارج اللوحة لا تزال تعمل بصلاحياتها السابقة حتى يتم إيقافها أو ترحيلها. الروابط الجديدة فقط تخضع لسياسات الـProfiles.</div></div></section>`}
function securityPanel(){return `<section class="panel"><div class="panel-head"><div><h2>الحماية والسياسات</h2><p>ضوابط تشغيل اللوحة وبيانات اعتماد MCP.</p></div></div><div class="panel-body"><div class="select-grid"><div class="profile-card"><h3>🔐 دخول مستقل</h3><p class="muted small" style="line-height:2;margin-top:10px">حساب إداري وكلمة مرور مشفرة، جلسات محددة المدة، Cookie آمنة، حماية CSRF ومحاولات الدخول.</p></div><div class="profile-card"><h3>⛨ Least Privilege</h3><p class="muted small" style="line-height:2;margin-top:10px">تقييد الأدوات والسيرفرات في MCP Gateway، وعدم إظهار أسرار اتصالات FTP/SSH.</p></div><div class="profile-card"><h3>🔗 مفاتيح منفصلة</h3><p class="muted small" style="line-height:2;margin-top:10px">كل Profile له رابط عشوائي مختلف؛ تجديده يلغي الرابط القديم فورًا.</p></div><div class="profile-card"><h3>🔄 خدمات قائمة</h3><p class="muted small" style="line-height:2;margin-top:10px">يتم الحفاظ على خدمات MCP الأصلية. إضافة SSH تستدعي إعادة تشغيل خدمة SSH MCP فقط.</p></div></div><div class="hint">حساب الإدارة يحتاج إعداد كلمة مرور أول مرة عبر أمر إعداد محمي على سيرفر الشامل. روابط MCP تحتوي أسرار وصول؛ لا تشاركها إلا مع النسخة المقصودة.</div></div></section>`+passkeySecurityPanel()}

function overviewIcon(kind){
 const paths={total:'M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.72 M14 11a5 5 0 0 0-7.07 0l-3 3A5 5 0 0 0 11 21.07l1.72-1.72',ftp:'M3 7h7l2 2h9v10H3z',ssh:'M4 4h16v6H4z M4 14h16v6H4z M7 7h.01 M7 17h.01 M11 7h5 M11 17h5',profile:'M12 3l2.4 5.1 5.6.8-4 3.9.9 5.6-4.9-2.6-4.9 2.6.9-5.6-4-3.9 5.6-.8z',server:'M4 4h16v6H4z M4 14h16v6H4z M7 7h.01 M7 17h.01',folder:'M3 7h7l2 2h9v10H3z',link:'M10 13a5 5 0 0 0 7.1 0l3-3a5 5 0 0 0-7.1-7.1l-1.7 1.7 M14 11a5 5 0 0 0-7.1 0l-3 3a5 5 0 0 0 7.1 7.1l1.7-1.7'};
 return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+(paths[kind]||paths.server)+'"/></svg>';
}
function overviewHeading(){
 const en=shell.lang==='en';
 return '<div class="mcp-overview-breadcrumb">'+(en?'Settings':'الإعدادات')+' <span>›</span> MCP Center <span>›</span> '+(en?'Overview':'نظرة عامة')+'</div>'+
 heading(en?'MCP Center overview':'نظرة عامة على مركز MCP',en?'Manage secure access points and connections that let ChatGPT work with your organization.':'إدارة نقاط الوصول والاتصالات التي تمكّن ChatGPT من التفاعل مع أنظمة مؤسستك بأمان.','');
}
function overviewStats(){
 const all=Array.isArray(current.connections)?current.connections:[];
 const ssh=all.filter(c=>c.type==='ssh').length,ftp=all.filter(c=>c.type==='ftp').length,profiles=(current.profiles||[]).length;
 const en=shell.lang==='en';
 const items=[['total',en?'Total connections':'إجمالي الاتصالات',all.length],['ftp',en?'FTP / FTPS / SFTP':'مواقع FTP / SFTP',ftp],['ssh',en?'SSH servers':'خوادم SSH',ssh],['profile',en?'AI Access Profiles':'ملفات AI Access Profiles',profiles]];
 return '<section class="mcp-overview-stats">'+items.map((x,i)=>'<article class="mcp-overview-stat'+(i===0?' is-total':'')+'"><span class="mcp-overview-stat-icon">'+overviewIcon(x[0])+'</span><span class="mcp-overview-stat-label">'+x[1]+'</span><strong class="mcp-overview-stat-value">'+x[2]+'</strong></article>').join('')+'</section>';
}
function overviewOAuth(){
 const en=shell.lang==='en',d=current.oauth,st=d?.stats||{};
 if(!d?.ok)return '<section class="mcp-overview-oauth mcp-overview-oauth-unavailable"><div class="mcp-overview-oauth-copy"><span class="mcp-overview-eyebrow">CHATGPT / OAUTH</span><h2>'+(en?'ChatGPT OAuth connection':'اتصال ChatGPT OAuth')+'</h2><p>'+(en?'Authorization details are temporarily unavailable. SSH and FTP connections are unaffected.':'تعذر قراءة بيانات التفويض مؤقتًا. اتصالات SSH وFTP غير متأثرة.')+'</p><button class="btn btn-gold" data-nav="oauth">'+(en?'Manage OAuth':'إدارة اتصال OAuth')+'</button></div><div class="mcp-overview-oauth-brand"><span class="mcp-overview-brand-mark">✳</span><strong>ChatGPT</strong></div></section>';
 const authorized=Number(st.authorized)||0,grants=Number(st.grants)||0,tokens=Number(st.tokenActive)||0,clients=Number(st.registeredClients)||0;
 const status=authorized>0?(en?'Connected':'متصل'):(en?'No active authorizations':'لا توجد تفويضات نشطة');
 return '<section class="mcp-overview-oauth"><div class="mcp-overview-oauth-copy"><div class="mcp-overview-oauth-top"><span class="mcp-overview-eyebrow">CHATGPT / OAUTH</span><span class="mcp-overview-state '+(authorized>0?'is-connected':'is-pending')+'"><i></i>'+status+'</span></div><h2>'+(en?'Connect ChatGPT securely with your platform':'ربط ChatGPT بمنصتك عبر OAuth')+'</h2><p>'+(en?'Manage ChatGPT authorization for secure access to approved SSH servers, FTP sites and organization data.':'إدارة اتصال ChatGPT للوصول الآمن إلى خوادم SSH ومواقع FTP والبيانات المصرّح بها.')+'</p><div class="mcp-overview-oauth-metrics"><span><b>'+authorized+'</b> '+(en?'Active grants':'تفويض نشط')+'</span><span><b>'+tokens+'</b> '+(en?'Valid tokens':'Tokens صالحة')+'</span><span><b>'+clients+'</b> '+(en?'OAuth clients':'عملاء OAuth')+'</span><span><b>'+grants+'</b> '+(en?'Saved grants':'تفويض محفوظ')+'</span></div><button class="btn btn-gold mcp-overview-oauth-button" data-nav="oauth">'+(en?'Manage OAuth connection':'إدارة اتصال OAuth')+' <span aria-hidden="true">↗</span></button></div><div class="mcp-overview-oauth-brand"><span class="mcp-overview-brand-orbit"></span><span class="mcp-overview-brand-mark">✳</span><strong>ChatGPT</strong><small>'+(en?'Secure authorization':'اتصال آمن ومصرّح')+'</small></div></section>';
}
function overviewActions(c,en){
 const id=esc(c.type)+':'+esc(c.name);
 return '<div class="mcp-overview-actions">'+
 (c.type==='ssh'&&['VAST-GPU','VAST-BLENDER'].includes(c.name)?'<button type="button" class="mcp-overview-action is-gold" data-web-login="'+esc(c.name)+'">'+(en?'Web login':'دخول الويب')+'</button>':'')+
 '<button type="button" class="mcp-overview-action" data-test="'+id+'">'+(en?'Test':'اختبار')+'</button>'+
 '<button type="button" class="mcp-overview-action" data-edit="'+id+'">'+(en?'Edit':'تعديل')+'</button>'+
 '<button type="button" class="mcp-overview-action is-danger" data-delete="'+id+'">'+(en?'Delete':'حذف')+'</button></div>';
}
function overviewConnectionRow(c,type,en){
 const name=esc(c.name),host=esc(c.host||'—'),user=esc(c.username||'—'),port=esc(c.port||'—');
 const protocol=esc(String(c.protocol||type).toUpperCase()),auth=c.authKind==='key'?'SSH Key':'Password';
 const access=c.readOnly?(en?'Read only':'قراءة فقط'):(en?'Read / write':'قراءة وكتابة');
 return '<tr><td><div class="mcp-overview-name"><span class="mcp-overview-row-icon">'+overviewIcon(type==='ssh'?'server':'folder')+'</span><strong>'+name+'</strong></div></td><td><span class="mcp-overview-ltr">'+host+'</span></td><td><span class="mcp-overview-ltr">'+user+'</span></td><td><span class="mcp-overview-ltr">'+port+'</span></td><td><span class="mcp-overview-pill '+(type==='ftp'?'is-protocol':'')+'">'+(type==='ssh'?auth:protocol)+'</span></td><td><span class="mcp-overview-pill '+(c.readOnly?'':'is-write')+'">'+access+'</span></td><td>'+overviewActions(c,en)+'</td></tr>';
}
function overviewMobileCard(c,type,en){
 const auth=c.authKind==='key'?'SSH Key':'Password',protocol=esc(String(c.protocol||type).toUpperCase());
 return '<article class="mcp-overview-mobile-card"><div class="mcp-overview-mobile-title"><span class="mcp-overview-row-icon">'+overviewIcon(type==='ssh'?'server':'folder')+'</span><div><strong>'+esc(c.name)+'</strong><small class="mcp-overview-ltr">'+esc(c.host||'—')+'</small></div></div><div class="mcp-overview-mobile-meta"><span>'+(en?'User':'المستخدم')+': <b class="mcp-overview-ltr">'+esc(c.username||'—')+'</b></span><span>'+(en?'Port':'المنفذ')+': <b class="mcp-overview-ltr">'+esc(c.port||'—')+'</b></span><span>'+(en?'Access':'الصلاحيات')+': <b>'+(c.readOnly?(en?'Read only':'قراءة فقط'):(en?'Read / write':'قراءة وكتابة'))+'</b></span><span>'+(en?'Type':'النوع')+': <b>'+(type==='ssh'?auth:protocol)+'</b></span></div>'+overviewActions(c,en)+'</article>';
}
function overviewConnectionSection(type){
 const en=shell.lang==='en',all=(current.connections||[]).filter(c=>c.type===type),preview=all.slice(0,3),ssh=type==='ssh';
 const title=en?(ssh?'SSH servers':'FTP sites'):(ssh?'خوادم SSH':'مواقع FTP');
 const description=en?(ssh?'Secure servers available to MCP connections.':'FTP, FTPS and SFTP destinations available to MCP.'):(ssh?'إدارة خوادم SSH المستخدمة للاتصال الآمن عبر MCP.':'إدارة مواقع FTP وFTPS وSFTP المستخدمة لنقل وإدارة الملفات.');
 const add=ssh?'<button type="button" class="btn btn-gold" id="add-ssh">＋ '+(en?'Add SSH server':'إضافة خادم SSH')+'</button>':'<button type="button" class="btn btn-gold" id="add-connection">＋ '+(en?'Add FTP site':'إضافة موقع FTP')+'</button>';
 const headers=ssh?(en?['Server','Host / IP','Username','Port','Authentication','Access','Actions']:['اسم الخادم','العنوان / IP','المستخدم','المنفذ','المصادقة','الصلاحيات','الإجراءات']):(en?['Site','Host / IP','Username','Port','Protocol','Access','Actions']:['اسم الموقع','العنوان / IP','المستخدم','المنفذ','البروتوكول','الصلاحيات','الإجراءات']);
 const empty=en?'No connections registered yet. Add your first connection to get started.':'لا توجد اتصالات مسجلة حتى الآن. أضف أول اتصال للبدء.';
 return '<section class="mcp-overview-section"><header class="mcp-overview-section-head"><div class="mcp-overview-section-title"><span class="mcp-overview-section-icon">'+overviewIcon(ssh?'server':'folder')+'</span><div><h2>'+title+' <span class="mcp-overview-count">'+all.length+'</span></h2><p>'+description+'</p></div></div>'+add+'</header>'+
 (preview.length?'<div class="mcp-overview-tablewrap"><table class="mcp-overview-table"><thead><tr>'+headers.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+preview.map(c=>overviewConnectionRow(c,type,en)).join('')+'</tbody></table></div><div class="mcp-overview-mobile-list">'+preview.map(c=>overviewMobileCard(c,type,en)).join('')+'</div>':'<div class="mcp-overview-empty">'+empty+'</div>')+
 '<footer class="mcp-overview-section-foot"><button type="button" data-nav="'+type+'">'+(en?'View all':'عرض جميع')+' '+title+' <span dir="ltr">('+all.length+')</span> <span aria-hidden="true">←</span></button></footer></section>';
}
function overviewProfiles(){
 const en=shell.lang==='en',profiles=Array.isArray(current.profiles)?current.profiles:[];
 return '<section class="mcp-overview-section mcp-overview-profiles"><header class="mcp-overview-section-head"><div class="mcp-overview-section-title"><span class="mcp-overview-section-icon is-profile">'+overviewIcon('profile')+'</span><div><h2>AI Access Profiles <span class="mcp-overview-count">'+profiles.length+'</span></h2><p>'+(en?'Define scoped permissions and access for ChatGPT connections and AI agents.':'تحديد الصلاحيات ونطاق الوصول لوكلاء ChatGPT والذكاء الاصطناعي.')+'</p></div></div>'+(profiles.length?'<button type="button" class="btn btn-gold" data-nav="profiles">'+(en?'Manage profiles':'إدارة الملفات')+'</button>':'')+'</header><div class="mcp-overview-profile-body">'+
 (profiles.length?'<div class="mcp-overview-profile-list">'+profiles.slice(0,3).map(profileCard).join('')+'</div><button type="button" class="mcp-overview-viewall" data-nav="profiles">'+(en?'View all profiles':'عرض جميع ملفات الوصول')+' ('+profiles.length+')</button>':'<div class="mcp-overview-profile-empty"><span class="mcp-overview-profile-symbol">'+overviewIcon('profile')+'</span><h3>'+(en?'No access profiles yet':'لا توجد ملفات وصول حتى الآن')+'</h3><p>'+(en?'Create your first profile to define permissions and access scope for AI agents.':'أنشئ أول ملف وصول لتحديد الأذونات ونطاق الوصول لوكلاء الذكاء الاصطناعي.')+'</p><button type="button" class="btn btn-primary mcp-overview-create" id="add-profile">＋ '+(en?'Create access profile':'إنشاء ملف وصول جديد')+'</button></div>')+
 '<div class="mcp-overview-note">'+(en?'Legacy MCP links outside this console may retain their previous permissions until migrated or revoked.':'قد تحتفظ روابط MCP القديمة خارج هذه اللوحة بصلاحياتها السابقة حتى ترحيلها أو إلغائها.')+'</div></div></section>';
}
function storeMcpPanel(){return `<section class="mcp-store-connectors" aria-label="موصلات المتاجر"><header class="mcp-store-connectors-head"><div><span class="eyebrow">OFFICIAL STORE MCP CONNECTORS</span><h2>موصلات المتاجر</h2><p>خيارات الربط الرسمية للمتاجر، دون حفظ بيانات اعتماد داخل MCP Center.</p></div></header><div class="mcp-store-connectors-grid"><article class="panel mcp-store-card"><div class="mcp-store-card-head"><h3>Salla · Store</h3><span class="tag">Remote HTTP</span></div><p>سيرفر MCP الرسمي لمتجر سلة. <strong>Auth: OAuth (تسجيل دخول سلة)</strong> — التاجر يوافق في المتصفح؛ لا حاجة إلى لصق توكن أو إنشاء OAuth app خاص.</p><code class="mcp-store-endpoint" dir="ltr">https://mcp.salla.dev/mcp</code><div class="mcp-store-actions"><a class="btn btn-gold" href="https://mcp.salla.dev/mcp" target="_blank" rel="noopener noreferrer">Connect · OAuth</a><a href="https://salla.com/en/tools/ai-prompts/connect-ai" target="_blank" rel="noopener noreferrer">دليل التوصيل الرسمي</a></div><small>ابدأ تدفق الموافقة من عميل MCP متوافق يدعم Remote HTTP وOAuth.</small><small>خيار منفصل للشركاء (ليس بيانات المتجر): <a href="https://partners.mcp.salla.dev" target="_blank" rel="noopener noreferrer">partners.mcp.salla.dev</a> · OAuth 2.1 PKCE · جلسة تقارب 14 يومًا.</small></article><article class="panel mcp-store-card"><div class="mcp-store-card-head"><h3>Shopify</h3><span class="tag">Official connector</span></div><p>عبر الموصل الرسمي؛ الربط المباشر بـ Shopify MCP غير متاح للعامة بعد. لا يوجد حقل اعتماد أو Admin API token هنا.</p><div class="mcp-store-actions"><a class="btn btn-gold" href="https://chatgpt.com/plugins/shopify" target="_blank" rel="noopener noreferrer">فتح موصل Shopify الرسمي</a></div><small>للمطورين فقط: Shopify Dev MCP للوثائق وSchema والتحقق، يعمل محليًا عبر Node ولا يصل إلى بيانات المتجر.</small><a href="https://shopify.dev/docs/apps/build/devmcp" target="_blank" rel="noopener noreferrer">Shopify Dev MCP documentation</a></article></div></section>`}
function overviewDashboardContent(){return overviewStats()+overviewOAuth()+overviewConnectionSection('ssh')+overviewConnectionSection('ftp')+overviewProfiles()+storeMcpPanel();}


function premiumDecorate(){
 if(tab==='overview')return;
 const main=document.querySelector('.main');if(!main)return;
 const en=shell.lang==='en', tr=(ar,eng)=>en?eng:ar;
 main.classList.add('mcp-premium','mcp-premium-'+tab);
 const make=(tag,cls,html='')=>{const e=realDocument.createElement(tag);e.className=cls;e.innerHTML=html;return e};
 const icon=(kind)=>overviewIcon(kind);
 const keys=Array.isArray(current.sshKeys)?current.sshKeys:[], all=Array.isArray(current.connections)?current.connections:[], profiles=Array.isArray(current.profiles)?current.profiles:[];
 const ssh=all.filter(c=>c.type==='ssh'),ftp=all.filter(c=>c.type==='ftp');
 const kind={ssh:'server',ftp:'folder',connections:'link',oauth:'link',profiles:'profile',gtm:'link',youtube:'profile',contra:'link',meta:'link',security:'profile'}[tab];
 const top=main.querySelector('.top');
 if(top){
  top.prepend(make('div','mcp-p-crumb',tr('الإعدادات','Settings')+' <span>›</span> MCP Center'));
  top.append(make('div','mcp-p-art','<span class="mcp-p-art-base"></span><span class="mcp-p-art-tile">'+icon(kind)+'</span><span class="mcp-p-art-badge">'+icon('link')+'</span>'));
 }
 const kpis=(items)=>{
  const el=make('section','mcp-p-kpis');
  el.style.setProperty('--cols',Math.min(4,items.length));
  items.forEach(([label,val,k])=>{const c=make('article','mcp-p-kpi','<span class="mcp-p-kpi-icon">'+icon(k)+'</span><div><strong>'+esc(String(val))+'</strong><span>'+esc(label)+'</span></div>');el.append(c)});
  top.after(el);return el;
 };
 const conn=tab==='ssh'?ssh:tab==='ftp'?ftp:all;
 if(tab==='ssh')kpis([[tr('سيرفرات مسجلة','Registered servers'),ssh.length,'server'],[tr('مفاتيح محفوظة','Stored keys'),keys.length,'profile'],[tr('قراءة وكتابة','Read / write'),ssh.filter(c=>!c.readOnly).length,'link']]);
 if(tab==='ftp')kpis([[tr('مواقع مسجلة','Registered sites'),ftp.length,'folder'],[tr('اتصالات SFTP','SFTP connections'),ftp.filter(c=>String(c.protocol||'').toLowerCase()==='sftp').length,'link'],[tr('قراءة وكتابة','Read / write'),ftp.filter(c=>!c.readOnly).length,'profile']]);
 if(tab==='connections')kpis([[tr('إجمالي الاتصالات','Total connections'),all.length,'total'],['SSH',ssh.length,'server'],['FTP / SFTP',ftp.length,'folder'],[tr('قراءة وكتابة','Read / write'),all.filter(c=>!c.readOnly).length,'profile']]);
 if(tab==='profiles')kpis([[tr('ملفات الصلاحيات','Access profiles'),profiles.length,'profile'],[tr('الاتصالات المسجلة','Registered connections'),all.length,'link']]);
 if(tab==='gtm'){const s=current.gtm||{};kpis([[tr('حالة الربط','Connection'),s.connected?tr('متصل','Connected'):tr('غير متصل','Not connected'),'link'],[tr('أدوات MCP','MCP tools'),s.fullAccess?104:16,'profile'],[tr('نوع الوصول','Access mode'),s.fullAccess?tr('كامل','Full access'):tr('قراءة فقط','Read only'),'server']]);}
 if(tab==='youtube'){const s=current.youtube||{},ch=Array.isArray(s.channels)?s.channels:[];kpis([[tr('حالة الربط','Connection'),s.connected?tr('متصل','Connected'):tr('غير متصل','Not connected'),'link'],[tr('القنوات المرتبطة','Linked channels'),ch.length,'profile'],[tr('القنوات المفعلة','Enabled channels'),ch.filter(c=>c.enabled).length,'server']]);}
 if(tab==='meta'){const m=current.meta||{},cs=m.connections||[],rq=m.requestedAccounts||[];kpis([[tr('الحسابات المرتبطة','Linked accounts'),cs.reduce((n,c)=>n+(c.accounts||[]).length,0),'profile'],[tr('الاتصالات','Connections'),cs.length,'link'],[tr('بانتظار التفويض','Awaiting authorization'),rq.filter(c=>c.state!=='connected').length,'server']]);}
 if(tab==='security')kpis([[tr('مفاتيح SSH المحفوظة','Stored SSH keys'),keys.length,'profile'],[tr('ملفات الصلاحيات','Access profiles'),profiles.length,'link'],[tr('الاتصالات المسجلة','Registered connections'),all.length,'server']]);
 // Keep original section markup and handlers; add presentation only.
 main.querySelectorAll('.panel-head').forEach(h=>{
  const title=h.querySelector('h2');if(title){title.classList.add('mcp-p-section-title');title.prepend(make('span','mcp-p-section-icon',icon(kind)))}
 });
 if(tab==='ssh'){
  main.querySelectorAll('.ssh-key-card').forEach(card=>{
   const row=card.querySelector('.row-between');if(row){row.classList.add('mcp-p-key-top');row.prepend(make('span','mcp-p-key-icon',icon('profile')))}
   // Preserve full public key, fingerprint, use/copy controls and server associations.
  });
 }
 if(['ssh','ftp','connections'].includes(tab)){
  const wrap=main.querySelector('.table-wrap');
  if(wrap){
   const table=wrap.querySelector('table'), rows=Array.from(table.querySelectorAll('tbody tr')), headers=Array.from(table.querySelectorAll('thead th')).map(h=>h.textContent.trim());
   wrap.classList.add('mcp-p-tablewrap');wrap.parentElement.classList.add('mcp-p-list-panel');table.classList.add('mcp-p-table');
   rows.forEach((r,i)=>{r.dataset.kind=conn[i]?.type||'';Array.from(r.cells).forEach((td,j)=>td.dataset.label=headers[j]||'')});
   const toolbar=make('div','mcp-p-table-toolbar');
   const search=make('label','mcp-p-filter','<span>'+tr('بحث في الاتصالات','Search connections')+'</span><input type="search" class="control" placeholder="'+tr('الاسم أو المضيف أو المستخدم…','Name, host or username…')+'">');
   toolbar.append(search);
   let type;
   if(tab==='connections'){type=make('label','mcp-p-filter','<span>'+tr('نوع الاتصال','Connection type')+'</span><select class="control"><option value="all">'+tr('كل الأنواع','All types')+'</option><option value="ssh">SSH</option><option value="ftp">FTP / SFTP</option></select>');toolbar.append(type)}
   const size=make('label','mcp-p-filter','<span>'+tr('عدد الصفوف','Rows per page')+'</span><select class="control"><option>5</option><option>10</option><option>20</option><option value="all">'+tr('الكل','All')+'</option></select>');toolbar.append(size);
   wrap.before(toolbar);
   const foot=make('footer','mcp-p-table-foot'), note=make('span','mcp-p-page-note'), controls=make('div','mcp-p-page-buttons');
   const prev=make('button','btn tiny',tr('السابق','Previous')),next=make('button','btn tiny',tr('التالي','Next'));prev.type=next.type='button';
   const pageText=make('span','mcp-p-page-label');controls.append(prev,pageText,next);foot.append(note,controls);wrap.after(foot);
   let page=0;const searchInput=search.querySelector('input'),sizeSelect=size.querySelector('select'),typeSelect=type?.querySelector('select');
   function draw(){
    const q=searchInput.value.trim().toLocaleLowerCase(), t=typeSelect?.value||'all';
    const matching=rows.filter(r=>(t==='all'||r.dataset.kind===t)&&r.textContent.toLocaleLowerCase().includes(q));
    const n=sizeSelect.value==='all'?Math.max(1,matching.length):Number(sizeSelect.value);
    const pages=Math.max(1,Math.ceil(matching.length/n));page=Math.max(0,Math.min(page,pages-1));const visible=new Set(matching.slice(page*n,page*n+n));
    rows.forEach(r=>{r.hidden=!visible.has(r)});
    note.textContent=tr('عرض ','Showing ')+(matching.length?page*n+1:0)+' – '+Math.min((page+1)*n,matching.length)+tr(' من ',' of ')+matching.length;
    pageText.textContent=(page+1)+' / '+pages;prev.disabled=page===0;next.disabled=page>=pages-1;
   }
   [searchInput,sizeSelect,typeSelect].filter(Boolean).forEach(e=>e.addEventListener(e===searchInput?'input':'change',()=>{page=0;draw()}));prev.onclick=()=>{page--;draw()};next.onclick=()=>{page++;draw()};draw();
  }
 }
 if(tab==='oauth'){
  const connect=main.querySelector('#oauth-connect')?.closest('.panel');connect?.classList.add('mcp-p-connect-hero');
  const hero=main.querySelector('.oauth-hero');if(hero){hero.classList.add('mcp-p-oauth-kpis');hero.querySelectorAll('.oauth-kpis>div').forEach((e,i)=>e.prepend(make('span','mcp-p-kpi-icon',icon(['profile','link','server','total'][i]))))}
 }
 if(tab==='contra'){
  const panel=main.querySelector('.panel');panel?.classList.add('mcp-p-contra-panel');
  panel?.querySelectorAll('.select-grid>.profile-card').forEach((c,i)=>c.prepend(make('span','mcp-p-policy-icon',icon(['server','link','profile'][i]))));
 }
 if(tab==='security'){
  const panel=main.querySelector('.panel');panel?.classList.add('mcp-p-security-panel');
  panel?.querySelectorAll('.select-grid>.profile-card').forEach((c,i)=>c.prepend(make('span','mcp-p-policy-icon',icon(['profile','server','link','server'][i]))));
 }
 // Empty states: use existing text, not fabricated health or authorization.
 main.querySelectorAll('.empty').forEach(e=>{
  if(e.closest('.oauth-list')||tab==='profiles'||tab==='contra'||tab==='meta'||tab==='youtube'){
   e.classList.add('mcp-p-empty');e.prepend(make('span','mcp-p-empty-icon',icon(kind)));
   const target=tab==='profiles'?'add-profile':tab==='oauth'?'oauth-connect':null;
   if(target&&main.querySelector('#'+target)){
    const b=make('button','btn btn-gold mcp-p-empty-action',tab==='profiles'?tr('＋ إنشاء ملف صلاحيات','＋ Create access profile'):tr('＋ ربط حساب ChatGPT','＋ Connect ChatGPT'));b.type='button';b.onclick=()=>main.querySelector('#'+target)?.click();e.append(b);
   }
  }
 });
}

function databasePanel(){const conns=current.databaseConnections||[];return `<section class="panel"><div class="panel-head"><div><h2>MySQL / PostgreSQL Database Inventory</h2><p>اتصالات مستقلة بصلاحيات قراءة محددة. لا تُعرض كلمات المرور أو محتويات السجلات.</p></div><span class="tag green">READ ONLY</span></div><div class="panel-body"><div class="select-grid"><div class="profile-card"><h3>${conns.length} اتصال</h3><p class="muted small">اتصالات معتمدة على السيرفر</p></div><div class="profile-card"><h3>${(current.databaseTools||[]).length} أدوات</h3><p class="muted small">عرض واختبار وفهرسة</p></div></div>${conns.length?`<div class="table-wrap"><table><thead><tr><th>الاتصال</th><th>القواعد المصرح بها</th><th>إجراءات</th></tr></thead><tbody>${conns.map(c=>`<tr><td>${esc(c.name)} <span class="tag">${esc(c.engine)}</span></td><td>${c.databases.map(esc).join(' · ')}</td><td><button class="btn tiny" data-db-test="${esc(c.name)}">اختبار</button> <button class="btn tiny" data-db-list="${esc(c.name)}">عرض القواعد</button>${c.databases.map(d=>` <button class="btn tiny" data-db-tables="${esc(c.name)}" data-db-schema="${esc(d)}">جداول ${esc(d)}</button> <button class="btn tiny" data-db-plan="${esc(c.name)}" data-db-schema="${esc(d)}">معاينة الاستنساخ</button>`).join('')}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">لا توجد اتصالات قواعد بيانات معتمدة حتى الآن. تُسجل بواسطة مسؤول السيرفر بحساب قراءة فقط.</div>'}<pre id="db-inventory-result" class="small" style="white-space:pre-wrap;overflow-wrap:anywhere" aria-live="polite"></pre><div class="hint">معاينة الاستنساخ تعرض الهيكل فقط وتستبعد كل السجلات. إنشاء القواعد والاستيراد والتنفيذ الفعلي غير متاح في هذه المرحلة.</div></div></section>`;}
function wireDatabasePanel(){const run=async(btn,tool,args)=>{const output=$('#db-inventory-result');btn.disabled=true;output.textContent='جاري الفحص...';try{const r=await api('/api/database/read',{tool,arguments:args});output.textContent=JSON.stringify(r.result,null,2);}catch(e){output.textContent=e.message;toast(e.message,true);}finally{btn.disabled=false;}};document.querySelectorAll('[data-db-test]').forEach(b=>b.onclick=()=>run(b,'db_test_connection',{server:b.dataset.dbTest}));document.querySelectorAll('[data-db-list]').forEach(b=>b.onclick=()=>run(b,'db_list_databases',{server:b.dataset.dbList}));document.querySelectorAll('[data-db-tables]').forEach(b=>b.onclick=()=>run(b,'db_list_tables',{server:b.dataset.dbTables,database:b.dataset.dbSchema}));document.querySelectorAll('[data-db-plan]').forEach(b=>b.onclick=()=>run(b,'db_clone_plan',{server:b.dataset.dbPlan,database:b.dataset.dbSchema}));}
function render(){if(disposed)return;if(tab!==activeTab){activeTab=tab;onTab?.(tab);}let desc={database:['إدارة قواعد البيانات','عرض وفحص قواعد البيانات للقراءة فقط'],overview:['نظرة عامة على مركز MCP','إدارة نقاط الوصول والاتصالات التي تمكّن ChatGPT من التفاعل مع أنظمة مؤسستك بأمان.'],ssh:['سيرفرات SSH','السيرفرات الحالية المتصلة بـ MCP SSH تظهر تلقائياً.'],ftp:['حسابات FTP','الحسابات الحالية على MCP FTP.'],connections:['إدارة الاتصالات','أضف المواقع، عدّل بيانات الحسابات، واختبر الاتصال من المتصفح.'],oauth:['اتصالات ChatGPT OAuth','عرض التفويضات والتحكم في السيرفرات والصلاحيات واختبار وصولها وإلغاء الربط من مكان واحد.'],profiles:['صلاحيات AI Plugins','خصص المواقع والأوامر التي تظهر وتُستخدم لكل اتصال ChatGPT.'],gtm:['Google Tag Manager','إعداد Google OAuth وربط GTM بحساب ChatGPT بأمان.'],youtube:['YouTube Studio MCP','ربط القناة وإدارة النشر والتحليلات عبر OAuth مع صلاحيات منفصلة.'],contra:['Contra MCP','تكامل مستقل مع Contra عبر OAuth وأدوات قراءة فقط.'],meta:['Meta Ads MCP','ربط وإدارة حسابات Meta الإعلانية المتعددة باستخدام السيرفر الرسمي.'],security:['مركز الأمان','إدارة الوصول وحماية بيانات اعتماد اتصال السيرفرات.']}[tab];app.innerHTML=`<div class="layout${embeddedMode?' embedded-layout':''}">${embeddedMode?'':nav()}<main class="main">${tab==='overview'?overviewHeading():heading(desc[0],desc[1],'')}${tab==='overview'?overviewDashboardContent():tab==='ssh'?sshKeyPanel()+connectionsPanel(false,'ssh'):tab==='ftp'?connectionsPanel(false,'ftp'):tab==='connections'?connectionsPanel():tab==='database'?databasePanel():tab==='oauth'?oauthPanel():tab==='profiles'?profilePanel():tab==='gtm'?gtmPanel():tab==='youtube'?youtubePanel():tab==='contra'?contraPanel():tab==='meta'?metaPanel():securityPanel()}</main></div>`;premiumDecorate();wireDashboard();}
function wireDashboard(){if(tab==='database')wireDatabasePanel();if(tab==='gtm')wireGtmPanel();if(tab==='youtube')wireYoutubePanel();if(tab==='contra')wireContraPanel();if(tab==='meta')wireMetaPanel();if(tab==='security')wirePasskeyPanel();document.querySelectorAll('[data-nav]').forEach(el=>el.onclick=()=>{tab=el.dataset.nav;render()});for(const id of ['add-connection','add-connection-top'])if($('#'+id))$('#'+id).onclick=()=>connectionModal();if($('#add-ssh'))$('#add-ssh').onclick=()=>connectionModal(null,'ssh');if($('#generate-ssh-key'))$('#generate-ssh-key').onclick=generateSshKeyModal;document.querySelectorAll('[data-copy-ssh-key]').forEach(el=>el.onclick=()=>copySshPublicKey(el.dataset.copySshKey));document.querySelectorAll('[data-use-ssh-key]').forEach(el=>el.onclick=()=>connectionModal(null,'ssh',el.dataset.useSshKey));if($('#add-profile'))$('#add-profile').onclick=()=>profileModal();if($('#oauth-refresh'))$('#oauth-refresh').onclick=()=>refresh();if($('#oauth-connect'))$('#oauth-connect').onclick=()=>oauthConnect();if($('#oauth-search'))$('#oauth-search').oninput=oauthApplyFilter;if($('#oauth-filter'))$('#oauth-filter').onchange=oauthApplyFilter;document.querySelectorAll('[data-oauth-rename]').forEach(el=>el.onclick=()=>oauthRename((current.oauth?.grants||[]).find(g=>g.id===el.dataset.oauthRename)));document.querySelectorAll('[data-oauth-history]').forEach(el=>el.onclick=()=>oauthHistory((current.oauth?.grants||[]).find(g=>g.id===el.dataset.oauthHistory)));document.querySelectorAll('[data-web-login]').forEach(el=>el.onclick=()=>webLoginModal(el.dataset.webLogin));document.querySelectorAll('[data-test]').forEach(el=>el.onclick=()=>{const [type,name]=el.dataset.test.split(':');testConnection(type,name,el)});document.querySelectorAll('[data-edit]').forEach(el=>el.onclick=()=>{const [type,name]=el.dataset.edit.split(':');connectionModal(current.connections.find(c=>c.type===type&&c.name===name))});document.querySelectorAll('[data-delete]').forEach(el=>el.onclick=()=>{const [type,name]=el.dataset.delete.split(':');deleteConnection(type,name)});document.querySelectorAll('[data-oauth-edit]').forEach(el=>el.onclick=()=>oauthEdit((current.oauth?.grants||[]).find(g=>g.id===el.dataset.oauthEdit)));document.querySelectorAll('[data-oauth-test]').forEach(el=>el.onclick=()=>oauthTest((current.oauth?.grants||[]).find(g=>g.id===el.dataset.oauthTest)));document.querySelectorAll('[data-oauth-revoke]').forEach(el=>el.onclick=()=>oauthRevoke((current.oauth?.grants||[]).find(g=>g.id===el.dataset.oauthRevoke)));document.querySelectorAll('[data-profile-edit]').forEach(el=>el.onclick=()=>{const p=current.profiles.find(p=>p.id===el.dataset.profileEdit);if(p?.type==='meta'){tab='meta';return render()}profileModal(p)});document.querySelectorAll('[data-profile-delete]').forEach(el=>el.onclick=()=>deleteProfile(el.dataset.profileDelete));document.querySelectorAll('[data-profile-rotate]').forEach(el=>el.onclick=()=>rotateProfile(el.dataset.profileRotate));const lo=$('#logout');if(lo)lo.onclick=async()=>{try{await api('/api/logout',{});}catch{}current.csrf='';login()};}
function showModal(title,html){closeModal();const div=document.createElement('div');div.className='modal-back';div.id='modal-overlay';div.innerHTML=`<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header class="modal-head"><h2>${esc(title)}</h2><button id="close-modal" aria-label="إغلاق">×</button></header><section class="modal-content">${html}</section></div>`;document.body.append(div);div.querySelector('#close-modal').onclick=closeModal;div.addEventListener('click',e=>{if(e.target===div)closeModal()});modal=div;}
function closeModal(){if(modal)modal.remove();modal=null;}
function connectionModal(c,forcedType,chosenKey){let type=c?.type||forcedType||'ftp';let newItem=!c;const html=`<form id="connection-form"><div class="form-grid"><div class="field"><label>نوع الاتصال</label><select id="f-type" class="control" ${c?'disabled':''}><option value="ftp" ${type==='ftp'?'selected':''}>FTP / FTPS / SFTP</option><option value="ssh" ${type==='ssh'?'selected':''}>SSH</option></select></div><div class="field"><label>اسم الاتصال</label><input id="f-name" class="control" value="${esc(c?.name||'')}" placeholder="Tamiyouz" ${c?'readonly':''} required pattern="[A-Za-z0-9_-]{1,64}"></div><div class="field" id="protocol-field" style="${type==='ssh'?'display:none':''}"><label>Protocol</label><select id="f-protocol" class="control"><option value="ftp" ${c?.protocol==='ftp'?'selected':''}>FTP (غير مشفر)</option><option value="ftps" ${c?.protocol==='ftps'?'selected':''}>FTPS</option><option value="sftp" ${c?.protocol==='sftp'?'selected':''}>SFTP</option></select></div><div class="field"><label>المضيف / IP</label><input id="f-host" class="control" dir="ltr" value="${esc(c?.host||'')}" placeholder="46.202.161.107" required></div><div class="field"><label>المنفذ</label><input id="f-port" class="control" dir="ltr" type="number" min="1" max="65535" value="${c?.port|| (type==='ssh'?22:21)}" required></div><div class="field"><label>اسم المستخدم</label><input id="f-user" class="control" dir="ltr" value="${esc(c?.username||'')}" required autocomplete="off"></div><div class="field" id="ssh-auth-method" style="display:none"><label>طريقة تسجيل الدخول SSH</label><select id="f-auth" class="control"><option value="key">SSH Private Key (.pem)</option><option value="password">كلمة المرور</option></select></div><div class="field full" id="ssh-generated-key-field" style="display:none"><label>مفتاح محفوظ على الشامل (بدون رفع ملف)</label><select id="f-generated-key" class="control"><option value="">— اختر مفتاحًا محفوظًا أو ارفع ملفًا بالأسفل —</option>${(current.sshKeys||[]).map(k=>`<option value="${esc(k.name)}" ${chosenKey===k.name?"selected":""}>${esc(k.name)} — ${esc(k.fingerprint)}</option>`).join("")}</select><p class="form-note">المفتاح الخاص لا يغادر الشامل. أضف الـPublic Key للسيرفر أولًا من SSH Key Manager.</p></div><div class="field full" id="ssh-key-field" style="display:none"><label>رفع المفتاح الخاص SSH</label><input id="f-key" type="file" class="control" accept=".pem,.key,.txt" autocomplete="off"><p class="form-note">اختر ملف PEM الخاص بالسيرفر من جهازك. لا تلصق المفتاح في خانة البصمة أو كلمة المرور. الحد 12KB؛ المفاتيح المشفّرة بكلمة مرور غير مدعومة حاليًا.</p></div><div class="field full" id="password-field"><label>كلمة المرور FTP / SSH</label><input id="f-password" type="password" class="control" autocomplete="new-password" placeholder="كلمة المرور"></div><div class="field" id="root-field" style="${type==='ssh'?'display:none':''}"><label>Remote Root</label><input id="f-root" class="control" dir="ltr" value="${esc(c?.root||'/')}"></div><div class="field" id="pin-field" style="${type==='ssh'?'':'display:none'}"><label>SSH / SFTP host fingerprint (verified)</label><input id="f-pin" class="control" dir="ltr" value="${esc(c?.fingerprint||'')}" placeholder="SHA256:..." ${type==='ssh'&&!c?'required':''}></div><div class="field full" id="ssh-auth-hint" style="display:none"><p class="form-note">لازم تتأكد من بصمة SSH SHA256 من داخل Azure Run Command أو شاشة السيرفر، وتقارنها بالقيمة المكتوبة هنا؛ مفتاح PEM غير بصمة السيرفر.</p><label class="check"><input id="f-host-verified" type="checkbox"> تحققت من بصمة السيرفر عن طريق Azure / Console مستقل</label></div><div class="field full"><label class="check"><input id="f-readonly" type="checkbox" ${c?.readOnly?'checked':''}>Read Only — منع تعديلات الملفات في FTP</label></div><div class="field full" id="plain-ack" style="${type==='ftp'?'':'display:none'}"><label class="check"><input type="checkbox" id="f-plain" ${c?'checked':''}>أفهم أن FTP العادي غير مشفر ويعرّض بيانات الدخول والملفات للاطلاع أثناء النقل</label></div><div class="field full" id="subroot-ack" style="display:none"><label class="check"><input id="f-subroot" type="checkbox">أفهم أن مسار FTP الفرعي ليس حدًا أمنيًا للصلاحيات</label></div></div><p class="form-note">لن نعرض كلمات المرور المخزنة. لحساب SSH جديد يمكنك اختيار مفتاح محفوظ على الشامل أو رفع ملف PEM. المفتاح يُحفظ على السيرفر في مساحة محمية ولا يظهر بعد رفعه؛ عند تعديل اتصال بالمفتاح يمكنك إبقاء حقل الملف فارغًا للاحتفاظ بالمفتاح الحالي.</p><div class="modal-actions"><button class="btn btn-gold" type="submit" id="connection-save">حفظ الاتصال</button><button class="btn btn-ghost" type="button" id="connection-cancel">إلغاء</button></div></form>`;
showModal(c?'تعديل اتصال '+c.name:'إضافة اتصال جديد',html);$('#connection-cancel').onclick=closeModal;$('#f-auth').value=c?.authKind||'key';function adjust(){let isssh=$('#f-type').value==='ssh';let auth=$('#f-auth').value;$('#protocol-field').style.display=isssh?'none':'';$('#root-field').style.display=isssh?'none':'';$('#pin-field').style.display=isssh||$('#f-protocol').value==='sftp'?'':'none';$('#ssh-auth-hint').style.display=isssh?'':'none';$('#ssh-auth-method').style.display=isssh?'':'none';$('#ssh-key-field').style.display=isssh&&auth==='key'?'':'none';$('#ssh-generated-key-field').style.display=isssh&&auth==='key'?'':'none';$('#password-field').style.display=isssh&&auth==='key'?'none':'';$('#f-password').required=newItem&&(!isssh||auth==='password');$('#f-key').required=newItem&&isssh&&auth==='key'&&!$('#f-generated-key').value;$('#f-host-verified').required=newItem&&isssh;$('#plain-ack').style.display=!isssh&&$('#f-protocol').value==='ftp'?'':'none';$('#subroot-ack').style.display=!isssh&&['ftp','ftps'].includes($('#f-protocol').value)&&$('#f-root').value!=='/'?'':'none';}$('#f-type').onchange=()=>{$('#f-port').value=$('#f-type').value==='ssh'?22:21;adjust()};$('#f-auth').onchange=adjust;$('#f-generated-key').onchange=()=>{if($('#f-generated-key').value)$('#f-key').value='';adjust()};$('#f-key').onchange=()=>{if($('#f-key').files.length)$('#f-generated-key').value='';adjust()};$('#f-protocol').onchange=adjust;$('#f-root').oninput=adjust;adjust();$('#connection-form').onsubmit=async e=>{e.preventDefault();const b=$('#connection-save');b.disabled=true;let type=$('#f-type').value;
const nameInput=$('#f-name');
const name=cleanConnectionName(nameInput.value);
if(type!=='ftp'&&type!=='ssh'){b.disabled=false;toast('اختار نوع اتصال صحيح: FTP أو SSH',true);return;}
if(!isConnectionNameValid(name)){
  b.disabled=false;
  nameInput.setAttribute('aria-invalid','true');
  nameInput.focus();
  toast('اسم الاتصال يجب أن يتكون من حروف إنجليزية أو أرقام أو - أو _ فقط (بدون مسافات).',true);
  return;
}
nameInput.value=name;
nameInput.removeAttribute('aria-invalid');
const body={type,name,host:$('#f-host').value,port:Number($('#f-port').value),username:$('#f-user').value,password:$('#f-password').value,authKind:type==='ssh'?$('#f-auth').value:'password',protocol:$('#f-protocol').value,root:$('#f-root').value,readOnly:$('#f-readonly').checked,fingerprint:$('#f-pin').value,acknowledgePlaintext:$('#f-plain').checked,acknowledgeSubroot:$('#f-subroot').checked};try{
if(type==='ssh'){
  body.hostFingerprintVerified=$('#f-host-verified').checked;
  if(body.authKind==='key'){
    const generated=$('#f-generated-key').value;
    const chosen=$('#f-key').files[0];
    if(generated){body.generatedKeyName=generated;}
    else if(chosen){
      if(chosen.size<100||chosen.size>12000)throw Error('ملف المفتاح لازم يكون أقل من 12KB.');
      body.privateKeyPem=await chosen.text();
    }else if(!c||c.authKind!=='key')throw Error('اختار مفتاح محفوظ على الشامل أو ارفع SSH Private Key.');
  }
}
const result=await api('/api/connection/save',body);
if(result.ok===false)throw Error(result.error||'تعذر حفظ الاتصال');
// Saving is complete at this point. A separate connectivity test must never make
// the UI claim that the save failed or leave secrets in an open form.
closeModal();await refresh();
try{
  const test=await api('/api/connection/test',{type,name});
  toast('تم حفظ '+name+' — '+(test.connectionOk?'اختبار الاتصال ناجح':'البيانات محفوظة، لكن اختبار الاتصال فشل: '+(test.message||'تعذر الاتصال')),!test.connectionOk);
}catch(testError){
  toast('تم حفظ '+name+' بنجاح، لكن تعذّر اختبار الاتصال: '+testError.message,true);
}
}catch(err){toast(err.message==='Invalid connection'?'اسم أو نوع الاتصال غير صالح. راجع اسم الاتصال ونوع FTP/SSH.':err.message,true);}finally{if(body.privateKeyPem)body.privateKeyPem='';b.disabled=false;}}}
async function testConnection(type,name,button){const old=button.textContent;button.disabled=true;button.innerHTML='<i class="spinner"></i>';try{const r=await api('/api/connection/test',{type,name});toast(name+': '+r.message,!r.connectionOk);}catch(e){toast(e.message,true)}finally{button.disabled=false;button.textContent=old}}
async function deleteConnection(type,name){if(!confirm(`هل تريد حذف ${name} من اتصالات ${type.toUpperCase()}؟ لن يتم حذف ملفات الموقع نفسه.`))return;try{await api('/api/connection/delete',{type,name});toast('تم حذف الاتصال');await refresh()}catch(e){toast(e.message,true)}}
function profileModal(p){if(p?.type==='contra'){tab='contra';render();toast('إدارة Contra من تبويب Contra');return;}if(p?.type==='gtm'){tab='gtm';render();toast('اتصال GTM تتم إدارته من تبويب Google Tag Manager');return;}const type=p?.type||'ftp';const html=`<form id="profile-form"><div class="form-grid"><div class="field"><label>اسم الـProfile</label><input id="p-name" class="control" required value="${esc(p?.name||'')}" placeholder="ChatGPT Developer"></div><div class="field"><label>نوع الخادم</label><select id="p-type" class="control" ${p?'disabled':''}><option value="ftp" ${type==='ftp'?'selected':''}>FTP MCP</option><option value="ssh" ${type==='ssh'?'selected':''}>SSH MCP</option></select></div></div><div class="field"><label>الاتصالات المسموحة لهذا الربط</label><div class="select-grid" id="p-servers"></div></div><div class="field"><label>الأوامر المسموحة</label><div class="select-grid" id="p-tools"></div></div><div class="hint" style="margin-top:13px">صلاحية الأوامر تُطبّق داخل MCP Gateway نفسه. الأوامر غير المختارة لن تظهر ولن يُسمح بتنفيذها.</div><div class="modal-actions"><button class="btn btn-gold" type="submit" id="profile-save">حفظ Profile</button><button class="btn btn-ghost" type="button" id="profile-cancel">إلغاء</button></div></form>`;
showModal(p?'إدارة صلاحيات '+p.name:'إنشاء AI Access Profile',html);$('#profile-cancel').onclick=closeModal;function draw(type){const s=current.connections.filter(c=>c.type===type);$('#p-servers').innerHTML=s.length?s.map(c=>`<label class="check"><input type="checkbox" name="server" value="${esc(c.name)}" ${p?.allowedServers.includes(c.name)?'checked':''}>${esc(c.name)}</label>`).join(''):'<p class="muted small">مفيش اتصالات من النوع ده.</p>';$('#p-tools').innerHTML=(type==='ftp'?ftpTools:sshTools).map(t=>`<label class="check"><input type="checkbox" name="tool" value="${t}" ${p?p.allowedTools.includes(t)?'checked':'':dangerous.includes(t)?'':'checked'}>${esc(t)} ${dangerous.includes(t)?'<span class="tag red">WRITE</span>':''}</label>`).join('');}$('#p-type').onchange=()=>draw($('#p-type').value);draw(type);$('#profile-form').onsubmit=async e=>{e.preventDefault();const btn=$('#profile-save');btn.disabled=true;const b={id:p?.id,type:$('#p-type').value,name:$('#p-name').value,allowedServers:[...document.querySelectorAll('[name=server]:checked')].map(x=>x.value),allowedTools:[...document.querySelectorAll('[name=tool]:checked')].map(x=>x.value)};try{const result=await api('/api/profile/save',b);closeModal();toast('تم حفظ الصلاحيات');await refresh();if(result.newUrl)showLink(result.newUrl);}catch(err){toast(err.message,true);}finally{btn.disabled=false;}}}
function showLink(url){showModal('رابط MCP الجديد',`<p class="muted small" style="line-height:2;margin-bottom:16px">انسخ الرابط وأضفه في ChatGPT كـCustom MCP Plugin. الرابط يحتوي مفتاح سري ويظهر لمرة واحدة فقط، ولا تشاركه.</p><div class="url-box" id="link-value"></div><div class="modal-actions"><button class="btn btn-gold" id="copy-link">نسخ رابط الاتصال</button><button class="btn" id="close-link">تم</button></div>`);$('#link-value').textContent=url;$('#copy-link').onclick=async()=>{try{await navigator.clipboard.writeText(url);toast('تم نسخ رابط MCP')}catch{toast('انسخ الرابط يدويًا',true)}};$('#close-link').onclick=closeModal;}
async function rotateProfile(id){if(!confirm('تجديد الرابط يلغي صلاحية الرابط القديم فورًا. هل تريد المتابعة؟'))return;try{const r=await api('/api/profile/rotate',{id});showLink(r.newUrl);toast('تم تجديد رابط MCP');}catch(e){toast(e.message,true)}}
async function deleteProfile(id){if(!confirm('سيتم إيقاف اتصال هذا الـProfile فورًا. متأكد؟'))return;try{await api('/api/profile/delete',{id});toast('تم إلغاء صلاحية الـProfile');await refresh()}catch(e){toast(e.message,true)}}


function oauthOverview(){
 const d=current.oauth;
 if(!d?.ok)return '<section class="panel"><div class="panel-head"><div><h2>ChatGPT OAuth Connections</h2><p>تعذر قراءة التفويضات حاليًا، اتصالات FTP وSSH غير متأثرة.</p></div></div></section>';
 return '<section class="panel"><div class="panel-head"><div><h2>اتصالات ChatGPT OAuth</h2><p>تفويضات منفصلة؛ العدد ليس بالضرورة عدد حسابات ChatGPT المختلفة.</p></div><button class="btn btn-gold" data-nav="oauth">إدارة '+d.stats.authorized+' تفويض نشط</button></div><div class="oauth-summary-mini"><span>تفويضات محفوظة: <b>'+d.stats.grants+'</b></span><span>مع Tokens صالحة: <b>'+d.stats.tokenActive+'</b></span><span>عملاء OAuth مسجلون: <b>'+d.stats.registeredClients+'</b></span></div></section>';
}
function oauthConnectBox(){
 return '<section class="panel"><div class="panel-head"><div><span class="eyebrow">CHATGPT / OAUTH</span><h2>ربط حساب ChatGPT جديد</h2><p>كل حساب يربط الـ MCP بنفسه، ثم يظهر تفويضه هنا لإدارة صلاحياته.</p></div><button class="btn btn-gold" id="oauth-connect" type="button">＋ Connect ChatGPT</button></div><div class="panel-body"><p class="muted small">فتح Plugins ← إضافة Custom MCP Server ← OAuth ← موافقة صاحب الحساب.</p></div></section>';
}
function oauthConnect(){
 const endpoint='https://tos.tamiyouz.com/mcp-connect/mcp';
 const content = '<div class="field"><label for="oauth-connect-url">MCP Server URL</label><input id="oauth-connect-url" class="control" dir="ltr" readonly value="'+endpoint+'"></div>'
 +'<div class="modal-actions"><button class="btn" id="oauth-copy-url" type="button">نسخ رابط السيرفر</button><a class="btn btn-gold" href="https://chatgpt.com/plugins" target="_blank" rel="noopener noreferrer">فتح ChatGPT Plugins ↗</a></div>'
 +'<div class="oauth-group"><strong>الخطوات من حساب ChatGPT المطلوب:</strong><ol><li>اختر Add ثم Add custom MCP server.</li><li>ضع اسم Tamiyouz Integration والصق رابط السيرفر.</li><li>اختر OAuth ثم Create as a plugin.</li><li>أكمل تسجيل الدخول والموافقة على الصلاحيات.</li><li>ارجع للقائمة واضغط تحديث لرؤية التفويض الجديد.</li></ol></div>'
 +'<div class="hint">الربط لا يتم تلقائيًا من هذه اللوحة، بل بموافقة صاحب حساب ChatGPT. التفويض لا يكشف البريد الإلكتروني لحساب ChatGPT. لو تم إلغاء الاتصال، إعادة الربط تصدر تفويضًا جديدًا.</div>'
 +'<div class="modal-actions"><button class="btn btn-ghost" type="button" id="oauth-connect-close">إغلاق</button></div>';
 showModal('Connect ChatGPT · OAuth',content);
 $('#oauth-copy-url').onclick=async()=>{const input=$('#oauth-connect-url');try{await navigator.clipboard.writeText(endpoint);toast('تم نسخ رابط MCP')}catch{input.focus();input.select();toast('انسخ الرابط المحدد باستخدام Ctrl+C')}};
 $('#oauth-connect-close').onclick=closeModal;
}
function oauthStamp(ms){
 if(!Number(ms))return 'غير مسجل';
 return new Date(ms).toLocaleString('en-GB',{timeZone:'Africa/Cairo',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
}
function oauthGroups(selection){
 const groups=[['ssh','⌘ SSH Servers'],['ftp','◈ FTP / SFTP'],['gtm','▣ Google Tag Manager'],['youtube','▶ YouTube']];
 return groups.map(function(item){
  const type=item[0],entries=Object.entries(selection||{}).filter(function(entry){return entry[0].startsWith(type+':')});
  if(!entries.length)return '';
  return '<div class="oauth-resource-group"><div class="oauth-resource-title"><strong>'+item[1]+'</strong><span class="tag">'+entries.length+'</span></div>'+
    entries.map(function(entry){
      const name=entry[0].slice(type.length+1);
      const roles=Array.isArray(entry[1])?entry[1]:[];
      return '<div class="oauth-resource-row"><span class="oauth-resource-name" dir="auto">'+esc(name)+'</span><span class="oauth-role-tags">'+roles.map(function(role){return '<span class="tag '+(['write','execute','deploy','delete','publish','admin'].includes(role)?'red':'green')+'">'+esc(role)+'</span>'}).join('')+'</span></div>';
    }).join('')+'</div>';
 }).join('');
}
function oauthPanel(){
 const data=current.oauth;
 if(!data?.ok)return '<section class="panel"><div class="panel-body"><div class="empty">إدارة تفويضات OAuth غير متاحة مؤقتًا. حاول تحديث الصفحة.</div></div></section>';
 const st=data.stats;
 return oauthConnectBox()+
 '<section class="oauth-hero"><div><span class="eyebrow">CHATGPT CONNECTION MANAGER · V2</span><h2>اتصالات ChatGPT</h2><p>اعرف كل تفويض وتاريخه، سمِّه بالاسم المناسب، واعرض موارده وصلاحياته بدون زحمة. التعديلات الفعلية تتم فقط بعد الحفظ.</p></div><div class="oauth-kpis"><div><strong>'+st.authorized+'</strong><span>تفويض قائم</span></div><div><strong>'+st.tokenActive+'</strong><span>به Tokens صالحة</span></div><div><strong>'+st.registeredClients+'</strong><span>OAuth Clients</span></div><div><strong>'+st.revoked+'</strong><span>تفويض ملغي</span></div></div></section>'+
 '<section class="panel"><div class="panel-head"><div><h2>إدارة التفويضات <span class="tag">'+data.grants.length+'</span></h2><p>المعرّف يخص التفويض وليس بالضرورة حساب ChatGPT منفصلًا. البريد الإلكتروني لا يُرجعه OAuth الحالي.</p></div><button class="btn" id="oauth-refresh">↻ تحديث</button></div>'+
 '<div class="oauth-toolbar"><label class="oauth-search-field"><span>بحث باسم الاتصال أو المعرّف أو السيرفر</span><input id="oauth-search" class="control" type="search" autocomplete="off" placeholder="مثلاً: LuxGlanz، TCRM، أو ID..."></label><label class="oauth-filter-field"><span>تصفية</span><select class="control" id="oauth-filter"><option value="all">جميع التفويضات</option><option value="authorized">غير الملغاة</option><option value="token">Tokens صالحة</option><option value="revoked">الملغاة</option></select></label></div>'+
 '<div class="oauth-filter-meta"><span id="oauth-visible-count">'+data.grants.length+' نتائج</span><span>اضغط «الخدمات المتصلة» لعرض SSH وFTP وGTM وYouTube</span></div>'+
 '<div class="panel-body oauth-list" id="oauth-list">'+(data.grants.length?data.grants.map(oauthCard).join(''):'<div class="empty">لم يتم ربط أي ChatGPT باستخدام OAuth بعد.</div>')+'</div>'+
 '<div class="hint oauth-footnote">حالة «Token صالح» ليست إثباتًا أن ChatGPT مفتوح الآن. آخر نشاط يبدأ تسجيله بعد تفعيل الميزة. إضافة اتصال للسيرفرات لا تمنحه لحساب ChatGPT إلا بعد تعديل صلاحيات تفويضه.</div></section>';
}
function oauthCard(g){
 const keys=Object.keys(g.selection||{}),sensitive=Object.values(g.selection||{}).some(function(a){return Array.isArray(a)&&a.some(function(r){return ['execute','delete','deploy','write','publish','admin'].includes(r)})});
 const kinds=[['ssh','SSH'],['ftp','FTP'],['gtm','GTM'],['youtube','YouTube']].map(function(pair){const n=keys.filter(function(k){return k.startsWith(pair[0]+':')}).length;return n?'<span class="tag">'+pair[1]+' · '+n+'</span>':''}).join('');
 const grantStatus=g.revoked?'<span class="tag red">تفويض ملغي</span>':'<span class="tag green">مصرح';
 const badges=g.revoked?grantStatus:grantStatus+'</span><span class="tag '+(g.tokenActive?'green':'')+'">'+(g.tokenActive?'Token صالح':'لا توجد Token صالحة')+'</span>';
 return '<article class="oauth-card oauth-card-v2" data-oauth-id="'+esc(g.id)+'">'+
 '<div class="oauth-card-top"><div class="oauth-title-block"><div class="oauth-card-title">'+esc(g.title)+'</div><div class="muted small">ID: <code dir="ltr">'+esc(g.id)+'</code> · Client '+esc(g.clientHint)+'</div></div><div class="oauth-card-badges">'+badges+'</div></div>'+
 '<div class="oauth-card-meta"><div><span>تاريخ ربط التفويض</span><strong dir="ltr">'+esc(oauthStamp(g.createdAt))+'</strong></div><div><span>آخر طلب مصرح</span><strong dir="ltr">'+esc(oauthStamp(g.lastUsedAt))+'</strong></div><div><span>تسجيل OAuth Client</span><strong dir="ltr">'+esc(oauthStamp(g.clientCreatedAt))+'</strong></div><div><span>آخر تعديل للصلاحيات/الاسم</span><strong dir="ltr">'+esc(oauthStamp(g.updatedAt))+'</strong></div></div>'+
 '<div class="oauth-card-quick"><div class="oauth-kind-tags">'+kinds+'</div><div class="oauth-risk-line">'+keys.length+' موارد مصرح بها · '+(sensitive?'بعضها يسمح بالتعديل أو التنفيذ':'قراءة فقط')+'</div></div>'+
 '<details class="oauth-details"><summary>الخدمات المتصلة والصلاحيات <span class="tag">'+keys.length+'</span></summary><div class="oauth-details-inner">'+(keys.length?oauthGroups(g.selection):'<p class="muted small">لا توجد موارد مصرّح بها.</p>')+'</div></details>'+
 '<div class="oauth-card-bottom"><div class="actions oauth-actions">'+(g.revoked?'<span class="muted small">التفويض ملغي</span>':'<button class="btn tiny btn-gold" data-oauth-edit="'+esc(g.id)+'">إدارة الصلاحيات</button><button class="btn tiny" data-oauth-rename="'+esc(g.id)+'">تسمية</button><button class="btn tiny" data-oauth-test="'+esc(g.id)+'">اختبار</button>')+'<button class="btn tiny" data-oauth-history="'+esc(g.id)+'">سجل التغييرات</button>'+(g.revoked?'':'<button class="btn tiny btn-danger" data-oauth-revoke="'+esc(g.id)+'">إلغاء الربط</button>')+'</div></div></article>';
}
function oauthApplyFilter(){
 const query=($('#oauth-search')?.value||'').trim().toLocaleLowerCase(),filter=$('#oauth-filter')?.value||'all';
 let shown=0;
 document.querySelectorAll('[data-oauth-id]').forEach(function(el){
   const g=(current.oauth?.grants||[]).find(function(x){return x.id===el.dataset.oauthId});
   const searchable=[g?.title,g?.id,g?.clientHint,...Object.keys(g?.selection||{})].join(' ').toLocaleLowerCase();
   const valid=filter==='all'||filter==='authorized'&&!g.revoked||filter==='token'&&g.tokenActive||filter==='revoked'&&g.revoked;
   el.hidden=!(valid&&searchable.includes(query));if(!el.hidden)shown++;
 });
 if($('#oauth-visible-count'))$('#oauth-visible-count').textContent=shown+' نتائج';
}
function oauthRename(g){
 if(!g||g.revoked)return;
 showModal('تسمية اتصال ChatGPT','<form id="oauth-rename-form"><div class="field"><label for="oauth-rename-input">اسم تعريفي داخل لوحة التحكم</label><input id="oauth-rename-input" class="control" maxlength="72" required value="'+esc(g.title)+'" autocomplete="off"></div><p class="muted small">الاسم للتعرّف على التفويض فقط، ولا يغيّر صلاحياته أو الـID. تحقق من حساب ChatGPT المقصود قبل تسميته.</p><div class="modal-actions"><button id="oauth-rename-submit" type="submit" class="btn btn-gold">حفظ الاسم</button><button id="oauth-rename-cancel" type="button" class="btn btn-ghost">إلغاء</button></div></form>');
 $('#oauth-rename-cancel').onclick=closeModal;
 $('#oauth-rename-form').onsubmit=async function(e){
  e.preventDefault();const btn=$('#oauth-rename-submit');btn.disabled=true;
  try{await api('/api/oauth/rename',{id:g.id,version:g.version,title:$('#oauth-rename-input').value});closeModal();toast('تم حفظ الاسم بدون تغيير الصلاحيات');await refresh();}
  catch(err){toast(err.message,true);btn.disabled=false}
 };
}
async function oauthHistory(g){
 if(!g)return;
 try{
  const data=await api('/api/oauth/history',{id:g.id});
  const names={rename:'تغيير اسم الاتصال',permissions:'تعديل صلاحيات الموارد',revoked:'إلغاء التفويض'};
  const rows=data.events.map(function(event){
   const info=event.action==='rename'?esc((event.details?.from||'')+' ← '+(event.details?.to||'')):event.action==='permissions'?esc((event.details?.changedResources||[]).join('، ')||'تحديث'):'' ;
   return '<div class="oauth-history-row"><strong>'+esc(names[event.action]||event.action)+'</strong><span dir="ltr">'+esc(oauthStamp(event.at))+'</span>'+(info?'<small>'+info+'</small>':'')+'</div>';
  }).join('');
  showModal('سجل تغييرات · '+g.title,rows||'<p class="muted small">مفيش تعديلات مسجلة من تاريخ تفعيل سجل التغييرات.</p>');
 }catch(err){toast(err.message,true)}
}
function oauthEdit(g){
 if(!g||g.revoked)return;
 const roles={ssh:[['read','قراءة وفحص'],['write','رفع وتعديل'],['execute','تنفيذ أوامر SSH']],ftp:[['read','قراءة واختبار'],['write','رفع وتعديل'],['deploy','نشر'],['delete','حذف']]};
 const groups=['ssh','ftp'].map(type=>{
  const conns=current.connections.filter(c=>c.type===type);
  return '<details class="oauth-group oauth-perm-group"><summary>'+(type==='ssh'?'SSH Servers':'FTP / FTPS / SFTP')+' <span class="tag">'+conns.length+' متاح</span><span class="tag green">'+conns.filter(c=>Array.isArray(g.selection?.[type+':'+c.name])).length+' مُصرح</span></summary><div class="oauth-group-actions"><button class="btn tiny" type="button" data-oauth-select-read="'+type+'">المجموعة قراءة فقط</button><button class="btn tiny" type="button" data-oauth-clear="'+type+'">إلغاء المجموعة</button></div>'+conns.map(c=>{
    const key=type+':'+c.name;
    const selected=g.selection?.[key]||[];
    return '<div class="oauth-edit-server" data-oauth-group="'+type+'"><div class="oauth-edit-name"><strong>'+esc(c.name)+'</strong><span class="muted small">'+esc(c.host)+'</span></div><div class="oauth-edit-roles">'+roles[type].map(([mode,label])=>'<label class="check"><input type="checkbox" name="oauth-permission" data-key="'+esc(key)+'" data-role="'+mode+'" '+(selected.includes(mode)?'checked':'')+'> '+label+(mode==='execute'||mode==='delete'||mode==='deploy'?' <span class="tag red">حساس</span>':'')+'</label>').join('')+'</div></div>'
  }).join('')+'</details>'
 }).join('');
 const gtmGroup=current.gtm?.connected?
  '<details class="oauth-group oauth-perm-group"><summary>Google Tag Manager <span class="tag">'+(current.gtm?.fullAccess?'FULL ACCESS':'READ ONLY حتى إعادة التفويض')+'</span></summary><div class="oauth-edit-server" data-oauth-group="gtm"><div class="oauth-edit-name"><strong>Google Tag Manager</strong><span class="muted small">حساب Google المتصل على الشامل</span></div><div class="oauth-edit-roles">'+[['read','قراءة وفحص'],['write','إنشاء وتعديل'],['publish','نشر وإصدارات'],['delete','حذف'],['admin','حسابات وصلاحيات المستخدمين']].map(([role,label])=>'<label class="check"><input type="checkbox" name="oauth-permission" data-key="gtm:google-tag-manager" data-role="'+role+'" '+((g.selection?.['gtm:google-tag-manager']||[]).includes(role)?'checked':'')+'> '+label+(role==='publish'||role==='delete'||role==='admin'?' <span class="tag red">حساس</span>':'')+'</label>').join('')+'</div></div></details>'
  : '';
 const yChannels=(current.youtube?.channels||[]).filter(c=>c.enabled);
 const youtubeGroup='<details class="oauth-group oauth-perm-group"><summary>YouTube <span class="tag">'+yChannels.length+' قنوات متاحة</span></summary>'+yChannels.map(c=>{
  const key='youtube:'+c.channelId;
  return '<div class="oauth-edit-server" data-oauth-group="youtube"><div class="oauth-edit-name"><strong>'+esc(c.channelName||'YouTube Channel')+'</strong><span class="muted small" dir="ltr">'+esc(c.channelId)+'</span></div><div class="oauth-edit-roles">'+[['read','قراءة وتحليلات'],['write','تعديل الفيديوهات والتعليقات'],['publish','رفع وجدولة ونشر'],['delete','حذف الفيديوهات']].map(([role,label])=>'<label class="check"><input type="checkbox" name="oauth-permission" data-key="'+esc(key)+'" data-role="'+role+'" '+((g.selection?.[key]||[]).includes(role)?'checked':'')+'> '+label+(role==='publish'||role==='delete'?' <span class="tag red">حساس</span>':'')+'</label>').join('')+'</div></div>';
 }).join('')+'</details>';
 const body='<form id="oauth-edit-form"><div class="field"><label for="oauth-edit-name">اسم الاتصال (لتمييزه داخل اللوحة)</label><input class="control" id="oauth-edit-name" maxlength="72" required value="'+esc(g.title)+'"></div><p class="muted small">يمكنك اختيار سيرفرات وصلاحيات مختلفة. لا يتم إرسال كلمات المرور إلى ChatGPT.</p><div class="field"><label for="oauth-edit-find">بحث داخل الموارد المتاحة</label><input class="control" type="search" id="oauth-edit-find" placeholder="ابحث باسم الموقع أو المضيف..."></div>'+groups+gtmGroup+youtubeGroup+'<div class="hint">تغيير الصلاحيات يُفعّل فور حفظه في بوابة MCP، وقد تحتاج ChatGPT إلى Rescan لإعادة عرض الأدوات المتاحة. الإلغاء منفصل من قائمة التفويضات.</div><div class="modal-actions"><button type="submit" class="btn btn-gold" id="oauth-save">حفظ التغييرات</button><button type="button" class="btn btn-ghost" id="oauth-cancel">إلغاء</button></div></form>';
 showModal('تعديل تفويض '+g.title,body);
 $('#oauth-cancel').onclick=closeModal;
 $('#oauth-edit-find').oninput=()=>{
  const q=$('#oauth-edit-find').value.trim().toLocaleLowerCase();
  document.querySelectorAll('#oauth-edit-form .oauth-edit-server').forEach(row=>{
   row.hidden=!!q&&!row.textContent.toLocaleLowerCase().includes(q);
   if(q&&!row.hidden)row.closest('details')?.setAttribute('open','');
  });
 };
 function bulk(type,read){
  document.querySelectorAll('.oauth-edit-server[data-oauth-group="'+type+'"]').forEach(row=>{
    row.querySelectorAll('input[name=oauth-permission]').forEach(x=>x.checked=read&&x.dataset.role==='read');
  });
 }
 document.querySelectorAll('[data-oauth-select-read]').forEach(b=>b.onclick=()=>bulk(b.dataset.oauthSelectRead,true));
 document.querySelectorAll('[data-oauth-clear]').forEach(b=>b.onclick=()=>bulk(b.dataset.oauthClear,false));
 $('#oauth-edit-form').onsubmit=async e=>{
  e.preventDefault();
  const selected={};
  document.querySelectorAll('input[name=oauth-permission]:checked').forEach(x=>(selected[x.dataset.key]??=[]).push(x.dataset.role));
  if(!Object.keys(selected).length){toast('اختار سيرفر وصلاحية واحدة على الأقل',true);return;}
  const elevated=['write','execute','deploy','publish','delete'];
  const escalations=Object.entries(selected).filter(([k,arr])=>arr.some(r=>elevated.includes(r)&&!(g.selection[k]||[]).includes(r)));
  if(escalations.length&&!confirm('هتضيف صلاحيات تعديل أو تنفيذ لـ '+escalations.length+' سيرفر. هل تريد المتابعة؟'))return;
  if((selected['gtm:google-tag-manager']||[]).some(x=>x!=='read'&&!(g.selection?.['gtm:google-tag-manager']||[]).includes(x))&&!confirm('سيتم منح صلاحيات GTM عالية (تعديل/نشر/حذف/إدارة) لهذا الاتصال فقط. هل تؤكد؟'))return;
  if((selected['gtm:google-tag-manager']||[]).includes('read')&&!(g.selection?.['gtm:google-tag-manager']||[]).includes('read')&&!confirm('السماح لهذا الاتصال الحالي بقراءة بيانات Google Tag Manager؟'))return;
  const btn=$('#oauth-save');btn.disabled=true;
  try{
    await api('/api/oauth/update',{id:g.id,version:g.version,title:$('#oauth-edit-name').value,selection:selected});
    closeModal();toast('تم تحديث الصلاحيات على MCP');await refresh();tab='oauth';render();
  }catch(err){toast(err.message,true)}finally{btn.disabled=false;}
 };
}
function oauthTest(g){
 if(!g||g.revoked)return;
 const keys=Object.keys(g.selection||{});
 if(!keys.length){toast('مفيش سيرفرات مفوضة للاتصال ده',true);return;}
 const body='<form id="oauth-test-form"><p class="muted small">اختبار تسجيل الدخول والوصول إلى السيرفر باستخدام بياناته الحالية، من غير كتابة ملفات أو تنفيذ أوامر تغير النظام.</p><div class="field"><label for="oauth-test-choice">اختار السيرفر</label><select class="control" id="oauth-test-choice">'+keys.map(k=>'<option value="'+esc(k)+'">'+esc(k.replace(':',' — '))+'</option>').join('')+'</select></div><div id="oauth-test-outcome" class="muted small"></div><div class="modal-actions"><button class="btn btn-gold" type="submit" id="oauth-test-run">اختبر الوصول</button><button type="button" class="btn btn-ghost" id="oauth-test-close">إغلاق</button></div></form>';
 showModal('اختبار اتصال '+g.title,body);
 $('#oauth-test-close').onclick=closeModal;
 $('#oauth-test-form').onsubmit=async e=>{
  e.preventDefault();const [type,name]=$('#oauth-test-choice').value.split(':');
  const btn=$('#oauth-test-run');btn.disabled=true;btn.textContent='جاري الاختبار...';
  try{const result=await api('/api/oauth/test',{id:g.id,version:g.version,type,name});$('#oauth-test-outcome').textContent=(result.connectionOk?'نجح الاتصال: ':'مشكلة اتصال: ')+result.message+' · الصلاحيات: '+result.roles.join(', ');toast(result.connectionOk?'اختبار الاتصال ناجح':result.message,!result.connectionOk)}
  catch(err){$('#oauth-test-outcome').textContent=err.message;toast(err.message,true)}
  finally{btn.disabled=false;btn.textContent='اختبر الوصول'}
 };
}
async function oauthRevoke(g){
 if(!g||g.revoked)return;
 if(!confirm('هل تريد إلغاء اتصال '+g.title+'؟ سيتم رفض جميع Tokens التابعة للتفويض ده فورًا، ومش هيقدر يستخدم أدوات MCP. العملية غير قابلة للتراجع.'))return;
 try{await api('/api/oauth/revoke',{id:g.id,version:g.version});toast('تم إلغاء تفويض ChatGPT فورًا');await refresh();tab='oauth';render()}
 catch(err){toast(err.message,true)}
}

function webLoginModal(name) {
  if (!['VAST-GPU','VAST-BLENDER'].includes(name)) { toast('الخدمة متاحة لسيرفرات Vast المسجلة فقط', true); return; }
  showModal('بيانات دخول الويب — '+name, `
    <div class="field"><label>اسم مستخدم صفحة الدخول</label><input id="web-login-user" class="control" dir="ltr" value="vastai" readonly></div>
    <p class="form-note">أدخل كلمة مرور مدير MCP Center لتجلب بيانات دخول صفحة الويب من السيرفر مباشرة. لا يتم حفظ رمز الدخول على الشامل.</p>
    <form id="web-login-auth">
      <div class="field"><label>كلمة مرور مدير MCP Center</label><input id="web-login-admin-pass" class="control" type="password" autocomplete="current-password" required></div>
      <div class="modal-actions"><button id="web-login-submit" type="submit" class="btn btn-gold">عرض بيانات الدخول</button><button id="web-login-cancel" type="button" class="btn btn-ghost">إلغاء</button></div>
    </form>
    <div id="web-login-result" style="display:none">
      <div class="field"><label>كلمة مرور صفحة الدخول / Access Token</label><input id="web-login-secret" class="control" type="password" readonly dir="ltr" autocomplete="off"></div>
      <div class="modal-actions"><button id="web-login-toggle" class="btn" type="button">إظهار</button><button id="web-login-copy" class="btn btn-gold" type="button">نسخ كلمة المرور</button><button id="web-login-close" class="btn btn-ghost" type="button">إغلاق</button></div>
      <p class="form-note">سيتم إخفاء الرمز تلقائيًا بعد دقيقة. لا تشارك هذه البيانات.</p>
    </div>
  `);
  const find=id=>document.getElementById(id);
  let expiry;
  function clear() {
    clearTimeout(expiry);
    const field=find('web-login-secret');
    if (field) {field.value=''; field.type='password';}
    const form=find('web-login-auth'),result=find('web-login-result');
    if(form) form.style.display='';
    if(result) result.style.display='none';
  }
  if(name==='VAST-BLENDER'){
    const passwordPanel=document.createElement('section');
    passwordPanel.innerHTML=[
      '<div class="form-note" style="margin-top:14px;padding-top:14px;border-top:1px solid #2d4969">',
      '<button type="button" id="web-set-toggle" class="btn btn-gold">＋ تعيين أو تغيير Password ثابت</button>',
      '<p style="font-size:12px;margin:9px 0">كلمة المرور الجديدة هتشتغل على بوابات الويب لهذا السيرفر، ورمز Vast Open الحالي هيفضل شغال. استخدم رابط HTTPS عند الدخول.</p></div>',
      '<form id="web-set-form" style="display:none;margin-top:12px" autocomplete="off">',
      '<div class="field"><label>كلمة مرور مدير MCP Center للتأكيد</label><input id="web-set-admin-pass" type="password" class="control" autocomplete="current-password" required></div>',
      '<div class="field"><label>Password الجديد (12 حرفًا على الأقل)</label><input id="web-set-new-pass" type="password" class="control" minlength="12" maxlength="128" autocomplete="new-password" required placeholder="اكتب كلمة مرور قوية من اختيارك"></div>',
      '<div class="field"><label>تأكيد Password الجديد</label><input id="web-set-confirm" type="password" class="control" minlength="12" maxlength="128" autocomplete="new-password" required placeholder="اكتب كلمة المرور مرة ثانية"></div>',
      '<div class="modal-actions"><button type="submit" id="web-set-submit" class="btn btn-gold">حفظ واختبار كلمة المرور</button><button type="button" id="web-set-cancel" class="btn btn-ghost">إلغاء</button></div>',
      '<p class="form-note">استخدم أحرف إنجليزية وأرقام ورموز. كلمة المرور لا تُخزّن في MCP Center، وتقدر تغيّرها في أي وقت.</p></form>'
    ].join('');
    find('web-login-auth').after(passwordPanel);
    const toggle=find('web-set-toggle'),form=find('web-set-form');
    toggle.onclick=()=>{form.style.display=form.style.display==='none'?'':'none';};
    find('web-set-cancel').onclick=()=>{form.reset();form.style.display='none';};
    form.onsubmit=async(event)=>{
      event.preventDefault();
      const admin=find('web-set-admin-pass'),pass=find('web-set-new-pass'),confirm=find('web-set-confirm'),submit=find('web-set-submit');
      if(pass.value!==confirm.value){toast('تأكيد كلمة المرور غير مطابق',true);return;}
      if(!/^[A-Za-z0-9!@#$%^&*()_+.-]{12,128}$/.test(pass.value)){
        toast('استخدم 12–128 حرفًا إنجليزيًا أو رقمًا أو رمزًا مسموحًا',true);return;
      }
      submit.disabled=true;
      try{
        await api('/api/ssh/web-login/set-password',{name,newPassword:pass.value,password:admin.value});
        toast('تم تعيين كلمة مرور الويب واختبار تسجيل الدخول');
        const fld=find('web-login-secret');if(fld)fld.value='';
        const res=find('web-login-result');if(res)res.style.display='none';
        form.reset();form.style.display='none';
      }catch(error){toast(error.message,true);}
      finally{admin.value='';pass.value='';confirm.value='';submit.disabled=false;}
    };
  }
  find('web-login-cancel').onclick=closeModal;
  find('web-login-auth').onsubmit=async event=>{
    event.preventDefault();
    const btn=find('web-login-submit'),pass=find('web-login-admin-pass');
    const adminPassword=pass.value;
    pass.value='';
    btn.disabled=true;
    try {
      const data=await api('/api/ssh/web-login/reveal',{name,password:adminPassword});
      if(!find('web-login-secret')) return;
      find('web-login-user').value=data.username;
      find('web-login-secret').value=data.password;
      find('web-login-auth').style.display='none';
      find('web-login-result').style.display='';
      expiry=setTimeout(clear,60000);
    } catch(e) {toast(e.message,true);}
    finally {btn.disabled=false;}
  };
  find('web-login-toggle').onclick=()=>{
    const field=find('web-login-secret');
    if(!field)return;
    field.type=field.type==='password'?'text':'password';
    find('web-login-toggle').textContent=field.type==='password'?'إظهار':'إخفاء';
  };
  find('web-login-copy').onclick=async()=>{
    const field=find('web-login-secret');
    if(!field||!field.value)return;
    try {await navigator.clipboard.writeText(field.value);toast('تم نسخ كلمة المرور');}
    catch {toast('تعذر النسخ. استخدم زر إظهار للنسخ يدويًا.',true);}
  };
  find('web-login-close').onclick=()=>{clear();closeModal()};
  find('web-login-admin-pass').focus();
}

 function select(next){if(disposed||!embeddedTabs.has(next)||next===tab)return;activeTab=next;tab=next;if(current.csrf){closeModal();render();}}
 refresh();
 return {select,dispose(){disposed=true;clearTimeout(toast.timer);closeModal();shadow.replaceChildren();}};
}
