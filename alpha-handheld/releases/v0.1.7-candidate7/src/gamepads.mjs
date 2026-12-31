let nativePads = [];

function isSwitchPro(pad) {
  const id = pad?.id || '';
  return /057e[^a-z0-9]*(?:product[^a-z0-9]*)?2009/i.test(id) ||
    /^(?:(?:Nintendo )?Switch )?Pro Controller(?:\s+Extended Gamepad\b|\s*\(|$)/i.test(id);
}

function isAppleMobile(navigator) {
  return /iPad|iPhone|iPod/.test(navigator?.userAgent || '') ||
    (navigator?.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export function normalizeAppleGamepad(pad, navigator) {
  if (!isAppleMobile(navigator) || !isSwitchPro(pad) || pad.buttons.length < 4) return pad;

  // iOS exposes the Pro Controller's printed A/B/X/Y labels in those slots.
  // Wildbound uses the standard physical order: bottom, right, left, top.
  const [a, b, x, y, ...rest] = pad.buttons;
  return {
    id: pad.id, index: pad.index, connected: pad.connected, mapping: pad.mapping,
    timestamp: pad.timestamp, axes: pad.axes, buttons: [b, a, y, x, ...rest],
    vibrationActuator: pad.vibrationActuator,
  };
}

globalThis.desktop?.onNativeGamepads?.(pads => {
  const disconnected = nativePads.filter(pad => !pads.some(next => next.index === pad.index));
  nativePads = pads;
  for (const pad of disconnected) {
    globalThis.dispatchEvent(new CustomEvent('wildbound-native-gamepad-disconnected', {detail: pad.index}));
  }
});

// Device identity, not enumeration order, distinguishes an attached pad
// from the H700's native printed ABXY controller. SDL/Servo IDs can
// contain its Linux product name or vendor/product pair.
export function isExplicitH700Pad(pad){
 const id=String(pad?.id||'').toLowerCase();
 return /\b(?:h700|anbernic|rg34xxsp)\b/.test(id)||/484b.{0,32}14df/.test(id);
}
function externalPadFamily(id,profile){
 if(/xbox|xinput|360/.test(id)||profile?.enabled&&/x[ -]?box|\b045e\b|microsoft.*controller/.test(id))return 'xbox';
 if(/switch|nintendo|joy[- ]?con|pro controller|057e/.test(id))return 'switch';
 if(/dualsense|dualshock|playstation|ps[345]|sony/.test(id)||profile?.enabled&&/054c/.test(id))return 'playstation';
 return null;
}
export function isRocknixBuiltinPad(pad,profile=globalThis.wildboundHandheld){
 if(!pad||profile?.enabled!==true)return false;
 if(externalPadFamily(String(pad.id||'').toLowerCase(),profile))return false;
 if(isExplicitH700Pad(pad))return true;
 // Older native runtimes may give their integrated pad no useful ID.
 // Keep the original primary-only fallback only for anonymous names and
 // never use it in the browser-standard Windows/HTTPS QA profile.
 const id=String(pad.id||'').trim().toLowerCase();
 return profile.edition==='handheld-h700-rocknix-a1'&&profile.browserStandardInput!==true&&
  pad.index===0&&/^(?:|(?:standard )?(?:gamepad|controller|joystick)(?:[ -]?(?:0|1))?)$/.test(id);
}
export function physicalPadFamily(pad,profile=globalThis.wildboundHandheld){
 const id=String(pad?.id||'').toLowerCase();
 const external=externalPadFamily(id,profile);
 if(external)return external;
 if(isRocknixBuiltinPad(pad,profile))return 'handheld';
 return 'generic';
}
export function preferredPadFamily(pad,profile=globalThis.wildboundHandheld){
 const family=physicalPadFamily(pad,profile),id=String(pad?.id||'').toLowerCase();
 const valid=v=>['switch','xbox','playstation','generic','handheld'].includes(v);
 try{
  const specific=globalThis.localStorage?.getItem('wildbound-controller-family:'+id);
  if(valid(specific))return specific;
  const common=globalThis.localStorage?.getItem('wildbound-controller-family');
  // Native and QA preflight once wrote handheld globally without user
  // input. It must not make every external pad behave like Anbernic.
  if(valid(common)&&!(profile?.enabled&&common==='handheld'&&family!=='handheld'))return common;
 }catch{}
 return family;
}

// The exact ROCKNIX H700 build was physically observed to expose the printed
// A/B/X/Y buttons at indices 0/1/2/3. Keep Wildbound's positional south/east/
// west/north convention for all existing menus, gameplay and saved mappings.
// On the stock firmware and every other build, this marker is absent.
export function normalizeRocknixPrimaryPad(pad, profile=globalThis.wildboundHandheld) {
  if (!pad || profile?.enabled !== true || profile.edition !== 'handheld-h700-rocknix-a1' ||
      profile.faceInputOrder !== 'printed-abxy-primary' || !isRocknixBuiltinPad(pad,profile) || pad.buttons.length < 4) return pad;
  const [a,b,x,y,...rest] = pad.buttons;
  return {
    id:pad.id,index:pad.index,connected:pad.connected,mapping:pad.mapping,
    timestamp:pad.timestamp,axes:pad.axes,buttons:[b,a,y,x,...rest],
    vibrationActuator:pad.vibrationActuator
  };
}

export function readBrowserGamepads(navigator) {
  // A denied Permissions Policy or disconnected browser input service must not
  // terminate requestAnimationFrame and make the entire title unresponsive.
  try { return navigator?.getGamepads?.() || []; }
  catch { return []; }
}

export function getGamepads() {
  const navigator = globalThis.navigator;
  const rawPads = readBrowserGamepads(navigator);
  const browserPads = isAppleMobile(navigator) && rawPads
    ? Array.from(rawPads, pad => pad ? normalizeAppleGamepad(pad, navigator) : pad)
    : rawPads;
  const profile=globalThis.wildboundHandheld;
  const normalized=profile?.edition === 'handheld-h700-rocknix-a1' &&
    profile.faceInputOrder === 'printed-abxy-primary'
    ? Array.from(browserPads || [],pad=>normalizeRocknixPrimaryPad(pad,profile))
    : browserPads;
  if (!nativePads.length) return normalized;
  const pads = Array.from(normalized || [], pad => isSwitchPro(pad) ? null : pad);
  for (const pad of nativePads) pads[pad.index] = pad;
  return pads;
}
