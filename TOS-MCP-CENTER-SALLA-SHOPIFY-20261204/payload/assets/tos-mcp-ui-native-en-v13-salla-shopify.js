// MCP Center native TOS adapter: original action handlers, scoped DOM, same authenticated API.
export function mountMcp(host,initialTab,onTab){
 if(!host)throw Error('MCP host missing');
 const shadow=host.shadowRoot||host.attachShadow({mode:'open'});shadow.replaceChildren();
 const realDocument=window.document;
 const style=realDocument.createElement('link');style.rel='stylesheet';style.href='/assets/tos-mcp-ui-native-premium-v10-salla-shopify.css';shadow.append(style);
 const shell=realDocument.createElement('div');shell.className='native-shell';shell.dir='ltr';shell.lang='en';shell.innerHTML='<div id="app"><p class="mcp-loading" role="status">Loading MCP Center…</p></div><div id="toast" role="status" aria-live="polite"></div>';shadow.append(shell);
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
 '<section class="gtm-hero panel"><div><span class="eyebrow">GOOGLE TAG MANAGER · MCP</span><h2>Manage Google Tag Manager from ChatGPT</h2><p>Connect GTM in your browser and enable editing, versions, publishing and deletion through new Google consent.</p>',
 '<div class="gtm-badges"><span class="tag '+(connected?'green':'')+'">'+(connected?'● Google account connected':configured?'◔ OAuth credentials saved':s.clientId?'◔ Client ID saved — add Client Secret':'○ Not configured')+'</span><span class="tag">'+(s.fullAccess?'FULL ACCESS':'READ ONLY — requires new authorization')+'</span><span class="tag">'+(s.fullAccess?'104 MCP TOOLS · FULL ACCESS':'104 TOOLS AFTER FULL AUTHORIZATION · 16 READ ONLY NOW')+'</span></div></div><div class="gtm-orb">GTM</div></section>',
 '<div class="gtm-grid">',
 '<section class="panel"><div class="panel-head"><div><h2>1 · Google Cloud</h2><p>Enable the API and create a Web application OAuth client.</p></div></div><div class="panel-body gtm-body">',
 '<a class="btn" href="https://console.cloud.google.com/apis/library/tagmanager.googleapis.com" target="_blank" rel="noopener noreferrer">Tag Manager API ↗</a>',
 '<a class="btn" href="https://console.cloud.google.com/auth/clients" target="_blank" rel="noopener noreferrer">OAuth Clients ↗</a>',
 '<label class="gtm-label">Authorized redirect URI</label><div class="gtm-copy"><code dir="ltr" id="gtm-redirect">'+redirect+'</code><button class="btn tiny" id="gtm-copy-redirect">Copy</button></div>',
 '<p class="muted small">Add this exact URL to your Google OAuth client. In Testing, add your email to Test Users.</p></div></section>',
 '<section class="panel"><div class="panel-head"><div><h2>2 · OAuth credentials</h2><p>Upload JSON or enter Client ID and Client Secret.</p></div></div>',
 '<form id="gtm-credentials" class="panel-body gtm-body"><label class="gtm-label" for="gtm-json">OAuth JSON — Web application</label>',
 '<input class="control" type="file" accept=".json,application/json" id="gtm-json"><span class="muted small">Or enter credentials manually:</span>',
 '<label class="gtm-label" for="gtm-client-id">Client ID</label><input class="control" id="gtm-client-id" dir="ltr" autocomplete="off" value="'+esc(s.clientId||'')+'" placeholder="...apps.googleusercontent.com">',
 '<label class="gtm-label" for="gtm-client-secret">Client Secret</label><input class="control" id="gtm-client-secret" type="password" autocomplete="new-password" dir="ltr" placeholder="Secret is not displayed after saving">',
 '<button class="btn btn-gold" type="submit" id="gtm-save">Save credentials securely</button><p class="muted small">Credentials are stored in restricted files and are not displayed after saving.</p></form></section>',
 '<section class="panel"><div class="panel-head"><div><h2>3 · Connect Google account</h2><p>Official Google authorization for GTM read access.</p></div></div><div class="panel-body gtm-body">',
 '<div class="gtm-connect-state">'+(s.fullAccess?'✓ Full GTM permissions enabled':connected?'Current authorization is read-only — reconnect to grant seven Google scopes':configured?'Ready to authorize':'Save credentials first')+'</div>',
 '<button class="btn btn-gold" id="gtm-authorize" '+(!configured?'disabled':'')+'>'+(s.fullAccess?'Renew full Google authorization':connected?'Upgrade Google authorization to full access':'Connect Google account')+'</button>',
 (connected?'<button class="btn" id="gtm-test">Test account access</button><button class="btn" id="gtm-disconnect">Disconnect Google account</button>':''),
 '<p class="muted small">Google will request read, edit, versions, publish, delete, account and user management scopes (7 scopes). No changes are made during authorization.</p></div></section>',
 '<section class="panel"><div class="panel-head"><div><h2>4 · Connect ChatGPT</h2><p>Dedicated MCP URL for this account.</p></div></div><div class="panel-body gtm-body">',
 '<button class="btn btn-gold" id="gtm-existing-mcp" '+(!connected?'disabled':'')+'>Manage existing Tamiyouz Test permissions</button>',
 '<p class="muted small">Open Tamiyouz Test in ChatGPT OAuth connections and select read, edit, publish, delete and admin permissions. No new plugin is needed. Write access requires new Google consent.</p>',
 (connected?'<p class="muted small">Last authorization: '+esc(s.connectedAt?new Date(s.connectedAt).toLocaleString('en-GB'):'—')+'</p>':''),
 '</div></section></div>'
 ].join('');
}
function wireGtmPanel(){
 if($('#gtm-copy-redirect'))$('#gtm-copy-redirect').onclick=async()=>{
  try{await navigator.clipboard.writeText(current.gtm?.redirectUri||'https://tos.tamiyouz.com/mcp-center/api/gtm/callback');toast('URL copied')}catch{toast('Copy the URL manually',true)}
 };
 if($('#gtm-credentials'))$('#gtm-credentials').onsubmit=async e=>{
  e.preventDefault();const button=$('#gtm-save');button.disabled=true;
  let data={clientId:$('#gtm-client-id').value.trim(),clientSecret:$('#gtm-client-secret').value};
  try{
   const file=$('#gtm-json').files[0];
   if(file){if(file.size>18000)throw Error('OAuth file exceeds 18 KB');data={credentialsJson:await file.text()};}
   await api('/api/gtm/credentials',data);
   $('#gtm-client-secret').value='';$('#gtm-json').value='';data={};
   toast('Google OAuth credentials saved');await refresh();tab='gtm';render();
  }catch(error){toast(error.message,true)}finally{data={};button.disabled=false}
 };
 if($('#gtm-authorize'))$('#gtm-authorize').onclick=async()=>{
  const button=$('#gtm-authorize');button.disabled=true;
  try{const r=await api('/api/gtm/authorize',{});window.top.location.assign(r.url)}
  catch(error){toast(error.message,true);button.disabled=false}
 };
 if($('#gtm-test'))$('#gtm-test').onclick=async()=>{
  const button=$('#gtm-test');button.disabled=true;
  try{const r=await api('/api/gtm/test',{});toast('Test successful: '+r.accountCount+' GTM accounts available')}
  catch(error){toast(error.message,true)}finally{button.disabled=false}
 };
 if($('#gtm-disconnect'))$('#gtm-disconnect').onclick=async()=>{
  if(!confirm('Disconnecting Google stops access through GTM MCP links. Continue?'))return;
  try{await api('/api/gtm/disconnect',{});toast('Google account disconnected');await refresh();tab='gtm';render()}catch(error){toast(error.message,true)}
 };
 if($('#gtm-existing-mcp'))$('#gtm-existing-mcp').onclick=()=>{
     tab='oauth';render();toast('Select Tamiyouz Test under authorizations, edit permissions and enable GTM read access');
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
 const connectedOptions=channels.map(c=>'<label class="check" style="display:flex;align-items:center;gap:10px;padding:12px;border:1px solid var(--border,#334459);border-radius:10px;margin:8px 0"><input class="youtube-enabled-check" type="checkbox" value="'+esc(c.channelId)+'" '+(c.enabled?'checked':'')+'><span><strong>'+esc(c.channelName||'YouTube Channel')+'</strong><small style="display:block" dir="ltr">'+esc(c.channelId)+'</small></span><span class="tag '+(c.enabled?'green':'')+'">'+(c.enabled?'Enabled':'Disabled')+'</span></label>').join('');
 return [
 '<section class="gtm-hero panel"><div><span class="eyebrow">TAMIYOUZ YOUTUBE · EXISTING MCP</span><h2>Manage YouTube from Tamiyouz Integrations</h2>',
 '<p>Search, analytics, video editing, scheduling and publishing through the same ChatGPT connection. Publishing and deletion require separate permissions.</p>',
 '<div class="gtm-badges"><span class="tag '+(connected?'green':'')+'">'+(connected?'● Channel connected':configured?'◔ OAuth credentials saved':'○ Google connection required')+'</span>',
 '<span class="tag">15 YOUTUBE TOOLS</span><span class="tag">'+(connected?esc(s.channelName||'YouTube Channel'):'Not Connected')+'</span></div></div>',
 '<div class="gtm-orb" style="font-size:22px">▶</div></section>',
 '<div class="gtm-grid">',
 '<section class="panel"><div class="panel-head"><div><h2>1 · Google APIs</h2><p>Enable the APIs and create an OAuth Web client in Google Cloud.</p></div></div>',
 '<div class="panel-body gtm-body">',
 '<a class="btn" href="https://console.cloud.google.com/apis/library/youtube.googleapis.com" target="_blank" rel="noopener noreferrer">YouTube Data API v3 ↗</a>',
 '<a class="btn" href="https://console.cloud.google.com/apis/library/youtubeanalytics.googleapis.com" target="_blank" rel="noopener noreferrer">YouTube Analytics API ↗</a>',
 '<a class="btn" href="https://console.cloud.google.com/auth/clients" target="_blank" rel="noopener noreferrer">OAuth Clients ↗</a>',
 '<label class="gtm-label">Authorized Redirect URI</label>',
 '<div class="gtm-copy"><code dir="ltr" id="youtube-redirect" style="overflow-wrap:anywhere">'+redirect+'</code><button type="button" class="btn tiny" id="youtube-copy-uri">Copy</button></div>',
 '<p class="muted small">Add the exact redirect URI in Google OAuth Web Client. In Testing, add your email to Test Users.</p></div></section>',
 '<section class="panel"><div class="panel-head"><div><h2>2 · Google OAuth credentials</h2><p>Enter Client ID and Client Secret or JSON from Google Cloud.</p></div></div>',
 '<div class="panel-body gtm-body"><form id="youtube-credentials-form" autocomplete="off">',
 '<label class="gtm-label" for="youtube-client-id">Client ID</label>',
 '<input id="youtube-client-id" class="control" dir="ltr" autocomplete="off" placeholder="'+esc(s.clientHint||'xxxx.apps.googleusercontent.com')+'">',
 '<label class="gtm-label" for="youtube-client-secret">Client Secret</label>',
 '<input id="youtube-client-secret" class="control" type="password" dir="ltr" autocomplete="new-password" placeholder="Secret — stored on server only">',
 '<label class="gtm-label" for="youtube-json">Or JSON from Google Cloud</label>',
 '<textarea id="youtube-json" class="control" dir="ltr" rows="3" placeholder="Google OAuth Web client JSON" spellcheck="false"></textarea>',
 '<p class="muted small">Secrets are not shown again in ChatGPT or the console.</p>',
 '<button type="submit" class="btn btn-gold">Save OAuth credentials</button></form></div></section></div>',
 '<section class="panel" style="margin-top:18px" id="youtube-channels-card"><div class="panel-head"><div><h2>3 · Enable multiple YouTube channels</h2><p>Select any number of connected channels. Selected channels are available simultaneously, each with a separate OAuth grant.</p></div></div>',
 '<div class="panel-body"><label class="gtm-label">Select enabled channels (multiple selections allowed)</label>',
 channels.length
  ?'<div id="youtube-enabled-list">'+connectedOptions+'<div class="actions" style="gap:8px;flex-wrap:wrap"><button class="btn tiny" type="button" id="youtube-select-all">Select all</button><button class="btn tiny" type="button" id="youtube-clear-all">Clear selection</button><button class="btn btn-gold" type="button" id="youtube-save-channels">Save enabled channels</button></div></div>'
  :'<div class="empty">No connected channels yet. Connect one in the Google section below.</div>',
 '<p class="muted small">ChatGPT tools show a channel_id for each channel. Editing, publishing and deletion require an explicit target channel. Multiple channels do not imply publishing to all. Channels require Google OAuth consent before activation.</p>',
 '<div style="border-top:1px solid var(--border,#334459);margin-top:16px;padding-top:16px">',
 '<h3 style="font-size:16px;margin-bottom:8px">Channel requested for Tamiyouz articles</h3>',
 '<p class="muted small"><a href="https://www.youtube.com/@AhmedMoustafatamiyouz" target="_blank" rel="noopener noreferrer">youtube.com/@AhmedMoustafatamiyouz</a> · <code dir="ltr">UCBJcwqoWrX9c7tjvUHqNQLA</code></p>',
 '<span class="tag '+(targetConnected?'green':'red')+'">'+(targetConnected?'Channel is included in authorizations':'Channel is not connected to MCP yet')+'</span>',
 '<p class="muted small" style="margin-top:12px">If the channel is not listed, add it via Google below. Google must authorize the correct channel; entering a Channel ID alone does not grant publishing rights.</p>',
 '</div></div></section>',
 '<section class="panel" style="margin-top:18px"><div class="panel-head"><div><h2>4 · Add a channel or renew Google authorization</h2><p>Add another Google account or channel without disconnecting existing channels.</p></div></div>',
 '<div class="panel-body">',
 '<label class="gtm-label" for="youtube-target-channel">Target channel ID (to verify the correct channel)</label>',
 '<input class="control" id="youtube-target-channel" dir="ltr" value="'+targetId+'" placeholder="UCxxxxxxxxxxxxxxxxxxxxxx">',
 '<p class="muted small">Enter the Channel ID when connecting another channel. A mismatched channel is rejected while the old channel is retained. Leave blank if the ID is unknown.</p>',
 '<div class="actions" style="gap:12px;flex-wrap:wrap">',
 '<button type="button" class="btn btn-gold" id="youtube-authorize" '+(!configured?'disabled':'')+'>'+(connected?'Add / reauthorize channel via Google':'Connect YouTube with Google')+'</button>',
 '<button type="button" class="btn" id="youtube-test" '+(!connected?'disabled':'')+'>Test channel</button>',
 '<button type="button" class="btn tiny" id="youtube-disconnect" '+(!connected?'disabled':'')+'>Disconnect active channel</button>',
 '</div><p class="muted small" style="margin-top:18px">Status: '+(connected?'Connected — '+esc(s.channelName||'YouTube')+' / '+esc(s.channelId||''):'No channel connected')+'.</p>',
 '<p class="muted small">After connecting, reconnect Tamiyouz Integrations in ChatGPT and select YouTube read / write / publish / delete as needed. Existing grants do not automatically receive new permissions.</p>',
 '</div></section>'
 ].join('');
}
function wireYoutubePanel(){
 const f=document.querySelector('#youtube-credentials-form');if(!f)return;
 document.querySelector('#youtube-copy-uri').onclick=async()=>{
  try{await navigator.clipboard.writeText(document.querySelector('#youtube-redirect').textContent);toast('Redirect URI copied')}
  catch{toast('Select and copy text',true)}
 };
 f.onsubmit=async e=>{
  e.preventDefault();
  const id=f.querySelector('#youtube-client-id').value.trim(),secret=f.querySelector('#youtube-client-secret').value.trim(),json=f.querySelector('#youtube-json').value.trim();
  const btn=f.querySelector('button[type=submit]');btn.disabled=true;
  try{
   await api('/api/youtube/credentials',{clientId:id,clientSecret:secret,credentialsJson:json});
   f.querySelector('#youtube-client-secret').value='';f.querySelector('#youtube-json').value='';
   toast('YouTube OAuth credentials saved on server');await refresh();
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
   if(!channelIds.length){toast('Select at least one channel',true);return}
   multiButton.disabled=true;
   try{
    await api('/api/youtube/enabled',{channelIds});
    toast('Enabled '+channelIds.length+' YouTube channels together');await refresh();
   }catch(e){toast(e.message,true)}
   finally{multiButton.disabled=false}
  };
 }
 document.querySelector('#youtube-test').onclick=async()=>{
  try{const r=await api('/api/youtube/test',{});toast('Connected to channel '+(r.youtube?.channelName||'YouTube'))}
  catch(e){toast(e.message,true)}
 };
 document.querySelector('#youtube-disconnect').onclick=async()=>{
  if(!confirm('Disconnect the active channel? Other channels and SSH, FTP and GTM connections will not be affected.'))return;
  try{await api('/api/youtube/disconnect',{});toast('YouTube disconnected');await refresh()}
  catch(e){toast(e.message,true)}
 };
}

'use strict';
function contraPanel(){
 const c=current.contra||{service:'offline',connected:false,mode:'read-only',toolCount:0};
 const status=c.connected?'Contra account connected':c.service==='online'?'Service ready — Contra not authorized':'Service unavailable';
 const profiles=(current.profiles||[]).filter(x=>x.type==='contra');
 return '<section class="panel"><div class="panel-head"><div><span class="eyebrow">CONTRA · ISOLATED MCP CONNECTOR</span><h2>Contra MCP</h2><p>Independent OAuth connection on the server. AI tools are read-only; edit and submission commands are disabled.</p></div><span class="tag '+(c.connected?'green':'')+'">'+esc(status)+'</span></div>'+
 '<div class="panel-body"><div class="select-grid"><div class="profile-card"><h3>Service status</h3><p class="muted">'+esc(c.service||'unknown')+'</p><span class="tag">Bridge / Unix Socket</span></div>'+
 '<div class="profile-card"><h3>Contra OAuth</h3><p class="muted">'+(c.connected?'Account connected':'Account not connected yet')+'</p><span class="tag">'+esc(c.mode||'read-only')+'</span></div>'+
 '<div class="profile-card"><h3>Available tools</h3><p style="font-size:30px;font-weight:bold">'+Number(c.toolCount||39)+'</p><span class="tag">Read only</span></div></div>'+
 '<div class="modal-actions" style="flex-wrap:wrap;margin-top:18px">'+
 '<button class="btn btn-gold" id="contra-connect">'+(c.connected?'Reauthorize Contra':'Connect Contra account')+'</button>'+
 '<button class="btn" id="contra-test" '+(!c.connected?'disabled':'')+'>Test and discover tools</button>'+
 '<button class="btn" id="contra-create" '+(!c.connected||!c.toolCount?'disabled':'')+'>Create ChatGPT link</button>'+
 '<button class="btn btn-ghost" id="contra-refresh">Refresh status</button>'+
 (c.connected?'<button class="btn btn-danger" id="contra-disconnect">Disconnect Contra and revoke its links</button>':'')+
 '</div>'+
 (c.lastError?'<div class="form-note">Last error: '+esc(c.lastError)+'</div>':'')+
 (c.lastTest?'<p class="muted small" style="margin-top:12px">Last check: '+esc(c.lastTest.at)+' — Contra tools: '+Number(c.lastTest.total)+', read-only tools: '+Number(c.lastTest.readOnly)+'</p>':'')+
 '</div></section>'+
 '<section class="panel"><div class="panel-head"><div><h2>ChatGPT Access Profiles</h2><p>Each link is displayed once at creation and can be revoked from AI Access. All links are read-only.</p></div></div><div class="panel-body">'+
 (profiles.length?profiles.map(p=>'<div class="profile-card"><h3>'+esc(p.name)+'</h3><p class="muted">'+Number(p.allowedTools.length)+' tools — '+esc(p.createdAt.slice(0,10))+'</p><button class="btn tiny" data-contra-rotate="'+esc(p.id)+'">Regenerate link</button> <button class="btn tiny btn-danger" data-contra-delete="'+esc(p.id)+'">Revoke link</button></div>').join(''):'<div class="empty">No Contra MCP link yet. Connect and test first.</div>')+
 '</div></section>';
}
function contraDisplayUrl(url,title){
 showModal(title,'<div class="field"><label>ChatGPT MCP URL — Save it now; it is displayed only once</label><input id="contra-url" class="control" dir="ltr" readonly></div><p class="form-note">This link acts as a password for read-only Contra tools. Do not share it.</p><div class="modal-actions"><button class="btn btn-gold" id="contra-copy-url">Copy link</button><button class="btn btn-ghost" id="contra-done">Close</button></div>');
 $('#contra-url').value=url;
 $('#contra-copy-url').onclick=async()=>{try{await navigator.clipboard.writeText(url);toast('Contra MCP link copied')}catch{$('#contra-url').select();toast('Copy the link from the field')}};
 $('#contra-done').onclick=closeModal;
}
function wireContraPanel(){
 const on=(id,fn)=>{const el=$('#'+id);if(el)el.onclick=fn;};
 on('contra-connect',async()=>{
  const b=$('#contra-connect');b.disabled=true;
  try{const r=await api('/api/contra/start',{});if(!r.authorizeUrl||!r.authorizeUrl.startsWith('https://contra.com/'))throw Error('OAuth URL invalid');window.top.location.assign(r.authorizeUrl)}
  catch(e){toast(e.message,true);b.disabled=false}
 });
 on('contra-test',async()=>{
  const b=$('#contra-test');b.disabled=true;
  try{const r=await api('/api/contra/test',{});toast('Checked '+(r.lastTest?.total||0)+' tools, read-only allowed '+(r.toolCount||0));await refresh()}
  catch(e){toast(e.message,true);b.disabled=false}
 });
 on('contra-create',async()=>{
  const b=$('#contra-create');b.disabled=true;
  try{const r=await api('/api/contra/profile',{});await refresh();contraDisplayUrl(r.newUrl,'Contra · ChatGPT MCP')}
  catch(e){toast(e.message,true);b.disabled=false}
 });
 on('contra-refresh',()=>refresh());
 on('contra-disconnect',async()=>{
  if(!confirm('This disconnects Contra and revokes all associated ChatGPT links. Are you sure?'))return;
  try{await api('/api/contra/disconnect',{});await refresh();toast('Contra disconnected and links revoked')}
  catch(e){toast(e.message,true)}
 });
 document.querySelectorAll('[data-contra-rotate]').forEach(el=>el.onclick=async()=>{
  if(!confirm('Regenerating the link revokes the previous one. Continue?'))return;
  try{const r=await api('/api/profile/rotate',{id:el.dataset.contraRotate});await refresh();contraDisplayUrl(r.newUrl,'Contra · New link')}
  catch(e){toast(e.message,true)}
 });
 document.querySelectorAll('[data-contra-delete]').forEach(el=>el.onclick=async()=>{
  if(!confirm('Permanently revoke this link?'))return;
  try{await api('/api/profile/delete',{id:el.dataset.contraDelete});await refresh();toast('Link revoked')}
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
 try{result=await response.json()}catch{throw Error('Unable to reach Passkey service')}
 if(!response.ok||!result.ok)throw Error(result.error||'Unable to complete verification');
 return result;
}
function passkeySupported(){
 return !!(window.PublicKeyCredential&&nativeWebAuthn
   &&nativeWebAuthn.browserSupportsWebAuthn());
}
async function signInWithPasskey(){
 if(!passkeySupported())throw Error('Browser or device does not support Passkey');
 const {options}=await passkeyRequest('login/options',{});
 const response=await nativeWebAuthn.startAuthentication({optionsJSON:options});
 await passkeyRequest('login/verify',{response});
 return true;
}
function passkeySecurityPanel(){
 return '<section class="panel" id="passkey-settings"><div class="panel-head"><div><span class="eyebrow">WEBAUTHN / FIDO2</span><h2>🔑 Sign in with Passkey</h2><p>Use your fingerprint, Windows Hello or a security key. Passkey is registered once on your device for MCP Center.</p></div></div><div class="panel-body"><div class="profile-card"><h3>Add a Passkey for your device</h3><p class="muted small" style="margin:12px 0;line-height:1.9">For security, confirm the console admin password when registering a new key. Password sign-in remains a fallback.</p><form id="passkey-enroll-form" class="passkey-form"><div class="field"><label for="passkey-enroll-password">MCP Center admin password</label><input class="control" id="passkey-enroll-password" type="password" autocomplete="current-password" maxlength="500" required></div><button type="submit" id="passkey-enroll-button" class="btn btn-gold">＋ Add Passkey</button></form><p class="form-note" style="margin-top:10px">Private keys remain on your device or password manager, not on the server.</p></div><div class="profile-card"><h3>Registered sign-in keys</h3><div id="passkey-list" class="passkey-list muted small" style="margin-top:14px">Loading keys...</div></div></div></section>';
}
async function loadPasskeyList(){
 const holder=document.querySelector('#passkey-list');
 if(!holder)return;
 try{
  const result=await passkeyRequest('list');
  if(!document.querySelector('#passkey-list'))return;
  const list=result.passkeys||[];
  if(!list.length){holder.textContent='No Passkeys registered yet. Add your first Passkey above.';return}
  holder.innerHTML=list.map(k=>'<div class="passkey-entry"><div><strong>'+esc(k.label)+'</strong><div class="muted small" style="margin-top:5px">Date added: '+esc(new Date(k.createdAt).toLocaleDateString('en-GB'))+(k.lastUsedAt?' · Last sign-in: '+esc(new Date(k.lastUsedAt).toLocaleDateString('en-GB')):'')+'</div></div><button class="btn btn-danger tiny" type="button" data-passkey-remove="'+esc(k.id)+'">Remove</button></div>').join('');
  holder.querySelectorAll('[data-passkey-remove]').forEach(button=>{
   button.onclick=()=>removePasskey(button.dataset.passkeyRemove);
  });
 }catch(err){holder.textContent=err.message}
}
function removePasskey(id){
 showModal('Remove Passkey','<form id="passkey-remove-form"><p class="muted small" style="margin-bottom:15px;line-height:1.8">Removing this key prevents future sign-in with it. Other keys and password sign-in are unaffected.</p><div class="field"><label for="passkey-remove-password">Confirm admin password</label><input class="control" type="password" id="passkey-remove-password" required autocomplete="current-password"></div><div class="modal-actions"><button class="btn btn-danger" id="passkey-remove-confirm" type="submit">Remove key</button><button class="btn btn-ghost" type="button" id="passkey-remove-cancel">Cancel</button></div></form>');
 document.querySelector('#passkey-remove-cancel').onclick=closeModal;
 document.querySelector('#passkey-remove-form').onsubmit=async e=>{
  e.preventDefault();
  const btn=document.querySelector('#passkey-remove-confirm');
  const password=document.querySelector('#passkey-remove-password');
  btn.disabled=true;
  try{
   await passkeyRequest('remove',{id,password:password.value},true);
   password.value='';
   closeModal();toast('Passkey removed');await loadPasskeyList();
  }catch(err){toast(err.message,true)}finally{if(password)password.value='';btn.disabled=false}
 };
}
function wirePasskeyPanel(){
 const form=document.querySelector('#passkey-enroll-form');
 if(!form)return;
 if(!passkeySupported()){
  const btn=document.querySelector('#passkey-enroll-button');
  btn.disabled=true;btn.title='Current browser does not support Passkey';
 }
 loadPasskeyList();
 form.onsubmit=async e=>{
  e.preventDefault();
  const btn=document.querySelector('#passkey-enroll-button');
  const password=document.querySelector('#passkey-enroll-password');
  btn.disabled=true;
  try{
   if(!passkeySupported())throw Error('Browser does not support Passkey');
   const {options}=await passkeyRequest('register/options',{password:password.value},true);
   password.value='';
   const response=await nativeWebAuthn.startRegistration({optionsJSON:options});
   await passkeyRequest('register/verify',{response},true);
   toast('Passkey registered successfully. You can use it to sign in.');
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
    '<div class="row-between"><div><h3>'+esc(c.name)+'</h3><span class="muted small">Meta '+(c.authMethod==='oauth'?'OAuth':'Access Token')+' · '+esc((c.connectedAt||'').slice(0,10))+'</span></div><span class="tag green">Encrypted storage</span></div>'+
    '<div class="meta-accounts">'+(accounts||'<p class="muted small">No ad accounts found in current authorization.</p>')+'</div>'+
    '<div class="meta-meta"><span>'+(c.accounts||[]).length+' accounts</span><span>'+(c.readToolCount||0)+' read tools</span><span>'+(c.actionToolCount||0)+' action tools</span><span>'+profiles.length+' AI links</span></div>'+
    '<div class="actions meta-actions"><button class="btn tiny" data-meta-test="'+esc(c.id)+'">Test accounts</button><button class="btn tiny btn-gold" data-meta-profile="'+esc(c.id)+'">Create ChatGPT link</button><button class="btn tiny btn-danger" data-meta-remove="'+esc(c.id)+'">Disconnect account</button></div></article>';
}
function metaPanel(){
  var m=current.meta||{configured:false,connections:[],endpoint:'https://mcp.facebook.com/ads',redirectUri:'https://tos.tamiyouz.com/mcp-center/api/meta/callback'};
  var conns=m.connections||[];
  var requests=m.requestedAccounts||[];
  var awaiting=requests.filter(t=>t.state!=='connected');
  var activeTarget=awaiting[0]||null;
  var targetLabels=Object.fromEntries(requests.map(t=>[t.adAccountId,t.label]));
  var requestedBlock=requests.length?'<section class="panel meta-requested-section"><div class="panel-head"><div><h2>Accounts to connect</h2><p>Accounts listed here receive no permissions until Meta authorization.</p></div></div><div class="panel-body meta-body">'+requests.map(t=>
    '<div class="meta-requested-account"><div><strong>'+esc(t.label)+'</strong><small dir="ltr">act_'+esc(t.adAccountId)+'</small></div><span class="tag '+(t.state==='connected'?'green':'')+'">'+(t.state==='connected'?'Connected':'Awaiting Meta authorization')+'</span></div>'
    ).join('')+'</div></section>':'';
  var n=conns.reduce((total,c)=>total+(c.accounts||[]).length,0);
  var notice=new URLSearchParams(location.search).get('meta');
  return '<section class="panel meta-hero"><div class="meta-hero-content"><div class="eyebrow">META ADS · OFFICIAL MCP</div><h2>Manage Meta ad accounts</h2>'+
  '<p>Connect Facebook and Instagram ad accounts to MCP Center and create independent AI links. Read and action tools require authorization and follow Meta permissions and user instructions.</p>'+
  '<div class="meta-chips"><span class="tag green">Meta Official</span><span class="tag green">53 READ TOOLS</span><span class="tag">22 ACTION TOOLS</span><span class="tag">108 TOTAL TOOLS</span><span class="tag">'+conns.length+' Connections</span><span class="tag">'+n+' Ad accounts</span></div></div><div class="meta-hero-symbol" aria-hidden="true">∞</div></section>'+
  (notice?'<div class="meta-alert '+(notice==='connected'?'meta-success':'meta-warning')+'">'+(notice==='connected'?'Meta account authorized and saved. Review accounts below.':'Unable to complete Meta authorization. Check app permissions and redirect URI.')+'</div>':'')+
  requestedBlock+'<div class="meta-grid"><section class="panel"><div class="panel-head"><div><h2>Connect Meta account</h2><p>Start Facebook authorization or use an official access token.</p></div></div>'+
  '<div class="panel-body meta-body">'+(activeTarget?'<div class="field"><label>Target ad account</label><select id="meta-target-account" class="control" dir="ltr">'+awaiting.map(t=>'<option value="'+esc(t.adAccountId)+'">act_'+esc(t.adAccountId)+'</option>').join('')+'</select><p class="form-note">The connection is saved only if Meta confirms access to the specified account.</p></div>':'')+
  '<div class="field"><label for="meta-name">Account display name</label><input class="control" id="meta-name" maxlength="90" placeholder="Example: Modern Kitchen" value="'+esc(activeTarget?.label||'')+'" autocomplete="off"><p class="form-note">Display name within the center. It can be saved before Meta authorization.</p></div>'+
  (activeTarget?'<button type="button" id="meta-save-name" class="btn btn-gold">Save account name</button>':'')+
  '<button class="btn btn-gold" id="meta-oauth-connect">Connect Meta via Facebook</button>'+
  '<p class="form-note">'+(m.configured?'Meta Developer app ready for authorization.':'Configure Meta App ID and App Secret before using the Facebook button.')+'</p>'+
  '<details class="meta-details" '+(m.configured?'':'open')+'><summary>Meta Developer app setup (OAuth)</summary><form id="meta-app-form">'+
  '<div class="field"><label>Meta App ID</label><input class="control" dir="ltr" id="meta-app-id" required pattern="[0-9]{8,30}" maxlength="30" value="'+esc(m.appId||'')+'"></div>'+
  '<div class="field"><label>App Secret (stored encrypted)</label><input class="control" dir="ltr" type="password" id="meta-app-secret" required minlength="12" maxlength="255" autocomplete="new-password"></div>'+
  '<div class="field"><label>OAuth Redirect URI — add in Facebook Login for Business</label><div class="meta-code" dir="ltr">'+esc(m.redirectUri)+'</div></div>'+
  '<button class="btn" type="submit" id="meta-app-save">Save Meta OAuth settings</button></form></details>'+
  '<details class="meta-details"><summary>Connect with Access Token (official alternative)</summary><form id="meta-token-form">'+
  '<p class="form-note">For actions: ads_mcp_management + ads_management. Paste the token here over HTTPS only; do not send it in chat.</p>'+
  '<div class="field"><label>Meta Access Token</label><textarea id="meta-token" class="control" rows="3" required minlength="20" maxlength="4096" spellcheck="false" autocomplete="off" dir="ltr"></textarea></div>'+
  '<button class="btn btn-gold" type="submit" id="meta-token-save">Test permissions and connect account</button></form></details></div></section>'+
  '<section class="panel"><div class="panel-head"><div><h2>Meta connections <span class="tag">'+conns.length+'</span></h2><p>Multiple accounts and business portfolios can be connected with independent grants.</p></div><button class="btn" id="meta-refresh">↻ Refresh</button></div>'+
  '<div class="panel-body meta-body">'+(conns.length?conns.map(metaConnectionCard).join(''):'<div class="empty"><strong>Meta is not connected yet</strong><p class="muted small">Complete authorization to view real accounts. Connecting alone does not change ads.</p></div>')+'</div></section></div>'+
  '<section class="panel meta-footer-panel"><div class="panel-body"><div class="row-between"><div><strong>Official Meta Ads MCP server</strong><p class="muted small">https://mcp.facebook.com/ads · Read and action tools</p></div>'+
  '<a class="btn tiny" href="https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-get-started" target="_blank" rel="noopener noreferrer">Official documentation ↗</a></div>'+
  '<p class="form-note">Each AI link belongs to one Meta connection. It is sensitive and displayed once; revoke or rotate it in AI Access.</p></div></section>';
}
function metaProfileModal(data){
  var html='<p class="form-note">MCP link created with read and action tools allowed by Meta authorization. Store it securely; it will not be displayed again.</p>'+
  '<div class="field"><label>MCP link for ChatGPT / AI</label><textarea class="control" id="meta-profile-link" dir="ltr" rows="4" readonly></textarea></div>'+
  '<div class="modal-actions"><button class="btn btn-gold" id="meta-copy-profile">Copy link</button><button class="btn btn-ghost" id="meta-close-profile">Close</button></div>';
  showModal('Meta Ads · MCP Profile',html);
  $('#meta-profile-link').value=data.newUrl;
  $('#meta-copy-profile').onclick=()=>navigator.clipboard.writeText(data.newUrl).then(()=>toast('MCP link copied')).catch(()=>{$('#meta-profile-link').select();toast('Copy the selected link manually',true)});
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
    if(!id||label.length<2||label.length>90){toast('Enter a clear account name of 2–90 characters',true);return;}
    btn.disabled=true;
    try{
      await api('/api/meta/target/rename',{adAccountId:id,label});
      toast('Account name saved');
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
    try{await api('/api/meta/app',{appId:el('meta-app-id').value.trim(),appSecret:el('meta-app-secret').value.trim()});el('meta-app-secret').value='';toast('Meta OAuth settings saved');await refresh()}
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
      el('meta-token').value='';toast('Meta connected: '+(result.connection?.accounts?.length||0)+' accounts');await refresh()}
    catch(err){toast(err.message,true)}finally{btn.disabled=false}
  };
  document.querySelectorAll('[data-meta-test]').forEach(btn=>btn.onclick=async()=>{
    btn.disabled=true;try{const r=await api('/api/meta/test',{id:btn.dataset.metaTest});toast('Meta connection successful · '+r.accountCount+' accounts');await refresh()}
    catch(e){toast(e.message,true)}finally{btn.disabled=false}
  });
  document.querySelectorAll('[data-meta-profile]').forEach(btn=>btn.onclick=async()=>{
    btn.disabled=true;try{const r=await api('/api/meta/profile',{id:btn.dataset.metaProfile});await refresh();metaProfileModal(r)}
    catch(e){toast(e.message,true)}finally{btn.disabled=false}
  });
  document.querySelectorAll('[data-meta-remove]').forEach(btn=>btn.onclick=async()=>{
    if(!confirm('This disconnects Meta. Remove its AI links first. Continue?'))return;
    btn.disabled=true;try{await api('/api/meta/remove',{id:btn.dataset.metaRemove});toast('Meta connection disconnected');await refresh()}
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
  div.innerHTML='<div class="modal mcp-reauth-dialog" role="dialog" aria-modal="true" aria-labelledby="mcp-reauth-title"><header class="modal-head"><div><div class="eyebrow">SESSION EXPIRED</div><h2 id="mcp-reauth-title">Console session expired</h2></div></header><section class="modal-content"><p class="muted" style="line-height:1.9;margin-bottom:18px">Sign in again to complete saving. Connection form data remains on this page; you will not need to re-enter it.</p><form id="mcp-reauth-form"><div class="field"><label for="mcp-reauth-username">Username</label><input class="control" type="text" id="mcp-reauth-username" autocomplete="username" required maxlength="80"></div><div class="field"><label for="mcp-reauth-password">Console password</label><input class="control" type="password" id="mcp-reauth-password" autocomplete="current-password" required maxlength="500"></div><p id="mcp-reauth-error" class="login-error" role="alert"></p><div class="modal-actions"><button type="submit" class="btn btn-gold" id="mcp-reauth-submit">Sign in and continue</button><button type="button" class="btn btn-ghost" id="mcp-reauth-passkey">🔑 Passkey</button><button type="button" class="btn btn-ghost" id="mcp-reauth-cancel">Cancel and keep form</button></div></form></section></div>';
  document.body.append(div);
  const field=id=>div.querySelector('#'+id);
  field('mcp-reauth-username').value=current.adminUser||'admin';
  function done(){field('mcp-reauth-password').value='';div.remove();}
  field('mcp-reauth-cancel').onclick=()=>{done();reject(Error('Sign-in canceled. The form remains open with its data unchanged.'));};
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
    field('mcp-reauth-error').textContent=error.message==='Invalid username or password'?'Invalid username or password':error.message;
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
 try{result=await response.json()}catch{throw Error('Server response is invalid')}
 if(!response.ok||result.ok===false){
  const authExpired=response.status===401||response.status===403&&result.error==='Security token invalid';
  if(!retryAfterAuth&&url!='/api/login'&&url!='/api/state'&&authExpired){
   if(response.status===401){current=await api('/api/state',undefined,true);}
   else{
    // A stale CSRF token may happen after a concurrent login from another tab.
    // If the current session is also expired, present the preserved-form login.
    try{current=await api('/api/state',undefined,true)}
    catch(e){throw Error('TOS session unavailable. Sign in again and open Settings.');}
   }
   return api(url,data,true);
  }
  if(response.status===401&&url!='/api/login')throw Error('Please sign in');
  throw Error(result.error||'Unable to complete operation');
 }
 return result;
}
function login(){app.innerHTML=`<div class="login-view"><div class="login-shell"><section class="login-brand"><div class="brand-sign"><div><div class="eyebrow">TAMIYOUZ</div><strong style="font-size:16px">MCP CONTROL CENTER</strong></div><div class="brand-icon">T</div></div><div><div class="eyebrow" style="margin-bottom:15px">SECURE INFRASTRUCTURE</div><h1>All your connections.<br>In one place.</h1><p style="margin-top:19px">Manage FTP and SSH connections and AI agent permissions securely.</p></div><div class="login-points"><span>🔐 Secure sign-in</span><span>◈ Independent permissions</span><span>↗ Test connection</span></div></section><form id="login-form" class="login-form"><div class="eyebrow">ADMIN ACCESS</div><h2>Sign in</h2><p class="desc muted">Use the MCP admin account to manage connections and permissions.</p><div class="field"><label for="username">Username</label><input autofocus class="control" id="username" autocomplete="username" value="admin" required></div><div class="field"><label for="password">Password</label><input class="control" id="password" type="password" autocomplete="current-password" placeholder="••••••••••••" required></div><p id="login-error" class="login-error"></p><button class="btn btn-gold" id="sign-in" type="submit" style="width:100%;padding:14px">Sign in to console ←</button><div class="passkey-divider">or</div><button class="btn btn-ghost passkey-button" id="passkey-sign-in" type="button" style="width:100%;padding:13px">🔑 Sign in with Passkey</button><p class="small muted" style="line-height:2;text-align:center">Encrypted HTTPS session · server passwords are not displayed</p></form></div></div>`;
$('#login-form').addEventListener('submit',async e=>{e.preventDefault();const b=$('#sign-in');b.disabled=true;b.innerHTML='<i class="spinner"></i> Signing in';try{await api('/api/login',{username:$('#username').value,password:$('#password').value});$('#password').value='';await refresh();}catch(error){$('#login-error').textContent=error.message;}finally{b.disabled=false;b.textContent='Sign in to console ←';}});const pk=$('#passkey-sign-in');pk.disabled=!passkeySupported();pk.title=pk.disabled?'Browser or device does not support Passkey':'';pk.onclick=async()=>{pk.disabled=true;$('#login-error').textContent='';try{await signInWithPasskey();await refresh()}catch(err){$('#login-error').textContent=err.message}finally{pk.disabled=!passkeySupported()}};}
async function refresh(){try{const d=await api('/api/state',undefined,true);if(disposed)return;current=d;render();if(new URLSearchParams(location.search).get('youtube')){const state=new URLSearchParams(location.search).get('youtube');history.replaceState(window.history.state,'',location.pathname+location.hash);if(state==='connected')toast('YouTube account connected successfully');else if(state==='api-disabled')toast('Google refused channel access: enable YouTube Data API v3 in the same OAuth project and reconnect',true);else if(state==='channel-mismatch')toast('A different YouTube channel was authorized. Select the correct channel in Google consent and try again',true);else toast('YouTube connection failed — check Google OAuth settings',true);}if(new URLSearchParams(location.search).get('contra')){const code=new URLSearchParams(location.search).get('contra');history.replaceState(window.history.state,'',location.pathname+location.hash);if(code==='connected')toast('Contra account authorized; test tools now');else toast('Contra authorization failed; try again',true);}if(new URLSearchParams(location.search).get('gtm')){const state=new URLSearchParams(location.search).get('gtm');history.replaceState(window.history.state,'',location.pathname+location.hash);if(state==='connected')toast('Google authorized successfully — test GTM account access now');else if(state==='error')toast('Google authorization failed — review OAuth credentials and try again',true);}}catch(e){if(disposed)return;app.innerHTML='<section class="panel"><div class="panel-head"><h2>Unable to open MCP Center</h2></div><p class="muted">'+esc(e.message==='Please sign in'?'Sign in to TOS as Super Admin.':e.message)+'</p><button id="tos-retry" class="btn btn-gold">Retry</button></section>';$('#tos-retry').onclick=refresh;}}
const embeddedMode=true;
const embeddedTabs=new Set(['overview','ssh','ftp','connections','database','oauth','profiles','gtm','youtube','contra','meta','security']);
tab=embeddedTabs.has(initialTab)?initialTab:'overview';
function nav(){return `<aside class="sidebar"><div class="brand-box"><div class="brand-icon">T</div><div><strong>MCP Control</strong><small>by TAMIYOUZ</small></div></div><nav class="side-nav">${[['overview','◫','Overview'],['ssh','⌘','SSH servers'],['ftp','◈','FTP sites'],['connections','▤','All connections'],['database','▤','Database Management'],['oauth','🔐','ChatGPT connections'],['profiles','♧','AI Access'],['gtm','▣','Google Tag Manager'],['youtube','▶','YouTube'],['contra','✧','Contra'],['meta','◎','Meta Ads'],['security','♙','Security']].map(([id,ico,label])=>`<button class="nav-btn ${tab===id?'active':''}" data-nav="${id}"><span class="nav-icon">${ico}</span><span>${label}</span></button>`).join('')}</nav><div class="side-footer"><p class="muted small">Secure Administration</p><p class="muted small">TOS Session</p></div></aside>`}
function heading(title,desc,button){return `<header class="top"><div><div class="eyebrow" style="margin-bottom:9px">TAMIYOUZ / MCP INFRASTRUCTURE</div><h1>${title}</h1><p>${desc}</p></div><div class="top-actions"><span class="pill"><span class="dot"></span>Services Online</span>${button||''}</div></header>`}
function stats(){return `<section class="stat-grid"><div class="stat"><span class="sym">◈</span><span class="num">${current.connections.length}</span><span class="cap">Total connections</span></div><div class="stat"><span class="sym">↗</span><span class="num">${current.connections.filter(c=>c.type==='ftp').length}</span><span class="cap">FTP / FTPS / SFTP</span></div><div class="stat"><span class="sym">⌘</span><span class="num">${current.connections.filter(c=>c.type==='ssh').length}</span><span class="cap">SSH Servers</span></div><div class="stat"><span class="sym">♧</span><span class="num">${current.profiles.length}</span><span class="cap">AI Access Profiles</span></div></section>`}
function rowConnection(c){const normalized=String(c.name||'').toUpperCase().replace(/-/g,'_');const webLoginName=c.type==='ssh'?({'VAST_GPU':'VAST-GPU','VAST_BLENDER':'VAST-BLENDER'}[normalized]||null):null;const webButton=c.type==='ssh'?(webLoginName?'<button class="btn tiny btn-gold" data-web-login="'+webLoginName+'">Web login credentials</button>':'<button class="btn tiny" type="button" disabled aria-disabled="true" title="Unsupported for this server; available only on approved VAST instances">Web login · unsupported</button>'):'';return `<tr><td><span class="name-cell">${esc(c.name)}</span><span class="sub">${esc(c.host)}</span></td><td><span class="tag ${c.type==='ssh'?'':'green'}">${esc(c.protocol||c.type).toUpperCase()}</span></td><td dir="ltr" style="text-align:start">${esc(c.username)}</td><td dir="ltr" style="text-align:start">${esc(c.port)}</td><td><span class="tag">${c.authKind==='key'?'SSH Key':'Password'}</span></td><td><span class="tag ${c.readOnly?'':'green'}">${c.readOnly?'READ ONLY':'READ / WRITE'}</span></td><td><div class="actions">${webButton}<button class="btn tiny" data-test="${esc(c.type)}:${esc(c.name)}">Test</button><button class="btn tiny" data-edit="${esc(c.type)}:${esc(c.name)}">Edit</button><button class="btn tiny btn-danger" data-delete="${esc(c.type)}:${esc(c.name)}">Delete</button></div></td></tr>`}
function connectionsPanelBase(onlyFirst=false,filter='all'){let conns=current.connections.filter(c=>filter==='all'||c.type===filter);if(onlyFirst)conns=conns.slice(0,6);return `<section class="panel"><div class="panel-head"><div><h2>${filter==='ssh'?'Registered SSH servers':filter==='ftp'?'Registered FTP sites':'All FTP and SSH connections'}</h2><p>Connections are read directly from MCP configuration. Secrets and keys are not displayed.</p></div>${filter==='ssh'?'<button class="btn btn-gold" id="add-ssh">＋ Add SSH</button>':filter==='ftp'?'<button class="btn btn-gold" id="add-connection">＋ Add FTP</button>':'<button class="btn" id="add-connection">＋ Add FTP</button><button class="btn btn-gold" id="add-ssh">＋ Add SSH</button>'}</div>${conns.length?`<div class="table-wrap"><table><thead><tr><th>Name / Host</th><th>Type</th><th>Username</th><th>Port</th><th>Authentication</th><th>Permissions</th><th>Actions</th></tr></thead><tbody>${conns.map(rowConnection).join('')}</tbody></table></div>`:`<div class="empty">No connections added yet.</div>`}</section>`}
function connectionsPanel(onlyFirst=false,filter='all'){return connectionsPanelBase(onlyFirst,filter)+(filter==='all'?storeMcpPanel():'')}


function sshKeyPanel(){
 const keys=current.sshKeys||[];
 return '<section class="panel"><div class="panel-head"><div><span class="eyebrow">SSH KEY MANAGEMENT</span><h2 style="margin-top:7px">SSH key management</h2><p>Generate an Ed25519 key on the server, copy its public key and associate it with a new server. The private key is not displayed in the browser.</p></div><button class="btn btn-gold" id="generate-ssh-key" type="button">＋ Generate SSH Key</button></div><div class="panel-body">'+
 (keys.length?'<div class="ssh-keys-grid">'+keys.map(k=>
 '<article class="ssh-key-card"><div class="row-between"><strong>'+esc(k.name)+'</strong><span class="tag green">Ed25519</span></div><p class="small muted" style="margin:12px 0 8px">SHA256 fingerprint</p><div class="ssh-key-fingerprint" dir="ltr">'+esc(k.fingerprint)+'</div><p class="small muted" style="margin:12px 0 8px">Public Key</p><div class="ssh-key-code" dir="ltr">'+esc(k.publicKey)+'</div><p class="small muted" style="margin:12px 0">Associated with: '+(k.usedBy.length?k.usedBy.map(esc).join(' · '):'No server associated yet')+'</p><div class="profile-actions"><button type="button" class="btn tiny" data-copy-ssh-key="'+esc(k.name)+'">Copy public key</button><button type="button" class="btn tiny btn-gold" data-use-ssh-key="'+esc(k.name)+'">Associate with server</button></div></article>').join('')+'</div>'
 :'<div class="empty" style="padding:22px 10px">No keys generated from the console yet. Select Generate SSH Key to begin.</div>')+
 '<div class="form-note" style="margin-top:12px">Use the public key on the target server only. Independently verify its host key fingerprint before saving a new connection.</div></div></section>';
}
function copySshPublicKey(name){
 const key=(current.sshKeys||[]).find(k=>k.name===name);
 if(!key){toast('Key not found; refresh the page',true);return}
 navigator.clipboard.writeText(key.publicKey).then(()=>toast('Public key copied')).catch(()=>toast('Automatic copy failed. Open the key and copy it manually.',true));
}
function generatedSshKeyModal(data){
 showModal('SSH Key Created — '+data.name,
 '<div class="field"><label>Public Key — Copy and add to the target server</label><textarea id="ssh-generated-public" class="control" dir="ltr" rows="4" readonly></textarea></div>'+
 '<div class="field"><label>Fingerprint</label><input class="control" id="ssh-generated-fingerprint" dir="ltr" readonly></div>'+
 '<p class="form-note">The private key stays on the server and is not sent to the browser. This fingerprint differs from the host key fingerprint required to register the server.</p>'+
 '<div class="modal-actions"><button type="button" class="btn btn-gold" id="ssh-copy-generated">Copy public key</button><button type="button" class="btn" id="ssh-attach-generated">Add server with key</button><button type="button" class="btn btn-ghost" id="ssh-generated-close">Close</button></div>');
 $('#ssh-generated-public').value=data.publicKey;
 $('#ssh-generated-fingerprint').value=data.fingerprint;
 $('#ssh-copy-generated').onclick=()=>navigator.clipboard.writeText(data.publicKey).then(()=>toast('Public key copied')).catch(()=>{$('#ssh-generated-public').focus();$('#ssh-generated-public').select();toast('Copy selected text manually',true)});
 $('#ssh-attach-generated').onclick=()=>{closeModal();connectionModal(null,'ssh',data.name)};
 $('#ssh-generated-close').onclick=closeModal;
}
function generateSshKeyModal(){
 const html='<form id="ssh-generate-form"><div class="field"><label>Key name</label><input id="ssh-generate-name" class="control" dir="ltr" value="vast_gpu" required maxlength="42" pattern="[A-Za-z0-9][A-Za-z0-9_-]{0,41}" placeholder="vast_gpu"><p class="form-note">Unique English name. Private key is generated and stored on the server only.</p></div><div class="modal-actions"><button class="btn btn-gold" type="submit" id="ssh-generate-submit">Generate Ed25519 Key</button><button type="button" class="btn btn-ghost" id="ssh-generate-cancel">Cancel</button></div></form>';
 showModal('Generate SSH Key Pair',html);$('#ssh-generate-cancel').onclick=closeModal;
 $('#ssh-generate-form').onsubmit=async e=>{
  e.preventDefault();const btn=$('#ssh-generate-submit');btn.disabled=true;
  try{
   const data=await api('/api/ssh/keys/generate',{name:$('#ssh-generate-name').value.trim()});
   if(!data.ok)throw Error(data.error||'Key generation failed');
   closeModal();await refresh();generatedSshKeyModal(data);
  }catch(error){toast(error.message,true);btn.disabled=false;}
 };
}

function profileCard(p){return `<div class="profile-card"><div class="row-between"><div><h3>${esc(p.name)}</h3> <span class="tag">${esc(p.type).toUpperCase()}</span></div><span class="muted small">${esc(p.createdAt.slice(0,10))}</span></div><div class="details"><span class="tag">${p.allowedServers.length} servers</span><span class="tag">${p.allowedTools.length} tools</span>${p.allowedTools.some(t=>dangerous.includes(t))?'<span class="tag red">Write enabled</span>':'<span class="tag green">Read focused</span>'}</div><p class="small muted" style="margin-bottom:15px">${p.allowedServers.map(esc).join(' · ')}</p><div class="profile-actions"><button class="btn tiny" data-profile-edit="${p.id}">Manage permissions</button><button class="btn tiny" data-profile-rotate="${p.id}">Renew MCP link</button><button class="btn tiny btn-danger" data-profile-delete="${p.id}">Disconnect</button></div></div>`}
function profilePanel(){return `<section class="panel"><div class="panel-head"><div><h2>AI Access Profiles</h2><p>Separate permissions for each ChatGPT instance or agent, enforced before executing commands.</p></div><button class="btn btn-gold" id="add-profile">＋ Profile New</button></div><div class="panel-body">${current.profiles.length?current.profiles.map(profileCard).join(''):`<div class="empty">No profiles yet. Add one to create an MCP link with selected permissions.</div>`}<div class="hint">⚠️ Legacy MCP links outside the console continue with previous permissions until disabled or migrated. Only new links follow profile policies.</div></div></section>`}
function securityPanel(){return `<section class="panel"><div class="panel-head"><div><h2>Security and policies</h2><p>Console controls and MCP credential protection.</p></div></div><div class="panel-body"><div class="select-grid"><div class="profile-card"><h3>🔐 Independent sign-in</h3><p class="muted small" style="line-height:2;margin-top:10px">Admin account, encrypted password, limited sessions, secure cookie, CSRF and login attempt protection.</p></div><div class="profile-card"><h3>⛨ Least Privilege</h3><p class="muted small" style="line-height:2;margin-top:10px">Restrict tools and servers in MCP Gateway without exposing FTP/SSH secrets.</p></div><div class="profile-card"><h3>🔗 Separate keys</h3><p class="muted small" style="line-height:2;margin-top:10px">Each profile has a unique random link; regeneration immediately revokes the old link.</p></div><div class="profile-card"><h3>🔄 Active services</h3><p class="muted small" style="line-height:2;margin-top:10px">Original MCP services are preserved. Adding SSH restarts only the SSH MCP service.</p></div></div><div class="hint">Admin account setup requires a protected password configuration command on the server. MCP links contain access secrets; share them only with the intended instance.</div></div></section>`+passkeySecurityPanel()}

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
function storeMcpPanel(){return `<section class="mcp-store-connectors" aria-label="Store connectors"><header class="mcp-store-connectors-head"><div><span class="eyebrow">OFFICIAL STORE MCP CONNECTORS</span><h2>Store connectors</h2><p>Official store connection options, with no credentials stored in MCP Center.</p></div></header><div class="mcp-store-connectors-grid"><article class="panel mcp-store-card"><div class="mcp-store-card-head"><h3>Salla · Store</h3><span class="tag">Remote HTTP</span></div><p>Official Salla Store MCP server. <strong>Auth: OAuth (Sign in with Salla)</strong> — the merchant approves in the browser; no pasted token or custom OAuth app is required.</p><code class="mcp-store-endpoint" dir="ltr">https://mcp.salla.dev/mcp</code><div class="mcp-store-actions"><a class="btn btn-gold" href="https://mcp.salla.dev/mcp" target="_blank" rel="noopener noreferrer">Connect · OAuth</a><a href="https://salla.com/en/tools/ai-prompts/connect-ai" target="_blank" rel="noopener noreferrer">Official connection guide</a></div><small>Start consent from a compatible MCP client that supports Remote HTTP and OAuth.</small><small>Separate partner option (not store data): <a href="https://partners.mcp.salla.dev" target="_blank" rel="noopener noreferrer">partners.mcp.salla.dev</a> · OAuth 2.1 PKCE · approximately 14-day session.</small></article><article class="panel mcp-store-card"><div class="mcp-store-card-head"><h3>Shopify</h3><span class="tag">Official connector</span></div><p>Use the official connector; direct Shopify MCP is not publicly available yet. No credential field or Admin API token is provided here.</p><div class="mcp-store-actions"><a class="btn btn-gold" href="https://chatgpt.com/plugins/shopify" target="_blank" rel="noopener noreferrer">Open official Shopify connector</a></div><small>For developers only: Shopify Dev MCP provides docs, schema and validation; it runs locally with Node and does not access store data.</small><a href="https://shopify.dev/docs/apps/build/devmcp" target="_blank" rel="noopener noreferrer">Shopify Dev MCP documentation</a></article></div></section>`}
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

function databasePanel(){const conns=current.databaseConnections||[];return `<section class="panel"><div class="panel-head"><div><h2>MySQL / PostgreSQL Database Inventory</h2><p>Dedicated read-only connections. Passwords and row contents are never displayed.</p></div><span class="tag green">READ ONLY</span></div><div class="panel-body"><div class="select-grid"><div class="profile-card"><h3>${conns.length} connections</h3><p class="muted small">Authorized server connections</p></div><div class="profile-card"><h3>${(current.databaseTools||[]).length} tools</h3><p class="muted small">Inventory, testing and indexing</p></div></div>${conns.length?`<div class="table-wrap"><table><thead><tr><th>Connection</th><th>Authorized databases</th><th>Actions</th></tr></thead><tbody>${conns.map(c=>`<tr><td>${esc(c.name)} <span class="tag">${esc(c.engine)}</span></td><td>${c.databases.map(esc).join(' · ')}</td><td><button class="btn tiny" data-db-test="${esc(c.name)}">Test</button> <button class="btn tiny" data-db-list="${esc(c.name)}">List databases</button>${c.databases.map(d=>` <button class="btn tiny" data-db-tables="${esc(c.name)}" data-db-schema="${esc(d)}">Tables ${esc(d)}</button> <button class="btn tiny" data-db-plan="${esc(c.name)}" data-db-schema="${esc(d)}">Clone preview</button>`).join('')}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">لا توجد connectionsات قواعد بيانات معتمدة حتى الآن. تُسجل بواسطة مسؤول السيرفر بحساب قراءة فقط.</div>'}<pre id="db-inventory-result" class="small" style="white-space:pre-wrap;overflow-wrap:anywhere" aria-live="polite"></pre><div class="hint">Clone preview تعرض الهيكل فقط وتستبعد كل السجلات. إنشاء القواعد والاستيراد والتنفيذ الفعلي غير متاح في هذه المرحلة.</div></div></section>`;}
function wireDatabasePanel(){const run=async(btn,tool,args)=>{const output=$('#db-inventory-result');btn.disabled=true;output.textContent='Checking...';try{const r=await api('/api/database/read',{tool,arguments:args});output.textContent=JSON.stringify(r.result,null,2);}catch(e){output.textContent=e.message;toast(e.message,true);}finally{btn.disabled=false;}};document.querySelectorAll('[data-db-test]').forEach(b=>b.onclick=()=>run(b,'db_test_connection',{server:b.dataset.dbTest}));document.querySelectorAll('[data-db-list]').forEach(b=>b.onclick=()=>run(b,'db_list_databases',{server:b.dataset.dbList}));document.querySelectorAll('[data-db-tables]').forEach(b=>b.onclick=()=>run(b,'db_list_tables',{server:b.dataset.dbTables,database:b.dataset.dbSchema}));document.querySelectorAll('[data-db-plan]').forEach(b=>b.onclick=()=>run(b,'db_clone_plan',{server:b.dataset.dbPlan,database:b.dataset.dbSchema}));}
function render(){if(disposed)return;if(tab!==activeTab){activeTab=tab;onTab?.(tab);}let desc={database:['Database Management','Read-only database inventory and inspection'],overview:['MCP Center overview','Manage secure access points and connections that let ChatGPT work with your organization.'],ssh:['SSH servers','Existing MCP SSH connections appear automatically.'],ftp:['FTP accounts','Existing MCP FTP accounts.'],connections:['Manage connections','Add sites, edit credentials and test connections from the browser.'],oauth:['ChatGPT OAuth connections','View grants, manage servers and permissions, test access and revoke connections in one place.'],profiles:['AI plugin permissions','Choose which sites and commands each ChatGPT connection can access.'],gtm:['Google Tag Manager','Configure Google OAuth and securely connect GTM to ChatGPT.'],youtube:['YouTube Studio MCP','Connect channels, manage publishing and analytics via OAuth with separate permissions.'],contra:['Contra MCP','Independent Contra OAuth integration with read-only tools.'],meta:['Meta Ads MCP','Connect and manage multiple Meta ad accounts using the official server.'],security:['Security center','Manage access and protect server credentials.']}[tab];app.innerHTML=`<div class="layout${embeddedMode?' embedded-layout':''}">${embeddedMode?'':nav()}<main class="main">${tab==='overview'?overviewHeading():heading(desc[0],desc[1],'')}${tab==='overview'?overviewDashboardContent():tab==='ssh'?sshKeyPanel()+connectionsPanel(false,'ssh'):tab==='ftp'?connectionsPanel(false,'ftp'):tab==='connections'?connectionsPanel():tab==='database'?databasePanel():tab==='oauth'?oauthPanel():tab==='profiles'?profilePanel():tab==='gtm'?gtmPanel():tab==='youtube'?youtubePanel():tab==='contra'?contraPanel():tab==='meta'?metaPanel():securityPanel()}</main></div>`;premiumDecorate();wireDashboard();}
function wireDashboard(){if(tab==='database')wireDatabasePanel();if(tab==='gtm')wireGtmPanel();if(tab==='youtube')wireYoutubePanel();if(tab==='contra')wireContraPanel();if(tab==='meta')wireMetaPanel();if(tab==='security')wirePasskeyPanel();document.querySelectorAll('[data-nav]').forEach(el=>el.onclick=()=>{tab=el.dataset.nav;render()});for(const id of ['add-connection','add-connection-top'])if($('#'+id))$('#'+id).onclick=()=>connectionModal();if($('#add-ssh'))$('#add-ssh').onclick=()=>connectionModal(null,'ssh');if($('#generate-ssh-key'))$('#generate-ssh-key').onclick=generateSshKeyModal;document.querySelectorAll('[data-copy-ssh-key]').forEach(el=>el.onclick=()=>copySshPublicKey(el.dataset.copySshKey));document.querySelectorAll('[data-use-ssh-key]').forEach(el=>el.onclick=()=>connectionModal(null,'ssh',el.dataset.useSshKey));if($('#add-profile'))$('#add-profile').onclick=()=>profileModal();if($('#oauth-refresh'))$('#oauth-refresh').onclick=()=>refresh();if($('#oauth-connect'))$('#oauth-connect').onclick=()=>oauthConnect();if($('#oauth-search'))$('#oauth-search').oninput=oauthApplyFilter;if($('#oauth-filter'))$('#oauth-filter').onchange=oauthApplyFilter;document.querySelectorAll('[data-oauth-rename]').forEach(el=>el.onclick=()=>oauthRename((current.oauth?.grants||[]).find(g=>g.id===el.dataset.oauthRename)));document.querySelectorAll('[data-oauth-history]').forEach(el=>el.onclick=()=>oauthHistory((current.oauth?.grants||[]).find(g=>g.id===el.dataset.oauthHistory)));document.querySelectorAll('[data-web-login]').forEach(el=>el.onclick=()=>webLoginModal(el.dataset.webLogin));document.querySelectorAll('[data-test]').forEach(el=>el.onclick=()=>{const [type,name]=el.dataset.test.split(':');testConnection(type,name,el)});document.querySelectorAll('[data-edit]').forEach(el=>el.onclick=()=>{const [type,name]=el.dataset.edit.split(':');connectionModal(current.connections.find(c=>c.type===type&&c.name===name))});document.querySelectorAll('[data-delete]').forEach(el=>el.onclick=()=>{const [type,name]=el.dataset.delete.split(':');deleteConnection(type,name)});document.querySelectorAll('[data-oauth-edit]').forEach(el=>el.onclick=()=>oauthEdit((current.oauth?.grants||[]).find(g=>g.id===el.dataset.oauthEdit)));document.querySelectorAll('[data-oauth-test]').forEach(el=>el.onclick=()=>oauthTest((current.oauth?.grants||[]).find(g=>g.id===el.dataset.oauthTest)));document.querySelectorAll('[data-oauth-revoke]').forEach(el=>el.onclick=()=>oauthRevoke((current.oauth?.grants||[]).find(g=>g.id===el.dataset.oauthRevoke)));document.querySelectorAll('[data-profile-edit]').forEach(el=>el.onclick=()=>{const p=current.profiles.find(p=>p.id===el.dataset.profileEdit);if(p?.type==='meta'){tab='meta';return render()}profileModal(p)});document.querySelectorAll('[data-profile-delete]').forEach(el=>el.onclick=()=>deleteProfile(el.dataset.profileDelete));document.querySelectorAll('[data-profile-rotate]').forEach(el=>el.onclick=()=>rotateProfile(el.dataset.profileRotate));const lo=$('#logout');if(lo)lo.onclick=async()=>{try{await api('/api/logout',{});}catch{}current.csrf='';login()};}
function showModal(title,html){closeModal();const div=document.createElement('div');div.className='modal-back';div.id='modal-overlay';div.innerHTML=`<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header class="modal-head"><h2>${esc(title)}</h2><button id="close-modal" aria-label="Close">×</button></header><section class="modal-content">${html}</section></div>`;document.body.append(div);div.querySelector('#close-modal').onclick=closeModal;div.addEventListener('click',e=>{if(e.target===div)closeModal()});modal=div;}
function closeModal(){if(modal)modal.remove();modal=null;}
function connectionModal(c,forcedType,chosenKey){let type=c?.type||forcedType||'ftp';let newItem=!c;const html=`<form id="connection-form"><div class="form-grid"><div class="field"><label>Connection type</label><select id="f-type" class="control" ${c?'disabled':''}><option value="ftp" ${type==='ftp'?'selected':''}>FTP / FTPS / SFTP</option><option value="ssh" ${type==='ssh'?'selected':''}>SSH</option></select></div><div class="field"><label>Connection name</label><input id="f-name" class="control" value="${esc(c?.name||'')}" placeholder="Tamiyouz" ${c?'readonly':''} required pattern="[A-Za-z0-9_-]{1,64}"></div><div class="field" id="protocol-field" style="${type==='ssh'?'display:none':''}"><label>Protocol</label><select id="f-protocol" class="control"><option value="ftp" ${c?.protocol==='ftp'?'selected':''}>FTP (unencrypted)</option><option value="ftps" ${c?.protocol==='ftps'?'selected':''}>FTPS</option><option value="sftp" ${c?.protocol==='sftp'?'selected':''}>SFTP</option></select></div><div class="field"><label>Host / IP</label><input id="f-host" class="control" dir="ltr" value="${esc(c?.host||'')}" placeholder="46.202.161.107" required></div><div class="field"><label>Port</label><input id="f-port" class="control" dir="ltr" type="number" min="1" max="65535" value="${c?.port|| (type==='ssh'?22:21)}" required></div><div class="field"><label>Username</label><input id="f-user" class="control" dir="ltr" value="${esc(c?.username||'')}" required autocomplete="off"></div><div class="field" id="ssh-auth-method" style="display:none"><label>SSH authentication method</label><select id="f-auth" class="control"><option value="key">SSH Private Key (.pem)</option><option value="password">Password</option></select></div><div class="field full" id="ssh-generated-key-field" style="display:none"><label>Key stored on server (no upload)</label><select id="f-generated-key" class="control"><option value="">— Select a saved key or upload a file below —</option>${(current.sshKeys||[]).map(k=>`<option value="${esc(k.name)}" ${chosenKey===k.name?"selected":""}>${esc(k.name)} — ${esc(k.fingerprint)}</option>`).join("")}</select><p class="form-note">The private key stays on the server. Add the public key to the target server first using SSH Key Manager.</p></div><div class="field full" id="ssh-key-field" style="display:none"><label>Upload SSH private key</label><input id="f-key" type="file" class="control" accept=".pem,.key,.txt" autocomplete="off"><p class="form-note">Select the server PEM file from your device. Do not paste it into the fingerprint or password field. Limit 12 KB; encrypted private keys are not currently supported.</p></div><div class="field full" id="password-field"><label>FTP / SSH password</label><input id="f-password" type="password" class="control" autocomplete="new-password" placeholder="Password"></div><div class="field" id="root-field" style="${type==='ssh'?'display:none':''}"><label>Remote Root</label><input id="f-root" class="control" dir="ltr" value="${esc(c?.root||'/')}"></div><div class="field" id="pin-field" style="${type==='ssh'?'':'display:none'}"><label>SSH / SFTP host fingerprint (verified)</label><input id="f-pin" class="control" dir="ltr" value="${esc(c?.fingerprint||'')}" placeholder="SHA256:..." ${type==='ssh'&&!c?'required':''}></div><div class="field full" id="ssh-auth-hint" style="display:none"><p class="form-note">Verify the SSH SHA256 fingerprint independently through Azure Run Command or the server console and compare it with this value. The PEM key is not the host fingerprint.</p><label class="check"><input id="f-host-verified" type="checkbox"> I verified the server fingerprint via Azure / independent console</label></div><div class="field full"><label class="check"><input id="f-readonly" type="checkbox" ${c?.readOnly?'checked':''}>Read Only — Prevent FTP file changes</label></div><div class="field full" id="plain-ack" style="${type==='ftp'?'':'display:none'}"><label class="check"><input type="checkbox" id="f-plain" ${c?'checked':''}>I understand that plain FTP is unencrypted and exposes credentials and files during transmission</label></div><div class="field full" id="subroot-ack" style="display:none"><label class="check"><input id="f-subroot" type="checkbox">I understand that the FTP subdirectory is not a security boundary</label></div></div><p class="form-note">Stored passwords are never displayed. For new SSH connections, select a saved key or upload a PEM file. The key is stored securely on the server and is not displayed after upload. When editing a key-based connection, leave the file blank to retain its current key.</p><div class="modal-actions"><button class="btn btn-gold" type="submit" id="connection-save">Save connection</button><button class="btn btn-ghost" type="button" id="connection-cancel">Cancel</button></div></form>`;
showModal(c?'Edit connection '+c.name:'Add connection',html);$('#connection-cancel').onclick=closeModal;$('#f-auth').value=c?.authKind||'key';function adjust(){let isssh=$('#f-type').value==='ssh';let auth=$('#f-auth').value;$('#protocol-field').style.display=isssh?'none':'';$('#root-field').style.display=isssh?'none':'';$('#pin-field').style.display=isssh||$('#f-protocol').value==='sftp'?'':'none';$('#ssh-auth-hint').style.display=isssh?'':'none';$('#ssh-auth-method').style.display=isssh?'':'none';$('#ssh-key-field').style.display=isssh&&auth==='key'?'':'none';$('#ssh-generated-key-field').style.display=isssh&&auth==='key'?'':'none';$('#password-field').style.display=isssh&&auth==='key'?'none':'';$('#f-password').required=newItem&&(!isssh||auth==='password');$('#f-key').required=newItem&&isssh&&auth==='key'&&!$('#f-generated-key').value;$('#f-host-verified').required=newItem&&isssh;$('#plain-ack').style.display=!isssh&&$('#f-protocol').value==='ftp'?'':'none';$('#subroot-ack').style.display=!isssh&&['ftp','ftps'].includes($('#f-protocol').value)&&$('#f-root').value!=='/'?'':'none';}$('#f-type').onchange=()=>{$('#f-port').value=$('#f-type').value==='ssh'?22:21;adjust()};$('#f-auth').onchange=adjust;$('#f-generated-key').onchange=()=>{if($('#f-generated-key').value)$('#f-key').value='';adjust()};$('#f-key').onchange=()=>{if($('#f-key').files.length)$('#f-generated-key').value='';adjust()};$('#f-protocol').onchange=adjust;$('#f-root').oninput=adjust;adjust();$('#connection-form').onsubmit=async e=>{e.preventDefault();const b=$('#connection-save');b.disabled=true;let type=$('#f-type').value;
const nameInput=$('#f-name');
const name=cleanConnectionName(nameInput.value);
if(type!=='ftp'&&type!=='ssh'){b.disabled=false;toast('Select a valid connection type: FTP or SSH',true);return;}
if(!isConnectionNameValid(name)){
  b.disabled=false;
  nameInput.setAttribute('aria-invalid','true');
  nameInput.focus();
  toast('Connection names must contain only English letters, numbers, hyphens or underscores (no spaces).',true);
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
      if(chosen.size<100||chosen.size>12000)throw Error('Key file must be under 12 KB.');
      body.privateKeyPem=await chosen.text();
    }else if(!c||c.authKind!=='key')throw Error('Select a saved server key or upload an SSH private key.');
  }
}
const result=await api('/api/connection/save',body);
if(result.ok===false)throw Error(result.error||'Unable to save connection');
// Saving is complete at this point. A separate connectivity test must never make
// the UI claim that the save failed or leave secrets in an open form.
closeModal();await refresh();
try{
  const test=await api('/api/connection/test',{type,name});
  toast('Saved '+name+' — '+(test.connectionOk?'Connection test successful':'Data saved, but connection test failed: '+(test.message||'Unable to connect')),!test.connectionOk);
}catch(testError){
  toast('Saved '+name+' successfully, but connection test failed: '+testError.message,true);
}
}catch(err){toast(err.message==='Invalid connection'?'Invalid connection name or type. Check the name and FTP/SSH type.':err.message,true);}finally{if(body.privateKeyPem)body.privateKeyPem='';b.disabled=false;}}}
async function testConnection(type,name,button){const old=button.textContent;button.disabled=true;button.innerHTML='<i class="spinner"></i>';try{const r=await api('/api/connection/test',{type,name});toast(name+': '+r.message,!r.connectionOk);}catch(e){toast(e.message,true)}finally{button.disabled=false;button.textContent=old}}
async function deleteConnection(type,name){if(!confirm(`Delete ${name} from connections ${type.toUpperCase()}? The site files will not be deleted.`))return;try{await api('/api/connection/delete',{type,name});toast('Connection deleted');await refresh()}catch(e){toast(e.message,true)}}
function profileModal(p){if(p?.type==='contra'){tab='contra';render();toast('Manage Contra from its tab');return;}if(p?.type==='gtm'){tab='gtm';render();toast('Manage GTM from the Google Tag Manager tab');return;}const type=p?.type||'ftp';const html=`<form id="profile-form"><div class="form-grid"><div class="field"><label>Profile name</label><input id="p-name" class="control" required value="${esc(p?.name||'')}" placeholder="ChatGPT Developer"></div><div class="field"><label>Server type</label><select id="p-type" class="control" ${p?'disabled':''}><option value="ftp" ${type==='ftp'?'selected':''}>FTP MCP</option><option value="ssh" ${type==='ssh'?'selected':''}>SSH MCP</option></select></div></div><div class="field"><label>Allowed connections</label><div class="select-grid" id="p-servers"></div></div><div class="field"><label>Allowed commands</label><div class="select-grid" id="p-tools"></div></div><div class="hint" style="margin-top:13px">Command permissions are enforced in the MCP Gateway. Unselected commands are hidden and cannot run.</div><div class="modal-actions"><button class="btn btn-gold" type="submit" id="profile-save">Save profile</button><button class="btn btn-ghost" type="button" id="profile-cancel">Cancel</button></div></form>`;
showModal(p?'Manage permissions for '+p.name:'Create AI Access Profile',html);$('#profile-cancel').onclick=closeModal;function draw(type){const s=current.connections.filter(c=>c.type===type);$('#p-servers').innerHTML=s.length?s.map(c=>`<label class="check"><input type="checkbox" name="server" value="${esc(c.name)}" ${p?.allowedServers.includes(c.name)?'checked':''}>${esc(c.name)}</label>`).join(''):'<p class="muted small">No connections of this type.</p>';$('#p-tools').innerHTML=(type==='ftp'?ftpTools:sshTools).map(t=>`<label class="check"><input type="checkbox" name="tool" value="${t}" ${p?p.allowedTools.includes(t)?'checked':'':dangerous.includes(t)?'':'checked'}>${esc(t)} ${dangerous.includes(t)?'<span class="tag red">WRITE</span>':''}</label>`).join('');}$('#p-type').onchange=()=>draw($('#p-type').value);draw(type);$('#profile-form').onsubmit=async e=>{e.preventDefault();const btn=$('#profile-save');btn.disabled=true;const b={id:p?.id,type:$('#p-type').value,name:$('#p-name').value,allowedServers:[...document.querySelectorAll('[name=server]:checked')].map(x=>x.value),allowedTools:[...document.querySelectorAll('[name=tool]:checked')].map(x=>x.value)};try{const result=await api('/api/profile/save',b);closeModal();toast('Permissions saved');await refresh();if(result.newUrl)showLink(result.newUrl);}catch(err){toast(err.message,true);}finally{btn.disabled=false;}}}
function showLink(url){showModal('New MCP link',`<p class="muted small" style="line-height:2;margin-bottom:16px">Copy the link and add it as a custom MCP plugin in ChatGPT. The link contains a secret, appears once only and must not be shared.</p><div class="url-box" id="link-value"></div><div class="modal-actions"><button class="btn btn-gold" id="copy-link">Copy connection link</button><button class="btn" id="close-link">Done</button></div>`);$('#link-value').textContent=url;$('#copy-link').onclick=async()=>{try{await navigator.clipboard.writeText(url);toast('MCP link copied')}catch{toast('Copy the URL manually',true)}};$('#close-link').onclick=closeModal;}
async function rotateProfile(id){if(!confirm('Regenerating the link immediately revokes the previous link. Continue?'))return;try{const r=await api('/api/profile/rotate',{id});showLink(r.newUrl);toast('MCP link renewed');}catch(e){toast(e.message,true)}}
async function deleteProfile(id){if(!confirm('This profile will be disconnected immediately. Are you sure?'))return;try{await api('/api/profile/delete',{id});toast('Profile access revoked');await refresh()}catch(e){toast(e.message,true)}}


function oauthOverview(){
 const d=current.oauth;
 if(!d?.ok)return '<section class="panel"><div class="panel-head"><div><h2>ChatGPT OAuth Connections</h2><p>Authorizations temporarily unavailable; FTP and SSH connections are unaffected.</p></div></div></section>';
 return '<section class="panel"><div class="panel-head"><div><h2>ChatGPT OAuth connections</h2><p>Separate grants; the count does not necessarily represent distinct ChatGPT accounts.</p></div><button class="btn btn-gold" data-nav="oauth">Manage '+d.stats.authorized+' active grants</button></div><div class="oauth-summary-mini"><span>Saved grants: <b>'+d.stats.grants+'</b></span><span>With valid tokens: <b>'+d.stats.tokenActive+'</b></span><span>Registered OAuth clients: <b>'+d.stats.registeredClients+'</b></span></div></section>';
}
function oauthConnectBox(){
 return '<section class="panel"><div class="panel-head"><div><span class="eyebrow">CHATGPT / OAUTH</span><h2>Connect new ChatGPT account</h2><p>Each account connects MCP itself. Its grant then appears here for permission management.</p></div><button class="btn btn-gold" id="oauth-connect" type="button">＋ Connect ChatGPT</button></div><div class="panel-body"><p class="muted small">Open plugins ← Add custom MCP server ← OAuth ← Account owner consent.</p></div></section>';
}
function oauthConnect(){
 const endpoint='https://tos.tamiyouz.com/mcp-connect/mcp';
 const content = '<div class="field"><label for="oauth-connect-url">MCP Server URL</label><input id="oauth-connect-url" class="control" dir="ltr" readonly value="'+endpoint+'"></div>'
 +'<div class="modal-actions"><button class="btn" id="oauth-copy-url" type="button">Copy server URL</button><a class="btn btn-gold" href="https://chatgpt.com/plugins" target="_blank" rel="noopener noreferrer">Open ChatGPT plugins ↗</a></div>'
 +'<div class="oauth-group"><strong>Steps in the target ChatGPT account:</strong><ol><li>Select Add, then Add custom MCP server.</li><li>Name it Tamiyouz Integration and paste the server URL.</li><li>Select OAuth, then Create as a plugin.</li><li>Complete sign-in and consent to permissions.</li><li>Return and refresh to see the new grant.</li></ol></div>'
 +'<div class="hint">The console does not connect accounts automatically; consent from the ChatGPT account owner is required. OAuth does not disclose the ChatGPT email. Reconnecting after revocation creates a new grant.</div>'
 +'<div class="modal-actions"><button class="btn btn-ghost" type="button" id="oauth-connect-close">Close</button></div>';
 showModal('Connect ChatGPT · OAuth',content);
 $('#oauth-copy-url').onclick=async()=>{const input=$('#oauth-connect-url');try{await navigator.clipboard.writeText(endpoint);toast('MCP link copied')}catch{input.focus();input.select();toast('Copy selected link using Ctrl+C')}};
 $('#oauth-connect-close').onclick=closeModal;
}
function oauthStamp(ms){
 if(!Number(ms))return 'Not recorded';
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
 if(!data?.ok)return '<section class="panel"><div class="panel-body"><div class="empty">OAuth grant management temporarily unavailable. Try refreshing the page.</div></div></section>';
 const st=data.stats;
 return oauthConnectBox()+
 '<section class="oauth-hero"><div><span class="eyebrow">CHATGPT CONNECTION MANAGER · V2</span><h2>ChatGPT connections</h2><p>Review grants and dates, name each grant, and inspect resources and permissions. Actual changes take effect only after saving.</p></div><div class="oauth-kpis"><div><strong>'+st.authorized+'</strong><span>Active grant</span></div><div><strong>'+st.tokenActive+'</strong><span>Has valid tokens</span></div><div><strong>'+st.registeredClients+'</strong><span>OAuth Clients</span></div><div><strong>'+st.revoked+'</strong><span>Revoked grant</span></div></div></section>'+
 '<section class="panel"><div class="panel-head"><div><h2>Manage grants <span class="tag">'+data.grants.length+'</span></h2><p>The ID identifies a grant, not necessarily a distinct ChatGPT account. Current OAuth does not return an email address.</p></div><button class="btn" id="oauth-refresh">↻ Refresh</button></div>'+
 '<div class="oauth-toolbar"><label class="oauth-search-field"><span>Search by connection name, ID or server</span><input id="oauth-search" class="control" type="search" autocomplete="off" placeholder="Example: LuxGlanz, TCRM, or ID..."></label><label class="oauth-filter-field"><span>Filter</span><select class="control" id="oauth-filter"><option value="all">All grants</option><option value="authorized">Not revoked</option><option value="token">Tokens Valid</option><option value="revoked">Revoked</option></select></label></div>'+
 '<div class="oauth-filter-meta"><span id="oauth-visible-count">'+data.grants.length+' Results</span><span>Select «Connected services» to view SSH, FTP, GTM and YouTube</span></div>'+
 '<div class="panel-body oauth-list" id="oauth-list">'+(data.grants.length?data.grants.map(oauthCard).join(''):'<div class="empty">No ChatGPT accounts connected via OAuth yet.</div>')+'</div>'+
 '<div class="hint oauth-footnote">Status «Token Valid» This does not prove ChatGPT is currently open. Last activity is recorded after the feature is enabled. Adding a server does not grant it to ChatGPT unless grant permissions are updated.</div></section>';
}
function oauthCard(g){
 const keys=Object.keys(g.selection||{}),sensitive=Object.values(g.selection||{}).some(function(a){return Array.isArray(a)&&a.some(function(r){return ['execute','delete','deploy','write','publish','admin'].includes(r)})});
 const kinds=[['ssh','SSH'],['ftp','FTP'],['gtm','GTM'],['youtube','YouTube']].map(function(pair){const n=keys.filter(function(k){return k.startsWith(pair[0]+':')}).length;return n?'<span class="tag">'+pair[1]+' · '+n+'</span>':''}).join('');
 const grantStatus=g.revoked?'<span class="tag red">Revoked grant</span>':'<span class="tag green">Authorized';
 const badges=g.revoked?grantStatus:grantStatus+'</span><span class="tag '+(g.tokenActive?'green':'')+'">'+(g.tokenActive?'Token Valid':'No valid token')+'</span>';
 return '<article class="oauth-card oauth-card-v2" data-oauth-id="'+esc(g.id)+'">'+
 '<div class="oauth-card-top"><div class="oauth-title-block"><div class="oauth-card-title">'+esc(g.title)+'</div><div class="muted small">ID: <code dir="ltr">'+esc(g.id)+'</code> · Client '+esc(g.clientHint)+'</div></div><div class="oauth-card-badges">'+badges+'</div></div>'+
 '<div class="oauth-card-meta"><div><span>Grant connection date</span><strong dir="ltr">'+esc(oauthStamp(g.createdAt))+'</strong></div><div><span>Last authorized request</span><strong dir="ltr">'+esc(oauthStamp(g.lastUsedAt))+'</strong></div><div><span>OAuth client registration</span><strong dir="ltr">'+esc(oauthStamp(g.clientCreatedAt))+'</strong></div><div><span>Last permission/name change</span><strong dir="ltr">'+esc(oauthStamp(g.updatedAt))+'</strong></div></div>'+
 '<div class="oauth-card-quick"><div class="oauth-kind-tags">'+kinds+'</div><div class="oauth-risk-line">'+keys.length+' Authorized resources · '+(sensitive?'Some allow edits or execution':'Read only')+'</div></div>'+
 '<details class="oauth-details"><summary>Connected services and permissions <span class="tag">'+keys.length+'</span></summary><div class="oauth-details-inner">'+(keys.length?oauthGroups(g.selection):'<p class="muted small">No authorized resources.</p>')+'</div></details>'+
 '<div class="oauth-card-bottom"><div class="actions oauth-actions">'+(g.revoked?'<span class="muted small">Grant revoked</span>':'<button class="btn tiny btn-gold" data-oauth-edit="'+esc(g.id)+'">Manage permissions</button><button class="btn tiny" data-oauth-rename="'+esc(g.id)+'">Rename</button><button class="btn tiny" data-oauth-test="'+esc(g.id)+'">Test</button>')+'<button class="btn tiny" data-oauth-history="'+esc(g.id)+'">Change history</button>'+(g.revoked?'':'<button class="btn tiny btn-danger" data-oauth-revoke="'+esc(g.id)+'">Disconnect</button>')+'</div></div></article>';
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
 if($('#oauth-visible-count'))$('#oauth-visible-count').textContent=shown+' Results';
}
function oauthRename(g){
 if(!g||g.revoked)return;
 showModal('Rename ChatGPT connection','<form id="oauth-rename-form"><div class="field"><label for="oauth-rename-input">Display name in console</label><input id="oauth-rename-input" class="control" maxlength="72" required value="'+esc(g.title)+'" autocomplete="off"></div><p class="muted small">The name identifies the grant only and does not change permissions or ID. Verify the intended ChatGPT account before naming it.</p><div class="modal-actions"><button id="oauth-rename-submit" type="submit" class="btn btn-gold">Save name</button><button id="oauth-rename-cancel" type="button" class="btn btn-ghost">Cancel</button></div></form>');
 $('#oauth-rename-cancel').onclick=closeModal;
 $('#oauth-rename-form').onsubmit=async function(e){
  e.preventDefault();const btn=$('#oauth-rename-submit');btn.disabled=true;
  try{await api('/api/oauth/rename',{id:g.id,version:g.version,title:$('#oauth-rename-input').value});closeModal();toast('Name saved without changing permissions');await refresh();}
  catch(err){toast(err.message,true);btn.disabled=false}
 };
}
async function oauthHistory(g){
 if(!g)return;
 try{
  const data=await api('/api/oauth/history',{id:g.id});
  const names={rename:'Connection name changed',permissions:'Resource permissions updated',revoked:'Revoke grant'};
  const rows=data.events.map(function(event){
   const info=event.action==='rename'?esc((event.details?.from||'')+' ← '+(event.details?.to||'')):event.action==='permissions'?esc((event.details?.changedResources||[]).join(', ')||'Refresh'):'' ;
   return '<div class="oauth-history-row"><strong>'+esc(names[event.action]||event.action)+'</strong><span dir="ltr">'+esc(oauthStamp(event.at))+'</span>'+(info?'<small>'+info+'</small>':'')+'</div>';
  }).join('');
  showModal('Change history · '+g.title,rows||'<p class="muted small">No changes recorded since history tracking was enabled.</p>');
 }catch(err){toast(err.message,true)}
}
function oauthEdit(g){
 if(!g||g.revoked)return;
 const roles={ssh:[['read','Read and inspect'],['write','Upload and edit'],['execute','Execute SSH commands']],ftp:[['read','Read and test'],['write','Upload and edit'],['deploy','Publish'],['delete','Delete']]};
 const groups=['ssh','ftp'].map(type=>{
  const conns=current.connections.filter(c=>c.type===type);
  return '<details class="oauth-group oauth-perm-group"><summary>'+(type==='ssh'?'SSH Servers':'FTP / FTPS / SFTP')+' <span class="tag">'+conns.length+' available</span><span class="tag green">'+conns.filter(c=>Array.isArray(g.selection?.[type+':'+c.name])).length+' authorized</span></summary><div class="oauth-group-actions"><button class="btn tiny" type="button" data-oauth-select-read="'+type+'">Read-only group</button><button class="btn tiny" type="button" data-oauth-clear="'+type+'">Clear group</button></div>'+conns.map(c=>{
    const key=type+':'+c.name;
    const selected=g.selection?.[key]||[];
    return '<div class="oauth-edit-server" data-oauth-group="'+type+'"><div class="oauth-edit-name"><strong>'+esc(c.name)+'</strong><span class="muted small">'+esc(c.host)+'</span></div><div class="oauth-edit-roles">'+roles[type].map(([mode,label])=>'<label class="check"><input type="checkbox" name="oauth-permission" data-key="'+esc(key)+'" data-role="'+mode+'" '+(selected.includes(mode)?'checked':'')+'> '+label+(mode==='execute'||mode==='delete'||mode==='deploy'?' <span class="tag red">Sensitive</span>':'')+'</label>').join('')+'</div></div>'
  }).join('')+'</details>'
 }).join('');
 const gtmGroup=current.gtm?.connected?
  '<details class="oauth-group oauth-perm-group"><summary>Google Tag Manager <span class="tag">'+(current.gtm?.fullAccess?'FULL ACCESS':'READ ONLY until reauthorization')+'</span></summary><div class="oauth-edit-server" data-oauth-group="gtm"><div class="oauth-edit-name"><strong>Google Tag Manager</strong><span class="muted small">Connected Google account on server</span></div><div class="oauth-edit-roles">'+[['read','Read and inspect'],['write','Create and edit'],['publish','Publishing and versions'],['delete','Delete'],['admin','Account and user permissions']].map(([role,label])=>'<label class="check"><input type="checkbox" name="oauth-permission" data-key="gtm:google-tag-manager" data-role="'+role+'" '+((g.selection?.['gtm:google-tag-manager']||[]).includes(role)?'checked':'')+'> '+label+(role==='publish'||role==='delete'||role==='admin'?' <span class="tag red">Sensitive</span>':'')+'</label>').join('')+'</div></div></details>'
  : '';
 const yChannels=(current.youtube?.channels||[]).filter(c=>c.enabled);
 const youtubeGroup='<details class="oauth-group oauth-perm-group"><summary>YouTube <span class="tag">'+yChannels.length+' Available channels</span></summary>'+yChannels.map(c=>{
  const key='youtube:'+c.channelId;
  return '<div class="oauth-edit-server" data-oauth-group="youtube"><div class="oauth-edit-name"><strong>'+esc(c.channelName||'YouTube Channel')+'</strong><span class="muted small" dir="ltr">'+esc(c.channelId)+'</span></div><div class="oauth-edit-roles">'+[['read','Read and analytics'],['write','Edit videos and comments'],['publish','Upload, schedule and publish'],['delete','Delete videos']].map(([role,label])=>'<label class="check"><input type="checkbox" name="oauth-permission" data-key="'+esc(key)+'" data-role="'+role+'" '+((g.selection?.[key]||[]).includes(role)?'checked':'')+'> '+label+(role==='publish'||role==='delete'?' <span class="tag red">Sensitive</span>':'')+'</label>').join('')+'</div></div>';
 }).join('')+'</details>';
 const body='<form id="oauth-edit-form"><div class="field"><label for="oauth-edit-name">Connection name (for console identification)</label><input class="control" id="oauth-edit-name" maxlength="72" required value="'+esc(g.title)+'"></div><p class="muted small">Select different servers and permissions. Passwords are not sent to ChatGPT.</p><div class="field"><label for="oauth-edit-find">Search available resources</label><input class="control" type="search" id="oauth-edit-find" placeholder="Search by site or host name..."></div>'+groups+gtmGroup+youtubeGroup+'<div class="hint">Permission changes take effect immediately when saved in MCP Gateway. ChatGPT may need a rescan to display updated tools. Revocation is separate in the grant list.</div><div class="modal-actions"><button type="submit" class="btn btn-gold" id="oauth-save">Save changes</button><button type="button" class="btn btn-ghost" id="oauth-cancel">Cancel</button></div></form>';
 showModal('Edit grant '+g.title,body);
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
  if(!Object.keys(selected).length){toast('Select at least one server and permission',true);return;}
  const elevated=['write','execute','deploy','publish','delete'];
  const escalations=Object.entries(selected).filter(([k,arr])=>arr.some(r=>elevated.includes(r)&&!(g.selection[k]||[]).includes(r)));
  if(escalations.length&&!confirm('You will grant edit or execution permissions to '+escalations.length+' servers. Continue?'))return;
  if((selected['gtm:google-tag-manager']||[]).some(x=>x!=='read'&&!(g.selection?.['gtm:google-tag-manager']||[]).includes(x))&&!confirm('Grant elevated GTM permissions (edit/publish/delete/admin) to this connection only. Confirm?'))return;
  if((selected['gtm:google-tag-manager']||[]).includes('read')&&!(g.selection?.['gtm:google-tag-manager']||[]).includes('read')&&!confirm('Allow this connection to read Google Tag Manager data?'))return;
  const btn=$('#oauth-save');btn.disabled=true;
  try{
    await api('/api/oauth/update',{id:g.id,version:g.version,title:$('#oauth-edit-name').value,selection:selected});
    closeModal();toast('MCP permissions updated');await refresh();tab='oauth';render();
  }catch(err){toast(err.message,true)}finally{btn.disabled=false;}
 };
}
function oauthTest(g){
 if(!g||g.revoked)return;
 const keys=Object.keys(g.selection||{});
 if(!keys.length){toast('No servers authorized for this connection',true);return;}
 const body='<form id="oauth-test-form"><p class="muted small">Test sign-in and server access using current credentials without writing files or running commands that change the system.</p><div class="field"><label for="oauth-test-choice">Select server</label><select class="control" id="oauth-test-choice">'+keys.map(k=>'<option value="'+esc(k)+'">'+esc(k.replace(':',' — '))+'</option>').join('')+'</select></div><div id="oauth-test-outcome" class="muted small"></div><div class="modal-actions"><button class="btn btn-gold" type="submit" id="oauth-test-run">Test access</button><button type="button" class="btn btn-ghost" id="oauth-test-close">Close</button></div></form>';
 showModal('Test connection '+g.title,body);
 $('#oauth-test-close').onclick=closeModal;
 $('#oauth-test-form').onsubmit=async e=>{
  e.preventDefault();const [type,name]=$('#oauth-test-choice').value.split(':');
  const btn=$('#oauth-test-run');btn.disabled=true;btn.textContent='Testing...';
  try{const result=await api('/api/oauth/test',{id:g.id,version:g.version,type,name});$('#oauth-test-outcome').textContent=(result.connectionOk?'Connection successful: ':'Connection issue: ')+result.message+' · Permissions: '+result.roles.join(', ');toast(result.connectionOk?'Connection test successful':result.message,!result.connectionOk)}
  catch(err){$('#oauth-test-outcome').textContent=err.message;toast(err.message,true)}
  finally{btn.disabled=false;btn.textContent='Test access'}
 };
}
async function oauthRevoke(g){
 if(!g||g.revoked)return;
 if(!confirm('Revoke connection '+g.title+'? All tokens for this grant will be rejected immediately and MCP tools will no longer be accessible. This cannot be undone.'))return;
 try{await api('/api/oauth/revoke',{id:g.id,version:g.version});toast('ChatGPT grant revoked immediately');await refresh();tab='oauth';render()}
 catch(err){toast(err.message,true)}
}

function webLoginModal(name) {
  if (!['VAST-GPU','VAST-BLENDER'].includes(name)) { toast('Service available only for registered Vast servers', true); return; }
  showModal('Web login credentials — '+name, `
    <div class="field"><label>Web login username</label><input id="web-login-user" class="control" dir="ltr" value="vastai" readonly></div>
    <p class="form-note">Enter the MCP Center admin password to retrieve web login credentials directly from the server. The login token is not stored on the management server.</p>
    <form id="web-login-auth">
      <div class="field"><label>MCP Center admin password</label><input id="web-login-admin-pass" class="control" type="password" autocomplete="current-password" required></div>
      <div class="modal-actions"><button id="web-login-submit" type="submit" class="btn btn-gold">Show login credentials</button><button id="web-login-cancel" type="button" class="btn btn-ghost">Cancel</button></div>
    </form>
    <div id="web-login-result" style="display:none">
      <div class="field"><label>Web login password / access token</label><input id="web-login-secret" class="control" type="password" readonly dir="ltr" autocomplete="off"></div>
      <div class="modal-actions"><button id="web-login-toggle" class="btn" type="button">Show</button><button id="web-login-copy" class="btn btn-gold" type="button">Copy password</button><button id="web-login-close" class="btn btn-ghost" type="button">Close</button></div>
      <p class="form-note">The token is hidden automatically after one minute. Do not share these credentials.</p>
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
      '<button type="button" id="web-set-toggle" class="btn btn-gold">＋ Set or change permanent password</button>',
      '<p style="font-size:12px;margin:9px 0">The new password will work on this server web portals, and the existing Vast Open token remains active. Use HTTPS to sign in.</p></div>',
      '<form id="web-set-form" style="display:none;margin-top:12px" autocomplete="off">',
      '<div class="field"><label>MCP Center admin password for confirmation</label><input id="web-set-admin-pass" type="password" class="control" autocomplete="current-password" required></div>',
      '<div class="field"><label>Password new (at least 12 characters)</label><input id="web-set-new-pass" type="password" class="control" minlength="12" maxlength="128" autocomplete="new-password" required placeholder="Enter a strong password of your choice"></div>',
      '<div class="field"><label>Confirm new password</label><input id="web-set-confirm" type="password" class="control" minlength="12" maxlength="128" autocomplete="new-password" required placeholder="Enter password again"></div>',
      '<div class="modal-actions"><button type="submit" id="web-set-submit" class="btn btn-gold">Save and test password</button><button type="button" id="web-set-cancel" class="btn btn-ghost">Cancel</button></div>',
      '<p class="form-note">Use English letters, numbers and symbols. The password is not stored in MCP Center and can be changed at any time.</p></form>'
    ].join('');
    find('web-login-auth').after(passwordPanel);
    const toggle=find('web-set-toggle'),form=find('web-set-form');
    toggle.onclick=()=>{form.style.display=form.style.display==='none'?'':'none';};
    find('web-set-cancel').onclick=()=>{form.reset();form.style.display='none';};
    form.onsubmit=async(event)=>{
      event.preventDefault();
      const admin=find('web-set-admin-pass'),pass=find('web-set-new-pass'),confirm=find('web-set-confirm'),submit=find('web-set-submit');
      if(pass.value!==confirm.value){toast('Passwords do not match',true);return;}
      if(!/^[A-Za-z0-9!@#$%^&*()_+.-]{12,128}$/.test(pass.value)){
        toast('Use 12–128 English letters, numbers or allowed symbols',true);return;
      }
      submit.disabled=true;
      try{
        await api('/api/ssh/web-login/set-password',{name,newPassword:pass.value,password:admin.value});
        toast('Web password set and sign-in tested');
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
    find('web-login-toggle').textContent=field.type==='password'?'Show':'Hide';
  };
  find('web-login-copy').onclick=async()=>{
    const field=find('web-login-secret');
    if(!field||!field.value)return;
    try {await navigator.clipboard.writeText(field.value);toast('Password copied');}
    catch {toast('Copy failed. Select Show and copy manually.',true);}
  };
  find('web-login-close').onclick=()=>{clear();closeModal()};
  find('web-login-admin-pass').focus();
}

 function select(next){if(disposed||!embeddedTabs.has(next)||next===tab)return;activeTab=next;tab=next;if(current.csrf){closeModal();render();}}
 refresh();
 return {select,dispose(){disposed=true;clearTimeout(toast.timer);closeModal();shadow.replaceChildren();}};
}
