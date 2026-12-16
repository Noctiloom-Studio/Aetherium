const {app, BrowserWindow, Menu, net, protocol, screen, session} = require('electron')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const fs = require('node:fs')
const root = path.join(__dirname,'game')
const entry = 'aetherium://local/index.html'
protocol.registerSchemesAsPrivileged([{scheme:'aetherium',privileges:{
  secure:true, standard:true, supportFetchAPI:true, stream:true
}}])
app.setName('Aetherium')
let win
if(!app.requestSingleInstanceLock()) app.quit()
else {
  app.on('second-instance',()=>{if(win){win.restore();win.focus()}})
  app.whenReady().then(start).catch(err=>{console.error(err);app.exit(1)})
}
async function start(){
  Menu.setApplicationMenu(null)
  session.defaultSession.setPermissionRequestHandler((_wc,_perm,answer)=>answer(false))
  session.defaultSession.setPermissionCheckHandler(()=>false)
  protocol.handle('aetherium',async request=>{
    const url=new URL(request.url)
    if(url.hostname!=='local'||request.method!=='GET')return new Response(null,{status:403})
    let target
    try{target=path.resolve(root,'.'+decodeURIComponent(url.pathname))}
    catch{return new Response(null,{status:400})}
    if(!target.startsWith(root+path.sep)||!fs.existsSync(target))return new Response(null,{status:404})
    return net.fetch(pathToFileURL(target).href)
  })
  const {width,height}=screen.getPrimaryDisplay().workAreaSize
  win=new BrowserWindow({
    width:Math.min(width,Math.max(470,Math.round(Math.min(height,1070)*.60))),height:Math.max(520,Math.min(1020,height-32)),
    minWidth:340,minHeight:520,backgroundColor:'#091127',show:false,
    icon:path.join(root,'assets/icons/aetherium-app-512.png'),
    webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false}
  })
  session.defaultSession.webRequest.onBeforeRequest(({url},done)=>{
    done({cancel:!['aetherium:','data:','blob:','file:'].includes(new URL(url).protocol)})
  })
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  win.webContents.on('will-navigate',(e,url)=>{if(url!==entry)e.preventDefault()})
  win.webContents.on('before-input-event',(e,k)=>{
    if(k.type==='keyDown'&&k.key==='F11'){e.preventDefault();win.setFullScreen(!win.isFullScreen())}
    if(k.key==='Escape'&&win.isFullScreen())win.setFullScreen(false)
  })
  win.once('ready-to-show',()=>win.show())
  win.on('closed',()=>app.quit())
  await win.loadURL(entry)
}
